import {issue} from './operation-status.js';
import {organized,validateOrganization} from './organization.js';
export const PREFIX = 'TABCOPY::';
export const LIMIT = 500;
// Limit navigations to safe browser pages and local files. Never execute pasted code.
const BROWSER_SCHEMES = new Set(['chrome:','edge:','brave:','opera:','vivaldi:']);
const BROWSER_PAGES = new Set(['newtab','startpage','settings','extensions','history','bookmarks','downloads','version','flags','policy','about','help','apps','management','preferences','password-manager','tab-search','chrome-urls','new-tab-page']);
const SAFE_ABOUT = new Set(['about:blank','about:newtab','about:home']);
export function validURL(value) {
  if (typeof value !== 'string' || !value.length || value.length > 65536 || /[\u0000-\u0020\u007f]/.test(value)) return false;
  try {
    const u = new URL(value);
    if (u.username || u.password) return false;
    if (u.protocol === 'http:' || u.protocol === 'https:') return /^https?:\/\//i.test(value) && !!u.hostname;
    if (u.protocol === 'file:') return /^file:\/\//i.test(value) && u.pathname.startsWith('/');
    if (BROWSER_SCHEMES.has(u.protocol)) return /^[a-z]+:\/\//i.test(value) && !u.port && BROWSER_PAGES.has(u.hostname);
    if (u.protocol === 'chrome-extension:') return /^chrome-extension:\/\//i.test(value) && !u.port && /^[a-p]{32}$/.test(u.hostname);
    return SAFE_ABOUT.has(value.toLowerCase());
  } catch { return false; }
}
export async function checkNavigationAccess(api, records) {
  if (records.some(t=>t.url.toLowerCase().startsWith('file:'))) {
    if (!api.extension?.isAllowedFileSchemeAccess || !await api.extension.isAllowedFileSchemeAccess())
      throw issue('file_access');
  }
}
export function encode(tabs, records=null) {
  if (!tabs.length || tabs.length > LIMIT) throw Error('Selecione entre 1 e 500 abas.');
  const ordered = [...tabs].sort((a,b)=>a.index-b.index);
  const data = {app:'TabCopy', protocol:1, operation:'copy', tabs:ordered.map(t=>({url:t.pendingUrl || t.url, title:t.title || '', index:t.index, pinned:!!t.pinned}))};
  if(records && organized(records)){data.protocol=3;data.tabs=validateOrganization(records);}
  const text = PREFIX + JSON.stringify(data);
  decode(text);
  return text;
}
export function decode(text) {
  if (typeof text !== 'string' || !text.startsWith(PREFIX) || text.length > 4000000) throw Error('Clipboard sem pacote TabCopy válido.');
  const p = JSON.parse(text.slice(PREFIX.length));
  if (p?.app !== 'TabCopy' || ![1,3].includes(p.protocol) || p.operation !== 'copy' || !Array.isArray(p.tabs) || !p.tabs.length || p.tabs.length > LIMIT) throw Error('Pacote incompatível.');
  if (p.tabs.some(t=>!t || !validURL(t.url))) throw Error('Pacote contém URL não suportada. Esquema não suportado.');
  return p.protocol===3 ? validateOrganization(p.tabs) : p.tabs.map(t=>({url:t.url}));
}
