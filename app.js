{
  const $ = (s, r = document) => r.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = "ABCD";
  const view = $("#view");

  /* ---------- what is saved in this browser ---------- */
  const KEY = "pariksha-tutor-1";
  const fresh = () => ({ groups: ["upsc", "ssc", "bank", "assam"], goal: "upsc", applied: {}, own: [], attempts: [], mistakes: [], run: null, last: null, chat: [], draft: "", style: "base", lang: "en", round: null, streak: null, aim: 20, path: {}, days: {}, sound: null, look: "", missed: 0, fixed: 0, about: true, registered: {} });
  let store = fresh();
  try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* start fresh */ }
  if (store.run?.kind === "practice") store.run = null;
  if (store.last?.kind === "practice") store.last = null;
  if (store.round && !store.round.queue) store.round = null; // a round from the first version
  store.missed = Math.max(store.missed, store.fixed + store.mistakes.length); // wrong answers saved before the app counted them
  for (const e of DATES) if (store.applied[e.id]) { store.registered[e.exam] = true; delete store.applied[e.id]; } // ticks from before, when each date had its own
  if (!store.retro) { store.retro = true; if (store.style === "friend") store.style = "base"; } // Bindu became a commander in the fifth version
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); $("#saved").textContent = "Your answers and results are saved only in this browser."; }
    catch { $("#saved").textContent = "This browser is not saving data, so your results will be lost when you close the page."; }
  }

  /* ---------- light and dark: the device decides until the student picks one ---------- */
  const root = document.documentElement;
  const isDark = () => getComputedStyle(root).colorScheme === "dark" || (getComputedStyle(root).colorScheme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  function paint() {
    if (store.look) root.dataset.look = store.look; else delete root.dataset.look;
    const dark = isDark(), b = $(".look");
    b.innerHTML = Art.icon(dark ? "sun" : "moon"); b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); b.title = b.getAttribute("aria-label");
    $("#bar-colour").content = dark ? "#0b0f18" : "#fffaea";
    Art.paint(dark);
  }
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paint);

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
  const omr = (n, until) => `<div class="days" role="img" aria-label="${esc(`${plural(n, "day")} ${until}`)}"><p>Days left</p><b>${[...String(Math.min(n, 999)).padStart(3, "0")].map(x => `<i>${x}</i>`).join("")}</b><span>${esc(until)}</span></div>`;
  const short = s => say(s, { day: "numeric", month: "long" });
  const heroText = { open: e => `registration opens for ${e.exam}`, close: e => `the last date to register for ${e.exam}`, exam: e => `${e.exam} ${e.what.replace(/,.*/, "")}`, own: e => e.exam };
  const nextDate = () => allDates().filter(shown).find(e => daysTo(e.date) >= 0 && heroText[e.kind] && e.status !== "reported" && !(store.registered[e.exam] && e.kind !== "exam"));

  // The exam a date belongs to, by the five choices on the dashboard. Some Assam dates belong to none of them.
  const goalOf = e => (e.g !== "assam" ? e.g : e.exam.startsWith("APSC") ? "apsc" : e.exam.startsWith("ADRE") ? "adre" : "");
  const portal = e => REGISTER[e.g === "upsc-more" ? "upsc" : goalOf(e)];
  // One entry for each exam: open now or still to come first, then the ones that have closed.
  function registrations() {
    const by = {}, over = r => daysTo(r.close.date) < 0;
    for (const e of DATES) if (e.kind === "open" || e.kind === "close") (by[e.exam] ||= { exam: e.exam, g: e.g })[e.kind] = e;
    return Object.values(by).filter(r => r.open && r.close).sort((a, b) => over(a) - over(b) || (a.open.date < b.open.date ? -1 : 1));
  }
  function regState(r) {
    const opens = daysTo(r.open.date), left = daysTo(r.close.date);
    return store.registered[r.exam] ? ["done", `${Art.icon("tick")}Registered`] : left < 0 ? ["none", "Registration closed"]
      : opens > 0 ? ["soon", opens === 1 ? "Opens tomorrow" : `Opens in ${opens} days`] : ["now", left ? `Open now, ${plural(left, "day")} left` : "Open now, today is the last day"];
  }
  const regTick = exam => `<button class="chip" data-do="registered" data-k="reg-${esc(exam)}" data-id="${esc(exam)}" aria-pressed="${!!store.registered[exam]}"><span class="bub"></span>I have registered</button>`;
  const portalLink = (r, now) => { const p = portal(r); return p ? out(p.url, now ? "Register now" : "Go to the website", `btn${now ? "" : " line"}`) : ""; }; // no site is known for some Assam exams
  const examAfter = exam => allDates().find(e => e.exam === exam && e.kind === "exam" && daysTo(e.end || e.date) >= 0);
  const wall = (cls, state, html) => `<li class="sheet pad reg ${cls}"><p class="state">${state}</p>${html}</li>`;
  function regCard(r) {
    const [cls, state] = regState(r), ex = examAfter(r.exam), tip = portal(r)?.tip;
    return wall(cls, state, `<h3>${esc(r.exam)}</h3><div class="regin">
      <dl><div><dt>Opens</dt><dd>${say(r.open.date)}</dd></div><div><dt>Last date</dt><dd>${say(r.close.date)}</dd></div>${ex ? `<div><dt>${esc(ex.what)}</dt><dd>${say(ex.date)}</dd></div>` : ""}${portal(r) ? `<div><dt>Website</dt><dd>${portal(r).site}</dd></div>` : ""}</dl>
      <div>${tip && (cls === "soon" || cls === "now") ? `<p>${esc(cls === "soon" ? tip : tip.replace("You can start before it opens: create", "Create").replace("Only the exam's own form is left for later.", "Then apply for the exam itself."))}</p>` : ""}
      <div class="row">${portalLink(r, cls === "now")}${regTick(r.exam)}</div>
      <p class="links">${cls === "done" || cls === "none" ? "" : out(calendarLink(cls === "soon" ? r.open : r.close), cls === "soon" ? "Add the opening date to my calendar" : "Add the last date to my calendar")}${out(r.close.src, "Official calendar")}</p></div></div>`);
  }
  const waitCard = w => wall("none", "Not announced yet", `<h3>${esc(w.exam)}</h3><p>${esc(w.text)}</p><p class="links">${out(w.link, "Check " + esc(w.site))}</p>`);

  function datesView() {
    const list = allDates().filter(shown).filter(e => e.kind !== "open" && e.kind !== "close");
    const coming = list.filter(e => daysTo(e.end || e.date) >= 0), past = list.filter(e => daysTo(e.end || e.date) < 0), next = nextDate();
    const months = {};
    for (const e of coming) (months[say(daysTo(e.date) < 0 ? isoToday() : e.date, { month: "long", year: "numeric" })] ||= []).push(e);
    const old = daysTo(CHECKED_ON) < -30, regs = registrations().filter(shown), waiting = WAITING.filter(w => store.groups.includes(w.g)), noDate = waiting.filter(w => w.kind === "exam");
    return `
      <section class="hero"><div>
        <h1 tabindex="-1">Exam dates and registration</h1>
        <p>See when registration opens and closes, go to the right website, and tick off the exams you have registered for. This app can't register you. You do that on the exam's own website.</p>
        <div class="chips" role="group" aria-label="Exams to show">${GROUPS.map(g => `<button class="chip" data-do="group" data-k="g-${g.id}" data-id="${g.id}" aria-pressed="${store.groups.includes(g.id)}"><span class="bub"></span>${g.name}</button>`).join("")}</div>
      </div>${next ? omr(daysTo(next.date), `until ${heroText[next.kind](next)}`) : ""}</section>
      <section class="stack"><h2>Registration</h2>
        ${regs.length ? `<ul class="regs big">${regs.map(regCard).join("")}</ul>` : ""}
        ${waiting.some(w => w.kind === "open") ? `<ul class="regs">${waiting.filter(w => w.kind === "open").map(waitCard).join("")}</ul>` : regs.length ? "" : "<p>Turn on an exam above.</p>"}
        <p class="small ${old ? "t-bad" : "soft"}">Dates last checked on ${say(CHECKED_ON)}.${old ? " That is more than a month ago, so check the official site before you rely on them." : " They can change, so check the official site before you register."}</p>
      </section>
      <section class="stack"><h2>Exam dates</h2><div class="${noDate.length ? "split" : "stack"}">
        <div>
          ${Object.entries(months).map(([m, es]) => `<div class="month"><h3>${m}</h3><ul class="dates">${es.map(dateRow).join("")}</ul></div>`).join("") || `<p>No dates to show. Turn on an exam above.</p>`}
          ${past.length ? `<details><summary>Dates that have passed (${past.length})</summary><ul class="dates">${past.reverse().map(dateRow).join("")}</ul></details>` : ""}
          <details${store.addOpen ? " open" : ""}><summary>Add your own date</summary>
            <form class="add" data-form="own"><label>Exam or reminder<input type="text" name="exam" maxlength="80" required autocomplete="off"></label><label>Date<input type="date" name="date" required></label><button class="btn" type="submit">Add the date</button></form>
          </details>
          <p style="margin-top:14px">${askLink("Plan my study with Bindu", starters()[0])}</p>
        </div>
        ${noDate.length ? `<aside class="sheet pad"><h3>No exam date yet</h3><ul class="wait">${noDate.map(w => `<li><h3>${esc(w.exam)}</h3><p>${esc(w.text)}</p>${out(w.link, "Check " + esc(w.site))}</li>`).join("")}</ul></aside>` : ""}
      </div></section>`;
  }
  // On the dashboard: the chosen exam's registration and its next exam date, side by side.
  function datesPanel() {
    const mine = e => goalOf(e) === store.goal, r = registrations().find(mine), wait = kind => WAITING.find(w => mine(w) && w.kind === kind);
    const ex = allDates().find(e => mine(e) && e.kind === "exam" && e.status === "official" && daysTo(e.end || e.date) >= 0), noReg = wait("open"), noEx = wait("exam"), left = ex && daysTo(ex.date);
    const [cls, state] = r ? regState(r) : ["none", "Not announced yet"], tile = (label, c, s, html) => wall(c, s, html).replace('<p class="state">', `<h3>${label}</h3><p class="state">`);
    return `<h2 id="reg">Registration and exam dates</h2><ul class="regs">
      ${tile("Registration", cls, state, `${r ? `<p>${esc(r.exam)}: ${short(r.open.date)} to ${short(r.close.date)}${portal(r) ? `, on ${portal(r).site}` : ""}.</p><div class="row">${portalLink(r, cls === "now")}${regTick(r.exam)}</div>` : noReg ? `<p>${esc(noReg.exam)}. ${esc(noReg.text)}</p><p class="links">${out(noReg.link, "Check " + esc(noReg.site))}</p>` : ""}`)}
      ${tile("Exam", ex ? "" : "none", ex ? (left > 0 ? `${plural(left, "day")} to go` : "On now") : "No exam date yet", `<p>${ex ? `${esc(ex.exam)}, ${esc(ex.what)}: ${say(ex.date)}.` : noEx ? `${esc(noEx.exam)}. ${esc(noEx.text)}` : "No exam date has been announced."}</p><div class="row"><a class="btn line" href="#dates">See all dates</a></div>`)}</ul>`;
  }
  const iso = n => `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  const isoToday = () => iso(midnight());
  // A streak from the first version, shown as days in the week.
  if (store.streak && !Object.keys(store.days).length) for (let k = 0; k < Math.min(store.streak.n, 60); k++) { const d = toDay(store.streak.last); d.setDate(d.getDate() - k); store.days[iso(d)] = 0; }
  function dateRow(e) {
    const reg = !!store.registered[e.exam], ask = e.kind === "exam" && !registrations().some(r => r.exam === e.exam), status = { official: "Official", reported: "Not confirmed officially", own: "Added by you" }[e.status];
    return `<li><time datetime="${e.date}">${toDay(e.date).getDate()}<small>${say(e.date, { weekday: "short" })}</small></time>
      <div class="main"><h3>${esc(e.exam)}</h3><p>${esc(e.what)}${e.end ? `, ${say(e.date, { day: "numeric", month: "short" })} to ${say(e.end, { day: "numeric", month: "short" })}` : ""}</p>${e.note ? `<p class="soft small">${esc(e.note)}</p>` : ""}</div>
      <span class="left">${leftText(e)}</span>
      <div class="acts"><span class="tag ${e.status === "official" ? "official" : ""}">${status}</span>${e.src ? out(e.src, "Source") : ""}${daysTo(e.date) >= 0 ? out(calendarLink(e), "Calendar") : ""}${ask ? `<button data-do="registered" data-k="reg-${e.id}" data-id="${esc(e.exam)}" aria-pressed="${reg}"><span class="bub"></span>I have registered</button>` : reg ? `<span class="tag yes">${Art.icon("tick")}Registered</span>` : ""}${e.g === "own" ? `<button data-do="remove-own" data-id="${esc(e.id)}">Remove</button>` : ""}</div></li>`;
  }

  /* ---------- past papers ---------- */
  const kinds = now => `<nav class="kinds" aria-label="Practice">${[["practice", "Games"], ["mocks", "Mock tests"], ["papers", "Past papers"]].map(([h, t]) => `<a href="#${h}"${h === now ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;
  function papersView() {
    const best = id => { const a = store.attempts.filter(x => x.ref === id); return a.length ? a.reduce((x, y) => (y.marks > x.marks ? y : x)) : null; };
    const block = (exam, intro) => {
      const ps = PAPERS.filter(p => p.exam === exam), years = [...new Set(ps.map(p => p.year))];
      return `<section><h2>${exam}</h2><p class="soft" style="margin:6px 0 16px;max-width:70ch">${intro}</p><div class="years">${years.map(y => `<div class="year"><b>${y}</b>${ps.filter(p => p.year === y).map(p => {
        const b = best(p.id);
        return `<div class="paper"><h3>${p.title}</h3><p class="soft small">${p.n} questions, 200 marks, 2 hours${b ? `. Your best: ${num(b.marks)}` : ""}</p><div class="row">${out(p.url, "Open paper", "btn line")}<button class="btn" data-do="paper" data-id="${p.id}">Answer sheet</button></div></div>`;
      }).join("")}</div>`).join("")}</div></section>`;
    };
    return `${kinds("papers")}<section class="stack"><h1 tabindex="-1">Four years of past papers</h1>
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
  const topShare = id => { const a = store.attempts.filter(x => x.ref === id && x.kind === "mock" && x.max); return a.length ? `<p class="best">Your best is ${Math.max(0, Math.round(100 * Math.max(...a.map(x => x.marks / x.max))))}%. Beat it.</p>` : ""; };
  function mocksView() {
    return `${kinds("mocks")}<section class="stack"><h1 tabindex="-1">Take a mock test</h1><p style="max-width:66ch">Every test is put together fresh, with a clock and negative marks. The questions were written for this app and are not from past papers. Maths and reasoning use new numbers each time.</p></section>
      <section class="mocks">${MOCKS.map(m => `<article class="sheet pad mock"><h2>${m.name}</h2><p class="soft">${m.real}</p>${topShare(m.id)}<div class="row">${["full", "short"].map(s => `<button class="btn ${s === "short" ? "line" : ""}" data-do="mock" data-id="${m.id}" data-size="${s}">${count(m[s])} questions, ${minutes(m, s)} min</button>`).join("")}</div></article>`).join("")}</section>`;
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
    const got = Math.ceil((s.right + s.wrong) / 2);
    if (got) earn(got);
    store.last = { ...r, score: s, at, points: got };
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
      <aside class="stack">${(r.locked ? [sec] : r.sections).map(s => `<div>${r.sections.length > 1 ? `<h3 style="margin-bottom:6px">${esc(s.name)}</h3>` : ""}${grid(s)}</div>`).join("")}<p class="soft small">Filled circles are answered. A dashed ring means you marked it to check.</p></aside></div>`;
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
        ${r.points ? `<p><b>+${r.points} points</b> for your daily goal, one for every two answers.</p>` : ""}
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

  /* ---------- points, streak and the daily goal ---------- */
  const PLANS = [[10, "Easy: 1 lesson a day"], [20, "Normal: 2 lessons a day"], [30, "Hard: 3 lessons a day"], [50, "Expert: 5 lessons a day"]];
  const points = () => store.days[isoToday()] || 0;
  const streak = () => (store.streak && daysTo(store.streak.last) >= -1 ? store.streak.n : 0);
  // Adds points for today and keeps the streak. True when this reaches today's goal.
  function earn(n) {
    const had = points(), s = store.streak, gap = s ? daysTo(s.last) : null;
    store.days[isoToday()] = had + n;
    if (gap !== 0) store.streak = { last: isoToday(), n: gap === -1 ? s.n + 1 : 1 };
    return had < store.aim && had + n >= store.aim;
  }
  function week() {
    const t = midnight(), now = (t.getDay() + 6) % 7;
    return `<ol class="week">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((l, i) => {
      const d = new Date(t); d.setDate(t.getDate() - now + i);
      const on = iso(d) in store.days;
      return `<li${i === now ? ' class="now"' : ""}><span class="bub${on ? " on" : ""}" aria-hidden="true">${on ? Art.icon("star") : ""}</span>${l}<span class="hide">${on ? ": studied" : i <= now ? ": not studied" : ""}</span></li>`;
    }).join("")}</ol>`;
  }
  const today = () => `<div class="today"><p><b>${Art.icon("star")}${points() >= store.aim ? "Today's goal is done" : `${points()} of ${store.aim} points`}</b><span>${Art.icon("fire")}${streak() ? `${plural(streak(), "day")} in a row` : "No days in a row yet"}</span></p>${ten(Math.min(1, points() / store.aim))}</div>${week()}`;
  function stats() {
    $("#stats").innerHTML = `<a href="#progress" title="Days in a row" aria-label="${plural(streak(), "day")} in a row">${Art.icon("fire")}${streak()}</a><a href="#progress" title="Points today, out of your daily goal" aria-label="${points()} of ${store.aim} points today">${Art.icon("star")}${points()}/${store.aim}</a>`;
  }
  /* ---------- the race: this week against last week, using only your own points ---------- */
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  function standing() {
    const t = midnight(), now = (t.getDay() + 6) % 7;
    const sum = (from, to) => { let n = 0; for (let b = from; b >= to; b--) { const d = new Date(t); d.setDate(t.getDate() - b); n += store.days[iso(d)] || 0; } return n; };
    const me = sum(now, 0), total = sum(now + 7, now + 1), old = total > 0;
    // With no points last week, the rival runs at the pace of the daily goal, from the first day of study.
    const first = Object.keys(store.days).sort()[0], start = !first ? now : Math.max(0, now + daysTo(first));
    const rival = old ? sum(now + 7, 7) : store.aim * (now - start + 1), end = Math.max(store.aim * (old ? 5 : 7 - start), total);
    return { me, rival, old, end, gap: me - rival, day: DAYS[now] };
  }
  function verdict() {
    const { me, rival, old, end, gap, day } = standing(), who = old ? "last week's you" : "your daily goal", need = Math.ceil(-gap / 10);
    return !me ? ["Ready.", old ? `Last week you had ${plural(rival, "point")} by ${day}.` : "Your first lesson starts this week's race against your daily goal."]
      : me >= end ? ["Flag reached.", old ? "You beat last week's you." : "You reached this week's target."]
        : gap > 0 ? [`${plural(gap, "point")} ahead`, `of ${who} on ${day}.`] : gap ? [`${plural(-gap, "point")} behind`, `${who}. ${need === 1 ? "One lesson catches" : `${need} lessons catch`} up.`] : ["Level", `with ${who} on ${day}.`];
  }
  const raceMood = () => { const { me, end, gap } = standing(); return !me || (!gap && me < end) ? "idle" : me >= end || gap > 0 ? "happy" : "think"; };
  // Two soldiers on two ledges: last week's you (or the daily goal) behind, this week's you in front.
  function lanes(just = 0) {
    const { me, rival, old, end, day } = standing(), at = n => Math.min(1, Math.max(0, n) / end);
    const lane = (who, n, from, name) => `<div class="lane ${who}"><div class="at${at(n) > .5 ? " far" : ""}" style="--p:${at(n)};--from:${at(from)}"><i class="man"></i><span>${name} <b>${n}</b></span></div><i class="flag"></i></div>`;
    return `<div class="lanes" role="img" aria-label="You have ${plural(me, "point")} this week. ${old ? `Last week by ${day}` : "Your daily goal so far"}: ${rival}.">${lane("ghost", rival, rival, old ? "Last week" : "Daily goal")}${lane("me", me, me - just, "You")}</div>`;
  }
  let speaker = null;
  function sound(kind) {
    if (!(store.sound ?? !!window.PHONE)) return;
    try {
      speaker ||= new AudioContext();
      const t = speaker.currentTime;
      // Each note: when it starts, its pitch, the pitch it slides to, and how long it lasts.
      for (const [at, from, to, d] of { good: [[0, 1200, 300, .09], [.16, 1200, 300, .09], [.32, 1200, 300, .09], [.55, 180, 40, .3]], bad: [[0, 420, 90, .22], [.2, 140, 60, .25]], pair: [[0, 880, 1320, .08]], radio: [[0, 1500, 1400, .03], [.05, 1050, 1000, .04]], end: [[0, 392, 392, .11], [.12, 523, 523, .11], [.24, 659, 659, .11], [.36, 784, 784, .2], [.58, 659, 659, .1], [.7, 1047, 1047, .4]] }[kind]) {
        const o = speaker.createOscillator(), g = speaker.createGain();
        o.type = "square"; o.frequency.setValueAtTime(from, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + d);
        g.gain.setValueAtTime(.045, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + d);
        o.connect(g).connect(speaker.destination); o.start(t + at); o.stop(t + at + d + .02);
      }
    } catch { /* no sound here */ }
  }

  /* ---------- the tutor: Bindu ---------- */
  const GOALS = { upsc: "UPSC Civil Services", ssc: "SSC CGL and CHSL", bank: "bank PO and Clerk exams (IBPS, SBI)", apsc: "APSC CCE", adre: "ADRE Grade III and IV" };
  const goalName = k => GOALS[k][0].toUpperCase() + GOALS[k].slice(1);
  const LANGS = { en: ["English", "Answer in plain, simple English."], hi: ["हिन्दी", "Answer in simple Hindi, in Devanagari script. Give exam terms in English too."], as: ["অসমীয়া", "Answer in simple Assamese, in Assamese script. Give exam terms in English too."] };
  const MIX = {
    upsc: [["Statements", 2], ["General knowledge", 3]], ssc: [["Maths", 1], ["Reasoning", 1], ["English", 1], ["General knowledge", 2]],
    bank: [["Banking", 2], ["Maths", 1], ["Reasoning", 1], ["English", 1]], apsc: [["Assam", 2], ["General knowledge", 2], ["Statements", 1]],
    adre: [["Assam", 2], ["General knowledge", 1], ["Maths", 1], ["Reasoning", 1]]
  };
  const topicName = t => ({ Mixed: "A bit of everything", Statements: "UPSC statement questions" }[t] || t);
  let busy = null, partial = "", problem = "", notice = "", popped = false;
  const live = () => Tutor.state === "ready";
  const style = () => Bindu.STYLES[store.style] || Bindu.STYLES.friend;

  function totals() {
    const by = {};
    for (const a of store.attempts) for (const [s, [r, t]] of Object.entries(a.by || {})) { (by[s] ||= [0, 0]); by[s][0] += r; by[s][1] += t; }
    return by;
  }
  const weakest = () => Object.entries(totals()).filter(([, [r, t]]) => t >= 5 && r / t < .8).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0]?.[0];
  const info = () => ({ today: say(isoToday()), goal: GOALS[store.goal], tone: style().tone, lang: LANGS[store.lang][1], results: Object.entries(totals()).map(([s, [r, t]]) => `${s} ${r}/${t}`).join(", ") });

  function quizSet(topic, n) {
    if (topic !== "Mixed") return Make.set([[topic, n, topic]]).qs;
    const qs = Make.set(MIX[store.goal].map(([s, k]) => [s, k, "Mixed"])).qs, w = weakest(), extra = w && Make.one(w);
    if (extra && !qs.some(q => q.q === extra.q)) qs[qs.length - 1] = extra;
    return qs;
  }
  const bluffSubjects = () => ({ ssc: [...Make.GK, "English"], bank: ["Banking", "Banking", ...Make.GK], apsc: ["Assam", "Assam", "Assam", ...Make.GK], adre: ["Assam", "Assam", "Assam", ...Make.GK] }[store.goal] || Make.GK);
  const lessonSubjects = () => ({ ssc: ["Maths", "Reasoning", "English", "Geography", "Science"], bank: ["Maths", "Reasoning", "Banking", "English"], adre: ["Assam", "Maths", "Reasoning"] }[store.goal] || bluffSubjects().filter(s => s !== "Economy"));

  /* ---------- Bindu answers when you tap ----------
     heard is the last answer: { mood, b, text, act, snap }. A new page, a new task or a checked
     answer clears it. The words come out one at a time, as if over the radio. */
  let heard = null, turns = 0, step = 0, pokes = [], snaps = 0;
  function reply(mood, text, more = {}) {
    heard = { mood, text, at: Date.now(), n: ++turns, ...more };
    $("#heard").textContent = `${more.b || ""} ${text}`;
    sound("radio"); route(true);
    // The button that was tapped may be gone, so the keyboard goes back to Bindu.
    if (document.activeElement === document.body) [...document.querySelectorAll(".com")].find(el => el.offsetParent)?.focus({ preventScroll: true });
  }
  const heardLine = () => `${heard.n} ${heard.b || ""} ${heard.text}`;
  function spoken() {
    let i = 0;
    const words = t => t.split(" ").map(w => `<span style="--i:${i++}">${esc(w)}</span>`).join(" ");
    return `<span class="words" style="--since:${heard.at - Date.now()}ms">${heard.b ? `<b>${words(heard.b)}</b> ` : ""}${words(heard.text)}</span>`;
  }
  const sayNew = list => Bindu.any(list.filter(t => t !== heard?.text));
  const dateText = e => `${daysTo(e.date) ? "until " : e.kind === "open" ? "" : "is "}${heroText[e.kind](e)}.`;
  const topicOf = s => (Make.topics.includes(s) ? s : "General knowledge");
  const doIt = (what, text, id = "") => `<button class="link" data-do="${what}" data-k="${what}"${id ? ` data-id="${esc(id)}"` : ""}>${esc(text)}</button>`;
  // "What now?": what the student's own results and dates say, one thing at a time.
  function orders() {
    const now = current(units()), half = store.round && !store.round.phase ? store.round : null, need = store.aim - points(), wrong = store.mistakes.length, w = weakest(), next = nextDate(), row = streak(), boss = now?.u.nodes.find(n => n.type === "test");
    return [
      half && ["Finish what you started.", `${half.name} is waiting.`, `<a class="link" href="#lesson">Continue</a>`],
      need > 0 ? [`${plural(need, "point")} to go today.`, `${plural(Math.ceil(need / 10), "lesson")} will do it.`, now ? doIt("start", "Start one", now.n.id) : ""] : ["Today's goal is done.", "Anything more is a bonus."],
      wrong && [`${plural(wrong, "wrong answer")} waiting.`, "Get one right and it leaves the list.", doIt("mistakes", "Fix them")],
      w && ["Your weak spot:", `${w}, at ${(([r, t]) => Math.round(100 * r / t))(totals()[w])}%.`, doIt("topic", "Ten questions on it", topicOf(w))],
      next && [daysTo(next.date) ? plural(daysTo(next.date), "day") : "Today", dateText(next), `<a class="link" href="#dates">Exam dates and registration</a>`],
      boss && now.n !== boss && ["Know this stage already?", "Beat the boss and all of it is clear.", doIt("start", "Fight the boss", boss.id)],
      row > 1 && [`${row} days in a row.`, points() ? "Today is already counted." : "One lesson today keeps it going."]
    ].filter(Boolean);
  }
  // The call on the dashboard: the race, an order, or a quick true or false.
  function callBox() {
    const [title, text] = verdict(), h = heard;
    const links = !h ? doIt("bindu", "What now?") + doIt("snap", "Test me")
      : h.snap ? `<button class="btn line" data-do="snap-say" data-k="snap-0" data-id="0">True</button><button class="btn line" data-do="snap-say" data-k="snap-1" data-id="1">False</button>`
        : h.told ? doIt("snap", "Another one") + doIt("bindu", "What now?") : (h.act || "") + doIt("bindu", "What else?") + doIt("snap", "Test me");
    return `<div class="verdict call">${Bindu.draw(h ? h.mood : raceMood(), h ? heardLine() : `${title} ${text}`, "home", `mini${h ? " tap" : ""}`)}<div><p>${h ? spoken() : `<b>${title}</b> ${text}`}</p><div class="calls">${links}</div></div></div>`;
  }
  const IDEAS = ["Why does the monsoon reach Kerala first?", "What is the difference between a bill and an act?", "How do I guess well when marks are cut for wrong answers?", "Show me how to find 17% of a number in my head.", "What is the difference between GDP and GNP?", "How should I revise in the last two weeks?", "Why are the tropics hot and the poles cold?", "Explain repo rate with a small shop as the example.", "How do I read a newspaper for this exam?"];
  function tapInLesson(r) {
    const it = task(r), left = new Set(r.queue.slice(r.i + (r.res ? 1 : 0))).size, more = left ? `${left} to go.` : "That was the last one.";
    if (r.res) return r.res.again ? reply("think", "Say the right answer out loud once. It helps it stick.") : reply(r.res.ok ? "happy" : "think", left ? `${more} ${r.res.ok ? "Keep moving." : "Take the next one."}` : more);
    if (it.k === "card") return reply("idle", it.worked ? "Follow the steps. The next one works the same way." : "Read them twice. The questions come from these.");
    if (it.k === "bluff") return reply("sly", "I'm not telling. Read it again, slowly.");
    if (r.type === "test") return reply("idle", `No clues in a boss fight. ${more}`);
    if (!r.clue) return reply("idle", `You had your clue. ${more}`);
    giveClue(r, it);
    $("#typed")?.focus({ preventScroll: true });
  }
  function giveClue(r, it) {
    const c = Path.clue(it, r.sel?.done);
    r.clue = false;
    if (c.cut) { r.cut = c.cut; if (c.cut.includes(r.sel)) r.sel = null; }
    save(); reply("sly", c.text);
  }

  /* ---------- a round: a lesson, a stage test or a game ----------
     items   the tasks                 queue   the order to do them in; a missed task joins the end again
     first   how each task went the first time: 1 right, 0 wrong, -1 "I don't know"
     sel     what is picked now        res     the result, once checked
     clue    true while Bindu still has the one clue to give */
  const STARTS = {
    quiz: (r, o) => { r.items = (o.qs || quizSet(r.topic, o.n || 5)).map(Path.choice); r.name = o.name || (r.topic === "Mixed" ? "Quick quiz" : topicName(r.topic)); r.ai = !!o.ai; },
    bluff: r => { r.items = Make.bluffs(bluffSubjects(), 5).map(q => ({ k: "bluff", q })); r.name = "Catch my bluff"; },
    learn: r => { const l = Make.lesson(lessonSubjects()); r.items = [l.worked ? { k: "card", worked: l.worked } : { k: "card", facts: l.facts }, ...l.qs.map(Path.choice)]; r.name = l.worked ? "Learn one method" : "Learn three facts"; },
    fix: (r, o) => { r.items = (o.qs || store.mistakes).slice(0, 10).map(Path.choice); r.name = "Your wrong answers"; },
    node: (r, o) => { const { u, n } = Path.find(o.id); r.items = n.build(); r.node = o.id; r.type = n.type; r.ink = u.ink; r.name = `${u.name}: ${n.name}`; }
  };
  function play(kind, o = {}) {
    if (busy) stopper?.abort();
    closeRound();
    const r = { kind, topic: o.topic || "Mixed", items: [], first: {}, tries: {}, help: {}, i: 0, sel: null, res: null, run: 0, best: 0, at: Date.now() };
    STARTS[kind](r, o);
    if (!r.items.length) return;
    r.clue = kind !== "bluff" && r.type !== "test" && r.type !== "bluff";
    heard = null;
    r.queue = r.items.map((_, i) => i);
    store.round = r; problem = ""; popped = false;
    save(); go("#lesson"); scrollTo(0, 0);
  }
  const remember = (q, ok) => markMistake(store, q, ok);
  // Adds the answered tasks to the results. Bluffs are half luck and pairs give hints,
  // so neither counts towards a subject.
  function closeRound() {
    const r = store.round;
    store.round = null;
    if (!r || r.saved || !Object.keys(r.first).length) return;
    let right = 0, wrong = 0, blank = 0; const by = {};
    for (const [id, how] of Object.entries(r.first)) {
      const it = r.items[id], s = it.q?.s || it.s;
      if (how === 1) right++; else if (how < 0) blank++; else wrong++;
      if (it.k !== "bluff" && it.k !== "match") { (by[s] ||= [0, 0])[1]++; if (how === 1) by[s][0]++; }
    }
    store.attempts.unshift({ kind: "practice", ref: r.node || r.name, name: r.name, at: Date.now(), marks: right, max: right + wrong + blank, right, wrong, blank, by, secs: Math.round((Date.now() - r.at) / 1000) });
    store.attempts = store.attempts.slice(0, 200);
  }
  const task = r => r.items[r.queue[r.i]];
  const inOrder = it => [...it.tiles.keys()].sort((a, b) => it.tiles[a][1] - it.tiles[b][1]);
  const GRADE = {
    choice: (it, s) => s === it.q.a, bluff: (it, s) => s === it.q.a, type: (it, s) => Math.abs(parseFloat(String(s).replace(/[,\s₹]/g, "")) - it.num) < 1e-6,
    order: (it, s) => s.every((k, i) => k === inOrder(it)[i]), match: (it, s) => !s.miss.length
  };
  const isReady = (it, s) => (it.k === "type" ? /\d/.test(s || "") : it.k === "order" ? s?.length === it.tiles.length : s !== null && s !== undefined);
  function check(skip) {
    const r = store.round, it = r && task(r);
    if (!it || r.res || it.k === "card" || (!skip && !isReady(it, r.sel))) return;
    const id = r.queue[r.i], ok = !skip && GRADE[it.k](it, r.sel), S = style(), q = it.q;
    if (!(id in r.first)) {
      r.first[id] = ok ? 1 : skip ? -1 : 0;
      // A question missed in this round cannot be fixed in the same round, and a bluff called right
      // is half luck, so neither takes a question off the list.
      const slips = r.slips ||= [], miss = f => { slips.push(f.q); remember(f, false); }, f = q && (q.full || q);
      if (f && !ok) miss(f); else if (f && it.k !== "bluff" && !slips.includes(f.q)) remember(f, true);
      if (it.k === "match") it.full.forEach((f, i) => { if (r.sel.miss.includes(i)) miss(f); });
    }
    r.run = ok ? r.run + 1 : 0; r.best = Math.max(r.best, r.run);
    const again = !ok && it.k !== "match" && r.type !== "test" && (r.tries[id] || 0) < 2;
    if (again) { r.tries[id] = (r.tries[id] || 0) + 1; r.queue.push(id); }
    r.res = { ok, skip: !!skip, again, line: it.k === "bluff" && !skip ? (ok ? (q.a ? S.caught : S.trust) : (q.a ? S.fooled : S.doubt)) : skip ? "Here it is." : it.k === "match" && !ok ? "All matched, with a miss or two." : ok ? (r.run >= 3 ? S.run(r.run) : Bindu.any(S.right)) : Bindu.any(S.wrong) };
    popped = false; heard = null; save(); route(true); sound(ok ? "good" : "bad");
    $('[data-k="go"]')?.focus({ preventScroll: true });
  }
  function carryOn() {
    const r = store.round;
    if (!r || r.phase === "end") return;
    if (busy) stopper?.abort();
    r.i++; r.sel = null; r.res = null; r.cut = null; popped = false; problem = ""; heard = null;
    if (r.i >= r.queue.length) endRound(r);
    save(); route(true); scrollTo(0, 0);
    if (r.phase === "end") sound("end");
    ($("#typed") || $("h1", view))?.focus({ preventScroll: true });
  }
  function endRound(r) {
    const how = Object.values(r.first), right = how.filter(x => x === 1).length, got = how.length ? right / how.length : 1;
    r.phase = "end"; r.right = right; r.total = how.length; r.secs = Math.round((Date.now() - r.at) / 1000);
    r.pass = r.type !== "test" || got >= .8;
    let n = 5;
    if (r.node && r.pass) {
      const { u } = Path.find(r.node);
      if (!isDone(r.node)) { n = r.type === "test" ? 20 : 10; justDone = r.node; }
      if (r.type === "test") for (const x of u.nodes) store.path[x.id] ??= 0; // passing the test finishes the unit
      store.path[r.node] = Math.max(store.path[r.node] || 0, Math.round(100 * got));
    }
    r.points = n + (got === 1 && r.total >= 4 ? 5 : 0);
    r.goalNow = earn(r.points);
    r.line = { t: style().end[got === 1 ? 0 : got >= .7 ? 1 : got >= .4 ? 2 : 3], got };
    closeRound(); store.round = r; r.saved = true;
  }
  function home() { if (busy) stopper?.abort(); closeRound(); problem = ""; popped = false; save(); try { location.replace("#tutor"); } catch { location.hash = "#tutor"; } }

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
      { upsc: "Explain the difference between Article 32 and Article 226.", ssc: "Teach me how to solve time and work questions fast.", bank: "Teach me how to solve seating arrangement puzzles.", apsc: "Tell me the story of the Ahom kingdom in 10 points.", adre: "Give me 10 important facts about Assam and explain them." }[store.goal]
    ];
  }
  const forClaude = text => `You are Bindu, my tutor for ${GOALS[store.goal]}. ${style().tone} ${LANGS[store.lang][1]} Show the working, and say so if you are not sure.\n\n${text}`;
  const claudeLink = text => Tutor.link(forClaude(text));

  /* ---------- the dashboard: the next mission, the exam, and the stages ---------- */
  const INK = { river: ["#2f7a34", "#1c4f20", "#8ee08a"], blue: ["#2f62b0", "#1c3f78", "#a3c8ff"], violet: ["#6f4aa8", "#472c70", "#d0b4ff"], berry: ["#a83048", "#701c2e", "#ffa8b4"] }; // each subject: its colour, a darker one, and the colour for text at night
  const ink = k => { const [a, b, c] = INK[k] || INK.river; return `--ink:${a};--ink-d:${b};--ink-t:light-dark(${b},${c})`; };
  const isDone = id => id in store.path;
  const units = () => Path.forGoal(store.goal);
  function current(list) { for (const u of list) for (const n of u.nodes) if (!isDone(n.id)) return { u, n }; return null; }
  let openNode = "", allUnits = false, justDone = "";
  const EXAMS = [["upsc", "UPSC", "Civil Services"], ["ssc", "SSC", "CGL and CHSL"], ["bank", "Bank", "PO and Clerk"], ["apsc", "APSC", "CCE"], ["adre", "ADRE", "Grade III and IV"]];
  function stageName(u, n) {
    const i = units().indexOf(u) + 1;
    return !i ? u.name : n.type === "test" ? `Stage ${i} boss` : `Stage ${i}-${u.nodes.indexOf(n) + 1}`;
  }
  const pickOne = (label, name, list, now) => `<label>${label}<select name="${name}" data-change="set">${list.map(([k, v]) => `<option value="${k}"${String(now) === String(k) ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
  const examPick = () => pickOne("My exam", "goal", Object.keys(GOALS).map(k => [k, goalName(k)]), store.goal);

  const picks = named => `<div class="picks" role="group" ${named}>${EXAMS.map(([id, a, b]) => `<button class="pick" data-do="goal" data-k="g-${id}" data-id="${id}" aria-pressed="${store.goal === id}"><b>${a}</b><span>${b}</span></button>`).join("")}</div>`;
  // What the app is, who it is for and the problem it solves. It stays until the student hides it.
  const aboutBand = () => `<section class="about"><div class="wrap"><div><h1 tabindex="-1">Practise for government exams in a retro action game</h1>
      <p>For anyone preparing for UPSC, SSC, bank, APSC or ADRE. Reading for months is dull, and it is easy to forget things without noticing. Here, short lessons test you as you go and save your wrong answers until you get them right. It also tracks <a href="#dates">exam dates and registration</a>.</p></div>
      <div class="row"><a class="btn line" href="#guide">How it works</a><button class="link" data-do="hide-about">Hide this</button></div></div></section>`;
  // The line that spells out "Stage 1-1".
  function placeText({ u, n }) {
    const i = units().indexOf(u) + 1;
    return n.type === "test" ? `A test of 10 questions<br><span>Get 8 right and you finish stage ${i}, ${esc(u.name)}.</span>` : `${esc(n.name)}<br><span>Stage ${i} is ${esc(u.name)}. This is lesson ${u.nodes.indexOf(n) + 1} of ${u.nodes.length - 1}.</span>`;
  }

  function homeView() {
    const list = units(), now = current(list), at = now ? list.indexOf(now.u) : list.length, from = allUnits ? 0 : Math.min(at, list.length - 1), to = allUnits ? list.length : from + 3;
    const wrong = store.mistakes.length, half = store.round && !store.round.phase ? store.round : null, name = now && stageName(now.u, now.n), title = store.about ? "h2" : "h1";
    return `${store.about ? aboutBand() : ""}<section class="field f-river mission"><i class="orb"></i><div class="wrap brief">
        <${title} class="stage" tabindex="-1">${half ? "Paused" : now ? name : "All clear"}</${title}>
        <p class="lead">${half ? `${esc(half.name)}<br><span>You stopped partway through</span>` : now ? placeText(now) : "You finished every stage. Play any of them again for new questions."}</p>
        <div class="row">${half ? `<a class="btn" href="#lesson">Continue</a>` : ""}${now ? `<button class="btn${half ? " line" : ""}" data-do="start" data-id="${now.n.id}">${now.n.type === "test" ? "Fight the boss" : `Start ${name.replace("Stage ", "")}`}</button>` : `<a class="btn" href="#mocks">Take a mock test</a>`}</div>
      </div><div class="wrap">${callBox()}${lanes()}</div></section>
      <section class="exams"><div class="wrap"><h2 id="ex">Choose your exam</h2>${picks('aria-labelledby="ex"')}${datesPanel()}</div></section>
      <div class="wrap learn"><div class="path">
        <div class="legend"><h2>Your stages</h2><p>Each stage is one topic. It has a few short lessons and ends with a boss, which is a test of 10 questions. The number 1-2 means stage 1, lesson 2. <a href="#words">See what the other words mean</a></p></div>
        ${from > 0 ? `<button class="link" data-do="all-units">Show ${from === 1 ? "the stage" : `the ${from} stages`} you have cleared</button>` : ""}
        ${list.slice(from, to).map((u, i) => unitView(u, from + i, now)).join("")}
        ${to < list.length ? `<button class="btn line wide" data-do="all-units">Show all ${list.length} stages</button>` : ""}
      </div>
      <aside class="rail">
        <section class="sheet pad p-today"><h2>Today</h2>${today()}${pickOne("Daily goal", "aim", PLANS, store.aim)}</section>
        <section class="sheet pad"><h2>Quick practice</h2><div class="stack">
          ${wrong ? `<button class="btn" data-do="mistakes">Fix my ${wrong > 1 ? plural(wrong, "wrong answer") : "wrong answer"}</button>` : ""}
          <button class="btn line" data-do="play" data-id="quiz">Quick quiz</button><button class="btn line" data-do="play" data-id="bluff">Catch my bluff</button>
          ${store.missed ? `<p>Mistakes fixed: <b>${store.fixed} of ${store.missed}</b></p>` : ""}</div></section>
      </aside></div>`;
  }
  function unitView(u, i, now) {
    const done = u.nodes.filter(n => isDone(n.id)).length, all = done === u.nodes.length, open = u.nodes.find(n => n.id === openNode);
    return `<section class="unit f-${u.ink}" style="${ink(u.ink)}" aria-labelledby="u-${u.id}">
      <div class="field strip" aria-hidden="true">${now?.u === u ? `<i class="man"></i>` : ""}<i class="${all ? "flag" : "foe"}"></i></div>
      <header class="ubar"><div><p>Stage ${i + 1}, ${esc(u.s)}</p><h2 id="u-${u.id}">${esc(u.name)}</h2></div><span>${all ? "Done" : `${done}/${u.nodes.length} done`}</span></header>
      <ol class="track">${u.nodes.map((n, k) => {
        const got = isDone(n.id), cur = now?.n === n, test = n.type === "test", shut = !got && !cur && !test, best = store.path[n.id];
        const what = got ? "done" : cur ? "next" : shut ? "locked" : "open";
        return `<li><button class="node ${what}${test ? " exam" : ""}${justDone === n.id ? " fresh" : ""}" data-do="node" data-k="${n.id}" data-id="${n.id}"${cur ? "" : ` aria-expanded="${openNode === n.id}"`}><b>${test ? "Boss" : `${i + 1}-${k + 1}`}</b><span>${esc(n.name)}</span><em>${got ? (best ? `Best ${best}%` : "Done") : cur ? "Start" : shut ? `${Art.icon("lock")}<span class="hide">Locked</span>` : "Open"}</em></button></li>`;
      }).join("")}</ol>${open ? nodeCard(open, isDone(open.id), !isDone(open.id) && open.type !== "test") : ""}</section>`;
  }
  function nodeCard(n, got, shut) {
    const best = store.path[n.id], text = got ? (best ? `Your best is ${best}% right first time. The questions change each time.` : "You skipped this by beating the boss.") : n.type === "test" ? "Ten questions. Get 8 right and the whole stage is done, even if you skipped its lessons." : "Finish the lessons before this one to open it. Know it already? Take on the boss.";
    return `<div class="ncard" role="group" aria-label="${esc(n.name)}"><div><b>${esc(n.name)}</b><p>${text}</p></div>${shut ? "" : `<button class="btn" data-do="start" data-k="start" data-id="${n.id}">${got ? (best ? "Play again" : "Play it") : "Fight the boss"}</button>`}</div>`;
  }

  /* ---------- the lesson screen ---------- */
  const worked = w => `<p class="q-text">${esc(w.q)}</p>${statements(w)}<p><b>Answer: ${esc(w.o[w.a])}.</b> ${esc(w.why)}</p>`;
  function bodyOf(it, r) {
    const res = r.res, q = it.q, s = r.sel;
    if (it.k === "type") return `<form class="typein" data-form="type">${it.pre ? `<span>${it.pre}</span>` : ""}<label class="hide" for="typed">Your answer</label><input type="text" id="typed" name="typed" inputmode="decimal" autocomplete="off" maxlength="12" data-change="typed" value="${esc(s || "")}"${res ? " disabled" : ""}>${it.post ? `<span>${it.post}</span>` : ""}</form>`;
    if (it.k === "match") {
      const m = s || { done: [], miss: [] }, tile = (side, i, text) => `<button class="tile${m.done.includes(i) ? " gone" : ""}${m.bad && m.bad[side] === i ? " bad" : ""}" data-do="pair" data-k="${side}${i}" data-side="${side}" data-id="${i}" aria-pressed="${m[side] === i}"${m.done.includes(i) || res ? " disabled" : ""}>${esc(text)}</button>`;
      return `<div class="pairs">${it.pairs.map((p, i) => tile("l", i, p[0]) + tile("r", it.right[i], it.pairs[it.right[i]][1])).join("")}</div>`;
    }
    if (it.k === "order") {
      const want = inOrder(it);
      return `<div class="opts wide" role="group" aria-label="Events">${it.tiles.map(([t, y], k) => { const at = (s || []).indexOf(k), good = want[at] === k; return `<button class="opt${res ? (good ? " good" : " bad") : ""}" data-do="place" data-k="t${k}" data-id="${k}" aria-pressed="${at >= 0}"${res ? " disabled" : ""}><span class="bub">${at >= 0 ? at + 1 : ""}</span><span>${esc(t)}</span>${res ? `<em>${y}</em>` : ""}</button>`; }).join("")}</div>`;
    }
    return `<div class="opts ${it.k === "bluff" || it.short ? "two" : "wide"}" role="group" aria-label="Answers">${q.o.map((o, a) => {
      const cut = r.cut?.includes(a), cls = res ? (a === q.a ? "good" : a === s ? "bad" : "") : cut ? "cut" : "";
      return `<button class="opt ${cls}" data-do="pick" data-k="o${a}" data-a="${a}" aria-pressed="${s === a}"${res || cut ? " disabled" : ""}><span class="bub">${L[a]}</span><span>${esc(o)}</span>${res && a === q.a ? "<em>Right answer</em>" : res && a === s ? "<em>Your answer</em>" : ""}</button>`;
    }).join("")}</div>`;
  }
  const moodOf = res => (res.ok ? "happy" : res.skip ? "think" : "oops");
  function footOf(it, r) {
    const res = r.res, q = it.q;
    if (!res) {
      if (it.k === "card") return `<div class="lfoot"><div class="lin"><span></span><button class="btn go" data-do="continue" data-k="go">${it.worked ? "Give me one like it" : "Hide them and ask me"}</button></div></div>`;
      if (it.k === "match") return `<div class="lfoot"><div class="lin"><p class="soft">${r.sel?.l !== undefined || r.sel?.r !== undefined ? "Now tap its pair." : "Tap one, then tap its pair."}</p></div></div>`;
      return `<div class="lfoot"><div class="lin"><button class="btn line" data-do="skip-task">I don't know</button><button class="btn go" data-do="check" data-k="go"${isReady(it, r.sel) ? "" : " disabled"}>Check</button></div></div>`;
    }
    const id = r.queue[r.i], f = q && (q.full || q), text = busy === "help" ? partial : r.help[id]?.text;
    const why = it.k === "order" ? "The year is beside each one." : q ? (it.k === "bluff" && q.a ? "The truth: " : "") + q.why : "";
    return `<div class="lfoot ${res.ok ? "good" : "bad"}${popped ? "" : " rise"}"><div class="lin"><div class="fb" role="status"><div class="fbh">${it.k === "bluff" ? "" : Bindu.draw(heard ? heard.mood : moodOf(res), heard ? heardLine() : `${r.i} ${esc(res.line)}`, "foot", `mini${heard ? " tap" : ""}`)}<h2>${esc(res.line)}</h2></div>${heard ? `<p><b>Bindu:</b> ${spoken()}</p>` : ""}
        ${!res.ok && q && it.k !== "bluff" ? `<p><b>Answer: ${esc(q.o[q.a])}</b></p>` : ""}${why ? `<p>${esc(why)}</p>` : ""}${res.again ? `<p class="small">This one comes back at the end.</p>` : ""}
        ${text !== undefined && (text || busy === "help") ? `<div class="msg help" id="partial">${text ? md(text) : "<p>Let me think…</p>"}</div>` : ""}${problem ? `<p role="alert">${esc(problem)}</p>` : ""}
        ${f ? `<div class="more">${live() ? (busy === "help" ? `<button class="link" data-do="stop">Stop</button>` : `<button class="link" data-do="help" data-id="simple">Explain it simply</button><button class="link" data-do="help" data-id="trick">Give me a memory trick</button>`) : `<a class="link" target="_blank" rel="noopener" href="${esc(claudeLink(asText(f, it.k === "choice" ? r.sel ?? -1 : -1)))}">Ask Claude why</a>`}</div>` : ""}</div>
      <button class="btn go" data-do="continue" data-k="go">Continue</button></div></div>`;
  }
  // The battle above the question. Every task is one enemy; a stage test is one boss.
  // A right answer brings it down. After a wrong one it gets away and comes back later.
  const fieldOf = r => `f-${r.ink || Object.keys(INK)[r.at % 4]}`;
  function battle(r, it, left) {
    const res = r.res, state = it.k === "card" ? "brief" : !res ? "meet" : res.ok ? "win" : res.skip ? "pass" : "lose", boss = r.type === "test", down = res?.ok && (!boss || left === r.items.length);
    return `<div class="field battle ${state}${popped ? "" : " now"}${boss ? " boss" : ""}${down ? " down" : ""}" style="--sx:${-150 * r.i}px;--sx0:${150 - 150 * r.i}px" aria-hidden="true"><i class="man"></i>${state === "brief" ? "" : `<i class="foe"></i><i class="shot"></i><i class="shot"></i><i class="shot"></i><i class="boom"></i>`}</div>`;
  }
  function lessonView() {
    const r = store.round;
    if (r.phase === "end") return endView(r);
    const id = r.queue[r.i], it = r.items[id], res = r.res, q = it.q, rest = new Set(r.queue.slice(r.i + (res ? 1 : 0)));
    const left = r.items.filter((_, k) => !rest.has(k)).length;
    const head = it.k === "card" ? (it.worked ? `<h1 tabindex="-1">Here is one done for you</h1>${worked(it.worked)}` : `<h1 tabindex="-1">Read these, then I hide them</h1><ol class="three">${it.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ol>`)
      : it.k === "match" ? `<h1 tabindex="-1">Tap the matching pairs</h1>` : it.k === "order" ? `<h1 tabindex="-1">Tap these in order, oldest first</h1>`
        : `${it.k === "bluff" ? "<p>True, or am I bluffing?</p>" : ""}<h1 tabindex="-1" class="ask">${esc(q.q)}</h1>${statements(q)}`;
    const tag = r.tries[id] && !res ? "This one got away earlier" : it.k === "type" ? "Type the answer" : r.run >= 3 && !res ? `${r.run} right in a row` : r.type === "test" ? "Boss: get 8 right to win" : r.ai ? "Claude wrote this one just now, so check it in your book" : r.name;
    const bluff = it.k === "bluff", canClue = r.clue && !res && !bluff && it.k !== "card", label = canClue ? "Ask Bindu for a clue" : undefined;
    const mood = heard ? heard.mood : res ? moodOf(res) : bluff ? "sly" : "idle", line = heard ? heardLine() : res ? `${r.i} ${res.line}` : head, tap = heard ? " tap" : "";
    return `<div class="lesson ${fieldOf(r)}" style="${ink(r.ink)}">
      <div class="ltop"><button class="shut" data-do="leave" aria-label="Leave this lesson">${Art.icon("shut")}</button><div class="dots" role="img" aria-label="${left} of ${r.items.length} done">${r.items.map((_, k) => `<i class="${!rest.has(k) ? (r.type === "test" && r.first[k] !== 1 ? "no" : "yes") : k in r.first ? "back" : ""}${k === id && !res ? " now" : ""}"></i>`).join("")}</div><b>${left}/${r.items.length}</b></div>
      ${battle(r, it, left)}
      <section class="task"><div class="comms">${res || bluff ? "" : Bindu.draw(mood, line, "tag", `mini${tap}`, label)}<p class="tagline${heard && !res ? " on" : ""}">${heard && !res ? spoken() : esc(tag)}</p>${canClue ? `<button class="btn line clue" data-do="bindu" data-k="clue" aria-label="Ask Bindu for a clue">Clue</button>` : ""}</div>
        ${Bindu.radio(mood, head, `${bluff ? "ask bluff" : "ask"}${tap}`, line, label)}
        ${it.k === "card" ? "" : bodyOf(it, r)}
      </section>${footOf(it, r)}</div>`;
  }
  function endView(r) {
    const bad = Object.entries(r.first).filter(([, how]) => how !== 1).map(([id]) => r.items[id]), qs = bad.filter(x => x.q).map(x => x.q.full || x.q);
    const test = r.type === "test", good = r.pass && r.line.got >= .4;
    return `<div class="lesson end ${fieldOf(r)}" style="${ink(r.ink)}">
      <div class="field battle over ${r.pass ? "clear" : "lost"}${popped ? "" : " now"}${test ? " boss" : ""}" aria-hidden="true"><i class="man"></i>${r.pass ? `<i class="flag"></i>` : `<i class="foe"></i>`}</div>
      <section class="task"><h1 tabindex="-1" class="big">${test ? (r.pass ? "Boss down" : "Boss wins") : r.node ? "Lesson done" : "Round over"}</h1>
        ${talkBox(good ? "happy" : "oops", `<p>${test && !r.pass ? `${r.right} of ${r.total}. You need 8 to win. ` : ""}${esc(r.line.t)}</p>`)}
        <dl class="tiles"><div><dt>Points</dt><dd>+${r.points}</dd></div><div><dt>Right first time</dt><dd>${r.right}/${r.total}</dd></div>${r.kind === "fix" ? `<div><dt>Mistakes fixed</dt><dd>${store.fixed}/${store.missed}</dd></div>` : `<div><dt>Best run</dt><dd>${r.best}</dd></div>`}</dl>
        <div class="race f-river field">${(([a, b]) => `<p class="verdict"><b>${a}</b> ${b}</p>`)(verdict())}${lanes(r.points)}</div>
        <section class="sheet pad${r.goalNow ? " reached" : ""}">${today()}</section>
        ${qs.length ? `<details class="sheet pad"><summary>See ${qs.length === 1 ? "the one" : `the ${qs.length}`} you missed</summary><ul class="missed">${qs.map(f => `<li><p>${esc(f.q)}</p>${statements(f)}<p><b>${esc(f.o[f.a])}</b></p><p class="soft">${esc(f.why)}</p></li>`).join("")}</ul></details>` : ""}
      </section>
      <div class="lfoot"><div class="lin"><button class="btn line" data-do="again">${test && !r.pass ? "Try again" : r.node ? "Play again" : "Another round"}</button><button class="btn go" data-do="home" data-k="go">Dashboard</button></div></div></div>`;
  }

  /* ---------- how it works: a tour of five steps, and what the words mean ----------
     The tour behaves like a round with one question in it, so the real question, clue and battle
     are used. Nothing in it is saved. */
  const SAMPLE = { k: "choice", short: true, q: { q: "Which article of the Constitution ended untouchability?", o: ["Article 14", "Article 17", "Article 21", "Article 32"], a: 1, why: "Article 17 ended untouchability and made it a crime to practise it." } };
  const newTour = () => ({ step: 0, sel: null, res: null, cut: null, clue: true, i: 0, queue: [0], items: [SAMPLE], type: "lesson", ink: "river" });
  let tour = newTour();
  const rows = list => `<ul class="keys pics">${list.map(([icon, name, text]) => `<li><span class="pic">${Art.icon(icon)}</span><p><b>${name}</b> ${text}</p></li>`).join("")}</ul>`;
  const TOUR = [
    () => ["Pick your exam", "Your lessons and quizzes follow this choice. You can change it any time on Home.", picks('aria-label="Choose your exam"')],
    () => {
      const u = units()[0], tile = (cls, no, name, end) => `<div class="node ${cls}" aria-hidden="true"><b>${no}</b><span>${esc(name)}</span><em>${end}</em></div>`;
      return ["Work through the stages", `A stage is one topic. Your first one is ${esc(u.name)}. It has ${u.nodes.length - 1} short lessons and ends with a boss.`, `<ul class="keys" style="${ink(u.ink)}">
        <li>${tile("next", "1-1", u.nodes[0].name, "Start")}<p><b>Stage 1, lesson 1.</b> Red is always your next lesson. Tap it to start.</p></li>
        <li>${tile("locked", "1-2", u.nodes[1].name, Art.icon("lock"))}<p><b>Stage 1, lesson 2.</b> The lock opens when you finish the lesson before it.</p></li>
        <li>${tile("open", "Boss", "Stage test", "Open")}<p><b>A test of 10 questions.</b> Get 8 right and the whole stage is done. If you know the topic, you can go straight to it.</p></li></ul>`];
    },
    () => {
      const t = tour, res = t.res;
      return ["Try a question", !res ? "Tap an answer, then Check. If you're stuck, ask me for a clue. This one doesn't count."
        : res.ok ? `<b>Right.</b> ${SAMPLE.q.why} Each right answer takes down one machine.` : `<b>Not that one.</b> ${SAMPLE.q.why} In a lesson it comes back at the end, and it stays on your list until you get it right.`,
        `<div class="${fieldOf(t)}">${battle(t, SAMPLE, res ? 1 : 0)}</div><p class="q-text">${SAMPLE.q.q}</p>${bodyOf(SAMPLE, t)}${res ? "" : `<div class="row"><button class="btn" data-do="check" data-k="go"${t.sel === null ? " disabled" : ""}>Check</button>${t.clue ? `<button class="btn line" data-do="bindu" data-k="clue">Clue</button>` : ""}</div>`}`, res ? (res.ok ? "happy" : "oops") : "idle"];
    },
    () => ["Know your score", "Three numbers show how you're doing. There are no other players here, so you only compete with yourself.", rows([
      ["star", "Points.", `Lessons, games and tests all give them. Your goal is ${store.aim} a day, about ${plural(store.aim / 10, "lesson")}.`],
      ["fire", "Days in a row.", "It grows each day you study, and starts again if you miss one."],
      ["tick", "Mistakes fixed.", "The one to watch. It counts questions you got wrong and later got right, so it only grows when you learn something. Aim for 8 of every 10."]])],
    () => ["Know where things are", "These are the five tabs. When you're not sure what to do, tap me on Home.", rows([
      ["home", "Home.", "Your next lesson, today's goal and every stage."],
      ["practice", "Practice.", `Quick games, timed mock tests and ${PAPERS.length} official past papers.`],
      ["dates", "Exam dates.", "When registration opens and closes, where to register, and the exam dates. Tick off the ones you've registered for."],
      ["ask", "Ask.", `Type anything you don't understand. ${live() ? "Claude, an AI assistant, answers it." : "It opens in Claude, a free AI assistant."}`],
      ["progress", "Progress.", "Mistakes fixed, your weak subjects and the settings."]])]
  ];
  function guideView() {
    const k = tour.step, [title, text, demo, mood = "idle"] = TOUR[k](), now = current(units()), half = store.round && !store.round.phase;
    return `<div class="tour${tour.res && k === 2 ? " answered" : ""}">
      <div class="steps"><p>How it works, step ${k + 1} of ${TOUR.length}</p><span class="ten" aria-hidden="true">${TOUR.map((_, i) => `<i${i <= k ? ' class="on"' : ""}></i>`).join("")}</span></div>
      <div class="says-it">${talkBox(mood, `<h1 tabindex="-1">${title}</h1><p>${text}</p>`)}</div>
      <div class="demo">${demo}</div>
      <div class="row nav">${k ? `<button class="btn line" data-do="tour-go" data-id="-1">Back</button>` : ""}${k + 1 < TOUR.length ? `<button class="btn" data-do="tour-go" data-k="tour-next" data-id="1">Next</button><a class="link" href="#tutor">Skip the tour</a>`
        : `${half ? `<a class="btn" href="#lesson">Continue your lesson</a>` : now ? `<button class="btn" data-do="start" data-id="${now.n.id}">Start ${stageName(now.u, now.n).replace("Stage ", "")}</button>` : ""}<a class="link" href="#tutor">Go to Home</a><a class="link" href="#words">What the words mean</a>`}</div></div>`;
  }
  function tourCheck() {
    const t = tour;
    if (t.res || t.sel === null) return;
    t.res = { ok: t.sel === SAMPLE.q.a }; heard = null; popped = false;
    route(true); sound(t.res.ok ? "good" : "bad");
    $("#heard").textContent = $(".says-it p").textContent;
    $('[data-k="tour-next"]').focus({ preventScroll: true });
    $(".tour .nav").scrollIntoView({ block: "nearest" }); // on a phone, the explanation is right above it
  }
  const WORDS = () => [
    ["Stage", "One topic, such as Articles of the Constitution. It has a few short lessons and ends with a boss."],
    ["1-2", "Stage 1, lesson 2."],
    ["Boss", "The test at the end of a stage. It has 10 questions. Get 8 right and the whole stage is done, even if you skipped its lessons."],
    ["Locked", "Finish the lesson before it first.", "lock"],
    ["Best 80%", "Your best result on that lesson. Only your first try at each question counts."],
    ["Catch my bluff", "Bindu tells you a few things, and some are false. You say which."],
    ["Clue", "One hint in each lesson. There are none against a boss."],
    ["Points", "You earn them in lessons, games and tests.", "star"],
    ["Daily goal", `How many points you aim for each day. Yours is ${store.aim}. You can change it on Home.`],
    ["Days in a row", "How many days running you have studied.", "fire"],
    ["Registration", "Filling in the form on the exam's own website before its last date. This app shows the dates and lets you tick it off. It can't register you.", "dates"],
    ["The race", "The front soldier is your points this week. The one on the bridge is your points last week, or your daily goal if you had none."],
    ["Mistakes fixed", "Questions you got wrong and later got right, in another lesson, quiz or test. “I don't know” counts as wrong.", "tick"],
    ["Bindu", "The tiger who teaches you. Tap Bindu on Home for what to do next, or in a lesson for a clue."]
  ];
  const wordsView = () => `<section class="stack"><h1 tabindex="-1">What the words mean</h1><dl class="words-list">${WORDS().map(([w, t, icon]) => `<div><dt>${icon ? Art.icon(icon) : ""}${w}</dt><dd>${t}</dd></div>`).join("")}</dl>
      <div class="row"><a class="btn" href="#tutor">Go to Home</a><a class="btn line" href="#guide">How it works</a></div></section>`;

  /* ---------- practice ---------- */
  function practiceView() {
    const wrong = store.mistakes.length, game = (id, name, text, attrs) => `<button class="opt" ${attrs || `data-do="play" data-id="${id}"`}><span class="bub">${Art.icon("go")}</span><span><b>${name}</b>${text}</span></button>`;
    return `${kinds("practice")}<section class="stack"><h1 tabindex="-1">Practice</h1><div class="opts games">
        ${wrong ? game("", `Fix my ${wrong > 1 ? plural(wrong, "wrong answer") : "wrong answer"}`, "Get one right and it leaves the list.", 'data-do="mistakes"') : ""}
        ${game("quiz", "Quick quiz", "Five questions, mixed for your exam.")}${game("bluff", "Catch my bluff", "I say five things. Some are lies.")}${game("learn", "Teach me something", "Read it, then I hide it and ask you.")}</div></section>
      <section class="stack"><h2>Ten questions on one topic</h2><div class="topics">${Make.topics.map(t => `<button class="btn line" data-do="topic" data-id="${t}">${topicName(t)}</button>`).join("")}</div></section>
      ${live() ? `<section class="stack"><h2>Quiz me on any topic</h2><p class="soft">Name a topic, and Claude writes five new questions for Bindu to ask you.</p>
        <form data-form="make" class="composer"><label class="hide" for="topic">Topic</label><input type="text" id="topic" name="topic" maxlength="100" placeholder="Monsoon, simple interest, Ahom kings" required autocomplete="off"><button class="btn" type="${busy === "make" ? "button" : "submit"}"${busy === "make" ? ' data-do="stop"' : ""}>${busy === "make" ? "Stop" : "Make the quiz"}</button></form>${busy === "make" ? `<p role="status">Writing your questions…</p>` : note ? `<p role="status">${esc(note)}</p>` : ""}</section>` : ""}`;
  }
  let note = "";

  /* ---------- asking Claude ---------- */
  const composer = hint => `<form class="composer" data-form="ask"><label class="hide" for="q">Your question</label><textarea id="q" name="q" rows="1" maxlength="6000" data-change="draft" placeholder="${hint}">${esc(store.draft)}</textarea><button class="btn" type="submit"${busy ? " disabled" : ""}>Ask</button></form>
    <p class="fine">${live() ? "Answers come from Claude, on your own Claude account. It can be wrong, so check facts in your book." : "Your question opens in Claude, a free AI assistant, in a new tab. The games work right here, with no sign-in."}</p>`;
  function askView() {
    const last = store.chat[store.chat.length - 1], talking = store.chat.length || busy === "chat", more = live() && !busy && last?.role === "assistant", go = `<span class="bub">${Art.icon("go")}</span>`;
    const idea = t => (live() ? `<button class="opt" data-do="ask-this" data-text="${esc(t)}">${go}<span>${esc(t)}</span></button>` : `<a class="opt" target="_blank" rel="noopener" href="${esc(claudeLink(t))}">${go}<span>${esc(t)}</span></a>`);
    return `<section class="stack">${talking ? `<h1 tabindex="-1" class="hide">Chat with Bindu</h1>
      <div class="chat" aria-label="Conversation">${store.chat.map(m => (m.role === "user" ? `<div class="msg me">${esc(m.shown || m.content)}</div>` : `<div class="msg ai">${md(m.content)}${m.sources?.length ? `<p class="small">Sources: ${m.sources.map(s => out(s.url, esc(s.title || s.url))).join(", ")}</p>` : ""}</div>`)).join("")}${busy === "chat" ? `<div class="msg ai" id="partial" aria-live="polite">${partial ? md(partial) : "<p>Let me think…</p>"}</div>` : ""}</div>
      ${more ? `<div class="chips">${["Make it simpler", "Give me an example", "Give me a memory trick", "Quiz me on this"].map(t => `<button class="chip" data-do="starter">${t}</button>`).join("")}</div>` : ""}`
      : `${talkBox("idle", `<h1 tabindex="-1">Ask me anything</h1><p>A topic you don't get, a sum you can't solve, or a plan for the month.</p>`)}<div class="opts wide">${starters().map(idea).join("")}</div>`}
      ${notice ? `<p role="status">${esc(notice)}</p>` : ""}${problem ? `<p class="t-bad" role="alert">${esc(problem)}</p>` : ""}${composer(talking ? "Ask the next question" : "Type your question")}
      ${talking ? `<div class="row">${busy === "chat" ? `<button class="btn line" data-do="stop">Stop</button>` : `${Tutor.canSearch ? `<button class="btn line" data-do="search">Search the web and answer</button>` : ""}<button class="link" data-do="clear-chat">Clear this chat</button>`}</div>` : ""}</section>`;
  }
  let stopper = null;
  const redraw = () => { if (["ask", "lesson", "practice"].includes(page)) route(true); };
  const showText = () => { let wait = false; return t => { partial = t; if (!wait) { wait = true; requestAnimationFrame(() => { wait = false; const el = $("#partial"); if (el && busy) el.innerHTML = md(partial); }); } }; };
  async function ask(text, { search, full } = {}) {
    text = text.trim();
    if (!text || busy) return;
    if (!live()) { window.open(claudeLink(full || text), "_blank", "noopener"); store.draft = ""; save(); notice = "I opened that in Claude for you."; return route(true); }
    store.chat.push({ role: "user", content: full || text, shown: text }); store.draft = ""; busy = "chat"; partial = ""; problem = ""; save(); go("#ask");
    $("#partial")?.scrollIntoView({ block: "center" });
    stopper = new AbortController();
    try {
      const res = await Tutor.chat(store.chat, info(), { search, signal: stopper.signal, onText: showText() });
      store.chat.push({ role: "assistant", content: res.text + (res.cut ? "\n\n(The answer was cut short. Ask me to go on.)" : ""), sources: res.sources });
    } catch (err) {
      if (stopper.signal.aborted && partial) store.chat.push({ role: "assistant", content: partial + "\n\n(Stopped.)" });
      else { store.chat.pop(); store.draft = text; if (!stopper.signal.aborted) problem = Tutor.explain(err); }
    }
    store.chat = store.chat.slice(-30);
    busy = null; partial = ""; save(); redraw();
  }
  async function help(way) {
    const r = store.round, id = r?.queue[r.i], it = r?.items[id], q = it?.q && (it.q.full || it.q);
    if (!q || busy) return;
    busy = "help"; partial = ""; problem = ""; route(true);
    stopper = new AbortController();
    try {
      const res = await Tutor.chat([{ role: "user", content: `${asText(q, it.k === "choice" ? r.sel ?? -1 : -1)} ${way === "trick" ? "Give me one short memory trick for it, two or three sentences." : "Explain it as if I am twelve, in under 80 words."} Do not end with a question.` }], info(), { signal: stopper.signal, onText: showText() });
      r.help[id] = { text: res.text };
    } catch (err) { if (!stopper.signal.aborted) problem = Tutor.explain(err); else if (partial && store.round === r) r.help[id] = { text: partial }; }
    busy = null; partial = ""; save(); redraw();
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
    redraw();
  }
  // Bindu's line at the top of another page.
  const aside = (mood, text, button = "") => talkBox(mood, `<p>${text}</p>${button ? `<div class="row">${button}</div>` : ""}`);
  // The radio box on the pages that are not a question. What Bindu answers goes under the text.
  const talkBox = (mood, html) => Bindu.radio(heard ? heard.mood : mood, heard ? `${html}<p class="answer">${spoken()}${heard.idea ? ` <button class="link" data-do="use-idea">Use this question</button>` : ""}</p>` : html, heard ? "tap" : "", heard ? heardLine() : html);
  const askLink = (label, text) => (live() ? `<button class="btn line" data-do="ask-this" data-text="${esc(text)}">${label}</button>` : `<a class="btn line" target="_blank" rel="noopener" href="${esc(claudeLink(text))}">${label}</a>`);

  /* ---------- progress and settings ---------- */
  function progressView() {
    const by = totals(), tests = store.attempts.filter(a => a.kind !== "practice"), done = store.attempts.reduce((n, a) => n + a.right + a.wrong, 0), list = units().flatMap(u => u.nodes), filled = list.filter(n => isDone(n.id)).length;
    const weak = Object.entries(by).filter(x => x[1][1] >= 5).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0];
    const low = weak && weak[1][0] / weak[1][1] < .8;
    const settings = `<section class="sheet pad"><h2>Settings</h2><div class="sets">${examPick()}${pickOne("Daily goal", "aim", PLANS.map(([n, t]) => [n, t]), store.aim)}
        ${pickOne("Bindu's style", "style", Object.entries(Bindu.STYLES).map(([k, v]) => [k, v.name]), store.style)}${pickOne("Claude answers in", "lang", Object.entries(LANGS).map(([k, v]) => [k, v[0]]), store.lang)}
        ${pickOne("Look", "look", [["", "Same as my device"], ["light", "Light"], ["dark", "Dark"]], store.look)}${pickOne("Sounds", "sound", [[true, "On"], [false, "Off"]], store.sound ?? !!window.PHONE)}</div></section>`;
    const m = mistakesFixed(store), wait = store.mistakes.length;
    return `<section class="sheet pad metric"><div><h1 tabindex="-1">Mistakes fixed: ${m.missed ? `${m.fixed} of ${m.missed}` : "none yet"}</h1>
          <p>${m.missed ? "These are questions you got wrong and later got right. Points go up each time you play, but this only goes up when you learn something, so it's the number to watch." : "When you get a question wrong, it is saved here. Get it right later and it counts as fixed. This is the number to watch, because it only grows when you learn something."}</p></div>
        <div>${ten(m.share)}<p><b>${!m.missed ? "Aim for 8 of every 10." : m.need ? `${m.need} more to reach 8 of every 10.` : "You're at 8 of every 10 or better."}</b></p>${wait ? `<button class="btn" data-do="mistakes">Fix ${wait > 1 ? `my ${plural(wait, "wrong answer")}` : "my wrong answer"}</button>` : ""}</div></section>
      <section class="stack"><p style="max-width:60ch">${done ? `${plural(done, "question")} answered so far. ` : ""}${filled} of ${list.length} lessons done on your path. ${tests.length ? `${plural(tests.length, "test")} finished. ` : ""}${low ? `Your weakest subject is ${esc(weak[0])}, at ${Math.round(100 * weak[1][0] / weak[1][1])}%.` : weak ? "Every subject you have tried is at 80% or better." : "Answer a few more questions to see your weak subjects."}</p></section>
      <div class="pairup"><section class="sheet pad"><h2>Today</h2>${today()}</section>${settings}</div>
      ${weak ? aside(low ? "think" : "happy", low ? `Let's work on ${esc(weak[0])} together.` : "Even your weakest subject looks good. Shall we keep it that way?", `<button class="btn" data-do="topic" data-id="${esc(topicOf(weak[0]))}">Ten questions on ${esc(topicOf(weak[0]))}</button>`) : ""}
      ${Object.keys(by).length ? `<section><h2 style="margin-bottom:10px">By subject, weakest first</h2>${subjects(by)}</section>` : ""}
      ${store.attempts.length ? `<section><h2 style="margin-bottom:6px">Lessons, games and tests</h2><table class="table"><thead><tr><th>Date</th><th>What you did</th><th class="num">Marks</th></tr></thead><tbody>${store.attempts.slice(0, 30).map(a => `<tr><td>${new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td><td>${esc(a.name)}<br><span class="soft small">${a.right} right, ${a.wrong} wrong, ${a.blank} blank</span></td><td class="num">${num(a.marks)} / ${num(a.max)}</td></tr>`).join("")}</tbody></table></section>
      <section><button class="link" data-do="reset">Delete all my results</button></section>` : ""}`;
  }

  /* ---------- pages ---------- */
  const PAGES = { tutor: homeView, lesson: lessonView, practice: practiceView, ask: askView, dates: datesView, papers: papersView, mocks: mocksView, progress: progressView, test: testView, result: resultView, guide: guideView, words: wordsView };
  const TITLES = { dates: "Exam dates and registration", papers: "Past papers", mocks: "Mock tests", practice: "Practice", ask: "Ask Bindu", lesson: "Lesson", progress: "Progress", test: "Test", result: "Result", guide: "How it works", words: "What the words mean" };
  const TAB = { lesson: "tutor", mocks: "practice", papers: "practice", test: "practice", result: "practice", guide: "tutor", words: "tutor" };
  let page = "";
  function strip() {
    const r = store.run, el = $("#running"), test = running() && !r.waiting && page !== "test", half = store.round && !store.round.phase && page !== "lesson" && page !== "tutor"; // the dashboard has its own Continue button
    el.hidden = !test && !half;
    if (test) el.innerHTML = `<div class="row"><span>${esc(r.name)}${r.endAt ? `: <span data-clock></span> left` : ""}</span><a href="#test">Go back to the test</a></div>`;
    else if (half) el.innerHTML = `<div class="row"><span>${esc(store.round.name)}</span><a href="#lesson">Go back to it</a></div>`;
    tick();
  }
  function route(same) {
    // The app always opens on the dashboard, never in the middle of a lesson.
    const h = location.hash.slice(1), to = PAGES[h] && (started || h !== "lesson") ? h : "tutor", stay = same === true || to === page;
    if (to === "lesson" && !store.round) return home();
    const k = document.activeElement?.dataset?.k, field = document.activeElement?.name, y = scrollY;
    if (to !== page) { notice = ""; problem = ""; popped = false; openNode = ""; heard = null; tour = newTour(); Bindu.quiet(); }
    if (to !== "lesson" && store.round?.phase) { store.round = null; save(); }
    page = to;
    const wide = to === "lesson" || to === "tutor";
    view.classList.toggle("wide-page", wide);
    document.body.classList.toggle("focus", to === "lesson");
    view.innerHTML = PAGES[to]();
    popped = true;
    document.title = to === "tutor" ? "Pariksha tutor" : `${TITLES[to]} | Pariksha tutor`;
    for (const a of document.querySelectorAll(".tabs a")) if (a.hash === "#" + (TAB[to] || to)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    stats(); paint();
    if (stay) { scrollTo(0, y); const back = k ? $(`[data-k="${CSS.escape(k)}"]`) : field ? $(`[name="${CSS.escape(field)}"]`) : null; back?.focus({ preventScroll: true }); }
    else {
      scrollTo(0, 0);
      if (started) $("h1", view)?.focus({ preventScroll: true });
    }
    justDone = "";
    strip(); Bindu.look();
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
    registered: el => { const id = el.dataset.id; if (store.registered[id]) delete store.registered[id]; else store.registered[id] = true; save(); route(true); },
    "remove-own": el => { store.own = store.own.filter(o => o.id !== el.dataset.id); save(); route(true); },
    paper: el => startPaper(PAPERS.find(p => p.id === el.dataset.id)),
    mock: el => startMock(MOCKS.find(m => m.id === el.dataset.id), el.dataset.size),
    goal: el => { store.goal = el.dataset.id; heard = null; allUnits = false; openNode = ""; save(); route(true); },
    node: el => { const id = el.dataset.id; if (el.classList.contains("next")) return play("node", { id }); openNode = openNode === id ? "" : id; route(true); $(".ncard")?.scrollIntoView({ block: "nearest" }); },
    start: el => play("node", { id: el.dataset.id }),
    "all-units": () => { allUnits = true; route(true); },
    topic: el => play("quiz", { topic: el.dataset.id, n: 10 }),
    mistakes: () => play("fix"),
    "fix-last": () => { const r = store.last; play("fix", { qs: r.qs.filter((q, i) => r.score.each[i] === "wrong") }); },
    play: el => play(el.dataset.id),
    again: () => { const r = store.round; if (r.node) return play("node", { id: r.node }); play(r.kind === "fix" && !store.mistakes.length ? "quiz" : r.kind, { topic: r.topic, n: r.items.length }); },
    "hide-about": () => { store.about = false; save(); route(true); $("h1", view).focus({ preventScroll: true }); },
    "tour-go": el => { tour.step += +el.dataset.id; heard = null; popped = false; route(true); scrollTo(0, 0); $("h1", view).focus({ preventScroll: true }); },
    pick: el => { const r = page === "guide" ? tour : store.round; if (r.res) return; r.sel = +el.dataset.a; save(); route(true); },
    place: el => { const r = store.round, k = +el.dataset.id, s = r.sel || []; r.sel = s.includes(k) ? s.filter(x => x !== k) : [...s, k]; save(); route(true); },
    pair: el => {
      const r = store.round, it = task(r), m = r.sel ||= { done: [], miss: [] }, side = el.dataset.side, other = side === "l" ? "r" : "l", id = +el.dataset.id;
      m[side] = m[side] === id ? undefined : id;
      if (m[side] !== undefined && m[other] !== undefined) {
        const { l, r: right } = m; delete m.l; delete m.r;
        if (l === right) { m.done.push(l); if (m.done.length === it.pairs.length) return check(); sound("pair"); }
        else { if (!m.miss.includes(l)) m.miss.push(l); m.bad = { l, r: right }; sound("bad"); setTimeout(() => { if (m.bad?.l === l && store.round === r) { delete m.bad; if (page === "lesson") route(true); } }, 650); }
      }
      save(); route(true);
    },
    check: () => (page === "guide" ? tourCheck() : check()),
    "skip-task": () => check(true),
    continue: carryOn,
    leave: () => { const r = store.round; if (Object.keys(r.first).length) sure("Leave now? You will have to start this one again.", "Leave", home); else home(); },
    bindu: el => {
      const at = Date.now(), r = page === "lesson" && !store.round.phase ? store.round : null;
      pokes = pokes.filter(t => at - t < 2200);
      if (el.matches(".com")) pokes.push(at);
      if (pokes.length > 3) { pokes = []; return reply("flat", sayNew(style().poke)); }
      if (r) return tapInLesson(r);
      if (page === "guide" && tour.step === 2 && !tour.res && tour.clue) return giveClue(tour, SAMPLE);
      if (page === "tutor") { const list = orders(), [b, text, act] = list[step++ % list.length]; return reply(points() >= store.aim && text.startsWith("Anything") ? "happy" : "idle", text, { b, act }); }
      if (page === "ask") { const idea = sayNew(IDEAS); return reply("think", idea, { b: "Try asking:", idea }); }
      reply("idle", sayNew(style().hey));
    },
    "use-idea": () => { store.draft = heard.idea; save(); route(true); $("#q")?.focus(); },
    snap: () => { const snap = Bindu.any(Make.bluffs(bluffSubjects(), 5)); reply("sly", snap.q, { b: "True or false?", snap }); },
    "snap-say": el => {
      const q = heard?.snap, S = style(); if (!q) return;
      const ok = +el.dataset.id === q.a;
      snaps = ok ? snaps + 1 : 0; if (!ok) remember(q.full, false); save();
      reply(ok ? "happy" : "oops", q.a ? q.why : ok && snaps > 2 ? S.run(snaps) : "", { b: ok ? (q.a ? S.caught : S.trust) : (q.a ? S.fooled : S.doubt), told: true });
    },
    help: el => help(el.dataset.id),
    home,
    look: el => { store.look = isDark() ? "light" : "dark"; save(); paint(); if (page === "progress") route(true); el.focus({ preventScroll: true }); },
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
    "ask-paper": el => { const r = store.last, i = +el.dataset.q; store.draft = `This is question ${i + 1} from ${r.name}. I marked ${L[r.ans[i]]}, but the official key says ${r.key[i]}. Please explain why.\n\nQuestion: (paste or type the question here)`; save(); go("#ask"); setTimeout(() => { const el = $("#q"); el?.focus(); el?.setSelectionRange(el.value.length - 33, el.value.length); }, 60); },
    starter: el => ask(el.textContent),
    search: () => ask($("#q").value, { search: true }),
    stop: () => stopper?.abort(),
    "clear-chat": () => { store.chat = []; problem = ""; popped = false; save(); route(true); scrollTo(0, 0); },
    reset: () => sure("Delete your path, points, results and saved wrong answers from this browser? This cannot be undone.", "Delete them", () => { Object.assign(store, { attempts: [], mistakes: [], last: null, round: null, streak: null, path: {}, days: {}, missed: 0, fixed: 0 }); allUnits = false; save(); route(true); })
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
    if (f === "type") check();
  });
  document.addEventListener("input", e => {
    const what = e.target.dataset.change;
    if (what === "draft") { store.draft = e.target.value; save(); }
    if (what === "typed") { const r = store.round; r.sel = e.target.value; save(); $('[data-k="go"]').disabled = !isReady(task(r), r.sel); }
  });
  document.addEventListener("change", e => {
    if (e.target.dataset.change !== "set") return;
    const { name, value } = e.target;
    store[name] = name === "aim" ? +value : name === "sound" ? value === "true" : value;
    heard = null;
    if (name === "goal") { allUnits = false; openNode = ""; }
    save(); route(true);
    if (name === "sound") sound("good");
  });
  document.addEventListener("keydown", e => {
    if (e.target.id === "q" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); return e.target.form.requestSubmit(); }
    if (e.ctrlKey || e.metaKey || e.altKey || $("#ask").open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !["lesson", "test"].includes(page)) return;
    const a = "abcd".indexOf(e.key.toLowerCase());
    if (a >= 0) $(`.opt[data-a="${a}"]:not(:disabled)`)?.click();
    // Enter checks the picked answer, even while the answer itself has the focus.
    if (page === "lesson" && e.key === "Enter" && (!/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName) || e.target.matches('.opt[aria-pressed="true"]'))) { e.preventDefault(); $('[data-k="go"]:not(:disabled)')?.click(); }
    if (page === "test" && e.key === "ArrowRight") $('[data-do="next"]')?.click();
    if (page === "test" && e.key === "ArrowLeft") $('[data-do="prev"]:not(:disabled)')?.click();
  });
  addEventListener("hashchange", () => route());
  for (const el of document.querySelectorAll("[data-icon]")) el.innerHTML = Art.icon(el.dataset.icon);
  if (!location.hash || location.hash === "#lesson") try { history.replaceState(null, "", "#tutor"); } catch { /* not allowed in this frame */ }
  route();
  started = true;
  Tutor.ready.then(() => { if (page !== "test" && page !== "lesson") route(true); });
}
