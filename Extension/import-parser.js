import {PREFIX, LIMIT} from './protocol.js';

const MAX_INPUT_CHARS = 4_000_000;
const VALID_COLORS = new Set(['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange']);
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'file:']);

export function isImportableUrl(raw) {
  if (typeof raw !== 'string') return {ok: false, reason: 'URL ausente.'};
  const s = raw.trim();
  if (!s || s.length > 8192 || /[\r\n\t]/.test(s)) return {ok: false, reason: 'URL inválida.'};
  let parsed;
  try {
    parsed = new URL(s);
  } catch {
    return {ok: false, reason: 'Formato de URL inválido.'};
  }
  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    return {ok: false, reason: `Esquema não permitido (${parsed.protocol}).`};
  }
  if (parsed.username || parsed.password) {
    return {ok: false, reason: 'URLs com credenciais embutidas não são permitidas.'};
  }
  if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.hostname) {
    return {ok: false, reason: 'Domínio ausente na URL.'};
  }
  return {ok: true, url: parsed.href};
}

function extractUrlFromLine(line) {
  const trimmed = line.trim();
  // Markdown link: optional bullet (- or * or 1.) + [title](url) or [title](<url>)
  const md = trimmed.match(/^(?:[-*+]\s+|\d+\.\s+)?\[[^\]]*\]\(\s*<?([^>\s)]+)>?\s*\)$/);
  if (md) return {url: md[1], kind: 'markdown'};

  // Bare URL
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/\s/.test(trimmed)) {
    return {url: trimmed, kind: 'url'};
  }

  // Title + URL on 1 line separated by —, -, |, or tab
  const sep = trimmed.match(/^(?:.+?)\s*(?:\t|\s+—\s+|\s+-\s+|\s+\|\s+)([a-zA-Z][a-zA-Z0-9+.-]*:\S+)$/);
  if (sep) return {url: sep[1], kind: 'title-url'};

  return null;
}

function parseGroupHeader(line) {
  const trimmed = line.trim();
  const bracket = trimmed.match(/^\[([^\[\]\r\n]{1,60})\]$/);
  if (bracket) return bracket[1].trim();
  const hash = trimmed.match(/^#{1,3}\s+([^\r\n]{1,60})$/);
  if (hash) return hash[1].trim();
  return null;
}

function normalizeRecordsOrder(rawRecords) {
  // appendTabs / organization.js expects pinned tabs first (without group),
  // followed by non-pinned tabs preserving group contiguity.
  const pinned = [];
  const normal = [];
  for (const r of rawRecords) {
    if (r.pinned) {
      pinned.push({url: r.url, pinned: true});
    } else {
      normal.push(r.group ? {url: r.url, group: r.group} : {url: r.url});
    }
  }
  // Ensure each group key appears in a single contiguous run (split non-contiguous runs into distinct keys)
  const seenKeys = new Set();
  let lastKey = null;
  let nextKey = 1;
  const keyRemap = new Map();
  const ordered = [...pinned];
  for (const r of normal) {
    if (!r.group) {
      lastKey = null;
      ordered.push(r);
      continue;
    }
    const origKey = r.group.key;
    let activeKey;
    if (lastKey === origKey && keyRemap.has(origKey)) {
      activeKey = keyRemap.get(origKey);
    } else {
      activeKey = nextKey++;
      while (seenKeys.has(activeKey)) activeKey = nextKey++;
      seenKeys.add(activeKey);
      keyRemap.set(origKey, activeKey);
      lastKey = origKey;
    }
    ordered.push({
      url: r.url,
      group: {
        key: activeKey,
        title: String(r.group.title || '').slice(0, 128),
        color: VALID_COLORS.has(r.group.color) ? r.group.color : 'grey',
        collapsed: Boolean(r.group.collapsed)
      }
    });
  }
  return ordered;
}

function parseJsonProV1(text, {dedup}) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return {
      ok: false,
      sourceFormat: 'json',
      records: [],
      count: 0,
      groupCount: 0,
      removedDuplicates: 0,
      errors: [{line: 1, text: text.slice(0, 80), reason: 'JSON inválido.'}],
      errorCount: 1,
      hasFileUrls: false
    };
  }

  if (data?.schema !== 'tabcopy-export' || data?.version !== 1 || !Array.isArray(data.windows)) {
    return {
      ok: false,
      sourceFormat: 'json',
      records: [],
      count: 0,
      groupCount: 0,
      removedDuplicates: 0,
      errors: [{line: 1, text: text.slice(0, 80), reason: 'JSON não segue o formato tabcopy-export v1.'}],
      errorCount: 1,
      hasFileUrls: false
    };
  }

  const rawRecords = [];
  const errors = [];
  const seenUrls = new Set();
  let removedDuplicates = 0;
  let groupSeq = 1;
  let index = 0;

  for (const win of data.windows) {
    const groupMap = new Map();
    if (Array.isArray(win?.groups)) {
      for (const g of win.groups) {
        if (g && typeof g.ref === 'string') {
          groupMap.set(g.ref, {
            key: groupSeq++,
            title: typeof g.title === 'string' ? g.title.slice(0, 128) : '',
            color: VALID_COLORS.has(g.color) ? g.color : 'grey',
            collapsed: Boolean(g.collapsed)
          });
        }
      }
    }
    if (!Array.isArray(win?.tabs)) continue;
    for (const tab of win.tabs) {
      index++;
      const check = isImportableUrl(tab?.url);
      if (!check.ok) {
        errors.push({line: index, text: String(tab?.url || '').slice(0, 80), reason: check.reason});
        continue;
      }
      if (dedup) {
        if (seenUrls.has(check.url)) {
          removedDuplicates++;
          continue;
        }
        seenUrls.add(check.url);
      }
      if (rawRecords.length >= LIMIT) {
        errors.push({line: index, text: check.url.slice(0, 80), reason: `Limite máximo de ${LIMIT} abas excedido.`});
        continue;
      }
      const pinned = Boolean(tab.pinned);
      const group = !pinned && typeof tab.groupRef === 'string' && groupMap.has(tab.groupRef)
        ? groupMap.get(tab.groupRef)
        : null;
      rawRecords.push({url: check.url, pinned, group});
    }
  }

  const records = normalizeRecordsOrder(rawRecords);
  const groupKeys = new Set(records.filter(r => r.group).map(r => r.group.key));
  return {
    ok: records.length > 0,
    sourceFormat: 'json-v1',
    records,
    count: records.length,
    groupCount: groupKeys.size,
    removedDuplicates,
    errors,
    errorCount: errors.length,
    hasFileUrls: records.some(r => r.url.startsWith('file:'))
  };
}

