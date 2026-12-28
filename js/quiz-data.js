/* 年当てクイズの問題データ。
   1問 = { id, year（正解の年）, text（問題文）, source:[出典の名前, URL] }。
   ここに問題を足すだけで出題に加わる（画面のコードは変えなくてよい）。
   - 全年代コース：1950〜2020年代の8年代すべてに1問以上あれば遊べる
   - 年代指定コース：期間内に「正解の年」が5種類以上ある期間だけ選べる
   - 形が壊れた問題（出典なし・重複など）は js/core.js の validateQuestions が出題から外す

   使わないもの：プロ野球の記録・今年の漢字・日本レコード大賞などの一覧から作った問題
   （二次利用の条件を確認中のため。公開前レビュー 2026-12-28 による）。

   1950年代〜2020年代の各5問・計40問（2026-12-29）。最初の8問（公開前レビューの代替問題案）を含む。 */
window.TG_QUIZ = [
  // 1950年代
  { id: "1951-san-francisco-peace", year: 1951, text: "日本がサンフランシスコ平和条約に署名したのは？",
    source: ["外務省", "https://www.mofa.go.jp/mofaj/ms/da/page24_001795.html"] },
  { id: "1953-nhk-television", year: 1953, text: "NHKが東京でテレビの本放送を始めたのは？",
    source: ["国立公文書館", "https://www.archives.go.jp/ayumi/kobetsu/s28_1953_01.html"] },
  { id: "1955-tr-55", year: 1955, text: "ソニーの最初のトランジスタラジオ「TR-55」が発売されたのは？",
    source: ["ソニー", "https://www.sony.com/ja/SonyInfo/CorporateInfo/History/capsule/01/"] },
  { id: "1956-un", year: 1956, text: "日本が国際連合に加盟したのは？",
    source: ["外務省", "https://www.mofa.go.jp/mofaj/fp/unp_a/page22_001254.html"] },
  { id: "1958-tokyo-tower", year: 1958, text: "東京タワーが開業したのは？",
    source: ["東京タワー", "https://gallery.tokyotower.co.jp/65th_anniversary.html"] },

  // 1960年代
  { id: "1964-tokaido-shinkansen", year: 1964, text: "東京と新大阪を結ぶ東海道新幹線が開業したのは？",
    source: ["国土交通省", "https://www.mlit.go.jp/hakusyo/mlit/h27/hakusho/h28/html/n1121000.html"] },
  { id: "1966-beatles-budokan", year: 1966, text: "ビートルズが来日し、日本武道館で公演したのは？",
    source: ["ユニバーサル ミュージック", "https://www.universal-music.co.jp/paul-mccartney/news/2014-05-10_news/"] },
  { id: "1967-kita-senri-gates", year: 1967, text: "阪急の北千里駅に自動改札機が導入されたのは？",
    source: ["阪急電鉄", "https://www.hankyu.co.jp/story/report/kaisatsu-koushin.html"] },
  { id: "1968-kasumigaseki-building", year: 1968, text: "東京の霞が関ビルディングが竣工したのは？",
    source: ["三井不動産", "https://www.mitsuifudosan.co.jp/corporate/news/2018/0411/"] },
  { id: "1969-apollo-11", year: 1969, text: "アポロ11号の宇宙飛行士が月面に降り立ったのは？",
    source: ["NASA", "https://www.nasa.gov/missions/apollo/apollo-11/apollo-11-mission-overview/"] },

  // 1970年代
  { id: "1970-suita-expo", year: 1970, text: "大阪府吹田市の千里丘陵で日本万国博覧会が開幕したのは？",
    source: ["万博記念公園", "https://www.expo70-park.jp/cause/expo/"] },
  { id: "1971-cup-noodle", year: 1971, text: "日清食品が「カップヌードル」を日本で発売したのは？",
    source: ["日清食品グループ", "https://www.nissin.com/jp/company/about/nissinfoods/history/"] },
  { id: "1972-okinawa", year: 1972, text: "沖縄が日本に復帰したのは？",
    source: ["国立公文書館", "https://www.archives.go.jp/ayumi/kobetsu/s47_1972_02.html"] },
  { id: "1974-seven-eleven-toyosu", year: 1974, text: "セブン‐イレブンの国内第1号店が東京・豊洲にオープンしたのは？",
    source: ["セブン‐イレブン・ジャパン", "https://www.sej.co.jp/company/news_release/news/2023/202304201030.html"] },
  { id: "1979-walkman", year: 1979, text: "カセットテープを持ち歩いて聴ける、初代ウォークマン「TPS-L2」が発売されたのは？",
    source: ["ソニー", "https://www.sony.com/ja/SonyInfo/CorporateInfo/History/sonyhistory-e.html"] },

  // 1980年代
  { id: "1982-cdp-101", year: 1982, text: "ソニーのCDプレーヤー「CDP-101」が発売されたのは？",
    source: ["ソニー", "https://www.sony.com/ja/SonyInfo/CorporateInfo/History/company/"] },
  { id: "1983-tokyo-disneyland", year: 1983, text: "千葉県浦安市に東京ディズニーランドがオープンしたのは？",
    source: ["オリエンタルランド", "https://www.olc.co.jp/ja/facility/history.html"] },
  { id: "1985-super-mario-bros", year: 1985, text: "ファミリーコンピュータ用の「スーパーマリオブラザーズ」が日本で発売されたのは？",
    source: ["任天堂", "https://www.nintendo.com/jp/famicom/software/smb1/index.html"] },
  { id: "1988-seikan-tunnel", year: 1988, text: "青函トンネルを通るJR津軽海峡線が開業したのは？",
    source: ["国土交通省", "https://www.mlit.go.jp/page/kanbo01_hy_008948.html"] },
  { id: "1989-heisei", year: 1989, text: "元号が昭和から平成に変わったのは？",
    source: ["国立公文書館", "https://www.archives.go.jp/naj_news/16/anohi.html"] },

  // 1990年代
  { id: "1992-nozomi", year: 1992, text: "東海道新幹線で「のぞみ」の運転が始まったのは？",
    source: ["JR東海", "https://jr-central.co.jp/news/release/_pdf/000013152.pdf#page=2"] },
  { id: "1993-j-league", year: 1993, text: "国立競技場でヴェルディ川崎と横浜マリノスが対戦し、Jリーグが開幕したのは？",
    source: ["Jリーグ", "https://www.jleague.jp/news/article/25158/?mode=pc"] },
  { id: "1994-kansai-airport", year: 1994, text: "大阪湾の人工島に造られた関西国際空港が開港したのは？",
    source: ["関西エアポート", "https://rs.kansai-airports.co.jp/business/advertising/airport_kix.pdf#page=3"] },
  { id: "1996-pokemon-red-green", year: 1996, text: "ゲームボーイ用の「ポケットモンスター 赤・緑」が日本で発売されたのは？",
    source: ["株式会社ポケモン", "https://www.pokemon.co.jp/game/other/gb-rg/"] },
  { id: "1998-nagano", year: 1998, text: "長野で冬季オリンピックが開かれたのは？",
    source: ["スポーツ庁", "https://www.mext.go.jp/sports/b_menu/sports/mcatetop08/list/jsa_00065.html"] },

  // 2000年代
  { id: "2001-suica", year: 2001, text: "JR東日本がICカード「Suica」のサービスを始めたのは？",
    source: ["JR東日本", "https://www.jreast.co.jp/press/2001_1/20010904/index.html"] },
  { id: "2002-japan-korea-world-cup", year: 2002, text: "日本と韓国がサッカーのFIFAワールドカップを共同開催したのは？",
    source: ["日本サッカー協会", "https://jfa.jp/samuraiblue/worldcup_history/2002/"] },
  { id: "2004-nintendo-ds", year: 2004, text: "2つの画面を備えた携帯ゲーム機「ニンテンドーDS」が日本で発売されたのは？",
    source: ["任天堂", "https://www.nintendo.co.jp/corporate/release/2004/040921a.html"] },
  { id: "2005-centrair", year: 2005, text: "愛知県の中部国際空港が開港したのは？",
    source: ["国土交通省", "https://www.mlit.go.jp/policy/shingikai/content/001623073.pdf#page=5"] },
  { id: "2007-pasmo", year: 2007, text: "首都圏の電車・バスで使えるICカード「PASMO」のサービスが始まったのは？",
    source: ["パスモ", "https://www.pasmo.co.jp/corporate/history/"] },

  // 2010年代
  { id: "2010-hayabusa-return", year: 2010, text: "小惑星イトカワを調べた探査機「はやぶさ」が地球に帰還したのは？",
    source: ["JAXA 宇宙科学研究所", "https://www.isas.jaxa.jp/j/enterp/missions/hayabusa/index.shtml"] },
  { id: "2012-tokyo-skytree", year: 2012, text: "東京スカイツリータウンがグランドオープンしたのは？",
    source: ["東京スカイツリー", "https://www.tokyo-skytree.jp/press/upload/120522.pdf#page=1"] },
  { id: "2013-fujisan-unesco", year: 2013, text: "富士山が信仰の対象と芸術の源泉として世界文化遺産に登録されたのは？",
    source: ["ユネスコ世界遺産センター", "https://whc.unesco.org/en/list/1418/"] },
  { id: "2016-hokkaido-shinkansen", year: 2016, text: "北海道新幹線が新青森から新函館北斗まで開業したのは？",
    source: ["鉄道・運輸機構", "https://www.jrtt.go.jp/construction/achievement/hokkaido1.html"] },
  { id: "2019-rugby-world-cup", year: 2019, text: "日本が初めてラグビーワールドカップを開催したのは？",
    source: ["日本ラグビーフットボール協会", "https://www.rugby-japan.jp/tournament/6001/"] },

  // 2020年代
  { id: "2021-tokyo-summer-olympics", year: 2021, text: "延期された東京夏季オリンピックの開会式が実際に行われたのは？",
    source: ["日本オリンピック委員会", "https://www.joc.or.jp/about/activity/pdf/2021_2023.pdf#page=6"] },
  { id: "2022-ghibli-park", year: 2022, text: "愛知県のジブリパークで「ジブリの大倉庫」を含む最初の3エリアが開園したのは？",
    source: ["愛知県", "https://www.pref.aichi.jp/press-release/ghibliparkticket0720.html"] },
  { id: "2023-wbc-third-title", year: 2023, text: "侍ジャパンが決勝でアメリカに勝ち、WBCで3度目の優勝を果たしたのは？",
    source: ["野球日本代表 侍ジャパン", "https://www.japan-baseball.jp/jp/news/press/20230322_1.html"] },
  { id: "2024-new-banknotes", year: 2024, text: "令和に入って初めて、一万円・五千円・千円の新しい紙幣が一斉に発行されたのは？",
    source: ["財務省", "https://www.mof.go.jp/policy/currency/bill/231212.html"] },
  { id: "2025-osaka-kansai-expo", year: 2025, text: "大阪の夢洲で大阪・関西万博が開幕したのは？",
    source: ["大阪・関西万博公式サイト", "https://www.expo2025.or.jp/overview/"] },
];
