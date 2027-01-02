// The lesson path. Puts the facts and the question makers into units, and builds
// the tasks of each lesson.
//
// unit    { id, s: subject, name, ink, nodes }
// node    { id, type: lesson | bluff | test, name, build() }   build() gives the tasks
// task    { k: "card", facts } or { k: "card", worked }   something to read
//         { k: "choice", q }     pick one of four
//         { k: "bluff", q }      true, or a bluff
//         { k: "type", q, pre, post, num }   type the number
//         { k: "match", s, pairs, right, full }   tap the pairs
//         { k: "order", s, tiles }   tap the events, oldest first
const Path = (() => {
  const { shuffle, pick } = Make, cap = t => t[0].toUpperCase() + t.slice(1);
  const key = q => q.q + (q.st || "");

  // Splits a list into even groups of at most `most`.
  function groups(list, most) {
    const n = Math.ceil(list.length / most), out = [];
    for (let i = 0, at = 0; i < n; i++) { const size = Math.ceil((list.length - at) / (n - i)); out.push(list.slice(at, at + size)); at += size; }
    return out;
  }

  /* ---------- tasks ---------- */
  const choice = q => ({ k: "choice", q });
  // A question whose answer is one plain number can be typed instead of picked.
  function typed(q) {
    const m = !/odd one out/.test(q.q) && q.o[q.a].match(/^(₹)?([\d,]+(?:\.\d+)?)(%|°| (?:days|hours?|seconds|years|km\/h|km|m²|litres))?$/);
    return m ? { k: "type", q, pre: m[1] || "", num: +m[2].replace(/,/g, ""), post: (m[3] || "").trim() } : choice(q);
  }
  function match(t, rows) {
    const some = shuffle(rows).slice(0, 4), right = shuffle(some.map((_, i) => i));
    return { k: "match", s: t.subject, pairs: some.map(r => [cap(r[0]), r[1]]), right, full: some.map(r => Make.fromTable(t, r)) };
  }
  const order = (t, rows) => ({ k: "order", s: t.subject, tiles: shuffle(rows).slice(0, 4).map(r => [cap(r[0]), +r[1]]) });

  // One true clue for a task: the words, and for a choice the two wrong answers to strike out.
  function clue(it, done = []) {
    if (it.k === "choice") return { text: "Two of these are wrong. I crossed them out.", cut: shuffle([0, 1, 2, 3].filter(a => a !== it.q.a)).slice(0, 2) };
    if (it.k === "type") {
      const n = it.num, t = String(n);
      return { text: !Number.isInteger(n) ? `It is between ${Math.floor(n)} and ${Math.ceil(n)}.` : t.length > 1 ? `It has ${t.length} digits and starts with ${t[0]}.` : `It is a single digit, and it is ${n % 2 ? "odd" : "even"}.` };
    }
    if (it.k === "order") return { text: `The oldest is "${it.tiles.reduce((a, b) => (b[1] < a[1] ? b : a))[0]}".` };
    if (it.k === "match") { const [a, b] = pick(it.pairs.filter((_, i) => !done.includes(i))); return { text: `"${a}" goes with "${b}".` }; }
    return null;
  }

  /* ---------- lessons ---------- */
  function factLesson(t, rows) {
    const [a, b, c, ...rest] = shuffle(rows).map(r => choice(Make.fromTable(t, r)));
    return [{ k: "card", facts: rows.map(r => Make.claim(t, r[0], r[1])) }, a, match(t, rows), b,
      t.noBluff ? null : { k: "bluff", q: Make.bluff(t, pick(rows), Math.random() < .5) }, c, t.near ? order(t, rows) : null, ...rest].filter(Boolean);
  }
  const table = (id, name) => {
    const t = TABLES.find(x => x.id === id), parts = groups(t.rows, 5);
    return parts.map((rows, i) => {
      const first = rows[0][1], last = rows[rows.length - 1][1];
      return { name: id === "articles" ? `Articles ${first.slice(8)} to ${last.slice(8)}` : t.near ? `${first} to ${last}` : parts.length > 1 ? `${name} ${i + 1}` : name,
        t, rows, bank: rows.map(r => () => Make.fromTable(t, r)), build: () => factLesson(t, rows) };
    });
  };
  // Different questions of one kind. "Which is the odd one out?" always reads the same, so the options count too.
  function several(make, n) {
    const seen = new Set(), out = [];
    for (let tries = 0; out.length < n && tries < 400; tries++) { const q = make(), id = q && key(q) + [...q.o].sort(); if (q && !seen.has(id)) { seen.add(id); out.push(q); } }
    return out;
  }
  // One worked example, four to try, and one from an earlier lesson of the unit.
  const methods = (group, names) => {
    const kinds = Object.keys(names);
    return kinds.map((kind, i) => ({
      name: names[kind], bank: [Make[group][kind]],
      build: () => {
        const [worked, a, b, c, d] = several(Make[group][kind], 5), old = i ? several(Make[group][pick(kinds.slice(0, i))], 1)[0] : null;
        return [{ k: "card", worked }, choice(a), typed(b), choice(c), typed(d), old && choice(old)].filter(Boolean);
      }
    }));
  };
  const loose = (name, bank) => groups(bank, 8).map((part, i, all) => ({ name: all.length > 1 ? `${name} ${i + 1}` : name, bank: part, build: () => shuffle(part).map(f => choice(f())) }));
  const one = (...s) => ONE.filter(q => s.includes(q[0])).map(q => () => Make.single(q));
  const state = (...s) => STATE.filter(q => s.includes(q[0])).map(q => () => Make.statement(q));
  const assam = one("Assam");

  /* ---------- units ---------- */
  const LIST = {
    articles: ["Polity", "Articles of the Constitution", table("articles")],
    schedules: ["Polity", "Schedules and Parliament", [...table("schedules", "Schedules"), ...loose("Quick facts", one("Polity")), ...loose("Statements", state("Polity"))]],
    freedom: ["History", "India's history by year", [...table("years"), ...loose("Quick facts", one("History", "Culture"))]],
    books: ["History", "Books and their writers", [...table("books", "Books"), ...loose("Statements", state("History"))]],
    dams: ["Geography", "Dams, rivers and passes", [...table("dams", "Dams"), ...table("passes", "Passes"), ...loose("Quick facts", one("Geography"))]],
    parks: ["Geography", "National parks", [...table("parks", "Parks"), ...loose("Statements", state("Geography"))]],
    culture: ["Culture", "Dance and world bodies", [...table("dances", "Dances"), ...table("bodies", "World bodies")]],
    units: ["Science", "Units and symbols", [...table("si", "Units"), ...table("symbols", "Symbols")]],
    body: ["Science", "Chemicals and health", [...table("shortage", "Vitamins"), ...table("chemicals", "Chemicals"), ...loose("Quick facts", [...one("Science"), ...state("Science", "Environment")])]],
    money: ["Banking", "Banks and the economy", [...table("short", "Short forms"), ...loose("Quick facts", one("Banking", "Economy")), ...loose("Statements", state("Economy"))]],
    assam1: ["Assam", "Assam's parks and places", [...table("assam-parks", "Parks"), ...table("assam-places", "Places"), ...loose("Quick facts", assam.slice(0, 7))]],
    assam2: ["Assam", "Assam's history and people", [...table("assam-years"), ...table("assam-people", "People"), ...loose("Quick facts", assam.slice(7)), ...loose("Statements", state("Assam"))]],
    same: ["English", "Words that mean the same", table("same", "Words")],
    opposite: ["English", "Opposites", table("opposite", "Words")],
    oneword: ["English", "One word for many", [...table("oneword", "One word"), ...loose("Spelling", SPELLING.map(w => () => Make.spell(w)))]],
    idioms: ["English", "Idioms", table("idioms", "Idioms")],
    grammar: ["English", "Grammar", loose("Grammar", one("English"))],
    m1: ["Maths", "Percentages and money", methods("maths", { percent: "Percentage change", profit: "Profit and loss", discount: "Discounts", simpleInterest: "Simple interest", compoundInterest: "Compound interest" })],
    m2: ["Maths", "Time, speed and work", methods("maths", { work: "Time and work", speed: "Speed", train: "Trains", boats: "Boats and streams" })],
    m3: ["Maths", "Working with numbers", methods("maths", { simplify: "Simplify", average: "Averages", ratio: "Ratios", hcfLcm: "HCF and LCM" })],
    m4: ["Maths", "Word problems", methods("maths", { ages: "Ages", mixture: "Mixtures", area: "Area", probability: "Probability" })],
    r1: ["Reasoning", "Series and codes", methods("reasoning", { series: "Number series", letters: "Letter series", coding: "Coding", analogy: "Pairs", oddOne: "Odd one out" })],
    r2: ["Reasoning", "People, days and directions", methods("reasoning", { blood: "Family links", direction: "Directions", ranking: "Ranks", calendar: "Calendar", clock: "Clocks" })],
    r3: ["Reasoning", "Logic puzzles", methods("reasoning", { syllogism: "Conclusions", inequality: "Inequalities", seating: "Seating" })]
  };
  const INK = { Polity: "berry", History: "violet", Geography: "river", Culture: "berry", Science: "blue", Banking: "river", Assam: "river", English: "berry", Maths: "blue", Reasoning: "violet" };
  const GOALS = {
    upsc: "articles freedom dams schedules books parks body culture money units m1 r1 m2 r2 m3 r3 m4",
    ssc: "m1 r1 same articles m2 r2 idioms freedom m3 r3 opposite dams m4 units grammar schedules body oneword culture parks books",
    bank: "m1 r3 same money m2 r1 idioms m3 r2 grammar m4 opposite culture oneword",
    apsc: "assam1 articles assam2 freedom dams schedules books parks body culture money units m1 r1",
    adre: "assam1 m1 r1 assam2 same articles m2 r2 idioms freedom m3 dams grammar units culture schedules"
  };

  // Ten different questions, taken from each lesson of the unit in turn.
  function test(lessons) {
    const banks = lessons.map(l => shuffle(l.bank)), seen = new Set(), out = [];
    for (let i = 0, tries = 0; out.length < 10 && tries < 400; i++, tries++) {
      const bank = banks[i % banks.length], q = bank[Math.floor(i / banks.length) % bank.length]();
      if (q && !seen.has(key(q))) { seen.add(key(q)); out.push(choice(q)); }
    }
    return shuffle(out);
  }
  const UNITS = Object.fromEntries(Object.entries(LIST).map(([id, [s, name, lessons]]) => {
    const nodes = lessons.map((l, i) => ({ id: `${id}-${i + 1}`, type: "lesson", n: i + 1, name: l.name, build: l.build }));
    // The bluffing game uses only the facts of the two lessons before it.
    const known = lessons.slice(0, 2).flatMap(l => (l.t && !l.t.noBluff ? l.rows.map(r => [l.t, r]) : []));
    if (known.length >= 6) nodes.splice(2, 0, { id: `${id}-bluff`, type: "bluff", name: "Catch my bluff", build: () => { const honest = shuffle([true, true, true, false, false, false]); return shuffle(known).slice(0, 6).map(([t, r], i) => ({ k: "bluff", q: Make.bluff(t, r, honest[i]) })); } });
    nodes.push({ id: `${id}-test`, type: "test", name: "Stage test", build: () => test(lessons) });
    return [id, { id, s, name, ink: INK[s], nodes }];
  }));
  const forGoal = goal => GOALS[goal].split(" ").map(id => UNITS[id]);
  function find(id) { const u = UNITS[id.slice(0, id.lastIndexOf("-"))], n = u?.nodes.find(x => x.id === id); return n ? { u, n } : null; }

  return { forGoal, find, UNITS, GOALS, choice, typed, clue };
})();