export function parseImportText(rawText, {dedup = false} = {}) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return {
      ok: false,
      sourceFormat: 'empty',
      records: [],
      count: 0,
      groupCount: 0,
      removedDuplicates: 0,
      errors: [],
      errorCount: 0,
      hasFileUrls: false
    };
  }
  if (rawText.length > MAX_INPUT_CHARS) {
    return {
      ok: false,
      sourceFormat: 'oversized',
      records: [],
      count: 0,
      groupCount: 0,
      removedDuplicates: 0,
      errors: [{line: 1, text: '', reason: 'Entrada excede o limite de 4 MB.'}],
      errorCount: 1,
      hasFileUrls: false
    };
  }

  const trimmed = rawText.trim();
  if (trimmed.startsWith(PREFIX)) {
    return {
      ok: false,
      sourceFormat: 'channel-a-blocked',
      records: [],
      count: 0,
      groupCount: 0,
      removedDuplicates: 0,
      errors: [{line: 1, text: PREFIX + '...', reason: 'Pacote interno TABCOPY:: detectado. Use Transferir → Colar abas.'}],
      errorCount: 1,
      hasFileUrls: false
    };
  }

  if (trimmed.startsWith('{')) {
    return parseJsonProV1(trimmed, {dedup});
  }

  const lines = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const rawRecords = [];
  const errors = [];
  const seenUrls = new Set();
  let removedDuplicates = 0;
  let currentGroup = null;
  let groupSeq = 1;
  const kinds = new Set();

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const line = lines[i].trim();
    if (!line) continue;

    const groupTitle = parseGroupHeader(line);
    if (groupTitle) {
      currentGroup = {key: groupSeq++, title: groupTitle, color: 'blue', collapsed: false};
      continue;
    }

    const extracted = extractUrlFromLine(line);
    if (!extracted) {
      // Allow 2-line "Title\nURL" format: if next non-empty line is a valid URL, treat this line as a title.
      const nextLine = (lines[i + 1] || '').trim();
      const nextExtracted = nextLine ? extractUrlFromLine(nextLine) : null;
      if (nextExtracted && isImportableUrl(nextExtracted.url).ok) {
        continue;
      }
      errors.push({line: lineNum, text: line.slice(0, 80), reason: 'Linha sem URL válida.'});
      continue;
    }

    const check = isImportableUrl(extracted.url);
    if (!check.ok) {
      errors.push({line: lineNum, text: line.slice(0, 80), reason: check.reason});
      continue;
    }

    if (dedup) {
      if (seenUrls.has(check.url)) {
        removedDuplicates++;
        continue;
      }
      seenUrls.add(check.url);
    }

    if (rawRecords.length >= LIMIT) {
      errors.push({line: lineNum, text: check.url.slice(0, 80), reason: `Limite máximo de ${LIMIT} abas excedido.`});
      continue;
    }

    kinds.add(extracted.kind);
    rawRecords.push({url: check.url, pinned: false, group: currentGroup});
  }

  const records = normalizeRecordsOrder(rawRecords);
  const groupKeys = new Set(records.filter(r => r.group).map(r => r.group.key));
  const sourceFormat = kinds.size === 1 ? [...kinds][0] : kinds.size > 1 ? 'mixed' : 'text';

  return {
    ok: records.length > 0,
    sourceFormat,
    records,
    count: records.length,
    groupCount: groupKeys.size,
    removedDuplicates,
    errors,
    errorCount: errors.length,
    hasFileUrls: records.some(r => r.url.startsWith('file:'))
  };
}
