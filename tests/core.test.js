/* js/core.js のテスト。実行：node --test tests/core.test.js
   早生まれの境界、クイズの4択の形、問題が足りないときに止まらないこと、を固定する。 */
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const core = require("../js/core.js");

/* quiz-data.js はブラウザ用（window.TG_QUIZ に入れる）なので、仮の window で読む */
function loadQuestions() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/quiz-data.js"), "utf8"), sandbox);
  return sandbox.window.TG_QUIZ;
}

/* 再現できる乱数（線形合同法）。同じ seed なら同じ出題になる */
function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const inRange = y => y >= 1950 && y <= 2026;

test("早生まれでない（4月2日〜12月31日）：2000年生まれの小1の春は2007年", () => {
  const [elementary, junior, high, after] = core.schoolYears(2000, false, inRange);
  assert.equal(elementary.years[0].year, 2007);
  assert.equal(elementary.years[0].grade, "小学1年生");
  assert.equal(junior.years[0].year, 2013);
  assert.equal(high.years[2].year, 2018);
  assert.equal(after.years.at(-1).year, 2022);
});

test("早生まれ（1月1日〜4月1日）：2000年生まれの小1の春は2006年", () => {
  const [elementary] = core.schoolYears(2000, true, inRange);
  assert.equal(elementary.years[0].year, 2006);
  assert.equal(elementary.years.length, 6);
});

test("収録外の年は出さない（2015年生まれは中学の途中から先が無い）", () => {
  const [elementary, junior, high] = core.schoolYears(2015, false, inRange);
  // 小学校は 2022〜2027 年。2027 は収録外なので 5件
  assert.equal(elementary.years.length, 5);
  assert.ok(elementary.years.every(y => inRange(y.year)));
  assert.equal(junior.years.length, 0);
  assert.equal(high.years.length, 0);
});

test("問題データ：40問すべてが検査を通り、8年代に各5問ある", () => {
  const { ok, problems } = core.validateQuestions(loadQuestions());
  assert.deepEqual(problems, []);
  assert.equal(ok.length, 40);
  assert.equal(new Set(ok.map(q => q.year)).size, 40);
  for (const decade of core.DECADES) {
    assert.equal(ok.filter(q => q.year >= decade && q.year < decade + 10).length, 5);
  }
  assert.equal(core.quickPeriods(ok).length, 6);
  assert.ok(core.canAllEras(ok));
});

test("壊れた問題は外れる（出典なし・id重複・範囲外・問題文の重複）", () => {
  const good = { id: "a", year: 1990, text: "問1", source: ["名", "https://example.invalid/"] };
  const { ok, problems } = core.validateQuestions([
    good,
    { ...good },                                   // id 重複
    { ...good, id: "b", source: ["名"] },          // 出典URLなし
    { ...good, id: "c", year: 1949, text: "問2" }, // 範囲外
    { ...good, id: "d" },                          // 問題文の重複
  ]);
  assert.equal(ok.length, 1);
  assert.equal(problems.length, 4);
});

test("全年代8問：10,000回、毎回 8年代から1問ずつ・重複なし・4択に正解が1つ", () => {
  const questions = core.validateQuestions(loadQuestions()).ok;
  const rng = seeded(42);
  for (let n = 0; n < 10000; n++) {
    const deck = core.quizDeck(questions, { allEras: true }, rng);
    assert.equal(deck.length, 8);
    assert.equal(new Set(deck.map(q => Math.floor(q.year / 10))).size, 8, "年代が重複");
    assert.equal(new Set(deck.map(q => q.id)).size, 8, "問題が重複");
    for (const q of deck) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4, "選択肢が重複");
      assert.equal(q.choices.filter(y => y === q.year).length, 1, "正解が1つでない");
      assert.ok(q.choices.every(inRange), "選択肢が収録範囲外");
    }
  }
});

test("端の年（1950・2026）でも4択がそろう", () => {
  const rng = seeded(7);
  for (const y of [1950, 2026]) {
    const c = core.choicesFor(y, rng);
    assert.equal(new Set(c).size, 4);
    assert.ok(c.includes(y));
  }
});

test("問題が足りないとき：年代指定は選べる期間が出ず、出題は null（途中で止まらない）", () => {
  // 本番の問題数が増減しても、不足時の挙動を独立して検証する。
  const questions = [1956, 1964, 1972, 1989].map(year => ({
    id: "fixture-" + year,
    year,
    text: "検証用 " + year,
    source: ["検証用", "https://example.invalid/"],
  }));
  assert.deepEqual(core.quickPeriods(questions), []);
  assert.equal(core.quizDeck(questions, { allEras: false, first: 1950, last: 1979 }), null);
  // すべての年代がそろわないデータでは全年代コースも作れない
  assert.equal(core.quizDeck(questions.slice(0, 3), { allEras: true }), null);
});

test("年代指定5問：同じ年が正解の問題は1プレイに1問だけ", () => {
  const base = { source: ["名", "https://example.invalid/"] };
  const qs = [1990, 1990, 1991, 1992, 1993, 1994].map((year, i) => ({ ...base, id: "q" + i, year, text: "問" + i }));
  const rng = seeded(3);
  for (let n = 0; n < 500; n++) {
    const deck = core.quizDeck(qs, { allEras: false, first: 1990, last: 1999 }, rng);
    assert.equal(deck.length, 5);
    assert.equal(new Set(deck.map(q => q.year)).size, 5);
  }
});

/* 年表データの形。v4 の画面は、どの年でも14分野すべてに1件以上ある前提で描くため、欠けると画面が落ちる */
test("年表データ：1950〜2026年の77年すべてに14分野がそろい、空の項目がない", () => {
  const sandbox = { window: {} };
  for (const file of fs.readdirSync(path.join(__dirname, "../data")).filter(f => f.endsWith(".js"))) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../data", file), "utf8"), sandbox);
  }
  const data = sandbox.window.NENDAI;
  const KEYS = ["music", "movie", "drama", "anime", "book", "game", "cm", "word", "goods", "fashion", "food", "sports", "price", "news"];
  assert.equal(Object.keys(data).length, core.MAX_YEAR - core.MIN_YEAR + 1);
  for (let y = core.MIN_YEAR; y <= core.MAX_YEAR; y++) {
    assert.ok(data[y], `${y}年がない`);
    for (const k of KEYS) {
      assert.ok(Array.isArray(data[y][k]) && data[y][k].length > 0, `${y}年の ${k} が空`);
      for (const item of data[y][k]) assert.ok(typeof item === "string" && item.trim(), `${y}年の ${k} に空の項目`);
    }
  }
});
