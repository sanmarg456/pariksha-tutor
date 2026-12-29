{
  const $ = (s, r = document) => r.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = "ABCD";
  const view = $("#view");

  /* ---------- what is saved in this browser ---------- */
  const KEY = "pariksha-tutor-1";
  const fresh = () => ({ groups: ["upsc", "ssc", "bank", "assam"], goal: "upsc", applied: {}, own: [], attempts: [], mistakes: [], run: null, last: null, chat: [], draft: "", topic: "Mixed", style: "friend", lang: "en", round: null, streak: null });
  let store = fresh();
  try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* start fresh */ }
  if (store.run?.kind === "practice") store.run = null;
  if (store.last?.kind === "practice") store.last = null;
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
        <div class="row">${out(calendarLink(next), "Add to Google Calendar", "btn")}${next.src ? out(next.src, "See the official calendar", "btn line") : ""}${askLink("Plan my study with Bindu", starters()[0])}</div>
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
      <section class="stack"><h2>Practise one topic with Bindu</h2><p class="soft">Ten questions, no clock. Bindu tells you the answer and the reason after each one.</p><div class="topics">${Make.topics.map(t => `<button class="btn line" data-do="topic" data-id="${t}">${topicName(t)}</button>`).join("")}</div>
      ${store.mistakes.length ? `<p><button class="btn" data-do="mistakes">Retry the questions you got wrong (${store.mistakes.length})</button></p>` : ""}</section>`;
  }

  /* ---------- starting and finishing ---------- */
  const running = () => store.run && !store.run.done;
  function begin(run) {
    const start = () => { store.run = { cur: 0, sec: 0, flag: {}, ans: Array(run.n).fill(-1), startedAt: Date.now(), ...run }; save(); go("#test"); };
    if (running()) sure(`You have not finished "${store.run.name}". Starting a new one throws those answers away.`, "Start the new one", start); else start();
  }
  function startPaper(p) {
    begin({ kind: "paper", ref: p.id, name: `${p.exam.split(" ")[0]} Prelims ${p.year}, ${p.title.replace(/ \(.*/, "")}`, n: p.n, key: KEYS[p.id], grace: p.g === "assam", marks: p.marks, cut: p.cut, minutes: p.minutes, url: p.url, waiting: true });
  }
  function startMock(m, size) {
    const { qs, sections } = Make.set(m[size]), locked = !!m.locked && size === "full", mins = minutes(m, size);
    begin({ kind: "mock", ref: m.id, name: m.name, n: qs.length, qs, sections, locked, marks: m.marks, cut: m.cut, minutes: mins, endAt: Date.now() + (locked ? sections[0].minutes : mins) * 60000 });
  }

  function finish() {
    const r = store.run, s = scoreRun(r), at = Date.now();
    r.done = true;
    store.last = { ...r, score: s, at };
    store.run = null;
    store.attempts.unshift({ kind: r.kind, ref: r.ref, name: r.name, at, marks: s.marks, max: s.max, right: s.right, wrong: s.wrong, blank: s.blank, by: s.by, secs: Math.round((at - r.startedAt) / 1000) });
    store.attempts = store.attempts.slice(0, 200);
    if (r.qs) r.qs.forEach((q, i) => { if (s.each[i] === "wrong" || s.each[i] === "right") remember(q, s.each[i] === "right"); });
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
    const i = r.cur, q = r.qs[i];
    const sec = r.sections.find(s => i >= s.from && i < s.to), lo = r.locked ? sec.from : 0, hi = r.locked ? sec.to : r.n;
    const last = i + 1 >= hi, lastSection = !r.locked || r.sec + 1 >= r.sections.length;
    const grid = s => `<div class="nums">${Array.from({ length: s.to - s.from }, (_, k) => s.from + k).map(n => `<button data-do="jump" data-k="n${n}" data-q="${n}" class="${r.flag[n] ? "flag" : ""}"${n === i ? ' aria-current="true"' : ""} aria-label="Question ${n + 1}${r.ans[n] >= 0 ? ", answered" : ""}${r.flag[n] ? ", marked to check" : ""}"><span class="bub${r.ans[n] >= 0 ? " on" : ""}">${n + 1 - (r.locked ? s.from : 0)}</span></button>`).join("")}</div>`;
    return `<div class="bar"><h1 tabindex="-1">${esc(r.name)}${r.sections.length > 1 ? `: ${esc(sec.name)}` : ""}</h1><span>Question ${i + 1 - lo} of ${hi - lo}</span>${r.endAt ? `<span class="clock" data-clock></span>` : ""}<button class="btn line" data-do="finish">${lastSection ? "Finish" : "Next section"}</button></div>
      <div class="test"><section>
        <p class="q-text">${esc(q.q)}</p>${statements(q)}${options(q, r.ans[i])}
        <div class="row" style="margin-top:22px"><button class="btn line" data-do="prev" data-k="prev"${i <= lo ? " disabled" : ""}>Back</button>${last ? `<button class="btn" data-do="finish" data-k="next">${lastSection ? "Finish" : "Next section"}</button>` : `<button class="btn" data-do="next" data-k="next">Next</button>`}<button class="btn line" data-do="flag" data-k="flag" aria-pressed="${!!r.flag[i]}">${r.flag[i] ? "Marked to check" : "Mark to check"}</button></div>
      </section>
      <aside class="stack">${(r.locked ? [sec] : r.sections).map(s => `<div>${r.sections.length > 1 ? `<h3 style="margin-bottom:6px">${esc(s.name)}</h3>` : ""}${grid(s)}</div>`).join("")}<p class="soft small">Black circles are answered. A dashed ring means you marked it to check.</p></aside></div>`;
  }

  /* ---------- result ---------- */
  function asText(q, mine) {
    return `${q.q}\n${(q.st || []).map((s, i) => (q.plain ? s : `${i + 1}. ${s}`)).join("\n")}${q.st ? "\n" : ""}${q.o.map((o, i) => `${L[i]}. ${o}`).join("\n")}\n\nThe answer given is ${L[q.a]}. ${mine >= 0 && mine !== q.a ? `I chose ${L[mine]}. ` : ""}Please explain it to me.`;
  }
  let filter = "wrong";
  function resultView() {
    const r = store.last;
    if (!r) return `<section class="stack"><h1 tabindex="-1">No result yet</h1><p><a class="btn" href="#mocks">Take a mock test</a></p></section>`;
    const s = r.score, p = r.kind === "paper" && PAPERS.find(x => x.id === r.ref);
    const list = r.qs ? r.qs.map((q, i) => ({ q, i })).filter(x => filter === "all" || s.each[x.i] === filter) : [];
    return `<section class="stack"><h1 tabindex="-1" style="font-size:24px">${esc(r.name)}</h1>
        <p class="marks">${num(s.marks)} <small>out of ${num(s.max)}</small></p>
        <p class="tally"><span class="t-good">${s.right} right</span><span class="t-bad">${s.wrong} wrong</span><span>${s.blank} blank</span>${s.dropped ? `<span class="soft">${s.dropped} dropped by the commission</span>` : ""}</p>
        ${s.lost ? `<p>Wrong answers cost you ${num(s.lost)} marks. If you had left those blank, you would have ${num(s.marks + s.lost)}.</p>` : ""}
        ${p && p.pass ? `<p>${s.marks >= s.max * p.pass ? "That is enough to pass this qualifying paper." : `You need ${num(Math.ceil(s.max * p.pass * 100) / 100)} to pass this qualifying paper.`}</p>` : ""}
        ${p ? `<p class="soft">Marked with the ${p.provisional ? "provisional" : "final"} official key for Series ${p.series}. ${out(p.key, "See the official keys")}</p>` : ""}
      </section>
      ${r.qs ? (s.wrong ? aside(s.right > s.wrong ? "happy" : "oops", `${s.right > s.wrong ? "Good effort." : "That one hurt."} Let's go through the ${s.wrong === 1 ? "one" : s.wrong} you got wrong.`, `<button class="btn" data-do="fix-last">Fix ${s.wrong === 1 ? "it" : "them"} with Bindu</button>`) : aside("happy", s.right ? "Nothing wrong at all. Try a full test next." : "You left it all blank. No marks lost, at least.")) : aside(s.wrong ? "think" : "happy", s.wrong ? "Tap any wrong answer below and ask me why." : "Not a single wrong answer.")}
      ${Object.keys(s.by).length > 1 ? `<section><h2 style="margin-bottom:10px">By subject</h2>${subjects(s.by)}</section>` : ""}
      ${r.qs ? `<section class="stack"><h2>Look at your answers</h2><div class="chips" role="group" aria-label="Show">${[["wrong", `Wrong (${s.wrong})`], ["blank", `Blank (${s.blank})`], ["right", `Right (${s.right})`], ["all", "All"]].map(([v, t]) => `<button class="chip" data-do="filter" data-k="f-${v}" data-id="${v}" aria-pressed="${filter === v}"><span class="bub"></span>${t}</button>`).join("")}</div>
        <ul class="review">${list.map(({ q, i }) => `<li class="sheet pad"><p class="soft small">Question ${i + 1}, ${esc(q.s)}</p><p class="q-text">${esc(q.q)}</p>${statements(q)}${options(q, r.ans[i], true)}<div class="why">${esc(q.why)}</div><p style="margin-top:10px">${askLink("Ask Bindu about this", asText(q, r.ans[i]))}</p></li>`).join("") || `<li>Nothing here.</li>`}</ul></section>`
        : `<section class="stack"><h2>Your answers and the key</h2><p class="soft">Your answer is on the left and the key is on the right. Tap a wrong one to ask Bindu about it.</p><div class="key-grid">${s.each.map((e, i) => { const mine = r.ans[i] < 0 ? "–" : L[r.ans[i]], key = r.key[i] === "X" ? "dropped" : r.key[i], t = `<b>${i + 1}</b><span>${e === "dropped" ? "dropped" : `${mine} ${e === "right" ? "✓" : e === "wrong" ? "✕" : "·"} ${key}`}</span>`; return e === "wrong" ? `<button data-do="ask-paper" data-q="${i}" aria-label="Question ${i + 1}: you chose ${mine}, the key says ${key}. Ask Bindu.">${t}</button>` : `<div class="${e}">${t}</div>`; }).join("")}</div></section>`}
      <section class="row"><a class="btn" href="${r.kind === "paper" ? "#papers" : "#mocks"}">${r.kind === "paper" ? "Pick another paper" : "Take another test"}</a><a class="btn line" href="#progress">See my progress</a></section>`;
  }
  const subjects = by => Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([s, [r, t]]) => `<div class="subj"><span>${esc(s)}</span>${ten(r / t)}<span>${Math.round(100 * r / t)}% <span class="soft">(${r} of ${t})</span></span></div>`).join("");

  /* ---------- the tutor: Bindu ---------- */
  const GOALS = { upsc: "UPSC Civil Services", ssc: "SSC CGL and CHSL", bank: "bank PO and Clerk exams (IBPS, SBI)", apsc: "APSC CCE", adre: "ADRE Grade III and IV" };
  const LANGS = { en: ["English", "Answer in plain, simple English."], hi: ["हिन्दी", "Answer in simple Hindi, in Devanagari script. Give exam terms in English too."], as: ["অসমীয়া", "Answer in simple Assamese, in Assamese script. Give exam terms in English too."] };
  const MIX = {
    upsc: [["Statements", 2], ["General knowledge", 3]], ssc: [["Maths", 1], ["Reasoning", 1], ["English", 1], ["General knowledge", 2]],
    bank: [["Banking", 2], ["Maths", 1], ["Reasoning", 1], ["English", 1]], apsc: [["Assam", 2], ["General knowledge", 2], ["Statements", 1]],
    adre: [["Assam", 2], ["General knowledge", 1], ["Maths", 1], ["Reasoning", 1]]
  };
  const topicName = t => ({ Mixed: "A bit of everything", Statements: "UPSC statement questions" }[t] || t);
  let screen = "home", busy = null, partial = "", problem = "", poke = "", popped = false; // screen: home | chat
  const live = () => Tutor.state === "ready";
  const style = () => Bindu.STYLES[store.style] || Bindu.STYLES.friend;

  function totals() {
    const by = {};
    for (const a of store.attempts) for (const [s, [r, t]] of Object.entries(a.by || {})) { (by[s] ||= [0, 0]); by[s][0] += r; by[s][1] += t; }
    return by;
  }
  const weakest = () => Object.entries(totals()).filter(([, [r, t]]) => t >= 5 && r / t < .8).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0]?.[0];
  const info = () => ({ today: say(isoToday()), goal: GOALS[store.goal], tone: style().tone, lang: LANGS[store.lang][1], results: Object.entries(totals()).map(([s, [r, t]]) => `${s} ${r}/${t}`).join(", ") });
  const streak = () => (store.streak && daysTo(store.streak.last) >= -1 ? store.streak.n : 0);

  /* rounds: quiz, bluff, learn, fix */
  function quizSet(topic, n) {
    if (topic !== "Mixed") return Make.set([[topic, n, topic]]).qs;
    const qs = Make.set(MIX[store.goal].map(([s, k]) => [s, k, "Mixed"])).qs, w = weakest(), extra = w && Make.one(w);
    if (extra && !qs.some(q => q.q === extra.q)) qs[qs.length - 1] = extra;
    return qs;
  }
  const bluffSubjects = t => (["Assam", "English", "Banking"].includes(t) ? [t] : t !== "Mixed" ? Make.GK : { ssc: [...Make.GK, "English"], bank: ["Banking", "Banking", ...Make.GK], apsc: ["Assam", "Assam", "Assam", ...Make.GK], adre: ["Assam", "Assam", "Assam", ...Make.GK] }[store.goal] || Make.GK);
  const lessonSubjects = t => (["Maths", "Reasoning"].includes(t) ? [t] : t !== "Mixed" ? bluffSubjects(t).filter(s => s !== "Economy") : { ssc: ["Maths", "Reasoning", "English", "Geography", "Science"], bank: ["Maths", "Reasoning", "Banking", "English"], adre: ["Assam", "Maths", "Reasoning"] }[store.goal] || bluffSubjects(t).filter(s => s !== "Economy"));

  function play(kind, o = {}) {
    if (busy) stopper?.abort();
    closeRound();
    const topic = o.topic || store.topic, r = { kind, topic, i: 0, picks: [], cut: {}, half: kind === "quiz" || kind === "fix", phase: "ask", at: Date.now(), help: {}, line: {} };
    if (kind === "quiz") { r.qs = o.qs || quizSet(topic, o.n || 5); r.name = o.name || (topic === "Mixed" ? "Quiz" : `Quiz: ${topicName(topic)}`); r.ai = !!o.ai; }
    if (kind === "bluff") { r.qs = Make.bluffs(bluffSubjects(topic), 5); r.name = "Catch my bluff"; }
    if (kind === "learn") { r.lesson = Make.lesson(lessonSubjects(topic)); r.qs = r.lesson.qs; r.name = r.lesson.worked ? "Learn one method" : "Learn three facts"; r.phase = "learn"; }
    if (kind === "fix") { r.qs = (o.qs || store.mistakes).slice(0, 10); r.name = "Your wrong answers"; }
    if (!r.qs?.length) return;
    store.round = r; screen = "home"; problem = ""; poke = ""; popped = false;
    save(); go("#tutor"); scrollTo(0, 0); $("h1", view)?.focus({ preventScroll: true });
  }
  function remember(q, ok) {
    const same = store.mistakes.findIndex(m => m.q === q.q && String(m.st) === String(q.st));
    if (!ok && same < 0) store.mistakes.unshift(q);
    if (ok && same >= 0) store.mistakes.splice(same, 1);
    store.mistakes = store.mistakes.slice(0, 100);
  }
  // Adds the answered questions to the results. Bluffs are half luck, so they do not count towards a subject.
  function closeRound() {
    const r = store.round;
    store.round = null;
    if (!r || r.saved || !r.picks.length) return;
    let right = 0, wrong = 0, blank = 0; const by = {};
    r.picks.forEach((p, i) => {
      const q = r.qs[i], ok = p === q.a;
      if (ok) right++; else if (p < 0) blank++; else wrong++;
      if (r.kind !== "bluff") { (by[q.s] ||= [0, 0])[1]++; if (ok) by[q.s][0]++; }
    });
    store.attempts.unshift({ kind: "practice", ref: r.name, name: `${r.name}, with Bindu`, at: Date.now(), marks: right, max: r.picks.length, right, wrong, blank, by, secs: Math.round((Date.now() - r.at) / 1000) });
    store.attempts = store.attempts.slice(0, 200);
    const s = store.streak, gap = s ? daysTo(s.last) : null;
    store.streak = { last: isoToday(), n: gap === 0 ? s.n : gap === -1 ? s.n + 1 : 1 };
  }
  function answer(a) {
    const r = store.round, q = r?.qs[r.i];
    if (!q || r.phase !== "ask" || r.picks[r.i] !== undefined) return;
    const S = style(), ok = a === q.a;
    r.picks[r.i] = a;
    let n = 0; while (n <= r.i && r.picks[r.i - n] === r.qs[r.i - n].a) n++;
    r.line = r.kind === "bluff" && a >= 0 ? { t: ok ? (q.a ? S.caught : S.trust) : (q.a ? S.fooled : S.doubt) } : { t: a < 0 ? "No problem. Here it is." : ok ? (n >= 3 ? S.run(n) : Bindu.any(S.right)) : Bindu.any(S.wrong) };
    remember(q.full || q, ok);
    popped = false; save(); route(true); scrollTo(0, 0);
    if (ok) Bindu.burst($(".pal"));
    $('[data-k="next"]')?.focus({ preventScroll: true });
  }
  function nextQuestion() {
    const r = store.round;
    if (busy) stopper?.abort();
    popped = false;
    if (r.i + 1 < r.qs.length) { r.i++; r.line = {}; }
    else {
      const got = r.picks.filter((p, i) => p === r.qs[i].a).length / r.qs.length;
      closeRound(); store.round = r; r.saved = true; r.phase = "end";
      r.line = { t: style().end[got === 1 ? 0 : got >= .7 ? 1 : got >= .4 ? 2 : 3], got };
    }
    save(); route(true); scrollTo(0, 0);
    if (r.phase === "end" && r.line.got >= .7) Bindu.burst($(".pal"));
    $("h1", view)?.focus({ preventScroll: true });
  }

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
    const pre = allDates().find(e => e.kind === "exam" && e.g === (store.goal === "apsc" || store.goal === "adre" ? "assam" : store.goal) && e.status === "official" && daysTo(e.date) > 14), w = weakest();
    return [
      pre ? `Make me a weekly study plan for ${pre.exam} ${pre.what}. It is ${daysTo(pre.date)} days away.` : `Make me a 3-month study plan for ${GOALS[store.goal]}.`,
      w ? `My weakest subject is ${w}. Teach me one important idea from it.` : "Teach me percentages with one example and the quick method.",
      { upsc: "Explain the difference between Article 32 and Article 226.", ssc: "Teach me how to solve time and work questions fast.", bank: "Teach me how to solve seating arrangement puzzles.", apsc: "Tell me the story of the Ahom kingdom in 10 points.", adre: "Give me 10 important facts about Assam and explain them." }[store.goal],
      "Ask me five quick questions, one at a time, and correct me."
    ];
  }
  const forClaude = text => `You are Bindu, my tutor for ${GOALS[store.goal]}. ${style().tone} ${LANGS[store.lang][1]} Show the working, and say so if you are not sure.\n\n${text}`;
  const claudeLink = text => Tutor.link(forClaude(text));

  /* what the tutor page shows */
  const pal = mood => `<div class="pal"><button class="poke" data-do="poke" aria-label="Poke Bindu">${Bindu.draw(mood, store.style)}</button>${poke ? `<p class="aside" role="status">${esc(poke)}</p>` : ""}</div>`;
  const stage = (mood, body, cls = "") => `<section class="stage ${cls}"><div class="in">${pal(mood)}<div class="talk">${body}</div></div></section>`;
  const bubble = html => `<div class="bubble${popped ? "" : " pop"}">${html}</div>`;
  const composer = hint => `<form class="composer" data-form="ask"><label class="hide" for="q">Your question</label><textarea id="q" name="q" rows="1" maxlength="6000" data-change="draft" placeholder="${hint}">${esc(store.draft)}</textarea><button class="btn" type="submit"${busy ? " disabled" : ""}>Ask</button></form>
    <p class="fine">${live() ? "Answers come from Claude, on your own Claude account. It can be wrong, so check facts in your book." : "Your question opens in Claude, a free AI assistant, in a new tab. The games work right here, with no sign-in."}</p>`;
  const letter = (a, inner, attrs) => `<button class="opt" ${attrs}><span class="bub">${L[a]}</span><span>${inner}</span></button>`;

  function tutorView() {
    const html = store.round ? roundView(store.round) : screen === "chat" && (store.chat.length || busy === "chat") ? chatView() : homeView();
    popped = true;
    return html;
  }
  function homeView() {
    const days = streak(), w = weakest(), first = !store.attempts.length;
    const next = allDates().filter(shown).find(e => daysTo(e.date) >= 0 && heroText[e.kind] && e.status !== "reported" && !store.applied[e.id]);
    const hello = first ? "Hi, I'm Bindu, the answer you fill in. I ask, you answer, and I explain what went wrong." : `${days > 1 ? `Day ${days} in a row. ` : "Good to see you again. "}${w ? `${w} needs work, so I'll bring some of that.` : "You are doing well, so I'll mix it up."}`;
    const ideas = starters(), idea = (t, cls, inner, a) => (live() ? `<button class="${cls}" data-do="ask-this" data-text="${esc(t)}"${a}>${inner}</button>` : `<a class="${cls}" target="_blank" rel="noopener" href="${esc(claudeLink(t))}"${a}>${inner}</a>`);
    return stage("idle", `${bubble(`<p>${esc(hello)}</p><h1 tabindex="-1">What shall we do ${first ? "first" : "now"}?</h1>`)}
      <div class="opts wide">
        ${letter(0, `<b>Quiz me</b> Five questions, and I react to every answer.`, `data-do="play" data-id="quiz" data-a="0"`)}
        ${letter(1, `<b>Catch my bluff</b> I say five things. Some are lies.`, `data-do="play" data-id="bluff" data-a="1"`)}
        ${letter(2, `<b>Teach me something</b> Read it, then I hide it and ask you.`, `data-do="play" data-id="learn" data-a="2"`)}
        ${idea(ideas[0], "opt", `<span class="bub">D</span><span><b>Plan my study</b> A week-by-week plan up to the exam.</span>`, ' data-a="3"')}
      </div>
      ${problem ? `<p class="oops-text" role="alert">${esc(problem)}</p>` : ""}${composer("Or ask me anything")}
      <div class="chips">${[ideas[1], ideas[2]].map(t => idea(t, "chip", esc(t), "")).join("")}</div>
      ${store.mistakes.length || store.chat.length ? `<div class="row">${store.mistakes.length ? `<button class="btn" data-do="mistakes">Fix my ${store.mistakes.length > 1 ? plural(store.mistakes.length, "wrong answer") : "wrong answer"}</button>` : ""}${store.chat.length ? `<button class="btn line" data-do="chat">Go back to our chat</button>` : ""}</div>` : ""}
      ${next ? `<p class="next"><b>${daysTo(next.date) ? plural(daysTo(next.date), "day") : "Today"}</b> ${daysTo(next.date) ? "until" : "is"} ${esc({ open: `${next.exam} forms open`, close: `the last date for ${next.exam} forms`, exam: `${next.exam} ${next.what}`, own: next.exam }[next.kind])}. <a href="#dates">See all dates</a></p>` : ""}`, "home") + settings();
  }
  function settings() {
    const pickOne = (label, name, list, now) => `<label>${label}<select name="${name}" data-change="set">${list.map(([k, v]) => `<option value="${k}"${now === k ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
    return `<div class="under"><section aria-labelledby="set-h"><h2 id="set-h">Set up Bindu</h2><div class="sets">
        ${pickOne("My exam", "goal", Object.entries(GOALS).map(([k, v]) => [k, v[0].toUpperCase() + v.slice(1)]), store.goal)}
        ${pickOne("Topic", "topic", ["Mixed", ...Make.topics].map(t => [t, topicName(t)]), store.topic)}
        ${pickOne("Bindu's style", "style", Object.entries(Bindu.STYLES).map(([k, v]) => [k, v.name]), store.style)}
        ${pickOne("Claude answers in", "lang", Object.entries(LANGS).map(([k, v]) => [k, v[0]]), store.lang)}</div></section>
      ${live() ? `<section class="stack"><h2>Quiz me on any topic</h2><p class="soft">Name a topic, and Claude writes five new questions for Bindu to ask you.</p>
        <form data-form="make" class="composer"><label class="hide" for="topic">Topic</label><input type="text" id="topic" name="topic" maxlength="100" placeholder="Monsoon, simple interest, Ahom kings" required autocomplete="off"><button class="btn" type="${busy === "make" ? "button" : "submit"}"${busy === "make" ? ' data-do="stop"' : ""}>${busy === "make" ? "Stop" : "Make the quiz"}</button></form>${busy === "make" ? `<p role="status">Writing your questions…</p>` : note ? `<p role="status">${esc(note)}</p>` : ""}</section>` : ""}
      <section class="stack"><h2>When you are ready for the real thing</h2><div class="row"><a class="btn line" href="#mocks">Take a timed mock test</a><a class="btn line" href="#papers">Try a real past paper</a><a class="btn line" href="#progress">See my progress</a></div></section></div>`;
  }
  let note = "";

  function roundView(r) {
    const q = r.qs[r.i], n = r.qs.length, mine = r.picks[r.i], done = mine !== undefined, bluff = r.kind === "bluff";
    const right = r.picks.filter((p, i) => p === r.qs[i].a).length;
    const ticks = `<div class="ticks"><span class="dots" role="img" aria-label="${right} right out of ${r.picks.length} answered">${r.qs.map((x, k) => { const p = r.picks[k]; return `<span class="bub ${p === undefined ? (k === r.i && r.phase === "ask" ? "now" : "") : p === x.a ? "yes" : "no"}">${p === undefined ? k + 1 : p === x.a ? "✓" : p < 0 ? "–" : "✕"}</span>`; }).join("")}</span><span>${esc(r.name)}</span><button class="link" data-do="home">Stop</button></div>`;
    if (r.phase === "learn") {
      const w = r.lesson.worked;
      return stage("happy", ticks + bubble(w ? `<h1 tabindex="-1" class="say">Here is one done for you</h1><p class="q-text">${esc(w.q)}</p>${statements(w)}<p><b>Answer: ${esc(w.o[w.a])}.</b> ${esc(w.why)}</p>` : `<h1 tabindex="-1" class="say">Read these three</h1><ol class="three">${r.lesson.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ol><p>Say each one aloud once. Then I hide them.</p>`)
        + `<div class="row"><button class="btn" data-do="learned" data-k="next">${w ? "Give me three like it" : "Hide them and ask me"}</button><button class="btn line" data-do="play" data-id="learn">Something else</button></div>`);
    }
    if (r.phase === "end") {
      const bad = r.qs.map((x, i) => ({ x, i })).filter(({ x, i }) => r.picks[i] !== x.a);
      return stage(r.line.got >= .4 ? "happy" : "oops", ticks + bubble(`<h1 tabindex="-1" class="say">${right} out of ${n}. ${esc(r.line.t)}</h1><p>${bad.length ? `I saved the ${bad.length === 1 ? "one" : bad.length} you missed, so we can try ${bad.length === 1 ? "it" : "them"} again.` : "Nothing to fix this time."}${streak() > 1 ? ` That is day ${streak()} in a row.` : ""}</p>`)
        + `<div class="row"><button class="btn" data-do="again" data-k="next">Another round</button>${bad.length ? `<button class="btn line" data-do="fix-round">Try the missed ones again</button>` : ""}<button class="btn line" data-do="home">Do something else</button></div>
        ${bad.length ? `<ul class="missed">${bad.map(({ x }) => { const f = x.full || x; return `<li><p>${esc(f.q)}</p>${statements(f)}<p><b>${esc(f.o[f.a])}</b></p><p class="soft">${esc(f.why)}</p></li>`; }).join("")}</ul>` : ""}`);
    }
    const opts = `<div class="opts ${bluff ? "two" : "wide"}" role="group" aria-label="Answers">${q.o.map((o, a) => {
      const cut = r.cut[r.i]?.includes(a), cls = done ? (a === q.a ? "good" : a === mine ? "bad" : "") : cut ? "cut" : "";
      return `<button class="opt ${cls}" data-do="pick" data-k="o${a}" data-a="${a}" aria-pressed="${mine === a}"${done || cut ? " disabled" : ""}><span class="bub">${L[a]}</span><span>${esc(o)}</span>${done && a === q.a ? "<em>Right answer</em>" : done && a === mine ? "<em>Your answer</em>" : ""}</button>`;
    }).join("")}</div>`;
    if (!done) return stage(bluff ? "sly" : "idle", ticks + bubble(`${bluff ? "<p>True, or am I bluffing?</p>" : r.kind === "learn" && !r.lesson.worked ? "<p>No peeking.</p>" : ""}<h1 tabindex="-1" class="ask">${esc(q.q)}</h1>${statements(q)}`) + opts
      + `<div class="row">${r.half && q.o.length === 4 ? `<button class="btn line" data-do="half">Strike out two (once a round)</button>` : ""}${bluff ? "" : `<button class="btn line" data-do="pick" data-a="-1">I don't know</button>`}</div>${r.ai ? `<p class="fine">Claude wrote this question just now. If it looks wrong, check your book.</p>` : ""}`);
    const f = q.full || q, h = r.help[r.i], text = busy === "help" ? partial : h?.text;
    const ways = [["simple", "Explain it simply"], ["trick", "Give me a memory trick"]];
    return stage(mine === q.a ? "happy" : mine < 0 ? "think" : "oops", ticks + bubble(`<h1 tabindex="-1" class="say">${esc(r.line.t)}</h1>${q.why ? `<p>${bluff && q.a ? "The truth: " : ""}${esc(q.why)}</p>` : ""}
        ${text !== undefined && (text || busy === "help") ? `<div class="msg help" id="partial" aria-live="polite">${text ? md(text) : "<p>Let me think…</p>"}</div>` : ""}${problem ? `<p class="t-bad" role="alert">${esc(problem)}</p>` : ""}`)
      + `<div class="row"><button class="btn" data-do="r-next" data-k="next">${r.i + 1 < n ? "Next question" : "See how I did"}</button>${live() ? (busy === "help" ? `<button class="btn line" data-do="stop">Stop</button>` : ways.map(([k, t]) => `<button class="btn line" data-do="help" data-id="${k}">${t}</button>`).join("")) : `<a class="btn line" target="_blank" rel="noopener" href="${esc(claudeLink(asText(f, bluff ? -1 : mine)))}">Ask Claude why</a>`}</div>
      <div class="asked"><p>${esc(q.q)}</p>${statements(q)}</div>${opts}`);
  }

  function chatView() {
    const last = store.chat[store.chat.length - 1], more = live() && !busy && last?.role === "assistant";
    return stage(busy === "chat" ? "think" : "idle", `<div class="ticks"><span>Our chat</span><button class="link" data-do="home">Back to the games</button></div><h1 tabindex="-1" class="hide">Chat with Bindu</h1>
      <div class="chat" aria-label="Conversation">${store.chat.map(m => (m.role === "user" ? `<div class="msg me">${esc(m.shown || m.content)}</div>` : `<div class="msg ai">${md(m.content)}${m.sources?.length ? `<p class="small">Sources: ${m.sources.map(s => out(s.url, esc(s.title || s.url))).join(", ")}</p>` : ""}</div>`)).join("")}${busy === "chat" ? `<div class="msg ai" id="partial" aria-live="polite">${partial ? md(partial) : "<p>Let me think…</p>"}</div>` : ""}</div>
      ${more ? `<div class="chips">${["Make it simpler", "Give me an example", "Give me a memory trick", "Quiz me on this"].map(t => `<button class="chip" data-do="starter">${t}</button>`).join("")}</div>` : ""}
      ${problem ? `<p class="oops-text" role="alert">${esc(problem)}</p>` : ""}${composer("Ask the next question")}
      <div class="row">${busy === "chat" ? `<button class="btn line" data-do="stop">Stop</button>` : `${Tutor.canSearch ? `<button class="btn line" data-do="search">Search the web and answer</button>` : ""}<button class="link" data-do="clear-chat">Clear this chat</button>`}</div>`, "talking");
  }

  /* asking Claude */
  let stopper = null;
  const showText = () => { let wait = false; return t => { partial = t; if (!wait) { wait = true; requestAnimationFrame(() => { wait = false; const el = $("#partial"); if (el && busy) el.innerHTML = md(partial); }); } }; };
  async function ask(text, { search, full } = {}) {
    text = text.trim();
    if (!text || busy) return;
    if (!live()) { window.open(claudeLink(full || text), "_blank", "noopener"); store.draft = ""; save(); poke = "I opened that in Claude for you."; return route(true); }
    closeRound(); screen = "chat";
    store.chat.push({ role: "user", content: full || text, shown: text }); store.draft = ""; busy = "chat"; partial = ""; problem = ""; save(); go("#tutor");
    $("#partial")?.scrollIntoView({ block: "center" });
    stopper = new AbortController();
    try {
      const res = await Tutor.chat(store.chat, info(), { search, signal: stopper.signal, onText: showText() });
      store.chat.push({ role: "assistant", content: res.text + (res.cut ? "\n\n(The answer was cut short. Ask me to go on.)" : ""), sources: res.sources });
    } catch (err) {
      if (stopper.signal.aborted && partial) store.chat.push({ role: "assistant", content: partial + "\n\n(Stopped.)" });
      else { store.chat.pop(); store.draft = text; if (!stopper.signal.aborted) problem = Tutor.explain(err); if (!store.chat.length) screen = "home"; }
    }
    store.chat = store.chat.slice(-30);
    busy = null; partial = ""; save();
    if (page === "tutor") route(true);
  }
  async function help(way) {
    const r = store.round, i = r?.i, q = r && (r.qs[i].full || r.qs[i]);
    if (!q || busy) return;
    busy = "help"; partial = ""; problem = ""; route(true);
    stopper = new AbortController();
    try {
      const res = await Tutor.chat([{ role: "user", content: `${asText(q, r.kind === "bluff" ? -1 : r.picks[i])} ${way === "trick" ? "Give me one short memory trick for it, two or three sentences." : "Explain it as if I am twelve, in under 80 words."} Do not end with a question.` }], info(), { signal: stopper.signal, onText: showText() });
      r.help[i] = { text: res.text };
    } catch (err) { if (!stopper.signal.aborted) problem = Tutor.explain(err); else if (partial && store.round === r) r.help[i] = { text: partial }; }
    busy = null; partial = ""; save();
    if (page === "tutor") route(true);
  }
  async function makeSet(topic) {
    if (busy || !topic) return;
    busy = "make"; note = ""; route(true);
    stopper = new AbortController();
    try {
      const qs = await Tutor.makeQuestions(topic, 5, info(), stopper.signal);
      busy = null;
      if (qs.length >= 3) return play("quiz", { qs, ai: true, name: `Quiz: ${topic}` });
      note = "The questions did not come out right. Try again, or name the topic in another way.";
    } catch (err) { busy = null; note = stopper.signal.aborted ? "" : Tutor.explain(err); }
    if (page === "tutor") route(true);
  }
  // Bindu's line at the top of another page.
  const aside = (mood, text, button = "") => `<section class="says">${Bindu.draw(mood, store.style)}<div class="bubble"><p>${text}</p>${button ? `<div class="row">${button}</div>` : ""}</div></section>`;
  const askLink = (label, text) => (live() ? `<button class="btn line" data-do="ask-this" data-text="${esc(text)}">${label}</button>` : `<a class="btn line" target="_blank" rel="noopener" href="${esc(claudeLink(text))}">${label}</a>`);

  /* ---------- progress ---------- */
  function progressView() {
    const by = totals(), tests = store.attempts.filter(a => a.kind !== "practice"), done = store.attempts.reduce((n, a) => n + a.right + a.wrong, 0);
    const weak = Object.entries(by).filter(x => x[1][1] >= 5).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0];
    const topicOf = s => (Make.topics.includes(s) ? s : "General knowledge"), low = weak && weak[1][0] / weak[1][1] < .8;
    if (!store.attempts.length) return `<section class="stack"><h1 tabindex="-1">Your progress</h1><p style="max-width:60ch">Nothing here yet. Your marks and weak subjects show up once you have answered some questions.</p></section>${aside("happy", "Five questions with me, and this page wakes up.", `<button class="btn" data-do="play" data-id="quiz">Quiz me</button><button class="btn line" data-do="mock" data-id="ssc" data-size="short">Take a 12-minute test</button>`)}`;
    return `<section class="stack"><h1 tabindex="-1">${plural(done, "question")} answered so far</h1><p>${tests.length ? `${plural(tests.length, "test")} finished. ` : ""}${weak ? `Your weakest subject is ${esc(weak[0])}, at ${Math.round(100 * weak[1][0] / weak[1][1])}%.` : "Answer a few more to see your weak subjects."}</p></section>
      ${weak ? aside(low ? "think" : "happy", low ? `Let's work on ${esc(weak[0])} together.` : "Even your weakest subject looks good. Shall we keep it that way?", `<button class="btn" data-do="topic" data-id="${esc(topicOf(weak[0]))}">Ten questions on ${esc(topicOf(weak[0]))}</button>${store.mistakes.length ? `<button class="btn line" data-do="mistakes">Fix my ${store.mistakes.length > 1 ? plural(store.mistakes.length, "wrong answer") : "wrong answer"}</button>` : ""}`) : ""}
      ${Object.keys(by).length ? `<section><h2 style="margin-bottom:10px">By subject, weakest first</h2>${subjects(by)}</section>` : ""}
      <section><h2 style="margin-bottom:6px">Tests and practice</h2><table class="table"><thead><tr><th>Date</th><th>Test</th><th class="num">Marks</th></tr></thead><tbody>${store.attempts.slice(0, 30).map(a => `<tr><td>${new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td><td>${esc(a.name)}<br><span class="soft small">${a.right} right, ${a.wrong} wrong, ${a.blank} blank</span></td><td class="num">${num(a.marks)} / ${num(a.max)}</td></tr>`).join("")}</tbody></table></section>
      <section><button class="link" data-do="reset">Delete all my results</button></section>`;
  }

  /* ---------- pages ---------- */
  const PAGES = { dates: datesView, papers: papersView, mocks: mocksView, tutor: tutorView, progress: progressView, test: testView, result: resultView };
  const TITLES = { dates: "Dates", papers: "Past papers", mocks: "Mock tests", tutor: "Bindu", progress: "Progress", test: "Test", result: "Result" };
  let page = "";
  function strip() {
    const r = store.run, el = $("#running"), show = running() && !r.waiting && r.kind !== "practice" && page !== "test";
    el.hidden = !show;
    if (show) el.innerHTML = `<div class="row"><span>${esc(r.name)}${r.endAt ? `: <span data-clock></span> left` : ""}</span><a href="#test">Go back to the test</a></div>`;
    tick();
  }
  function route(same) {
    const h = location.hash.slice(1), to = PAGES[h] ? h : "tutor", stay = same === true || to === page;
    const k = document.activeElement?.dataset?.k, field = document.activeElement?.name, y = scrollY;
    if (page === "tutor" && to !== "tutor") { screen = "home"; poke = ""; problem = ""; popped = false; }
    page = to;
    view.classList.toggle("wide-page", to === "tutor");
    view.innerHTML = PAGES[to]();
    document.title = to === "tutor" ? "Pariksha tutor" : `${TITLES[to]} | Pariksha tutor`;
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
    topic: el => play("quiz", { topic: el.dataset.id, n: 10 }),
    mistakes: () => play("fix"),
    "fix-last": () => { const r = store.last; play("fix", { qs: r.qs.filter((q, i) => r.score.each[i] === "wrong") }); },
    "fix-round": () => { const r = store.round; play("fix", { qs: r.qs.filter((q, i) => r.picks[i] !== q.a).map(q => q.full || q) }); },
    play: el => play(el.dataset.id),
    again: () => { const r = store.round; play(r.kind === "fix" ? (store.mistakes.length ? "fix" : "quiz") : r.ai ? "quiz" : r.kind, { topic: r.topic, n: r.qs.length }); },
    learned: () => { store.round.phase = "ask"; popped = false; save(); route(true); scrollTo(0, 0); $("h1", view)?.focus({ preventScroll: true }); },
    pick: el => answer(+el.dataset.a),
    half: () => { const r = store.round, q = r.qs[r.i], bad = [0, 1, 2, 3].filter(a => a !== q.a); bad.splice(Math.floor(Math.random() * 3), 1); r.cut[r.i] = bad; r.half = false; save(); route(true); },
    "r-next": nextQuestion,
    help: el => help(el.dataset.id),
    home: () => { if (busy) stopper?.abort(); closeRound(); screen = "home"; poke = ""; problem = ""; popped = false; save(); route(true); scrollTo(0, 0); $("h1", view)?.focus({ preventScroll: true }); },
    chat: () => { screen = "chat"; popped = false; route(true); $(".composer")?.scrollIntoView({ block: "end" }); },
    poke: () => { poke = Bindu.any(Bindu.POKES.filter(t => t !== poke)); route(true); $(".pal .bindu")?.classList.add("poked"); $(".poke")?.focus({ preventScroll: true }); },
    "ask-this": el => ask(el.dataset.text),
    clock: () => { const r = store.run; r.waiting = false; r.startedAt = Date.now(); r.endAt = Date.now() + r.minutes * 60000; save(); route(); },
    "no-clock": () => { store.run.waiting = false; store.run.startedAt = Date.now(); save(); route(); },
    drop: () => { store.run = null; save(); go("#papers"); },
    mark: el => { const r = store.run, i = +el.dataset.q, a = +el.dataset.a; r.ans[i] = r.ans[i] === a ? -1 : a; save(); for (const b of el.parentNode.querySelectorAll("button")) b.setAttribute("aria-checked", r.ans[i] === +b.dataset.a); $("#done-count").textContent = `${answered(r)} of ${r.n} filled`; },
    answer: el => { const r = store.run, a = +el.dataset.a; if (!r) return; r.ans[r.cur] = r.ans[r.cur] === a ? -1 : a; save(); route(true); },
    next: () => { store.run.cur++; save(); route(true); toTop(); },
    prev: () => { store.run.cur--; save(); route(true); toTop(); },
    jump: el => { store.run.cur = +el.dataset.q; save(); route(true); toTop(); },
    flag: () => { const r = store.run; if (r.flag[r.cur]) delete r.flag[r.cur]; else r.flag[r.cur] = true; save(); route(true); },
    finish: askFinish,
    filter: el => { filter = el.dataset.id; route(true); },
    "ask-paper": el => { const r = store.last, i = +el.dataset.q; store.draft = `This is question ${i + 1} from ${r.name}. I marked ${L[r.ans[i]]}, but the official key says ${r.key[i]}. Please explain why.\n\nQuestion: (paste or type the question here)`; closeRound(); screen = "home"; save(); go("#tutor"); setTimeout(() => { const el = $("#q"); el?.focus(); el?.setSelectionRange(el.value.length - 33, el.value.length); }, 60); },
    starter: el => ask(el.querySelector("span:last-child")?.textContent || el.textContent),
    search: () => ask($("#q").value, { search: true }),
    stop: () => stopper?.abort(),
    "clear-chat": () => { store.chat = []; problem = ""; screen = "home"; popped = false; save(); route(true); scrollTo(0, 0); },
    reset: () => sure("Delete all results and saved wrong answers from this browser? This cannot be undone.", "Delete them", () => { store.attempts = []; store.mistakes = []; store.last = null; store.round = null; store.streak = null; save(); route(true); })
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
    if (e.target.dataset.change === "draft") { store.draft = e.target.value; save(); }
  });
  document.addEventListener("change", e => { if (e.target.dataset.change === "set") { store[e.target.name] = e.target.value; save(); route(true); } });
  document.addEventListener("keydown", e => {
    if (e.target.id === "q" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); return e.target.form.requestSubmit(); }
    if (e.ctrlKey || e.metaKey || e.altKey || $("#ask").open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !["tutor", "test"].includes(page)) return;
    const a = "abcd".indexOf(e.key.toLowerCase());
    if (a >= 0) $(`.opt[data-a="${a}"]:not(:disabled)`)?.click();
    if (page === "test" && e.key === "ArrowRight") $('[data-do="next"]')?.click();
    if (page === "test" && e.key === "ArrowLeft") $('[data-do="prev"]:not(:disabled)')?.click();
  });
  addEventListener("hashchange", () => route());
  $("#face").innerHTML = Bindu.face();
  if (!location.hash) try { history.replaceState(null, "", "#tutor"); } catch { /* not allowed in this frame */ }
  route();
  started = true;
  Tutor.ready.then(() => { if (page !== "test") route(true); });
}
