// Web版の画面ファイルを www/ に写す。iPhone版（Capacitor）はこの www/ をアプリに同梱する。
// なぜ写すのか：Web版はリポジトリ直下をそのまま配信している。直下を Capacitor に渡すと
// node_modules や ios/ まで同梱されてしまうので、画面に必要なものだけを別の場所に集める。
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// 同梱するファイル・フォルダ（Web版の画面・年表・クイズに必要なもの）
export const WEB_ENTRIES = ['index.html', 'privacy.html', 'css', 'js', 'data']

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** root の WEB_ENTRIES を outDir に写す。前回の写しは消してから作り直す */
export function copyWeb(root = ROOT, outDir = join(root, 'www')) {
  // 写し元が欠けていたら、半端な www/ を作らずに止める
  const missing = WEB_ENTRIES.filter(name => !existsSync(join(root, name)))
  if (missing.length) throw new Error('写し元が見つかりません: ' + missing.join(', '))

  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  for (const name of WEB_ENTRIES) {
    cpSync(join(root, name), join(outDir, name), { recursive: true })
  }
  return outDir
}

// コマンドとして実行されたときだけ写す（テストから import したときは写さない）
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = copyWeb()
  console.log('www/ に写しました: ' + out)
}
