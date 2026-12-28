/* トシガタリの追加機能（青春時代・思い出カード・年当てクイズ）の画面部分。
   index.html の本体スクリプトのあとに読み込み、本体の DATA / CATEGORIES / toWareki / go / current を使う。
   計算は js/core.js（TGCore）、問題は js/quiz-data.js（TG_QUIZ）に分けてある。
   年表の画面には手を入れず、ダイアログ1枚の中で3機能を切り替える作り。 */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const core = window.TGCore;
  const KEY_BIRTH = "toshigatari.birth", KEY_EARLY = "toshigatari.early";

  /* ===== 保存まわり（プライベートモードなどで失敗しても画面は動かす） ===== */
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function save(key, value) {
    try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); return true; }
    catch (e) { return false; }
  }
  const savedBirth = () => { const b = parseInt($("birth").value, 10); return b >= 1900 && b <= core.MAX_YEAR ? b : null; };
  const savedEarly = () => load(KEY_EARLY) === "1";

  /* 生まれ年を変えたら、早生まれの設定は前の生まれ年のものなので消す */
  $("birth").addEventListener("input", () => save(KEY_EARLY, null));

  /* ===== 小さな DOM ヘルパー =====
     データの文字列は textContent で入れる（innerHTML に混ぜない）。 */
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v === true) node.setAttribute(k, "");
      else if (v !== false && v != null) node.setAttribute(k, v);
    }
    for (const c of children.flat()) if (c != null) node.append(c);
    return node;
  }
  const label = key => CATEGORIES.find(c => c.key === key).label;
  const firstItem = (y, key) => (DATA[y] && DATA[y][key] && DATA[y][key][0]) || "";

  /* ===== ダイアログ ===== */
  const sheet = $("sheet");
  function openSheet(title, ...body) {
    $("sheetTitle").textContent = title;
    // 配列（deck.map の結果など）が混ざっても1段平らにし、null は飛ばす
    $("sheetBody").replaceChildren(...body.flat().filter(node => node != null));
    if (!sheet.open) sheet.showModal();
    $("sheetBody").scrollTop = 0;
  }
  $("sheetClose").onclick = () => sheet.close();
  // 枠の外（背景）をタップしたら閉じる
  sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
  function openYear(y) { sheet.close(); go(y); window.scrollTo(0, 0); }

  /* 年の選択肢 */
  function yearSelect(id, selected, first = 1900) {
    const s = el("select", { id, class: "pick" });
    for (let y = core.MAX_YEAR; y >= first; y--) s.append(el("option", { value: y, selected: y === selected }, `${y}年`));
    return s;
  }

  /* =================================================================
     1. 青春時代：生まれ年と早生まれから、学年ごとの年の流行を並べる
     ================================================================= */
  // 学校段階ごとに、音楽と並べて見せる分野（その年頃に触れやすいもの）
  const STAGE_PAIR = { elementary: "game", junior: "anime", high: "drama", after: "movie" };

  function youthPanel(stageIndex = 2, birth = savedBirth() || 1990, early = savedBirth() ? savedEarly() : false) {
    const pick = yearSelect("youthBirth", birth);
    const earlyBox = el("input", { type: "checkbox", id: "youthEarly", checked: early });
    const saveBtn = el("button", { class: "plain", type: "button" }, "生まれ年として保存する");
    const note = el("p", { class: "note" });
    const tabs = el("div", { class: "tabs", role: "group", "aria-label": "学校段階" });
    const list = el("div", { class: "school" });

    function show() {
      const b = +pick.value, e = earlyBox.checked;
      const stages = core.schoolYears(b, e, y => !!DATA[y]);
      if (!stages[stageIndex].years.length) stageIndex = [2, 1, 0, 3].find(i => stages[i].years.length) ?? stageIndex;
      const same = savedBirth() === b && savedEarly() === e;
      saveBtn.hidden = same;
      note.textContent = (same ? "" : "選んだ生まれ年でプレビューしています。") +
        "4月入学を前提に、各学年の4月がある年の流行を表示します。";
      tabs.replaceChildren(...stages.map((s, i) => el("button", {
        type: "button", "aria-pressed": String(i === stageIndex), disabled: !s.years.length,
        onclick: () => { stageIndex = i; show(); },
      }, s.label)));
      const stage = stages[stageIndex];
      list.replaceChildren(...(stage.years.length ? stage.years.map(({ year, grade }) => el("div", { class: "schoolRow" },
        el("button", { type: "button", class: "schoolYear", onclick: () => openYear(year) },
          el("strong", {}, String(year)), el("small", {}, grade)),
        el("div", { class: "schoolText" },
          el("span", {}, `${label("music")}　`, firstItem(year, "music")),
          el("span", {}, `${label(STAGE_PAIR[stage.key])}　`, firstItem(year, STAGE_PAIR[stage.key]))),
        el("div", { class: "rowActions" },
          el("button", { type: "button", onclick: () => openYear(year) }, "この年を見る"),
          el("button", { type: "button", onclick: () => cardPanel(year, b, () => youthPanel(stageIndex, b, e)) }, "カードにする"))
      )) : [el("p", { class: "note" }, "この生まれ年の学生時代は、収録期間（1950〜2026年）の外です。")]));
    }

    saveBtn.onclick = () => {
      $("birth").value = pick.value;
      const ok = save(KEY_BIRTH, pick.value) && save(KEY_EARLY, earlyBox.checked ? "1" : "0");
      go(current);
      show();
      note.textContent = ok ? "このブラウザに保存しました。" : "保存できませんでした。この画面では引き続き確認できます。";
    };
    pick.onchange = earlyBox.onchange = show;

    openSheet("青春時代",
      el("div", { class: "row" }, el("label", { for: "youthBirth" }, "生まれ年"), pick),
      el("label", { class: "check" }, earlyBox, "早生まれ（1月1日〜4月1日生まれ）"),
      saveBtn, note, tabs, list);
    show();
  }

  /* =================================================================
     2. 思い出カード：その年の4項目を選んで、1080×1350 の画像にする
     ================================================================= */
  const CARD_W = 1080, CARD_H = 1350;
  const CARD_DEFAULT = ["music", "drama", "game", "word"];   // 初期の4分野（各分野の先頭の項目）
  const FONT = '"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif';

  /* 指定の幅に収まるように、1文字ずつ折り返す（日本語は単語の区切りが無いため） */
  function wrap(ctx, text, width) {
    const lines = [""];
    for (const ch of text) {
      if (ctx.measureText(lines.at(-1) + ch).width > width) lines.push("");
      lines[lines.length - 1] += ch;
    }
    return lines;
  }

  function drawCard(y, items, age) {
    const canvas = el("canvas", { width: CARD_W, height: CARD_H });
    const c = canvas.getContext("2d");
    const accent = ERA_COLORS[eraOf(y)];
    const text = (s, x, base, size, weight, color) => { c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.fillText(s, x, base); };
    // 背景は今の画面と同じ暗色。年代の色を上端の帯と大きな西暦に使う
    c.fillStyle = "#0d0d10"; c.fillRect(0, 0, CARD_W, CARD_H);
    const band = c.createLinearGradient(0, 0, CARD_W, 0);
    band.addColorStop(0, accent); band.addColorStop(.75, "transparent");
    c.fillStyle = band; c.fillRect(0, 0, CARD_W, 10);
    text("トシガタリ", 72, 118, 40, 900, accent);
    text(toWareki(y), 72, 196, 36, 500, "#9297a5");
    text(String(y), 64, 372, 190, 900, accent);
    text("年", 72 + c.measureText(String(y)).width + 4, 362, 56, 700, accent);
    if (age !== null) text(age === 0 ? "生まれた年" : `${age}歳になる年`, 74, 448, 40, 700, "#eceef2");
    // 4項目を並べる。長い項目は文字を小さくして2行に収める
    items.forEach(([key, index], i) => {
      const top = 500 + i * 180;
      c.fillStyle = "#17171c"; c.beginPath(); c.roundRect(56, top, CARD_W - 112, 160, 22); c.fill();
      text(label(key), 92, top + 50, 28, 700, accent);
      let size = 44, lines;
      do { c.font = `700 ${size}px ${FONT}`; lines = wrap(c, DATA[y][key][index], CARD_W - 184); } while (lines.length > 2 && --size > 22);
      lines.slice(0, 2).forEach((line, n) => text(line, 92, top + 100 + n * (size + 8) - (lines.length > 1 ? 10 : -6), size, 700, "#eceef2"));
    });
    text("あの年、なにが流行ってた？", 72, 1290, 34, 700, "#9297a5");
    return canvas;
  }

  function cardPanel(y, birth = savedBirth(), back = null) {
    const items = CARD_DEFAULT.map(k => [k, 0]);
    const canAge = birth !== null && birth <= y;
    const ageBox = el("input", { type: "checkbox", id: "cardAge" });     // 年齢は初期オフ
    const img = el("img", { class: "cardImage", alt: `${y}年の思い出カード`, width: CARD_W, height: CARD_H });
    const name = `Toshigatari-${y}.png`;
    const saveLink = el("a", { class: "plain", download: name }, "画像を保存");
    const shareBtn = el("button", { class: "primary", type: "button", hidden: true }, "共有する");
    const status = el("p", { class: "note", role: "status" }, "画像を作っています…");
    let file = null, url = "";

    function fieldRow(i) {
      const kind = el("select", { class: "pick", "aria-label": `${i + 1}番目の分野` },
        CATEGORIES.filter(cat => DATA[y][cat.key] && DATA[y][cat.key].length)
          .map(cat => el("option", { value: cat.key, selected: cat.key === items[i][0] }, cat.label)));
      const entry = el("select", { class: "pick", "aria-label": `${i + 1}番目の内容` });
      const fill = () => entry.replaceChildren(...DATA[y][items[i][0]].map((v, j) => el("option", { value: j, selected: j === items[i][1] }, v)));
      kind.onchange = () => { items[i] = [kind.value, 0]; fill(); refresh(); };
      entry.onchange = () => { items[i][1] = +entry.value; refresh(); };
      fill();
      return el("div", { class: "fieldRow" }, kind, entry);
    }

    async function refresh() {
      saveLink.removeAttribute("href");
      shareBtn.hidden = true;
      try {
        await document.fonts.load(`700 40px "Zen Kaku Gothic New"`).catch(() => null);   // フォントが届く前に描くと字形が変わるため
        const canvas = drawCard(y, items, canAge && ageBox.checked ? y - birth : null);
        const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
        if (url) URL.revokeObjectURL(url);
        file = new File([blob], name, { type: "image/png" });
        url = URL.createObjectURL(file);
        img.src = url; saveLink.href = url;
        const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
        shareBtn.hidden = !canShare;
        status.textContent = canShare ? "共有先は次の画面で選べます。" : "画像を保存して投稿できます。スマホでは画像の長押しでも保存できます。";
      } catch (e) {
        status.textContent = "このブラウザでは画像を作れませんでした。";
      }
    }
    shareBtn.onclick = async () => {
      if (!file) return;
      try { await navigator.share({ files: [file] }); }
      catch (e) { if (e.name !== "AbortError") status.textContent = "共有できませんでした。画像を保存してお使いください。"; }
    };
    ageBox.onchange = refresh;
    sheet.addEventListener("close", () => { if (url) URL.revokeObjectURL(url); url = ""; }, { once: true });

    openSheet(`思い出カード・${y}年`,
      img,
      el("div", { class: "pair" }, saveLink, shareBtn),
      status,
      canAge ? el("label", { class: "check" }, ageBox, `カードに年齢を入れる（${y - birth}歳）`) : null,
      el("details", { class: "fields" }, el("summary", {}, "載せる4項目を選ぶ"), ...items.map((_, i) => fieldRow(i))),
      back ? el("button", { class: "plain", type: "button", onclick: back }, "青春時代に戻る") : null);
    refresh();
  }

  /* =================================================================
     3. 年当てクイズ：独自の問題データ（TG_QUIZ）から出題する
     ================================================================= */
  const checked = core.validateQuestions(window.TG_QUIZ || []);
  if (checked.problems.length) console.warn("出題から外した問題:", checked.problems);
  const QUESTIONS = checked.ok;
  let quiz = null, course = { allEras: true, period: null };

  /* ヒント：正解の年の流行から、西暦・和暦を含まない最初の項目を選ぶ（答えが書いてあるヒントを避ける） */
  function hintFor(y) {
    const wareki = toWareki(y).replace(/年.*/, "");
    for (const key of ["word", "music", "movie", "drama"]) {
      const v = firstItem(y, key);
      if (v && !v.includes(String(y)) && !v.includes(wareki)) return `その年の${label(key)}　${v}`;
    }
    return "この年のヒントはありません";
  }

  function quizIntro() {
    const birth = savedBirth();
    const youth = birth ? [Math.max(core.MIN_YEAR, birth + 6), Math.min(core.MAX_YEAR, birth + 22)] : null;
    const periods = core.quickPeriods(QUESTIONS, youth && youth[0] <= youth[1] ? youth : null);
    const allOk = core.canAllEras(QUESTIONS);
    if (!allOk) course.allEras = false;
    if (!periods.some(p => String(p) === String(course.period))) course.period = periods[0] || null;
    if (!periods.length) course.allEras = true;

    const allBtn = el("button", { type: "button", disabled: !allOk }, "全年代", el("span", {}, `${core.ALL_ERAS}問`));
    const quickBtn = el("button", { type: "button", disabled: !periods.length }, "年代を選ぶ", el("span", {}, `${core.QUICK}問`));
    const periodPick = el("select", { class: "pick", "aria-label": "出題する年代" },
      periods.map(p => el("option", { value: String(p), selected: String(p) === String(course.period) },
        (youth && String(p) === String(youth) ? "青春時代　" : "") + `${p[0]}〜${p[1]}年`)));
    const allInfo = el("p", { class: "note" }, "1950年代から2020年代まで、各年代から1問ずつ出題します。");
    const quickInfo = el("div", {}, periodPick);
    const sync = () => {
      allBtn.setAttribute("aria-pressed", String(course.allEras));
      quickBtn.setAttribute("aria-pressed", String(!course.allEras));
      allInfo.hidden = !course.allEras; quickInfo.hidden = course.allEras;
    };
    allBtn.onclick = () => { course.allEras = true; sync(); };
    quickBtn.onclick = () => { course.allEras = false; sync(); };
    periodPick.onchange = () => { course.period = periodPick.value.split(",").map(Number); };

    openSheet("年当てクイズ",
      el("div", { class: "banner" }, el("h3", {}, "あれって、何年だっけ？"), el("p", {}, "日本の出来事から、4択で年を当てます。")),
      el("div", { class: "pair", role: "group", "aria-label": "出題コース" }, allBtn, quickBtn),
      allInfo, quickInfo,
      periods.length ? null : el("p", { class: "note" }, "年代を選ぶコースは、問題を準備中です。"),
      el("button", { class: "primary", type: "button", disabled: !allOk && !periods.length, onclick: startQuiz }, "クイズを始める"));
    sync();
  }

  function startQuiz() {
    const [first, last] = course.period || [core.MIN_YEAR, core.MAX_YEAR];
    const deck = core.quizDeck(QUESTIONS, { allEras: course.allEras, first, last });
    if (!deck) { quizIntro(); return; }      // 作れない条件なら、コース選択に戻す（途中で止めない）
    quiz = { deck, position: 0 };
    quizRound();
  }

  function quizRound() {
    const { deck, position } = quiz;
    const score = deck.filter(q => q.choice === q.year).length;
    if (position === deck.length) return quizResult(deck, score);
    const q = deck[position], answered = q.choice != null;
    const hint = el("button", { class: "plain", type: "button", onclick: () => { q.hinted = true; hint.textContent = hintFor(q.year); } },
      q.hinted ? hintFor(q.year) : "ヒントを見る");
    const options = el("div", { class: "options" }, q.choices.map(y => el("button", {
      type: "button", disabled: answered,
      class: answered ? (y === q.year ? "yes" : y === q.choice ? "no" : "") : "",
      onclick: () => { q.choice = y; quizRound(); },
    }, `${answered && y === q.year ? "○ " : answered && y === q.choice ? "× " : ""}${y}年`)));

    openSheet("年当てクイズ",
      el("div", { class: "qtop" }, el("span", {}, `第${position + 1}問 ／ ${deck.length}問`), el("span", {}, `${score}問正解`)),
      el("div", { class: "banner" }, el("h3", {}, q.text)),
      options,
      answered ? el("div", { class: "explain", role: "status" },
        el("b", {}, `${q.choice === q.year ? "正解！" : "正解は"} ${q.year}年（${toWareki(q.year)}）`),
        el("a", { href: q.source[1], target: "_blank", rel: "noopener noreferrer" }, `出典：${q.source[0]}`)) : hint,
      answered ? el("button", { class: "primary", type: "button", onclick: () => { quiz.position++; quizRound(); } },
        position === deck.length - 1 ? "結果を見る" : "次の問題") : null,
      el("button", { class: "plain small", type: "button", onclick: () => { quiz = null; quizIntro(); } }, "コースを選び直す"));
  }

  function quizResult(deck, score) {
    quiz = null;
    openSheet("クイズ結果",
      el("div", { class: "banner" }, el("div", { class: "big" }, `${score} / ${deck.length}`),
        el("p", {}, score === deck.length ? "全問正解！" : score >= deck.length * 0.6 ? "お見事！" : "気になる年を振り返ってみましょう。")),
      el("p", { class: "note" }, "タップすると、その年の流行を見られます。"),
      deck.map(q => el("button", { type: "button", class: "review", onclick: () => openYear(q.year) },
        el("span", { class: q.choice === q.year ? "" : "missed" }, `${q.choice === q.year ? "○" : "×"} ${q.year}年`),
        el("span", {}, q.text, q.choice !== q.year ? el("small", {}, `選んだ年　${q.choice}年`) : null))),
      el("div", { class: "pair" },
        el("button", { class: "plain", type: "button", onclick: quizIntro }, "コースを変える"),
        el("button", { class: "primary", type: "button", onclick: startQuiz }, "もう一度")));
  }

  /* ===== 入口のボタン ===== */
  $("openYouth").onclick = () => youthPanel();
  $("openCard").onclick = () => cardPanel(current);
  $("openQuiz").onclick = () => (quiz ? quizRound() : quizIntro());
})();
