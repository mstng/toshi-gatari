/* トシガタリの「画面に依存しない処理」をまとめたファイル。
   学生時代の年の計算と、クイズの出題の組み立てを担当する。
   ブラウザでは window.TGCore、Node（テスト）では module.exports から使う。
   画面のコードから切り離しておくのは、境界の条件（早生まれ・問題不足）をテストで固定するため。 */
(function (root) {
  "use strict";

  const MIN_YEAR = 1950, MAX_YEAR = 2026;
  const DECADES = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
  const CHOICES = 4;          // 4択
  const ALL_ERAS = 8;         // 全年代コースは各年代1問 × 8
  const QUICK = 5;            // 年代指定コースは5問

  /* ===== 学生時代 =====
     日本の標準的な進級（4月入学）を前提にする。
     早生まれ（1月1日〜4月1日生まれ）は同じ生まれ年の人より1学年上になるので、
     基準年を1年前にずらす。各学年は「その学年の4月がある年」で表す。 */
  const STAGES = [
    { key: "elementary", label: "小学校", offset: 7, length: 6, grade: i => `小学${i + 1}年生` },
    { key: "junior",     label: "中学校", offset: 13, length: 3, grade: i => `中学${i + 1}年生` },
    { key: "high",       label: "高校",   offset: 16, length: 3, grade: i => `高校${i + 1}年生` },
    { key: "after",      label: "18歳〜", offset: 19, length: 4, grade: i => `${18 + i}歳の春` },
  ];

  /* 生まれ年と早生まれから、学年ごとの年の一覧を返す。
     hasYear(y) が false の年（収録外）は除く。 */
  function schoolYears(birth, early, hasYear) {
    const base = birth - (early ? 1 : 0);
    return STAGES.map(stage => ({
      key: stage.key,
      label: stage.label,
      years: Array.from({ length: stage.length }, (_, i) => ({
        year: base + stage.offset + i,
        grade: stage.grade(i),
      })).filter(item => hasYear(item.year)),
    }));
  }

  /* ===== クイズの問題データの検査 =====
     問題は quiz-data.js に { id, year, text, source:[名前, URL] } で並べる。
     画面のコードを変えずに問題を足せるよう、読み込み時にここで形を確かめ、
     壊れた問題は出題から外す（外した理由は配列で返し、開発時に気づけるようにする）。 */
  function validateQuestions(list) {
    const ok = [], problems = [], ids = new Set(), texts = new Set();
    for (const q of list || []) {
      const why = [];
      if (!q || typeof q.id !== "string" || !q.id) why.push("id がない");
      else if (ids.has(q.id)) why.push("id が重複");
      if (!Number.isInteger(q && q.year) || q.year < MIN_YEAR || q.year > MAX_YEAR) why.push("year が収録範囲外");
      if (!q || typeof q.text !== "string" || !q.text.trim()) why.push("問題文がない");
      else if (texts.has(q.text.trim())) why.push("問題文が重複");
      if (!q || !Array.isArray(q.source) || !q.source[0] || !/^https:\/\//.test(q.source[1] || "")) why.push("出典がない");
      if (why.length) { problems.push({ id: q && q.id, why }); continue; }
      ids.add(q.id); texts.add(q.text.trim()); ok.push(q);
    }
    return { ok, problems };
  }

  const decadeOf = y => Math.floor(y / 10) * 10;

  /* 年代指定コースで選べる期間。5問を重複なしで作れる期間だけを返す。
     問題を足すと、選べる期間が自動で増える。 */
  const PERIODS = [[1950, 2026], [1950, 1979], [1980, 1999], [1990, 2026], [2000, 2019], [2010, 2026]];
  function quickPeriods(questions, extra) {
    const list = extra ? PERIODS.concat([extra]) : PERIODS;
    return list.filter(([a, b]) => distinctYears(questions, a, b) >= QUICK);
  }

  /* 期間内の「正解の年」が何種類あるか。同じ年が正解の問題は1プレイに1問しか出さないので、問題数ではなく年の数で数える */
  const distinctYears = (questions, a, b) => new Set(questions.filter(q => q.year >= a && q.year <= b).map(q => q.year)).size;

  /* 全年代コースが成り立つか（8年代すべてに1問以上あるか） */
  const canAllEras = questions => DECADES.every(d => questions.some(q => decadeOf(q.year) === d));

  /* 配列をシャッフルした新しい配列を返す。rng は 0以上1未満を返す関数（テストで固定できる） */
  function shuffled(array, rng) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* 正解の年と、重複しない誤答3つから4択を作る。
     誤答は正解の前後6年から優先して選ぶ（遠すぎる年は消去法で当たってしまうため）。
     近くで足りなければ範囲を広げるので、端の年でも必ず4つそろう。 */
  function choicesFor(answer, rng, first = MIN_YEAR, last = MAX_YEAR) {
    const pool = [];
    for (let y = first; y <= last; y++) if (y !== answer) pool.push(y);
    const near = shuffled(pool.filter(y => Math.abs(y - answer) <= 6), rng);
    const far = shuffled(pool.filter(y => Math.abs(y - answer) > 6), rng);
    return [answer, ...near.concat(far).slice(0, CHOICES - 1)].sort((a, b) => a - b);
  }

  /* 出題の山を作る。
     - allEras: 1950〜2020年代から各1問、順番はシャッフル
     - それ以外: 指定期間から5問（同じ問題は出さない）
     作れない条件のときは null を返し、画面側でコースを選べなくする（途中で止まらないように）。 */
  function quizDeck(questions, { allEras = true, first = MIN_YEAR, last = MAX_YEAR } = {}, rng = Math.random) {
    let picked;
    if (allEras) {
      if (!canAllEras(questions)) return null;
      picked = shuffled(DECADES, rng).map(d => shuffled(questions.filter(q => decadeOf(q.year) === d), rng)[0]);
    } else {
      if (distinctYears(questions, first, last) < QUICK) return null;
      const usedYears = new Set();
      picked = shuffled(questions.filter(q => q.year >= first && q.year <= last), rng)
        .filter(q => !usedYears.has(q.year) && usedYears.add(q.year))
        .slice(0, QUICK);
    }
    return picked.map(q => ({ ...q, choices: choicesFor(q.year, rng) }));
  }

  const api = { MIN_YEAR, MAX_YEAR, DECADES, STAGES, ALL_ERAS, QUICK, schoolYears, validateQuestions, quickPeriods, canAllEras, choicesFor, quizDeck, shuffled };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TGCore = api;
})(this);
