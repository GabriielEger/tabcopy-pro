import {captureOrganization, validateOrganization} from './organization.js';
import {validURL, LIMIT, checkNavigationAccess} from './protocol.js';
import {appendTabs} from './tabs.js';

export const WORKSPACES_KEY = 'workspacesV1';
export const MAX_WORKSPACES = 30;
export const MAX_STORAGE_BYTES = 4 * 1024 * 1024;
export const MAX_NAME_LENGTH = 80;

export function utf8ByteLength(text) {
  return new TextEncoder().encode(String(text || '')).length;
}

export function workspaceToJsonExport(workspace) {
  const ws = workspace && typeof workspace === 'object' ? workspace : {};
  const records = Array.isArray(ws.records) ? ws.records : [];
  const groupMap = new Map();
  const tabs = records.map(r => {
    let groupRef = null;
    if (r.group && r.group.key !== undefined && r.group.key !== null) {
      groupRef = `g${r.group.key}`;
      if (!groupMap.has(groupRef)) {
        groupMap.set(groupRef, {
          ref: groupRef,
          title: r.group.title || '',
          color: r.group.color || 'grey',
          collapsed: Boolean(r.group.collapsed)
        });
      }
    }
    return {
      url: r.url,
      title: r.title || r.url,
      pinned: Boolean(r.pinned),
      groupRef
    };
  });

  return JSON.stringify({
    app: 'TabCopy PRO',
    schema: 'tabcopy-export',
    version: 1,
    workspaceName: ws.name || 'Workspace',
    exportedAt: new Date(ws.savedAt || Date.now()).toISOString(),
    windows: [{
      label: ws.name || 'Workspace',
      groups: [...groupMap.values()],
      tabs
    }]
  }, null, 2);
}

function normalizeName(name) {
  const cleaned = String(name || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
  return cleaned || 'Workspace';
}

function countGroups(records) {
  return new Set(records.map(r => r.group?.key).filter(k => k !== undefined && k !== null)).size;
}

export function createWorkspacesStore(api = chrome) {
  async function readAll() {
    const data = await api.storage.local.get(WORKSPACES_KEY);
    const list = data?.[WORKSPACES_KEY];
    return Array.isArray(list) ? list.filter(item => item && typeof item === 'object' && typeof item.id === 'string' && Array.isArray(item.records)) : [];
  }

  async function writeAll(list) {
    const bytes = utf8ByteLength(JSON.stringify(list));
    if (bytes > MAX_STORAGE_BYTES) {
      const err = Error('Limite de armazenamento local de Workspaces atingido (4 MB).');
      err.code = 'workspace_quota';
      throw err;
    }
    await api.storage.local.set({[WORKSPACES_KEY]: list});
  }

  return {
    async list() {
      return readAll();
    },

    async save(windowId, {name = '', scope = 'window'} = {}) {
      if (!Number.isInteger(windowId) || windowId < 0) {
        const err = Error('Janela indisponível.');
        err.code = 'window_unavailable';
        throw err;
      }
      const query = scope === 'selected' ? {windowId, highlighted: true} : {windowId};
      const rawTabs = await api.tabs.query(query);
      const validTabs = [...rawTabs]
        .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
        .filter(t => validURL(t.pendingUrl || t.url));
      if (!validTabs.length || validTabs.length > LIMIT) {
        const err = Error('Nenhuma aba válida para salvar neste escopo.');
        err.code = 'workspace_empty';
        throw err;
      }

      const captured = await captureOrganization(api, validTabs);
      const validated = validateOrganization(captured);
      const records = validated.map((rec, i) => ({
        ...rec,
        title: String(validTabs[i]?.title || '')
      }));

      const existing = await readAll();
      if (existing.length >= MAX_WORKSPACES) {
        const err = Error('Limite de 30 Workspaces locais atingido. Exclua um antes de salvar outro.');
        err.code = 'workspace_limit';
        throw err;
      }

      const entry = {
        id: `ws-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: normalizeName(name),
        savedAt: Date.now(),
        tabCount: records.length,
        groupCount: countGroups(records),
        pinnedCount: records.filter(r => r.pinned).length,
        records
      };

      const nextList = [entry, ...existing];
      await writeAll(nextList);
      return {
        workspace: entry,
        count: entry.tabCount,
        groupCount: entry.groupCount,
        pinnedCount: entry.pinnedCount
      };
    },

    async restore(windowId, id) {
      if (!Number.isInteger(windowId) || windowId < 0) {
        const err = Error('Janela indisponível.');
        err.code = 'window_unavailable';
        throw err;
      }
      const list = await readAll();
      const ws = list.find(item => item.id === id);
      if (!ws) {
        const err = Error('Workspace não encontrado.');
        err.code = 'workspace_not_found';
        throw err;
      }
      const cleanRecords = validateOrganization(ws.records);
      await checkNavigationAccess(api, cleanRecords);
      const result = await appendTabs(api.tabs, windowId, cleanRecords, {tabGroups: api.tabGroups});
      return {
        count: result.count,
        groupCount: countGroups(cleanRecords),
        name: ws.name
      };
    },

    async remove(id) {
      const list = await readAll();
      const nextList = list.filter(item => item.id !== id);
      if (nextList.length === list.length) {
        const err = Error('Workspace não encontrado.');
        err.code = 'workspace_not_found';
        throw err;
      }
      await api.storage.local.set({[WORKSPACES_KEY]: nextList});
      return {removed: true, id};
    }
  };
}
