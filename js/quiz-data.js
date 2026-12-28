/* 年当てクイズの問題データ。
   1問 = { id, year（正解の年）, text（問題文）, source:[出典の名前, URL] }。
   ここに問題を足すだけで出題に加わる（画面のコードは変えなくてよい）。
   - 全年代コース：1950〜2020年代の8年代すべてに1問以上あれば遊べる
   - 年代指定コース：期間内に「正解の年」が5種類以上ある期間だけ選べる
   - 形が壊れた問題（出典なし・重複など）は js/core.js の validateQuestions が出題から外す

   使わないもの：プロ野球の記録・今年の漢字・日本レコード大賞などの一覧から作った問題
   （二次利用の条件を確認中のため。公開前レビュー 2026-12-28 による）。

   いまの8問は公開前レビューの「代替問題案」で、動作確認用。
   公開用には出典を確かめた問題を各年代5問、計40問を目安に足す。 */
window.TG_QUIZ = [
  { id: "1956-un", year: 1956, text: "日本が国際連合に加盟したのは？",
    source: ["外務省", "https://www.mofa.go.jp/mofaj/fp/unp_a/page22_001254.html"] },
  { id: "1964-tokaido-shinkansen", year: 1964, text: "東京と新大阪を結ぶ東海道新幹線が開業したのは？",
    source: ["国土交通省", "https://www.mlit.go.jp/hakusyo/mlit/h27/hakusho/h28/html/n1121000.html"] },
  { id: "1972-okinawa", year: 1972, text: "沖縄が日本に復帰したのは？",
    source: ["国立公文書館", "https://www.archives.go.jp/ayumi/kobetsu/s47_1972_02.html"] },
  { id: "1989-heisei", year: 1989, text: "元号が昭和から平成に変わったのは？",
    source: ["国立公文書館", "https://www.archives.go.jp/naj_news/16/anohi.html"] },
  { id: "1998-nagano", year: 1998, text: "長野で冬季オリンピックが開かれたのは？",
    source: ["スポーツ庁", "https://www.mext.go.jp/sports/b_menu/sports/mcatetop08/list/jsa_00065.html"] },
  { id: "2005-centrair", year: 2005, text: "愛知県の中部国際空港が開港したのは？",
    source: ["国土交通省", "https://www.mlit.go.jp/policy/shingikai/content/001623073.pdf#page=5"] },
  { id: "2016-hokkaido-shinkansen", year: 2016, text: "北海道新幹線が新青森から新函館北斗まで開業したのは？",
    source: ["鉄道・運輸機構", "https://www.jrtt.go.jp/construction/achievement/hokkaido1.html"] },
  { id: "2024-new-banknotes", year: 2024, text: "令和に入って初めて、一万円・五千円・千円の新しい紙幣が一斉に発行されたのは？",
    source: ["財務省", "https://www.mof.go.jp/policy/currency/bill/231212.html"] },
];
