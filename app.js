{
  const $ = (s, r = document) => r.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = "ABCD";
  const view = $("#view");

  /* ---------- what is saved in this browser ---------- */
  const KEY = "pariksha-tutor-1";
  const fresh = () => ({ groups: ["upsc", "ssc", "bank", "assam"], goal: "upsc", applied: {}, own: [], attempts: [], mistakes: [], run: null, last: null, chat: [], draft: "" });
  let store = fresh();
  try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* start fresh */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); $("#saved").textContent = "Your answers and results are saved only in this browser."; }
    catch { $("#saved").textContent = "This browser is not saving data, so your results will be lost when you close the page."; }
  }

  /* ---------- small helpers ---------- */
  const toDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const midnight = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const daysTo = s => Math.round((toDay(s) - midnight()) / 864e5);
  const say = (s, o = { day: "numeric", month: "long", year: "numeric" }) => toDay(s).toLocaleDateString("en-GB", o);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const num = x => x.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  const out = (url, text, cls = "") => `<a href="${esc(url)}" target="_blank" rel="noopener"${cls ? ` class="${cls}"` : ""}>${text}</a>`;
  const clockText = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ":" : "") + String(m).padStart(h ? 2 : 1, "0") + ":" + String(s % 60).padStart(2, "0"); };
  const ten = share => `<span class="ten" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < Math.round(share * 10) ? ' class="on"' : ""}></i>`).join("")}</span>`;

  function sure(text, yes, act) {
    const d = $("#ask");
    $("#ask-text").textContent = text;
    $("#ask-yes").textContent = yes;
    $("#ask-yes").onclick = () => { d.close(); act(); };
    $("#ask-no").onclick = () => d.close();
    d.showModal();
  }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };

  /* ---------- dates ---------- */
  const allDates = () => [...DATES, ...store.own.map(o => ({ ...o, g: "own", what: "Your date", kind: "own", status: "own" }))].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const shown = e => e.g === "own" || store.groups.includes(e.g);
  function calendarLink(e) {
    const flat = s => s.replace(/-/g, ""), end = toDay(e.end || e.date);
    end.setDate(end.getDate() + 1);
    const to = `${end.getFullYear()}${String(end.getMonth() + 1).padStart(2, "0")}${String(end.getDate()).padStart(2, "0")}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.exam + (e.g === "own" ? "" : ": " + e.what))}&dates=${flat(e.date)}/${to}${e.src ? "&details=" + encodeURIComponent("Source: " + e.src) : ""}`;
  }
  function leftText(e) {
    const d = daysTo(e.date);
    if (d > 1) return `${d} days`;
    if (d === 1) return "Tomorrow";
    if (d === 0) return "Today";
    return e.end ? "On now" : "";
  }
  function omr(n) {
    const digits = String(Math.min(n, 999)).padStart(3, "0");
    return `<div><p class="omr-cap" aria-hidden="true">Days left</p><div class="omr" role="img" aria-label="${plural(n, "day")} left">${[...digits].map(d => `<div class="col"><b>${d}</b>${Array.from({ length: 10 }, (_, i) => `<span class="bub${i === +d ? " on" : ""}">${i}</span>`).join("")}</div>`).join("")}</div></div>`;
  }
  const heroText = { open: e => `${e.exam} forms open on ${say(e.date, { day: "numeric", month: "long" })}`, close: e => `Apply for ${e.exam} by ${say(e.date, { day: "numeric", month: "long" })}`, exam: e => `${e.exam} ${e.what.replace(/,.*/, "")} on ${say(e.date, { day: "numeric", month: "long" })}`, own: e => `${e.exam} on ${say(e.date, { day: "numeric", month: "long" })}` };

  function datesView() {
    const list = allDates().filter(shown);
    const coming = list.filter(e => daysTo(e.end || e.date) >= 0), past = list.filter(e => daysTo(e.end || e.date) < 0);
    const next = coming.find(e => daysTo(e.date) >= 0 && heroText[e.kind] && e.status !== "reported" && !store.applied[e.id]);
    const months = {};
    for (const e of coming) (months[say(daysTo(e.date) < 0 ? isoToday() : e.date, { month: "long", year: "numeric" })] ||= []).push(e);
    const old = daysTo(CHECKED_ON) < -30;
    const waiting = WAITING.filter(w => store.groups.includes(w.g));
    return `
      ${next ? `<section class="hero"><div>
        <h1 tabindex="-1">${esc(heroText[next.kind](next))}</h1>
        <p>${say(next.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}. ${next.status === "official" ? "From the official calendar." : "A date you added."}</p>
        <div class="row">${out(calendarLink(next), "Add to Google Calendar", "btn")}${next.src ? out(next.src, "See the official calendar", "btn line") : ""}</div>
      </div>${omr(daysTo(next.date))}</section>` : `<section><h1 tabindex="-1">Exam and form dates</h1><p class="soft">Pick an exam below to see what is coming.</p></section>`}
      <section class="stack">
        <div class="chips" role="group" aria-label="Exams to show">${GROUPS.map(g => `<button class="chip" data-do="group" data-k="g-${g.id}" data-id="${g.id}" aria-pressed="${store.groups.includes(g.id)}"><span class="bub"></span>${g.name}</button>`).join("")}</div>
        <p class="small ${old ? "t-bad" : "soft"}">Dates last checked on ${say(CHECKED_ON)}.${old ? " That is more than a month ago, so check the official site before you rely on them." : " Commissions can change them, so check the source before you apply."}</p>
      </section>
      <div class="split">
        <section aria-label="Coming up">
          ${Object.entries(months).map(([m, es]) => `<div class="month"><h3>${m}</h3><ul class="dates">${es.map(dateRow).join("")}</ul></div>`).join("") || `<p>No dates to show. Turn on an exam above.</p>`}
          ${past.length ? `<details><summary>Dates that have passed (${past.length})</summary><ul class="dates">${past.reverse().map(dateRow).join("")}</ul></details>` : ""}
          <details${store.addOpen ? " open" : ""}><summary>Add your own date</summary>
            <form class="add" data-form="own"><label>Exam or reminder<input type="text" name="exam" maxlength="80" required autocomplete="off"></label><label>Date<input type="date" name="date" required></label><button class="btn" type="submit">Add the date</button></form>
          </details>
        </section>
        <aside class="sheet pad"><h2>No date yet</h2><p class="soft" style="margin:6px 0 14px">These are not announced. The app does not guess.</p>
          <ul class="wait">${waiting.map(w => `<li><h3>${esc(w.exam)}</h3><p>${esc(w.text)}</p>${out(w.link, "Check " + esc(w.site))}</li>`).join("") || "<li>Turn on SSC, Banking or Assam to see these.</li>"}</ul>
        </aside>
      </div>`;
  }
  const isoToday = () => { const n = midnight(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; };
  function dateRow(e) {
    const done = !!store.applied[e.id], status = { official: "Official", reported: "Not confirmed officially", own: "Added by you" }[e.status];
    return `<li class="${done ? "done" : ""}"><time datetime="${e.date}">${toDay(e.date).getDate()}<small>${say(e.date, { weekday: "short" })}</small></time>
      <div class="main"><h3>${esc(e.exam)}</h3><p>${esc(e.what)}${e.end ? `, ${say(e.date, { day: "numeric", month: "short" })} to ${say(e.end, { day: "numeric", month: "short" })}` : ""}</p>${e.note ? `<p class="soft small">${esc(e.note)}</p>` : ""}</div>
      <span class="left">${leftText(e)}</span>
      <div class="acts"><span class="tag ${e.status === "official" ? "official" : ""}">${status}</span>${e.src ? out(e.src, "Source") : ""}${daysTo(e.date) >= 0 ? out(calendarLink(e), "Calendar") : ""}${e.kind === "close" || e.kind === "open" ? `<button data-do="applied" data-k="ap-${e.id}" data-id="${e.id}" aria-pressed="${done}"><span class="bub"></span>${e.kind === "open" ? "Form filled" : "I have applied"}</button>` : ""}${e.g === "own" ? `<button data-do="remove-own" data-id="${esc(e.id)}">Remove</button>` : ""}</div></li>`;
  }

  /* ---------- past papers ---------- */
  function papersView() {
    const best = id => { const a = store.attempts.filter(x => x.ref === id); return a.length ? a.reduce((x, y) => (y.marks > x.marks ? y : x)) : null; };
    const block = (exam, intro) => {
      const ps = PAPERS.filter(p => p.exam === exam), years = [...new Set(ps.map(p => p.year))];
      return `<section><h2>${exam}</h2><p class="soft" style="margin:6px 0 16px;max-width:70ch">${intro}</p><div class="years">${years.map(y => `<div class="year"><b>${y}</b>${ps.filter(p => p.year === y).map(p => {
        const b = best(p.id);
        return `<div class="paper"><h3>${p.title}</h3><p class="soft small">${p.n} questions, 200 marks, 2 hours${b ? `. Your best: ${num(b.marks)}` : ""}</p><div class="row">${out(p.url, "Open paper", "btn line")}<button class="btn" data-do="paper" data-id="${p.id}">Answer sheet</button></div></div>`;
      }).join("")}</div>`).join("")}</div></section>`;
    };
    return `<section class="stack"><h1 tabindex="-1">Four years of past papers</h1>
        <p style="max-width:66ch">The papers open on the commission's own website. Answer on the sheet here, and the app marks it with the official key, negative marks included. A paper on one screen and the sheet on your phone works well.</p></section>
      ${block("UPSC Civil Services Prelims", "One-third of the marks is cut for a wrong answer. CSAT only needs 33% to pass. The 2026 keys are provisional.")}
      ${block("APSC CCE Prelims", "One-fourth of the marks is cut for a wrong answer. Paper II only needs 33% to pass. The 2022 keys are final. The 2023 to 2025 keys are provisional.")}
      <section class="stack"><h2>SSC and bank exams</h2><p style="max-width:66ch">SSC, IBPS and SBI do not put their question papers online for everyone. SSC shows each candidate their own paper for a few days after login. PDFs on other websites are mostly written down from memory, so they are not included here. Use the mock tests, which follow the same pattern.</p><p><a class="btn line" href="#mocks">Go to mock tests</a></p></section>`;
  }

  /* ---------- mock tests ---------- */
  const MOCKS = [
    { id: "ssc", name: "SSC CGL and CHSL, Tier 1", goal: "ssc", real: "Same as the real test: four sections of 25, with 15 minutes for each. Two marks each, half a mark cut.", marks: 2, cut: 1 / 4, locked: true,
      full: [["Reasoning", 25, "Reasoning", 15], ["General knowledge", 25, "General awareness", 15], ["Maths", 25, "Maths", 15], ["English", 25, "English", 15]], short: [["Reasoning", 5, "Reasoning"], ["General knowledge", 5, "General awareness"], ["Maths", 5, "Maths"], ["English", 5, "English"]], shortMin: 12 },
    { id: "bank", name: "Bank PO and Clerk Prelims", goal: "bank", real: "Three sections with 20 minutes for each. One mark each here, a quarter cut. The real PO paper gives Reasoning slightly more marks than Maths.", marks: 1, cut: 1 / 4, locked: true,
      full: [["English", 30, "English", 20], ["Maths", 35, "Maths", 20], ["Reasoning", 35, "Reasoning", 20]], short: [["English", 6, "English"], ["Maths", 7, "Maths"], ["Reasoning", 7, "Reasoning"]], shortMin: 12 },
    { id: "upsc", name: "UPSC Prelims, General Studies", goal: "upsc", real: "Statement questions in the UPSC style. Two marks each, one-third cut. The real paper has 100 questions in 2 hours.", marks: 2, cut: 1 / 3,
      full: [["Statements", 18, "General studies"], ["General knowledge", 7, "General studies"]], fullMin: 30, short: [["Statements", 10, "General studies"]], shortMin: 12 },
    { id: "csat", name: "UPSC CSAT", goal: "upsc", real: "Maths and reasoning, without the reading passages. 2.5 marks each, one-third cut. The real paper has 80 questions in 2 hours.", marks: 2.5, cut: 1 / 3,
      full: [["Maths", 20, "Maths"], ["Reasoning", 20, "Reasoning"]], fullMin: 60, short: [["Maths", 5, "Maths"], ["Reasoning", 5, "Reasoning"]], shortMin: 15 },
    { id: "apsc", name: "APSC CCE Prelims, Paper I", goal: "apsc", real: "About a third on Assam, as in the real paper. Two marks each, a quarter cut. The real paper has 100 questions in 2 hours.", marks: 2, cut: 1 / 4,
      full: [["Assam", 17, "General studies"], ["General knowledge", 18, "General studies"], ["Statements", 15, "General studies"]], fullMin: 60, short: [["Assam", 6, "General studies"], ["General knowledge", 5, "General studies"], ["Statements", 4, "General studies"]], shortMin: 18 },
    { id: "adre", name: "ADRE Grade III and IV", goal: "adre", real: "A mix of Assam, general knowledge, maths, reasoning and English. One mark each, a quarter cut. The real length differs by post, so check your notice.", marks: 1, cut: 1 / 4,
      full: [["Assam", 12, "General knowledge"], ["General knowledge", 12, "General knowledge"], ["Maths", 9, "Maths and reasoning"], ["Reasoning", 9, "Maths and reasoning"], ["English", 8, "English"]], fullMin: 50, short: [["Assam", 6, "General knowledge"], ["General knowledge", 4, "General knowledge"], ["Maths", 4, "Maths and reasoning"], ["Reasoning", 3, "Maths and reasoning"], ["English", 3, "English"]], shortMin: 20 }
  ];
  const count = plan => plan.reduce((n, p) => n + p[1], 0);
  const minutes = (m, size) => (m.locked && size === "full" ? m.full.reduce((n, p) => n + p[3], 0) : m[size + "Min"]);
  function mocksView() {
    return `<section class="stack"><h1 tabindex="-1">Take a mock test</h1><p style="max-width:66ch">Every test is put together fresh, with a clock and negative marks. The questions were written for this app and are not from past papers. Maths and reasoning use new numbers each time.</p></section>
      <section class="mocks">${MOCKS.map(m => `<article class="sheet pad mock"><h2>${m.name}</h2><p class="soft">${m.real}</p><div class="row">${["full", "short"].map(s => `<button class="btn ${s === "short" ? "line" : ""}" data-do="mock" data-id="${m.id}" data-size="${s}">${count(m[s])} questions, ${minutes(m, s)} min</button>`).join("")}</div></article>`).join("")}</section>
      <section class="stack"><h2>Practise one topic</h2><p class="soft">Ten questions, no clock. You see the answer and the reason after each one.</p><div class="topics">${Make.topics.map(t => `<button class="btn line" data-do="topic" data-id="${t}">${t === "Statements" ? "UPSC statement questions" : t}</button>`).join("")}</div>
      ${store.mistakes.length ? `<p><button class="btn" data-do="mistakes">Retry the questions you got wrong (${store.mistakes.length})</button></p>` : ""}</section>`;
  }

  /* ---------- starting and finishing ---------- */
  const running = () => store.run && !store.run.done;
  function begin(run) {
    const start = () => { store.run = { cur: 0, sec: 0, flag: {}, ans: Array(run.n).fill(-1), startedAt: Date.now(), ...run }; save(); go("#test"); };
    if (running() && store.run.kind !== "practice") sure(`You have not finished "${store.run.name}". Starting a new one throws those answers away.`, "Start the new one", start); else start();
  }
  function startPaper(p) {
    begin({ kind: "paper", ref: p.id, name: `${p.exam.split(" ")[0]} Prelims ${p.year}, ${p.title.replace(/ \(.*/, "")}`, n: p.n, key: KEYS[p.id], grace: p.g === "assam", marks: p.marks, cut: p.cut, minutes: p.minutes, url: p.url, waiting: true });
  }
  function startMock(m, size) {
    const { qs, sections } = Make.set(m[size]), locked = !!m.locked && size === "full", mins = minutes(m, size);
    begin({ kind: "mock", ref: m.id, name: m.name, n: qs.length, qs, sections, locked, marks: m.marks, cut: m.cut, minutes: mins, endAt: Date.now() + (locked ? sections[0].minutes : mins) * 60000 });
  }
  function startPractice(name, qs, extra = {}) { if (qs.length) begin({ kind: "practice", ref: name, name, n: qs.length, qs, sections: [{ name, from: 0, to: qs.length }], marks: 1, cut: 0, ...extra }); }

  function finish() {
    const r = store.run, s = scoreRun(r), at = Date.now();
    r.done = true;
    store.last = { ...r, score: s, at };
    store.run = null;
    if (r.kind !== "practice" || s.right + s.wrong) store.attempts.unshift({ kind: r.kind, ref: r.ref, name: r.name, at, marks: s.marks, max: s.max, right: s.right, wrong: s.wrong, blank: s.blank, by: s.by, secs: Math.round((at - r.startedAt) / 1000) });
    store.attempts = store.attempts.slice(0, 200);
    if (r.qs) r.qs.forEach((q, i) => {
      const same = store.mistakes.findIndex(m => m.q === q.q && String(m.st) === String(q.st));
      if (s.each[i] === "wrong" && same < 0) store.mistakes.unshift(q);
      if (s.each[i] === "right" && same >= 0) store.mistakes.splice(same, 1);
    });
    store.mistakes = store.mistakes.slice(0, 100);
    save(); go("#result");
  }
  function nextSection() {
    const r = store.run;
    if (r.sec + 1 >= r.sections.length) return finish();
    r.sec++; r.cur = r.sections[r.sec].from; r.endAt = Date.now() + r.sections[r.sec].minutes * 60000;
    save(); if (location.hash === "#test") route(); else strip();
  }
  function askFinish() {
    const r = store.run, left = r.ans.filter(a => a < 0).length;
    if (r.locked && r.sec + 1 < r.sections.length) return sure(`Leave ${r.sections[r.sec].name}? You cannot come back to it.`, `Go to ${r.sections[r.sec + 1].name}`, nextSection);
    sure(left ? `${plural(left, "question")} left blank. Blank answers lose no marks.` : "All questions are answered.", "Finish and see my marks", finish);
  }

  /* ---------- the test screen ---------- */
  const leftNow = r => (r.endAt - Date.now()) / 1000;
  const answered = r => r.ans.filter(a => a >= 0).length;
  function testView() {
    const r = store.run;
    if (!r) return `<section class="stack"><h1 tabindex="-1">No test is running</h1><p><a class="btn" href="#mocks">Pick a mock test</a></p></section>`;
    if (r.kind === "paper") return sheetView(r);
    return questionView(r);
  }
  function sheetView(r) {
    if (r.waiting) return `<section class="stack"><h1 tabindex="-1">${esc(r.name)}</h1><p style="max-width:60ch">Open the paper first. Start the clock when you can see question 1. Question numbers here match the booklet.</p><div class="row">${out(r.url, "Open the paper", "btn line")}<button class="btn" data-do="clock">Start the 2-hour clock</button><button class="btn line" data-do="no-clock">Start without a clock</button></div><p><button class="link" data-do="drop">Go back to papers</button></p></section>`;
    const blocks = [];
    for (let b = 0; b < r.n; b += 10) blocks.push(`<div class="sheet block">${Array.from({ length: 10 }, (_, k) => b + k).map(i => `<div class="q-row" role="radiogroup" aria-label="Question ${i + 1}"><span aria-hidden="true">${i + 1}</span>${[0, 1, 2, 3].map(a => `<button role="radio" data-do="mark" data-q="${i}" data-a="${a}" aria-checked="${r.ans[i] === a}" aria-label="${L[a]}"><span class="bub">${L[a]}</span></button>`).join("")}</div>`).join("")}</div>`);
    return `<div class="bar"><h1 tabindex="-1">${esc(r.name)}</h1><span id="done-count">${answered(r)} of ${r.n} filled</span>${r.endAt ? `<span class="clock" data-clock></span>` : ""}${out(r.url, "Paper", "btn line")}<button class="btn" data-do="finish">Finish</button></div>
      <p class="soft">Tap a circle to fill it. Tap it again to rub it out.</p><div class="blocks">${blocks.join("")}</div><p><button class="btn" data-do="finish">Finish and see my marks</button></p>`;
  }
  const statements = q => (q.st ? (q.plain ? `<ul class="st plain">${q.st.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : `<ol class="st">${q.st.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`) : "") + (q.ask ? `<p style="margin-top:12px">${esc(q.ask)}</p>` : "");
  function options(q, mine, reveal) {
    return `<div class="opts" role="radiogroup" aria-label="Options">${q.o.map((o, a) => {
      const cls = reveal ? (a === q.a ? "good" : a === mine ? "bad" : "") : "";
      return `<button class="opt ${cls}" role="radio" data-do="answer" data-k="o${a}" data-a="${a}" aria-checked="${mine === a}"${reveal ? " disabled" : ""}><span class="bub">${L[a]}</span><span>${esc(o)}</span>${reveal && a === q.a ? "<em>Right answer</em>" : reveal && a === mine ? "<em>Your answer</em>" : ""}</button>`;
    }).join("")}</div>`;
  }
  function questionView(r) {
    const i = r.cur, q = r.qs[i], practice = r.kind === "practice", reveal = practice && r.ans[i] >= 0;
    const sec = r.sections.find(s => i >= s.from && i < s.to), lo = r.locked ? sec.from : 0, hi = r.locked ? sec.to : r.n;
    const last = i + 1 >= hi, lastSection = !r.locked || r.sec + 1 >= r.sections.length;
    const grid = s => `<div class="nums">${Array.from({ length: s.to - s.from }, (_, k) => s.from + k).map(n => `<button data-do="jump" data-k="n${n}" data-q="${n}" class="${r.flag[n] ? "flag" : ""}"${n === i ? ' aria-current="true"' : ""} aria-label="Question ${n + 1}${r.ans[n] >= 0 ? ", answered" : ""}${r.flag[n] ? ", marked to check" : ""}"><span class="bub${r.ans[n] >= 0 ? " on" : ""}">${n + 1 - (r.locked ? s.from : 0)}</span></button>`).join("")}</div>`;
    return `<div class="bar"><h1 tabindex="-1">${esc(r.name)}${r.sections.length > 1 ? `: ${esc(sec.name)}` : ""}</h1><span>Question ${i + 1 - lo} of ${hi - lo}</span>${r.endAt ? `<span class="clock" data-clock></span>` : ""}<button class="btn line" data-do="finish">${practice ? "Stop" : lastSection ? "Finish" : "Next section"}</button></div>
      <div class="test"><section>
        ${r.ai ? `<p class="small soft" style="margin-bottom:10px">Written by Claude just now. Check anything that looks wrong in your book.</p>` : ""}
        <p class="q-text">${esc(q.q)}</p>${statements(q)}${options(q, r.ans[i], reveal)}
        ${reveal ? `<div class="why" role="status"><strong class="${r.ans[i] === q.a ? "t-good" : "t-bad"}">${r.ans[i] === q.a ? "Correct." : "Not this time."}</strong> ${esc(q.why)}</div>` : ""}
        <div class="row" style="margin-top:22px"><button class="btn line" data-do="prev" data-k="prev"${i <= lo ? " disabled" : ""}>Back</button>${last ? `<button class="btn" data-do="finish" data-k="next">${practice ? "See my result" : lastSection ? "Finish" : "Next section"}</button>` : `<button class="btn" data-do="next" data-k="next">Next</button>`}${practice ? (reveal ? `<button class="btn line" data-do="ask-q" data-q="${i}">Ask the tutor</button>` : "") : `<button class="btn line" data-do="flag" data-k="flag" aria-pressed="${!!r.flag[i]}">${r.flag[i] ? "Marked to check" : "Mark to check"}</button>`}</div>
      </section>
      <aside class="stack">${(r.locked ? [sec] : r.sections).map(s => `<div>${r.sections.length > 1 ? `<h3 style="margin-bottom:6px">${esc(s.name)}</h3>` : ""}${grid(s)}</div>`).join("")}<p class="soft small">Black circles are answered.${practice ? "" : " A dashed ring means you marked it to check."}</p></aside></div>`;
  }

  /* ---------- result ---------- */
  function asText(q, mine) {
    return `${q.q}\n${(q.st || []).map((s, i) => (q.plain ? s : `${i + 1}. ${s}`)).join("\n")}${q.st ? "\n" : ""}${q.o.map((o, i) => `${L[i]}. ${o}`).join("\n")}\n\nThe answer given is ${L[q.a]}. ${mine >= 0 && mine !== q.a ? `I chose ${L[mine]}. ` : ""}Please explain it to me.`;
  }
  let filter = "wrong";
  function resultView() {
    const r = store.last;
    if (!r) return `<section class="stack"><h1 tabindex="-1">No result yet</h1><p><a class="btn" href="#mocks">Take a mock test</a></p></section>`;
    const s = r.score, practice = r.kind === "practice", p = r.kind === "paper" && PAPERS.find(x => x.id === r.ref);
    const list = r.qs ? r.qs.map((q, i) => ({ q, i })).filter(x => filter === "all" || s.each[x.i] === filter) : [];
    return `<section class="stack"><h1 tabindex="-1" style="font-size:24px">${esc(r.name)}</h1>
        <p class="marks">${practice ? s.right : num(s.marks)} <small>out of ${practice ? s.right + s.wrong + s.blank : num(s.max)}</small></p>
        <p class="tally"><span class="t-good">${s.right} right</span><span class="t-bad">${s.wrong} wrong</span><span>${s.blank} blank</span>${s.dropped ? `<span class="soft">${s.dropped} dropped by the commission</span>` : ""}</p>
        ${s.lost ? `<p>Wrong answers cost you ${num(s.lost)} marks. If you had left those blank, you would have ${num(s.marks + s.lost)}.</p>` : ""}
        ${p && p.pass ? `<p>${s.marks >= s.max * p.pass ? "That is enough to pass this qualifying paper." : `You need ${num(Math.ceil(s.max * p.pass * 100) / 100)} to pass this qualifying paper.`}</p>` : ""}
        ${p ? `<p class="soft">Marked with the ${p.provisional ? "provisional" : "final"} official key for Series ${p.series}. ${out(p.key, "See the official keys")}</p>` : ""}
      </section>
      ${Object.keys(s.by).length > 1 ? `<section><h2 style="margin-bottom:10px">By subject</h2>${subjects(s.by)}</section>` : ""}
      ${r.qs ? `<section class="stack"><h2>Look at your answers</h2><div class="chips" role="group" aria-label="Show">${[["wrong", `Wrong (${s.wrong})`], ["blank", `Blank (${s.blank})`], ["right", `Right (${s.right})`], ["all", "All"]].map(([v, t]) => `<button class="chip" data-do="filter" data-k="f-${v}" data-id="${v}" aria-pressed="${filter === v}"><span class="bub"></span>${t}</button>`).join("")}</div>
        <ul class="review">${list.map(({ q, i }) => `<li class="sheet pad"><p class="soft small">Question ${i + 1}, ${esc(q.s)}</p><p class="q-text">${esc(q.q)}</p>${statements(q)}${options(q, r.ans[i], true)}<div class="why">${esc(q.why)}</div><p style="margin-top:10px"><button class="link" data-do="ask-q" data-q="${i}">Ask the tutor about this</button></p></li>`).join("") || `<li>Nothing here.</li>`}</ul></section>`
        : `<section class="stack"><h2>Your answers and the key</h2><p class="soft">Your answer is on the left and the key is on the right. Tap a wrong one to ask the tutor about it.</p><div class="key-grid">${s.each.map((e, i) => { const mine = r.ans[i] < 0 ? "–" : L[r.ans[i]], key = r.key[i] === "X" ? "dropped" : r.key[i], t = `<b>${i + 1}</b><span>${e === "dropped" ? "dropped" : `${mine} ${e === "right" ? "✓" : e === "wrong" ? "✕" : "·"} ${key}`}</span>`; return e === "wrong" ? `<button data-do="ask-paper" data-q="${i}" aria-label="Question ${i + 1}: you chose ${mine}, the key says ${key}. Ask the tutor.">${t}</button>` : `<div class="${e}">${t}</div>`; }).join("")}</div></section>`}
      <section class="row"><a class="btn" href="${r.kind === "paper" ? "#papers" : "#mocks"}">${r.kind === "paper" ? "Pick another paper" : "Take another test"}</a><a class="btn line" href="#progress">See my progress</a></section>`;
  }
  const subjects = by => Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([s, [r, t]]) => `<div class="subj"><span>${esc(s)}</span>${ten(r / t)}<span>${Math.round(100 * r / t)}% <span class="soft">(${r} of ${t})</span></span></div>`).join("");

  /* ---------- tutor ---------- */
  const GOALS = { upsc: "UPSC Civil Services", ssc: "SSC CGL and CHSL", bank: "bank PO and Clerk exams (IBPS, SBI)", apsc: "APSC CCE", adre: "ADRE Grade III and IV" };
  let busy = null, partial = "", problem = "", note = "";
  function totals() {
    const by = {};
    for (const a of store.attempts) for (const [s, [r, t]] of Object.entries(a.by || {})) { (by[s] ||= [0, 0]); by[s][0] += r; by[s][1] += t; }
    return by;
  }
  const info = () => ({ today: say(isoToday()), goal: GOALS[store.goal], results: Object.entries(totals()).map(([s, [r, t]]) => `${s} ${r}/${t}`).join(", ") });

  // Turns the tutor's plain Markdown into safe HTML.
  function md(text) {
    const inline = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    let html = "", kind = "";
    const close = () => { if (kind) html += `</${kind}>`; kind = ""; };
    for (const line of text.split("\n")) {
      const h = line.match(/^#{1,4}\s+(.*)/), ul = line.match(/^\s*[-*•]\s+(.*)/), ol = line.match(/^\s*(\d+)[.)]\s+(.*)/);
      if (ul || ol) { const k = ul ? "ul" : "ol"; if (kind !== k) { close(); html += k === "ol" ? `<ol start="${ol[1]}">` : "<ul>"; kind = k; } html += `<li>${inline(ul ? ul[1] : ol[2])}</li>`; continue; }
      if (!line.trim()) continue;
      close();
      html += h ? `<h3>${inline(h[1])}</h3>` : /^-{3,}$/.test(line.trim()) ? "" : `<p>${inline(line)}</p>`;
    }
    close();
    return html;
  }
  function starters() {
    const by = Object.entries(totals()).filter(x => x[1][1] >= 5).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
    const pre = allDates().find(e => e.kind === "exam" && e.g === (store.goal === "apsc" || store.goal === "adre" ? "assam" : store.goal) && e.status === "official" && daysTo(e.date) > 14);
    return [
      pre ? `Make me a weekly study plan for ${pre.exam} ${pre.what}. It is ${daysTo(pre.date)} days away.` : `Make me a 3-month study plan for ${GOALS[store.goal]}.`,
      by.length ? `My weakest subject is ${by[0][0]}. Teach me one important idea from it.` : "Teach me percentages with one example and the quick method.",
      { upsc: "Explain the difference between Article 32 and Article 226.", ssc: "Teach me how to solve time and work questions fast.", bank: "Teach me how to solve seating arrangement puzzles.", apsc: "Tell me the story of the Ahom kingdom in 10 points.", adre: "Give me 10 important facts about Assam and explain them." }[store.goal],
      "Ask me five quick questions, one at a time, and correct me."
    ];
  }
  function tutorView() {
    const live = Tutor.state === "ready";
    return `<section class="stack"><h1 tabindex="-1">Ask the tutor</h1>
        <p style="max-width:66ch">${live ? "Ask anything from your syllabus. The tutor is Claude, and it uses your own Claude account. It can be wrong, so check facts in your book." : "Type your question and open it in Claude, a free AI assistant. You need to sign in there. It can be wrong, so check facts in your book."}</p>
        <label style="max-width:420px">I am preparing for<select data-change="goal">${Object.entries(GOALS).map(([k, v]) => `<option value="${k}"${store.goal === k ? " selected" : ""}>${v[0].toUpperCase() + v.slice(1)}</option>`).join("")}</select></label></section>
      ${store.chat.length || busy ? `<section class="chat" aria-label="Conversation">${store.chat.map(m => (m.role === "user" ? `<div class="msg me">${esc(m.content)}</div>` : `<div class="msg ai">${md(m.content)}${m.sources?.length ? `<p class="small">Sources: ${m.sources.map(s => out(s.url, esc(s.title || s.url))).join(", ")}</p>` : ""}</div>`)).join("")}${busy === "chat" ? `<div class="msg ai" id="partial" aria-live="polite">${partial ? md(partial) : "<p class='soft'>Thinking…</p>"}</div>` : ""}</section>` : ""}
      <section class="stack" style="max-width:760px">
        ${problem ? `<p class="t-bad" role="alert">${esc(problem)}</p>` : ""}
        <form data-form="ask" class="stack"><label>Your question<textarea name="q" rows="4" maxlength="6000" data-change="draft">${esc(store.draft)}</textarea></label>
          <div class="row">${live ? (busy ? `<button class="btn line" type="button" data-do="stop">Stop</button>` : `<button class="btn" type="submit">Ask</button>${Tutor.canSearch ? `<button class="btn line" type="button" data-do="search">Search the web and answer</button>` : ""}`) : `<a class="btn" id="open-claude" target="_blank" rel="noopener" href="${esc(Tutor.link(linkText()))}">Open in Claude</a>`}${store.chat.length && !busy ? `<button class="link" type="button" data-do="clear-chat">Clear this chat</button>` : ""}</div></form>
      </section>
      ${store.chat.length || busy ? "" : `<section class="stack"><h2>Or start with one of these</h2><div class="starts">${starters().map(t => `<button class="btn line" data-do="starter">${esc(t)}</button>`).join("")}</div></section>`}
      ${live ? `<section class="sheet pad stack" style="max-width:760px"><h2>Make a new practice set</h2><p class="soft">Claude writes the questions on any topic you name. You answer them here and see the reasons.</p>
        <form data-form="make" class="stack"><label>Topic<input type="text" name="topic" maxlength="100" placeholder="For example, monsoon, or simple interest" required autocomplete="off"></label><div class="row"><button class="btn" type="submit"${busy ? " disabled" : ""}>${busy === "make" ? "Writing the questions…" : "Make 10 questions"}</button>${busy === "make" ? `<button class="btn line" type="button" data-do="stop">Stop</button>` : ""}</div>${note ? `<p role="status">${esc(note)}</p>` : ""}</form></section>` : ""}`;
  }
  const linkText = () => `You are my tutor for ${GOALS[store.goal]}. Explain in simple English, show the working, and say so if you are not sure.\n\n${store.draft || starters()[1]}`;
  let stopper = null;
  async function ask(text, search) {
    text = text.trim();
    if (!text || busy) return;
    if (Tutor.state !== "ready") { store.draft = text; save(); route(true); return; }
    store.chat.push({ role: "user", content: text }); store.draft = ""; busy = "chat"; partial = ""; problem = ""; save(); route(true);
    $("#partial")?.scrollIntoView({ block: "nearest" });
    stopper = new AbortController();
    let wait = false;
    try {
      const res = await Tutor.chat(store.chat, info(), { search, signal: stopper.signal, onText: t => {
        partial = t;
        if (!wait) { wait = true; requestAnimationFrame(() => { wait = false; const el = $("#partial"); if (el && busy) el.innerHTML = md(partial); }); }
      } });
      store.chat.push({ role: "assistant", content: res.text + (res.cut ? "\n\n(The answer was cut short. Ask me to go on.)" : ""), sources: res.sources });
    } catch (err) {
      if (stopper.signal.aborted && partial) store.chat.push({ role: "assistant", content: partial + "\n\n(Stopped.)" });
      else { store.chat.pop(); store.draft = text; if (!stopper.signal.aborted) problem = Tutor.explain(err); }
    }
    store.chat = store.chat.slice(-30);
    busy = null; partial = ""; save();
    if (location.hash === "#tutor") route(true);
  }
  async function makeSet(topic) {
    if (busy) return;
    busy = "make"; note = ""; route(true);
    stopper = new AbortController();
    try {
      const qs = await Tutor.makeQuestions(topic, 10, info(), stopper.signal);
      busy = null;
      if (qs.length >= 3) return startPractice(topic[0].toUpperCase() + topic.slice(1), qs, { ai: true });
      note = "The questions did not come out right. Try again, or name the topic in another way.";
    } catch (err) { busy = null; note = stopper.signal.aborted ? "" : Tutor.explain(err); }
    if (location.hash === "#tutor") route(true);
  }

  /* ---------- progress ---------- */
  function progressView() {
    const by = totals(), tests = store.attempts.filter(a => a.kind !== "practice"), done = store.attempts.reduce((n, a) => n + a.right + a.wrong, 0);
    const weak = Object.entries(by).filter(x => x[1][1] >= 5).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0];
    const topicOf = s => (Make.topics.includes(s) ? s : "General knowledge");
    if (!store.attempts.length) return `<section class="stack"><h1 tabindex="-1">Your progress</h1><p style="max-width:60ch">Nothing here yet. Take a short mock test, and your marks and weak subjects will show up here.</p><p><button class="btn" data-do="mock" data-id="ssc" data-size="short">Start a 12-minute test</button></p></section>`;
    return `<section class="stack"><h1 tabindex="-1">${plural(done, "question")} answered so far</h1><p>${tests.length ? `${plural(tests.length, "test")} finished. ` : ""}${weak ? `Your weakest subject is ${esc(weak[0])}, at ${Math.round(100 * weak[1][0] / weak[1][1])}%.` : "Answer a few more to see your weak subjects."}</p>
        <div class="row">${weak ? `<button class="btn" data-do="topic" data-id="${esc(topicOf(weak[0]))}">Practise ${esc(topicOf(weak[0]) === "Maths" ? "maths" : topicOf(weak[0]) === "Reasoning" ? "reasoning" : topicOf(weak[0]) === "General knowledge" ? "general knowledge" : topicOf(weak[0]))}</button>` : ""}${store.mistakes.length ? `<button class="btn line" data-do="mistakes">Retry ${plural(store.mistakes.length, "wrong answer")}</button>` : ""}</div></section>
      ${Object.keys(by).length ? `<section><h2 style="margin-bottom:10px">By subject, weakest first</h2>${subjects(by)}</section>` : ""}
      <section><h2 style="margin-bottom:6px">Tests and practice</h2><table class="table"><thead><tr><th>Date</th><th>Test</th><th class="num">Marks</th></tr></thead><tbody>${store.attempts.slice(0, 30).map(a => `<tr><td>${new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td><td>${esc(a.name)}<br><span class="soft small">${a.right} right, ${a.wrong} wrong, ${a.blank} blank</span></td><td class="num">${num(a.marks)} / ${num(a.max)}</td></tr>`).join("")}</tbody></table></section>
      <section><button class="link" data-do="reset">Delete all my results</button></section>`;
  }

  /* ---------- pages ---------- */
  const PAGES = { dates: datesView, papers: papersView, mocks: mocksView, tutor: tutorView, progress: progressView, test: testView, result: resultView };
  const TITLES = { dates: "Dates", papers: "Past papers", mocks: "Mock tests", tutor: "Tutor", progress: "Progress", test: "Test", result: "Result" };
  let page = "";
  function strip() {
    const r = store.run, el = $("#running"), show = running() && !r.waiting && r.kind !== "practice" && page !== "test";
    el.hidden = !show;
    if (show) el.innerHTML = `<div class="row"><span>${esc(r.name)}${r.endAt ? `: <span data-clock></span> left` : ""}</span><a href="#test">Go back to the test</a></div>`;
    tick();
  }
  function route(same) {
    const h = location.hash.slice(1), to = PAGES[h] ? h : "dates", stay = same === true || to === page;
    const k = document.activeElement?.dataset?.k, field = document.activeElement?.name, y = scrollY;
    page = to;
    view.innerHTML = PAGES[to]();
    document.title = to === "dates" ? "Pariksha tutor" : `${TITLES[to]} | Pariksha tutor`;
    const tab = to === "test" || to === "result" ? ((to === "test" ? store.run : store.last)?.kind === "paper" ? "papers" : "mocks") : to;
    for (const a of document.querySelectorAll(".tabs a")) a.toggleAttribute("aria-current", a.hash === "#" + tab), a.hash === "#" + tab && a.setAttribute("aria-current", "page");
    if (stay) { scrollTo(0, y); const back = k ? $(`[data-k="${CSS.escape(k)}"]`) : field ? $(`[name="${CSS.escape(field)}"]`) : null; back?.focus({ preventScroll: true }); }
    else { scrollTo(0, 0); if (started) $("h1", view)?.focus({ preventScroll: true }); }
    strip();
  }
  let started = false;
  function tick() {
    const r = store.run;
    if (!running() || !r.endAt) return;
    const left = leftNow(r);
    if (left <= 0) { if ($("#ask").open) $("#ask").close(); return r.locked ? nextSection() : finish(); }
    for (const el of document.querySelectorAll("[data-clock]")) { el.textContent = clockText(left); el.classList.toggle("low", left < 300 && r.minutes > 15); }
  }
  setInterval(tick, 1000);

  /* ---------- what the buttons do ---------- */
  const DO = {
    skip: (el, e) => { e.preventDefault(); view.focus(); },
    group: el => { const id = el.dataset.id; store.groups = store.groups.includes(id) ? store.groups.filter(g => g !== id) : [...store.groups, id]; save(); route(true); },
    applied: el => { const id = el.dataset.id; if (store.applied[id]) delete store.applied[id]; else store.applied[id] = true; save(); route(true); },
    "remove-own": el => { store.own = store.own.filter(o => o.id !== el.dataset.id); save(); route(true); },
    paper: el => startPaper(PAPERS.find(p => p.id === el.dataset.id)),
    mock: el => startMock(MOCKS.find(m => m.id === el.dataset.id), el.dataset.size),
    topic: el => { const t = el.dataset.id; startPractice(t === "Statements" ? "UPSC statement questions" : t, Make.set([[t, 10, t]]).qs); },
    mistakes: () => startPractice("Your wrong answers", store.mistakes.slice(0, 20)),
    clock: () => { const r = store.run; r.waiting = false; r.startedAt = Date.now(); r.endAt = Date.now() + r.minutes * 60000; save(); route(); },
    "no-clock": () => { store.run.waiting = false; store.run.startedAt = Date.now(); save(); route(); },
    drop: () => { store.run = null; save(); go("#papers"); },
    mark: el => { const r = store.run, i = +el.dataset.q, a = +el.dataset.a; r.ans[i] = r.ans[i] === a ? -1 : a; save(); for (const b of el.parentNode.querySelectorAll("button")) b.setAttribute("aria-checked", r.ans[i] === +b.dataset.a); $("#done-count").textContent = `${answered(r)} of ${r.n} filled`; },
    answer: el => { const r = store.run, a = +el.dataset.a; if (!r) return; r.ans[r.cur] = r.ans[r.cur] === a && r.kind !== "practice" ? -1 : a; save(); route(true); if (r.kind === "practice") $('[data-k="next"]')?.focus({ preventScroll: true }); },
    next: () => { store.run.cur++; save(); route(true); toTop(); },
    prev: () => { store.run.cur--; save(); route(true); toTop(); },
    jump: el => { store.run.cur = +el.dataset.q; save(); route(true); toTop(); },
    flag: () => { const r = store.run; if (r.flag[r.cur]) delete r.flag[r.cur]; else r.flag[r.cur] = true; save(); route(true); },
    finish: () => (store.run.kind === "practice" ? finish() : askFinish()),
    filter: el => { filter = el.dataset.id; route(true); },
    "ask-q": el => { const r = store.run && location.hash === "#test" ? store.run : store.last, i = +el.dataset.q; store.draft = asText(r.qs[i], r.ans[i]); save(); go("#tutor"); },
    "ask-paper": el => { const r = store.last, i = +el.dataset.q; store.draft = `This is question ${i + 1} from ${r.name}. I marked ${L[r.ans[i]]}, but the official key says ${r.key[i]}. Please explain why.\n\nQuestion: (paste or type the question here)`; save(); go("#tutor"); },
    starter: el => { if (Tutor.state === "ready") ask(el.textContent); else { store.draft = el.textContent; save(); route(true); } },
    search: () => ask($('[name="q"]').value, true),
    stop: () => stopper?.abort(),
    "clear-chat": () => { store.chat = []; problem = ""; save(); route(true); },
    reset: () => sure("Delete all results and saved wrong answers from this browser? This cannot be undone.", "Delete them", () => { store.attempts = []; store.mistakes = []; store.last = null; save(); route(true); })
  };
  const toTop = () => { const b = $(".bar"); if (b && scrollY > b.offsetTop) scrollTo(0, view.offsetTop); };
  document.addEventListener("click", e => { const el = e.target.closest("[data-do]"); if (el && !el.disabled) DO[el.dataset.do]?.(el, e); });
  document.addEventListener("submit", e => {
    const f = e.target.dataset.form; if (!f) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.target));
    if (f === "own") { store.own.push({ id: "own" + Date.now(), exam: v.exam.trim(), date: v.date }); save(); route(true); }
    if (f === "ask") ask(v.q);
    if (f === "make") makeSet(v.topic.trim());
  });
  document.addEventListener("input", e => {
    if (e.target.dataset.change === "draft") { store.draft = e.target.value; save(); const a = $("#open-claude"); if (a) a.href = Tutor.link(linkText()); }
  });
  document.addEventListener("change", e => { if (e.target.dataset.change === "goal") { store.goal = e.target.value; save(); route(true); } });
  document.addEventListener("keydown", e => {
    const r = store.run;
    if (page !== "test" || !r || !r.qs || e.ctrlKey || e.metaKey || e.altKey || $("#ask").open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const a = "abcd".indexOf(e.key.toLowerCase());
    if (a >= 0) { const b = $(`.opt[data-a="${a}"]:not(:disabled)`); if (b) DO.answer(b); }
    if (e.key === "ArrowRight") $('[data-do="next"]')?.click();
    if (e.key === "ArrowLeft") $('[data-do="prev"]:not(:disabled)')?.click();
  });
  addEventListener("hashchange", () => route());
  route();
  started = true;
  Tutor.ready.then(() => { if (page === "tutor") route(true); });
}
