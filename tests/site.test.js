// Google の同意画面に使う公開ページの約束（README）が守られているかを確かめる。
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PAGES = ['index.html', 'privacy.html', 'terms.html'];
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('3ページが互いにつながっていて、リンク切れがない', () => {
  for (const f of PAGES) {
    const html = read(f);
    for (const other of ['privacy.html', 'terms.html']) assert.ok(html.includes(`href="${other}"`), `${f} → ${other}`);
    for (const [, href] of html.matchAll(/(?:href|src)="([^"#:?]+)"/g)) {
      assert.ok(fs.existsSync(path.join(ROOT, href)), `${f} → ${href}`);
    }
  }
});

test('アプリ名が全ページでそろっている', () => {
  for (const f of PAGES) assert.ok(read(f).includes('自動化ツール共通'), f);
});

test('権限の一覧がホームとプライバシーポリシーで一致する', () => {
  const scopes = (f) => [...read(f).matchAll(/<code>(?:https:\/\/www\.googleapis\.com\/auth\/)?([a-z]+(?:\.[a-z-]+)*)<\/code>/g)]
    .map((m) => m[1]).filter((s) => /^(documents|spreadsheets|youtube|drive|gmail|script)/.test(s));
  const a = [...new Set(scopes('index.html'))].sort();
  assert.ok(a.length > 0);
  assert.deepStrictEqual([...new Set(scopes('privacy.html'))].sort(), a);
});

test('スクリプトやアクセス解析を含まない', () => {
  for (const f of PAGES) assert.doesNotMatch(read(f), /<script|<iframe|document\.cookie/i, f);
});
