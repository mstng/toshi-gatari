/* 年表データ（data/y*.js が window.NENDAI に入れたもの）を、v4 の画面が読む形に渡すファイル。
   v4 の app.js / extras.js は `years` `refInfo` `sources` をグローバルに参照する。
   年表の正本は data/y*.js のまま変えないため、ここでは詰め替えるだけにする。 */

// 画面が読む年表。キーは年の文字列（"1998"）で、値は14分野の配列
const years = Object.assign({}, window.NENDAI);

// v4 では外部の記録（NPB・今年の漢字・レコード大賞）を足していた。
// 使用条件を確認中のため今回は載せない。空にしておけば、追加記録の表示・出典リンクは出ない
const refInfo = {};
const sources = {};

/* 旧バージョンの生まれ年を引き継ぐ。
   旧版は "toshigatari.birth" に年の文字列を保存していた。v4 の画面は "tg.birth" を読むので、
   新しい側が空のときだけ写す（新しい側で消した設定を、旧データで復活させないため） */
(function migrateBirth() {
  try {
    const OLD_KEY = "toshigatari.birth", NEW_KEY = "tg.birth";
    const old = Number(localStorage.getItem(OLD_KEY));
    if (localStorage.getItem(NEW_KEY) === null && Number.isInteger(old) && old >= 1900 && old <= 2026) {
      localStorage.setItem(NEW_KEY, JSON.stringify(old));
    }
    localStorage.removeItem(OLD_KEY);
  } catch (e) {
    // プライベートモードなどで保存領域が使えない場合は、引き継がずにそのまま動かす
  }
})();
