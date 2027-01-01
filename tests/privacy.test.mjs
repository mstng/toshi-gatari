// プライバシーポリシー（privacy.html）が実装とずれていないかの検査。
// App Store の「プライバシーポリシーURL」に使うため、仮の文面の残りや、保存キーの書き漏れを防ぐ。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, name), 'utf8')

// 公開している問い合わせ先（MSTNG Apps の各ページと同じもの）
const CONTACT = 'mstng.apps@gmail.com'

// js/app.js の read('…') / persist('…') から、実際に保存しているキーを数える
function storedKeys() {
  const src = read('js/app.js')
  // 保存は tg. を前に付けた localStorage に限られる前提。崩れたらここで気づけるように確かめる
  assert.match(src, /localStorage\.setItem\('tg\.'\+key/, '保存の仕組みが変わっている。検査を見直す')
  const keys = [...src.matchAll(/\b(?:read|persist)\('([a-zA-Z]+)'/g)].map(m => 'tg.' + m[1])
  return [...new Set(keys)].sort()
}

test('プライバシー：仮の文面が残っていない', () => {
  const html = read('privacy.html')
  for (const word of ['公開時に記載', '公開時にここに掲載', '公開前レビューの残項目', '[公開用メールアドレス]']) {
    assert.ok(!html.includes(word), '仮の文面が残っている: ' + word)
  }
})

test('プライバシー：問い合わせ先があり、サポートURL用の #contact で飛べる', () => {
  const html = read('privacy.html')
  assert.ok(html.includes(`href="mailto:${CONTACT}"`), '問い合わせのメールリンクがない')
  assert.match(html, /id="contact"/, '#contact の見出しがない')
})

test('プライバシー：Web版と iPhone版の両方を対象にしている', () => {
  const html = read('privacy.html')
  assert.ok(html.includes('Web版・iPhone版'), '対象の記載がない')
  assert.ok(html.includes('アプリを削除'), 'iPhone版での消し方がない')
})

test('プライバシー：実装が保存するキーをすべて、過不足なく書いている', () => {
  const keys = storedKeys()
  assert.ok(keys.length >= 4, '保存キーの数え方が効いていない可能性: ' + keys.length)
  const html = read('privacy.html')
  const listed = [...new Set([...html.matchAll(/<code>(tg\.[a-zA-Z]+)<\/code>/g)].map(m => m[1]))].sort()
  assert.deepEqual(listed, keys)
})
