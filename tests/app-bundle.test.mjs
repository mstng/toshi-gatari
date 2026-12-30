// iPhone版に同梱する www/ の検査。オフラインで起動できること、Web版の配信設定を崩していないことを確かめる。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { copyWeb, WEB_ENTRIES } from '../scripts/copy-web.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// HTML から読み込み先（src / href）を取り出す
function refsOf(html) {
  return [...html.matchAll(/\b(?:src|href)="([^"#]+)"/g)].map(m => m[1])
}

test('同梱：www/ に画面のファイルがそろい、index.html が読み込むものがすべて中にある', () => {
  const out = mkdtempSync(join(tmpdir(), 'tg-www-'))
  try {
    copyWeb(ROOT, out)
    for (const name of WEB_ENTRIES) assert.ok(existsSync(join(out, name)), name + ' がない')
    const html = readFileSync(join(out, 'index.html'), 'utf8')
    const local = refsOf(html).filter(r => !/^[a-z]+:/i.test(r))
    assert.ok(local.length >= 10, '読み込み先が少なすぎる（検査が効いていない可能性）: ' + local.length)
    for (const ref of local) assert.ok(existsSync(join(out, ref)), ref + ' が www/ にない')
  } finally {
    rmSync(out, { recursive: true, force: true })
  }
})

test('オフライン：index.html は外部のスクリプト・CSS を読み込まない', () => {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8')
  const external = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="(https?:[^"]+)"/g)].map(m => m[1])
  assert.deepEqual(external, [])
})

test('同梱：写し元が欠けていたら www/ を作らずに止まる', () => {
  const root = mkdtempSync(join(tmpdir(), 'tg-src-'))
  try {
    writeFileSync(join(root, 'index.html'), '<!doctype html>')
    assert.throws(() => copyWeb(root, join(root, 'www')), /写し元が見つかりません/)
    assert.equal(existsSync(join(root, 'www')), false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('設定：Capacitor は www/ を同梱し、Web版の配信はアプリ用ファイルを含めない', () => {
  const cap = JSON.parse(readFileSync(join(ROOT, 'capacitor.config.json'), 'utf8'))
  assert.equal(cap.webDir, 'www')
  assert.equal(cap.appId, 'com.mstng.toshigatari')
  const ignore = readFileSync(join(ROOT, '.vercelignore'), 'utf8').split('\n').map(s => s.trim())
  for (const entry of ['package.json', 'package-lock.json', 'ios/', 'node_modules/']) {
    assert.ok(ignore.includes(entry), '.vercelignore に ' + entry + ' がない')
  }
})
