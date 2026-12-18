import {validURL} from './protocol.js';

export const EXPORT_SCOPES = ['selected', 'active', 'group', 'window', 'all'];

function hasEmbeddedCredentials(raw) {
  try {
    const parsed = new URL(raw);
    return Boolean(parsed.username || parsed.password);
  } catch {
    return false;
  }
}

export function exportableURL(raw) {
  return typeof raw === 'string' && validURL(raw) && !hasEmbeddedCredentials(raw);
}

function cleanTitle(tab, url) {
  const title = typeof tab?.title === 'string' ? tab.title.replace(/[\r\n]+/g, ' ').trim() : '';
  return title || url;
}

async function readGroupMetadata(api, groupIds) {
  const map = new Map();
  if (!groupIds.length || !api.tabGroups?.get) return map;
  await Promise.all(groupIds.map(async id => {
    try {
      const g = await api.tabGroups.get(id);
      if (g) {
        map.set(id, {
          title: typeof g.title === 'string' ? g.title.replace(/[\r\n]+/g, ' ').trim() : '',
          color: typeof g.color === 'string' ? g.color : 'grey',
          collapsed: Boolean(g.collapsed)
        });
      }
    } catch {}
  }));
  return map;
}

async function buildWindowEntry(api, rawTabs, label) {
  const ordered = [...rawTabs].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const groupIds = [];
  const seenGroupIds = new Set();
  for (const tab of ordered) {
    if (Number.isInteger(tab.groupId) && tab.groupId >= 0 && !seenGroupIds.has(tab.groupId)) {
      seenGroupIds.add(tab.groupId);
      groupIds.push(tab.groupId);
    }
  }
  const groupMeta = await readGroupMetadata(api, groupIds);
  const refByGroupId = new Map();
  const groups = [];
  const tabs = [];
  let skipped = 0;

  for (const tab of ordered) {
    const rawUrl = tab.pendingUrl || tab.url || '';
    if (!exportableURL(rawUrl)) {
      skipped++;
      continue;
    }
    let groupRef = null;
    let groupTitle = '';
    if (Number.isInteger(tab.groupId) && tab.groupId >= 0) {
      if (!refByGroupId.has(tab.groupId)) {
        const ref = `g${groups.length + 1}`;
        const meta = groupMeta.get(tab.groupId) || {title: '', color: 'grey', collapsed: false};
        refByGroupId.set(tab.groupId, {ref, title: meta.title});
        groups.push({ref, title: meta.title, color: meta.color, collapsed: meta.collapsed});
      }
      const mapped = refByGroupId.get(tab.groupId);
      groupRef = mapped.ref;
      groupTitle = mapped.title;
    }
    tabs.push({
      url: rawUrl,
      title: cleanTitle(tab, rawUrl),
      pinned: Boolean(tab.pinned),
      groupRef,
      groupTitle
    });
  }
  return {window: {label, tabs, groups}, skipped};
}

export async function captureExportSnapshot(api, windowId, scope = 'selected') {
  if (!EXPORT_SCOPES.includes(scope)) throw Error('Escopo de exportação inválido.');
  if (!Number.isInteger(windowId) || windowId < 0) throw Error('Janela atual indisponível.');

  let fallbackReason = null;
  const windows = [];
  let skipped = 0;

  if (scope === 'all') {
    const allWindows = await api.windows.getAll({populate: true, windowTypes: ['normal']});
    const normal = allWindows
      .filter(w => w && w.type === 'normal' && !w.incognito && Number.isInteger(w.id))
      .sort((a, b) => (a.id === windowId ? -1 : b.id === windowId ? 1 : a.id - b.id));
    for (let i = 0; i < normal.length; i++) {
      const w = normal[i];
      const rawTabs = Array.isArray(w.tabs) ? w.tabs : await api.tabs.query({windowId: w.id});
      const label = w.id === windowId ? 'Janela atual' : `Janela ${i + 1}`;
      const built = await buildWindowEntry(api, rawTabs, label);
      skipped += built.skipped;
      if (built.window.tabs.length) windows.push(built.window);
    }
  } else {
    const win = await api.windows.get(windowId);
    if (!win || win.id !== windowId || win.type !== 'normal' || win.incognito) {
      throw Error('Escolha uma janela normal para exportar.');
    }
    let rawTabs = [];
    if (scope === 'selected') {
      rawTabs = await api.tabs.query({windowId, highlighted: true});
    } else if (scope === 'active') {
      rawTabs = await api.tabs.query({windowId, active: true});
    } else if (scope === 'group') {
      const activeTabs = await api.tabs.query({windowId, active: true});
      const active = activeTabs[0];
      if (active && Number.isInteger(active.groupId) && active.groupId >= 0) {
        rawTabs = await api.tabs.query({windowId, groupId: active.groupId});
      } else {
        rawTabs = active ? [active] : [];
        fallbackReason = 'active-ungrouped';
      }
    } else if (scope === 'window') {
      rawTabs = await api.tabs.query({windowId});
    }
    const built = await buildWindowEntry(api, rawTabs, 'Janela atual');
    skipped += built.skipped;
    if (built.window.tabs.length) windows.push(built.window);
  }

  const totalTabs = windows.reduce((sum, w) => sum + w.tabs.length, 0);
  const totalGroups = windows.reduce((sum, w) => sum + w.groups.length, 0);
  return {
    scope,
    fallbackReason,
    windows,
    totalTabs,
    totalGroups,
    totalWindows: windows.length,
    skipped
  };
}
