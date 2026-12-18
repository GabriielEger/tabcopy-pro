import test from 'node:test';
import assert from 'node:assert/strict';
import {formatExport, renderDeclarativeTemplate, EXPORT_FORMATS} from '../Extension/export-formats.js';

const sample = {
  scope: 'window',
  windows: [{
    label: 'Janela 1',
    groups: [{ref: 'g1', title: 'Docs <Dev>', color: 'blue', collapsed: false}],
    tabs: [
      {url: 'https://docs.example/guide?a=1&b=2', title: 'Guide <1> & "Notes"', pinned: false, groupRef: 'g1', groupTitle: 'Docs <Dev>'},
      {url: 'https://news.example/post', title: 'Literal {url} [ok]', pinned: false, groupRef: null, groupTitle: ''}
    ]
  }]
};

test('PRO-T01: html-link escapes HTML entities and produces valid list', () => {
  const res = formatExport(sample, {format: 'html-link'});
  assert.equal(res.ext, 'html');
  assert.equal(res.mime, 'text/html;charset=utf-8');
  assert.match(res.text, /<ul>\n  <li><a href="https:\/\/docs\.example\/guide\?a=1&amp;b=2">Guide &lt;1&gt; &amp; &quot;Notes&quot;<\/a><\/li>/);
  assert.doesNotMatch(res.text, /<1>/);
});

test('PRO-T02: html-table renders escaped columns for index, group, title and url', () => {
  const res = formatExport(sample, {format: 'html-table'});
  assert.equal(res.ext, 'html');
  assert.match(res.text, /<th>Grupo<\/th><th>Título<\/th><th>URL<\/th>/);
  assert.match(res.text, /<td>Docs &lt;Dev&gt;<\/td>/);
  assert.match(res.text, /<td><a href="https:\/\/news\.example\/post">https:\/\/news\.example\/post<\/a><\/td>/);
});

test('PRO-T03: bbcode escapes brackets in titles and strips whitespace/brackets in URLs', () => {
  const res = formatExport(sample, {format: 'bbcode'});
  assert.equal(res.ext, 'txt');
  const lines = res.text.split('\n');
  assert.equal(lines[0], '[url=https://docs.example/guide?a=1&b=2]Guide <1> & "Notes"[/url]');
  assert.equal(lines[1], '[url=https://news.example/post]Literal {url} &#91;ok&#93;[/url]');
});

test('PRO-T04: declarative template substitutes all 6 tokens safely in a single pass', () => {
  const tpl = '[{index}] ({domain}) {group} | {title} => {url} ({window})';
  const res = formatExport(sample, {format: 'template', template: tpl});
  const lines = res.text.split('\n');
  assert.equal(lines[0], '[1] (docs.example) Docs <Dev> | Guide <1> & "Notes" => https://docs.example/guide?a=1&b=2 (Janela 1)');
  // Title containing literal "{url}" must NOT be re-expanded!
  assert.equal(lines[1], '[2] (news.example)  | Literal {url} [ok] => https://news.example/post (Janela 1)');
});

test('PRO-T05: empty template falls back to default and all 11 formats are registered', () => {
  assert.equal(Object.keys(EXPORT_FORMATS).length, 11);
  const rendered = renderDeclarativeTemplate('   ', {title: 'Home', url: 'https://home.example/', groupTitle: '', windowLabel: 'W1'}, 1);
  assert.equal(rendered, '1. Home — https://home.example/');
});
