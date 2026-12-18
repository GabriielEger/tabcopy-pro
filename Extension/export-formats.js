export const EXPORT_FORMATS = {
  url: {label: 'URLs (1 por linha)', ext: 'txt', mime: 'text/plain;charset=utf-8'},
  'title-url': {label: 'Título + URL (1 linha)', ext: 'txt', mime: 'text/plain;charset=utf-8'},
  'title-url-2': {label: 'Título + URL (2 linhas)', ext: 'txt', mime: 'text/plain;charset=utf-8'},
  title: {label: 'Somente títulos', ext: 'txt', mime: 'text/plain;charset=utf-8'},
  markdown: {label: 'Markdown', ext: 'md', mime: 'text/markdown;charset=utf-8'},
  csv: {label: 'CSV (planilha segura)', ext: 'csv', mime: 'text/csv;charset=utf-8'},
  json: {label: 'JSON PRO v1 (com grupos)', ext: 'json', mime: 'application/json;charset=utf-8'}
};

function escapeMarkdownText(text) {
  return String(text || '').replace(/[\r\n]+/g, ' ').replace(/([\\\[\]])/g, '\\$1');
}

function escapeMarkdownUrl(url) {
  const s = String(url || '');
  return /[()\s<>]/.test(s) ? `<${s.replace(/>/g, '%3E')}>` : s;
}

function escapeCsvCell(value, safeCsv = true) {
  let s = String(value ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (safeCsv && /^[=+\-@\t\r]/.test(s)) {
    s = "'" + s;
  }
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function transformWindows(snapshot, {dedup = false, sort = 'none'} = {}) {
  const seenUrls = new Set();
  let removedDuplicates = 0;
  const windows = [];

  for (const w of snapshot.windows || []) {
    let tabs = [];
    for (const tab of w.tabs || []) {
      if (dedup) {
        if (seenUrls.has(tab.url)) {
          removedDuplicates++;
          continue;
        }
        seenUrls.add(tab.url);
      }
      tabs.push({...tab});
    }
    if (sort === 'title') {
      tabs.sort((a, b) => a.title.localeCompare(b.title, undefined, {sensitivity: 'base'}) || a.url.localeCompare(b.url));
    } else if (sort === 'url') {
      tabs.sort((a, b) => a.url.localeCompare(b.url));
    }
    const usedRefs = new Set(tabs.map(t => t.groupRef).filter(Boolean));
    const groups = (w.groups || []).filter(g => usedRefs.has(g.ref)).map(g => ({...g}));
    if (tabs.length) windows.push({label: w.label, tabs, groups});
  }

  return {windows, removedDuplicates};
}

function timestampSlug(now = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
}

export function formatExport(snapshot, {format = 'url', dedup = false, sort = 'none', safeCsv = true, now = new Date()} = {}) {
  const meta = EXPORT_FORMATS[format];
  if (!meta) throw Error('Formato de exportação inválido.');
  if (!['none', 'title', 'url'].includes(sort)) throw Error('Ordenação inválida.');

  const {windows, removedDuplicates} = transformWindows(snapshot, {dedup, sort});
  const flat = [];
  for (const w of windows) {
    for (const tab of w.tabs) {
      flat.push({...tab, windowLabel: w.label});
    }
  }

  let text = '';
  if (format === 'url') {
    text = flat.map(t => t.url).join('\n');
  } else if (format === 'title') {
    text = flat.map(t => t.title).join('\n');
  } else if (format === 'title-url') {
    text = flat.map(t => `${t.title} — ${t.url}`).join('\n');
  } else if (format === 'title-url-2') {
    text = flat.map(t => `${t.title}\n${t.url}`).join('\n\n');
  } else if (format === 'markdown') {
    text = flat.map(t => `- [${escapeMarkdownText(t.title)}](${escapeMarkdownUrl(t.url)})`).join('\n');
  } else if (format === 'csv') {
    const rows = ['window,group,pinned,title,url'];
    for (const t of flat) {
      rows.push([
        escapeCsvCell(t.windowLabel, safeCsv),
        escapeCsvCell(t.groupTitle || '', safeCsv),
        t.pinned ? 'true' : 'false',
        escapeCsvCell(t.title, safeCsv),
        escapeCsvCell(t.url, safeCsv)
      ].join(','));
    }
    text = rows.join('\n');
  } else if (format === 'json') {
    const payload = {
      schema: 'tabcopy-export',
      version: 1,
      windows: windows.map(w => ({
        label: w.label,
        tabs: w.tabs.map(({url, title, pinned, groupRef}) => ({url, title, pinned, groupRef})),
        groups: w.groups.map(({ref, title, color, collapsed}) => ({ref, title, color, collapsed}))
      }))
    };
    text = JSON.stringify(payload, null, 2);
  }

  return {
    format,
    text,
    count: flat.length,
    removedDuplicates,
    ext: meta.ext,
    mime: meta.mime,
    filename: `tabcopy-export-${timestampSlug(now)}.${meta.ext}`
  };
}
