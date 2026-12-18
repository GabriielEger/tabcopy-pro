import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeShortcut, bridgeShortcutAllowed, bindingStatus } from '../Extension/keyboard-bridge.js';
import { SUPPORTED_LANGS, detectSystemLang, resolveLang, getDictionary, getAllMessageKeys, t, applyI18nToDocument } from '../Extension/i18n.js';

const read = rel => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');

test('V11-01: TabStrip supports vertical/sidebar tabs and maximized/tall blank tab bars', () => {
  const strip = read('AutoHotkey/TabStrip.ahk');
  assert.match(strip, /TabRectValid\(l,t,r,b,c\)/);
  assert.match(strip, /\(c\.x <= 260 \|\| c\.x >= c\.w-260\) && \(r-l\) <= 320\*scale/);
  assert.match(strip, /minY := c\.HasOwnProp\("mode"\) && c\.mode = 1 \? 1 : 6/);
  assert.match(strip, /c\.y >= minY && c\.y <= 56/);
});

test('V11-02: TabCopy cross-window activation uses bounded retries (up to 260 ms) and popup CSS respects [hidden]', () => {
  const ahk = read('AutoHotkey/TabCopy.ahk');
  const css = read('Extension/popup.css');
  assert.match(ahk, /CompleteClickProof\(epoch,detection,retries := 0\)/);
  assert.match(ahk, /retries < 10 && hook\.InProgress && region && RegionContains\(region,c\) && TickNow\(\)-c\.releasedAt <= 260/);
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
});

test('V11-03: keyboard-bridge normalizes browser shortcut formats while blocking Bitwarden defaults', () => {
  assert.equal(normalizeShortcut('Shift+Ctrl+k'), 'Ctrl+Shift+K');
  assert.equal(normalizeShortcut('Control+Shift+U'), 'Ctrl+Shift+U');
  assert.equal(bridgeShortcutAllowed('Shift+Ctrl+k'), true);
  assert.equal(bridgeShortcutAllowed('Shift+Ctrl+L'), false);
  assert.equal(bridgeShortcutAllowed('Control+Shift+Y'), false);
  assert.equal(bridgeShortcutAllowed('Ctrl+Shift+n'), false);
  const res = bindingStatus([
    { name: 'copy-tabs', shortcut: 'Shift+Ctrl+k' },
    { name: 'paste-tabs', shortcut: 'Control+Shift+u' },
    { name: 'cut-tabs', shortcut: 'Ctrl+Shift+x' }
  ]);
  assert.deepEqual(res.problems, []);
  assert.equal(res.custom, false);
});

test('V11-04: i18n supports 10 world languages with EN & pt-BR featured, full key parity, and English default fallback', () => {
  assert.equal(SUPPORTED_LANGS.length, 10);
  const featured = SUPPORTED_LANGS.filter(l => l.featured).map(l => l.code);
  assert.deepEqual(featured, ['en', 'pt-BR']);

  const keys = getAllMessageKeys();
  assert.ok(keys.length >= 90);
  for (const { code } of SUPPORTED_LANGS) {
    const dict = getDictionary(code);
    for (const k of keys) {
      assert.equal(typeof dict[k], 'string', `Missing key ${k} in ${code}`);
      assert.ok(dict[k].trim().length > 0, `Empty key ${k} in ${code}`);
    }
  }

  // System auto-detection & English fallback
  assert.equal(detectSystemLang('pt-BR'), 'pt-BR');
  assert.equal(detectSystemLang('pt-PT'), 'pt-BR');
  assert.equal(detectSystemLang('zh-TW'), 'zh-CN');
  assert.equal(detectSystemLang('es-AR'), 'es');
  assert.equal(detectSystemLang('ja-JP'), 'ja');
  assert.equal(detectSystemLang('xx-ZZ'), 'en');
  assert.equal(detectSystemLang('sv-SE'), 'en');
  assert.equal(resolveLang('auto', 'tr-TR'), 'en');
  assert.equal(resolveLang('pt-BR', 'en-US'), 'pt-BR');

  // Interpolation & document application
  assert.equal(t('importOpenMany', { n: 5 }, 'en'), 'Open 5 tabs');
  assert.equal(t('importOpenMany', { n: 5 }, 'pt-BR'), 'Abrir 5 abas');

  const node = { dataset: { i18n: 'copyTitle' }, textContent: '' };
  const doc = {
    documentElement: { lang: '' },
    querySelectorAll: sel => (sel === '[data-i18n]' ? [node] : [])
  };
  applyI18nToDocument(doc, 'fr');
  assert.equal(doc.documentElement.lang, 'fr');
  assert.equal(node.textContent, 'Copier les onglets');
});
