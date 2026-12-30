// Turns the facts in data/questions.js into questions, and makes new maths and
// reasoning questions with the answer worked out in code.
//
// Every question is { s: subject, q: text, o: [4 options], a: index, why: text }
const Make = (() => {
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = list => list[rnd(0, list.length - 1)];
  const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const inr = n => "₹" + n.toLocaleString("en-IN");
  const cap = t => t[0].toUpperCase() + t.slice(1);

  // Builds a question from the right answer and possible wrong ones.
  function build(s, q, right, wrong, why, keepOrder) {
    const others = [...new Set(wrong.map(String))].filter(x => x !== String(right)).slice(0, 3);
    if (others.length < 3) return null;
    const o = keepOrder || shuffle([String(right), ...others]);
    return { s, q, o, a: o.indexOf(String(right)), why };
  }
  // Same, for numbers: tops up the wrong answers with nearby values.
  function number(s, q, right, wrong, why, show = String, step = 1) {
    const w = shuffle(wrong.filter(x => Number.isFinite(x) && x > 0 && x !== right));
    for (let k = 1; new Set(w).size < 3 && k < 40; k++) for (const x of [right + k * step, right - k * step]) if (x > 0 && !w.includes(x)) w.push(x);
    return build(s, q, show(right), w.map(show), why);
  }

  /* ---------- facts ---------- */
  function fromTable(t, row) {
    const others = t.rows.filter(r => r[1] !== row[1]);
    let wrong;
    if (t.near) wrong = shuffle(others.sort((a, b) => Math.abs(a[1] - row[1]) - Math.abs(b[1] - row[1])).slice(0, 5));
    else wrong = shuffle(others);
    return build(t.subject, t.ask(row[0]), row[1], wrong.map(r => r[1]), t.why(row[0], row[1]));
  }
  function facts(subject) {
    const list = [];
    for (const t of TABLES) if (t.subject === subject) for (const r of t.rows) list.push(() => fromTable(t, r));
    for (const q of ONE) if (q[0] === subject) list.push(() => single(q));
    if (subject === "English") for (const w of SPELLING) list.push(() => spell(w));
    return list;
  }
  const single = ([s, q, a, w, why]) => build(s, q, a, w, why);
  const spell = ([good, ...bad]) => build("English", "Which spelling is correct?", good, bad, `The correct spelling is "${good}".`);
  const statement = ([s, stem, st, o, a, why]) => ({
    s, st: st.map(String), q: stem, o: [...o], a, why,
    ask: o === TWO ? "Which of these is correct?" : o === HOW ? (/^(How many|Through how many|In how many)/.test(stem) ? "" : "How many are correct?") : ""
  });

  /* ---------- maths ---------- */
  const maths = {
    percent() {
      const a = rnd(1, 5) * 10, b = rnd(1, 4) * 10, net = a - b - a * b / 100;
      const say = x => (x === 0 ? "No change" : `${Math.abs(x)}% ${x > 0 ? "increase" : "decrease"}`);
      return build("Maths", `A price goes up by ${a}% and then comes down by ${b}%. What is the overall change?`, say(net),
        shuffle([a - b, -net || 5, a + b, a - b + a * b / 100, net - 5]).map(say), `Net change = ${a} − ${b} − (${a} × ${b}) ÷ 100 = ${net}%.`);
    },
    profit() {
      const p = pick([5, 8, 10, 12, 15, 20, 25]), k = rnd(2, 15), loss = Math.random() < 0.4;
      const cp = 100 * k, sp = k * (100 + (loss ? -p : p)), w = loss ? "loss" : "gain";
      return number("Maths", `A trader buys an item for ${inr(cp)} and sells it for ${inr(sp)}. What is the ${w} per cent?`, p, [p + 2, p - 2, p + 5, p * 2],
        `${cap(w)} = ${inr(k * p)}. As a share of the cost price: ${k * p} ÷ ${cp} × 100 = ${p}%.`, x => `${x}%`);
    },
    discount() {
      const m = 100 * rnd(5, 40), a = pick([10, 20, 30, 40]), b = pick([5, 10, 20]);
      const sp = m * (100 - a) * (100 - b) / 10000;
      return number("Maths", `An item is marked ${inr(m)}. It is sold after two discounts, ${a}% and then ${b}%. What is the selling price?`, sp,
        [m * (100 - a - b) / 100, m * (100 - a) / 100, m * (100 - b) / 100], `After ${a}%: ${inr(m * (100 - a) / 100)}. After ${b}% more: ${inr(sp)}.`, inr, 10);
    },
    simpleInterest() {
      const P = 500 * rnd(2, 24), r = pick([4, 5, 6, 8, 10, 12]), t = rnd(2, 5), I = P * r * t / 100;
      return number("Maths", `What is the simple interest on ${inr(P)} at ${r}% a year for ${t} years?`, I, [P * r * (t + 1) / 100, P * r * (t - 1) / 100, P * (r + 1) * t / 100, P + I],
        `Interest = P × R × T ÷ 100 = ${P} × ${r} × ${t} ÷ 100 = ${inr(I)}.`, inr, 10);
    },
    compoundInterest() {
      const P = 400 * rnd(5, 40), r = pick([5, 10, 20]), I = P * ((100 + r) ** 2 - 10000) / 10000;
      return number("Maths", `What is the compound interest on ${inr(P)} at ${r}% a year for 2 years, compounded yearly?`, I, [P * r * 2 / 100, P * (r + r * r / 50) / 50, P * r / 100],
        `Amount = ${P} × (1 + ${r}/100)² = ${inr(P + I)}. Interest = ${inr(I)}.`, inr, 10);
    },
    work() {
      const [a, b, t] = pick([[6, 3, 2], [10, 15, 6], [12, 6, 4], [20, 30, 12], [12, 24, 8], [15, 30, 10], [20, 5, 4], [18, 9, 6], [24, 8, 6], [40, 60, 24], [36, 45, 20], [28, 21, 12], [35, 14, 10], [30, 6, 5]]);
      return number("Maths", `Asha can finish a job in ${a} days and Biren can finish it in ${b} days. How many days will they take together?`, t, [t + 1, t + 2, (a + b) / 2, Math.abs(a - b)],
        `In one day they do 1/${a} + 1/${b} = 1/${t} of the job, so it takes ${t} days.`, x => `${x} days`);
    },
    speed() {
      const [s, f, l] = pick([[40, 60, 120], [30, 45, 90], [50, 75, 150], [45, 60, 180], [60, 80, 240], [40, 50, 200]]), k = rnd(1, 3), D = l * k;
      const save = D / s - D / f;
      return number("Maths", `A bus covers ${D} km at ${s} km/h. How much time would it save at ${f} km/h?`, save, [save + 1, save + 0.5, save + 2, save - 0.5],
        `${D} ÷ ${s} = ${D / s} h and ${D} ÷ ${f} = ${D / f} h. The difference is ${save} h.`, x => `${x} ${x === 1 ? "hour" : "hours"}`, 0.5);
    },
    train() {
      const v = pick([36, 54, 72, 90]), ms = v * 5 / 18, t = rnd(12, 40), total = ms * t;
      const L = 10 * rnd(Math.ceil(total * 0.25 / 10), Math.floor(total * 0.6 / 10)), P = total - L;
      return number("Maths", `A train ${L} m long runs at ${v} km/h. How long does it take to cross a platform ${P} m long?`, t, [L / ms, P / ms, t + 5, t - 3].filter(Number.isInteger),
        `${v} km/h = ${ms} m/s. Distance = ${L} + ${P} = ${total} m. Time = ${total} ÷ ${ms} = ${t} s.`, x => `${x} seconds`);
    },
    average() {
      const n = rnd(4, 12), A = rnd(20, 60), d = rnd(1, 4), x = A + d * (n + 1);
      return number("Maths", `The average of ${n} numbers is ${A}. When one more number is added, the average becomes ${A + d}. What is the new number?`, x, [A + d, A + d * n, x + d, A + n],
        `New total ${(A + d) * (n + 1)} − old total ${A * n} = ${x}.`);
    },
    ratio() {
      const [a, b, c] = pick([[2, 3, 5], [1, 2, 3], [3, 4, 5], [2, 3, 4], [1, 3, 5], [2, 5, 8]]), k = 50 * rnd(2, 20), S = k * (a + b + c);
      return number("Maths", `${inr(S)} is shared among three people in the ratio ${a} : ${b} : ${c}. What is the largest share?`, c * k, [b * k, a * k, (a + b) * k, (c + 1) * k],
        `One part = ${S} ÷ ${a + b + c} = ${inr(k)}. The largest share is ${c} parts = ${inr(c * k)}.`, inr, 50);
    },
    hcfLcm() {
      const h = rnd(3, 15); let x, y; do { x = rnd(2, 9); y = rnd(3, 11); } while (x === y || gcd(x, y) !== 1);
      return number("Maths", `The HCF of two numbers is ${h} and their LCM is ${h * x * y}. One number is ${h * x}. What is the other?`, h * y, [h * (y + 1), h * x * y / h, h * (x + y), h * (y - 1)],
        `HCF × LCM = product of the numbers. ${h} × ${h * x * y} ÷ ${h * x} = ${h * y}.`);
    },
    ages() {
      const y = rnd(3, 10), k = rnd(3, 5), son = y + rnd(4, 12), dad = k * (son - y) + y;
      if (dad - son < 18) return null;
      return number("Maths", `A father and son are ${dad + son} years old in total. ${y} years ago, the father was ${k} times as old as his son. How old is the son now?`, son, [son + 2, son - 2, son - y, son + y],
        `${y} years ago the total was ${dad + son - 2 * y}, which is ${k + 1} times the son's age then. So he was ${son - y}, and is ${son} now.`, x => `${x} years`);
    },
    boats() {
      const c = rnd(1, 5), b = c + rnd(3, 12);
      return number("Maths", `A boat goes ${b + c} km/h downstream and ${b - c} km/h upstream. What is the speed of the stream?`, c, [b, 2 * c, c + 1, c + 2],
        `Speed of the stream = (${b + c} − ${b - c}) ÷ 2 = ${c} km/h.`, x => `${x} km/h`);
    },
    area() {
      const [a, b] = pick([[3, 2], [4, 3], [5, 3], [5, 4], [2, 1]]), k = rnd(3, 14), P = 2 * (a + b) * k, A = a * b * k * k;
      return number("Maths", `The length and breadth of a field are in the ratio ${a} : ${b}. Its perimeter is ${P} m. What is its area?`, A, [A * 2, A + k * k, P * k, a * k * a * k],
        `${2 * (a + b)} parts = ${P} m, so one part is ${k} m. The sides are ${a * k} m and ${b * k} m, and the area is ${A} m².`, x => `${x} m²`, 10);
    },
    mixture() {
      const [a, b] = pick([[3, 1], [4, 1], [5, 3], [7, 3], [5, 2], [3, 2]]), k = rnd(2, 9);
      return number("Maths", `${k * (a + b)} litres of a mixture has milk and water in the ratio ${a} : ${b}. How much water must be added to make the ratio 1 : 1?`, k * (a - b), [k * a, k * b, k * (a - b) + k, k],
        `Milk = ${k * a} L and water = ${k * b} L. Water must also be ${k * a} L, so add ${k * (a - b)} L.`, x => `${x} litres`);
    },
    simplify() {
      const p = pick([10, 15, 20, 25, 30, 40, 60, 75]), q = 20 * rnd(3, 30), r = rnd(5, 15), v = p * q / 100 + r * r;
      return number("Maths", `What is ${p}% of ${q} + ${r}²?`, v, [p * q / 100 + 2 * r, v + 10, v - 10, v + r], `${p}% of ${q} = ${p * q / 100}, and ${r}² = ${r * r}. The total is ${v}.`);
    },
    probability() {
      const r = rnd(2, 8), b = rnd(2, 8), f = (x, y) => { const g = gcd(x, y); return `${x / g}/${y / g}`; };
      if (r === b) return null;
      return build("Maths", `A bag has ${r} red balls and ${b} blue balls. One ball is taken out without looking. What is the chance that it is red?`, f(r, r + b),
        [f(b, r + b), f(1, r + b), f(r, r + b + 1), f(r + 1, r + b + 2), f(1, r)].filter(x => x !== f(r, r + b)), `${r} red balls out of ${r + b} in all: ${f(r, r + b)}.`);
    }
  };

  /* ---------- reasoning ---------- */
  const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const move = (w, k) => [...w].map(c => AZ[(AZ.indexOf(c) + k + 260) % 26]).join("");
  const NAMES = ["Anu", "Bhaben", "Chitra", "Deep", "Esha", "Farhan", "Gita", "Hari", "Ila", "Jatin"];

  // Works out which relation surely holds between items i and j (i before j) in a chain.
  function relation(ops, i, j) {
    const part = ops.slice(i, j);
    const down = part.some(o => o === ">" || o === "≥"), up = part.some(o => o === "<" || o === "≤");
    if (down && up) return "?";
    if (!down && !up) return "=";
    return down ? (part.includes(">") ? ">" : "≥") : (part.includes("<") ? "<" : "≤");
  }
  const holds = (rel, op) => rel === op || (op === "≥" && (rel === ">" || rel === "=")) || (op === "≤" && (rel === "<" || rel === "="));
  const FOLLOW = ["Only I follows", "Only II follows", "Both follow", "Neither follows"];
  const followIndex = (x, y) => (x && y ? 2 : x ? 0 : y ? 1 : 3);

  function permutations(a) {
    if (a.length < 2) return [a];
    return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  }

  const reasoning = {
    series() {
      const kind = rnd(1, 5); let a = [], rule;
      if (kind === 1) { const s = rnd(2, 20), d = rnd(2, 6), g = rnd(1, 4); let x = s; for (let i = 0; i < 6; i++) { a.push(x); x += d + g * i; } rule = `The gap grows by ${g} each time.`; }
      if (kind === 2) { const m = pick([2, 3]), c = pick([1, 2, -1]); let x = rnd(3, 7); for (let i = 0; i < 6; i++) { a.push(x); x = x * m + c; } rule = `Each number is ${m} times the last, ${c > 0 ? "plus" : "minus"} ${Math.abs(c)}.`; }
      if (kind === 3) { const s = rnd(2, 9), c = rnd(1, 5); for (let i = 0; i < 6; i++) a.push((s + i) ** 2 + c); rule = `These are squares plus ${c}: ${s}² + ${c}, ${s + 1}² + ${c}, and so on.`; }
      if (kind === 4) { const s = rnd(1, 3), c = rnd(0, 3); for (let i = 0; i < 6; i++) a.push((s + i) ** 3 + c); rule = c ? `These are cubes plus ${c}.` : "These are cubes of numbers in order."; }
      if (kind === 5) { const x = rnd(2, 20), y = rnd(30, 60), p = rnd(2, 6), q = rnd(2, 6); for (let i = 0; i < 6; i++) a.push(i % 2 ? y - q * ((i - 1) / 2) : x + p * (i / 2)); rule = `Two series are mixed: one goes up by ${p}, the other goes down by ${q}.`; }
      const ans = a[5], gap = Math.max(1, Math.abs(a[4] - a[3]));
      return number("Reasoning", `What comes next: ${a.slice(0, 5).join(", ")}, ?`, ans, [ans + 2, ans - 1, a[4] + gap, ans + 4], `${rule} The next number is ${ans}.`);
    },
    coding() {
      const words = shuffle(["RIVER", "TIGER", "PLANT", "HOUSE", "BRAIN", "CLOUD", "TRAIN", "MOUSE", "LIGHT", "STONE", "GRAPE", "CHAIR"]), k = pick([1, 2, 3, -1, -2]), [x, y] = words;
      return build("Reasoning", `In a code, ${x} is written as ${move(x, k)}. How is ${y} written?`, move(y, k), [move(y, k + 1), move(y, k - 1), move([...y].reverse().join(""), k), move(y, -k)],
        `Each letter moves ${Math.abs(k)} ${Math.abs(k) === 1 ? "place" : "places"} ${k > 0 ? "forward" : "back"} in the alphabet.`);
    },
    letters() {
      const s = rnd(0, 7), k = rnd(2, 4), a = [0, 1, 2, 3, 4].map(i => AZ[s + i * k]);
      return build("Reasoning", `What comes next: ${a.slice(0, 4).join(", ")}, ?`, a[4], [-1, 1, 2, -2].map(d => AZ[(s + 4 * k + d + 26) % 26]), `Each letter is ${k} places after the last, so the next is ${a[4]}.`);
    },
    direction() {
      const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]]), name = pick(NAMES), right = Math.random() < 0.5;
      const dirs = ["North", "East", "South", "West"], s = rnd(0, 3), t = (s + (right ? 1 : 3)) % 4;
      if (Math.random() < 0.5) return number("Reasoning", `${name} walks ${a} km ${dirs[s].toLowerCase()}, turns ${right ? "right" : "left"} and walks ${b} km. How far is ${name} from the start, in a straight line?`, c, [a + b, b - a, c + 1, c + 2],
        `The two walks make a right angle: √(${a}² + ${b}²) = ${c} km.`, x => `${x} km`);
      const ns = s % 2 === 0 ? dirs[s] : dirs[t], ew = s % 2 === 0 ? dirs[t] : dirs[s], ans = `${ns}-${ew.toLowerCase()}`;
      return build("Reasoning", `${name} walks ${a} km ${dirs[s].toLowerCase()}, turns ${right ? "right" : "left"} and walks ${b} km. In which direction from the start is ${name} now?`, ans, ["North-east", "North-west", "South-east", "South-west"],
        `After the turn ${name} faces ${dirs[t].toLowerCase()}. ${dirs[s]} and then ${dirs[t].toLowerCase()} means ${ans.toLowerCase()} of the start.`);
    },
    blood() {
      const [x, y, z] = shuffle(NAMES);
      const [text, ans, wrong, why] = pick([
        [`${x} is the father of ${y}. ${y} is the sister of ${z}. How is ${x} related to ${z}?`, "Father", ["Uncle", "Brother", "Grandfather"], "A brother or sister has the same father."],
        [`${x} is the mother of ${y}. ${y} is the father of ${z}. How is ${x} related to ${z}?`, "Grandmother", ["Mother", "Aunt", "Sister"], "The father's mother is the grandmother."],
        [`${x} is the brother of ${y}. ${y} is the mother of ${z}. How is ${x} related to ${z}?`, "Uncle", ["Father", "Cousin", "Brother"], "The mother's brother is the uncle."],
        [`${x} is the son of ${y}. ${z} is the only daughter of ${y}. How is ${z} related to ${x}?`, "Sister", ["Mother", "Aunt", "Cousin"], `Both are children of ${y}.`],
        [`Pointing to a man, ${x} says, "He is the only son of my father's father." How is the man related to ${x}?`, "Father", ["Uncle", "Brother", "Grandfather"], "The only son of one's father's father is one's own father."],
        [`${x} is the sister of ${y}. ${y} is the father of ${z}. How is ${x} related to ${z}?`, "Aunt", ["Mother", "Grandmother", "Sister"], "The father's sister is the aunt."],
        [`${x} is the husband of ${y}. ${y} is the daughter of ${z}. How is ${x} related to ${z}?`, "Son-in-law", ["Son", "Brother-in-law", "Nephew"], "A daughter's husband is the son-in-law."],
        [`${x} and ${y} are children of two brothers. How are ${x} and ${y} related?`, "Cousins", ["Brother and sister", "Uncle and niece", "Father and son"], "Children of two brothers are cousins."]]);
      return build("Reasoning", text, ans, wrong, why);
    },
    ranking() {
      const x = rnd(5, 20), y = rnd(5, 25), n = x + y - 1, name = pick(NAMES);
      if (Math.random() < 0.5) return number("Reasoning", `${name} is ${x}${th(x)} from the top and ${y}${th(y)} from the bottom of a class. How many students are there?`, n, [n + 1, n + 2, n - 1], `${x} + ${y} − 1 = ${n}. ${name} is counted twice, so subtract one.`);
      return number("Reasoning", `In a class of ${n} students, ${name} is ${x}${th(x)} from the top. What is the rank from the bottom?`, y, [y + 1, y - 1, n - x - 1, y + 2], `${n} − ${x} + 1 = ${y}.`, k => k + th(k));
    },
    calendar() {
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], s = rnd(0, 6), n = rnd(20, 150), e = (s + n) % 7;
      return build("Reasoning", `Today is ${days[s]}. Which day will it be after ${n} days?`, days[e], [1, 6, 2, 5].map(d => days[(e + d) % 7]), `${n} ÷ 7 leaves ${n % 7}. ${n % 7 ? `Count ${n % 7} ${n % 7 === 1 ? "day" : "days"} on from ${days[s]}` : "So it is the same day"}: ${days[e]}.`);
    },
    clock() {
      const h = rnd(1, 12), m = pick([0, 10, 20, 30, 40, 50]); let g = Math.abs(30 * (h % 12) - 5.5 * m); g = Math.min(g, 360 - g);
      if (g === 0) return null;
      return number("Reasoning", `What is the smaller angle between the hands of a clock at ${h}:${String(m).padStart(2, "0")}?`, g, [Math.abs(g - 10), g + 5, g + 15, g + 10].filter(v => v <= 180),
        `Hour hand: 30 × ${h % 12} + ${m} ÷ 2 = ${30 * (h % 12) + m / 2}°. Minute hand: 6 × ${m} = ${6 * m}°. The smaller angle is ${g}°.`, v => `${v}°`, 5);
    },
    oddOne() {
      const [list, odd, why] = pick([
        [[16, 25, 36, 49, 64, 81, 100, 121], [20, 35, 45, 60, 90, 110], "a perfect square"],
        [[8, 27, 64, 125, 216], [36, 81, 100, 150, 200], "a perfect cube"],
        [[11, 13, 17, 19, 23, 29, 31, 37], [21, 27, 33, 39], "a prime number"],
        [[14, 21, 35, 49, 63, 77, 91], [40, 50, 60, 80], "a multiple of 7"]]);
      const three = shuffle(list).slice(0, 3), x = pick(odd);
      return build("Reasoning", "Which number is the odd one out?", x, three, `${three.join(", ")} are each ${why}. ${x} is not.`);
    },
    analogy() {
      const [a, b] = shuffle([4, 5, 6, 7, 8, 9, 11, 12]), [f, t] = pick([[x => x * x + 1, "square plus 1"], [x => x * x - 1, "square minus 1"], [x => x * x + x, "number times the next number"], [x => x ** 3, "cube"]]);
      return number("Reasoning", `${a} : ${f(a)} :: ${b} : ?`, f(b), [b * b, b * b + 2, f(b) + b, f(b) - 2], `The second number is the ${t} of the first, so ${b} gives ${f(b)}.`);
    },
    syllogism() {
      const [A, B, C] = shuffle(["pens", "books", "chairs", "rivers", "trees", "phones", "clocks", "lamps", "maps", "keys"]);
      const [p, i, ii, a, why] = pick([
        [`All ${A} are ${B}. All ${B} are ${C}.`, `All ${A} are ${C}.`, `Some ${C} are ${A}.`, 2, `Every one of the ${A} is inside ${B}, and so inside ${C}.`],
        [`All ${A} are ${B}. Some ${B} are ${C}.`, `Some ${A} are ${C}.`, `Some ${C} are ${B}.`, 1, `The ${B} that are ${C} may not be ${A}. "Some ${B} are ${C}" can be turned around.`],
        [`No ${A} are ${B}. All ${C} are ${B}.`, `No ${C} are ${A}.`, `Some ${A} are ${C}.`, 0, `All ${C} sit inside ${B}, and ${B} never meets ${A}.`],
        [`Some ${A} are ${B}. No ${B} are ${C}.`, `Some ${A} are not ${C}.`, `No ${A} are ${C}.`, 0, `The ${A} that are ${B} cannot be ${C}. Nothing is known about the other ${A}.`],
        [`Some ${A} are ${B}. Some ${B} are ${C}.`, `Some ${A} are ${C}.`, `All ${C} are ${A}.`, 3, `Two "some" statements give no link between ${A} and ${C}.`]]);
      return { s: "Reasoning", st: [`I. ${i}`, `II. ${ii}`], plain: true, q: `Take these as true: ${p} Which conclusion follows?`, o: [...FOLLOW], a, why };
    },
    inequality() {
      const L = shuffle(["P", "Q", "R", "S", "T", "M", "K"]).slice(0, 5), set = Math.random() < 0.7 ? [">", "≥", "="] : [">", "≥", "=", "<"];
      const ops = [0, 1, 2, 3].map(() => pick(set)), chain = L.map((x, i) => x + (ops[i] ? ` ${ops[i]} ` : "")).join("");
      const make = () => { const i = rnd(0, 2), j = rnd(i + 2, 4), op = pick([">", "≥", "=", "<"]); return { t: `${L[i]} ${op} ${L[j]}`, ok: holds(relation(ops, i, j), op), rel: relation(ops, i, j), i, j }; };
      const x = make(); let y = make(); for (let k = 0; k < 20 && y.i === x.i && y.j === x.j; k++) y = make();
      if (y.i === x.i && y.j === x.j) return null;
      const say = c => (c.rel === "?" ? `the signs between ${L[c.i]} and ${L[c.j]} point both ways, so nothing is certain` : `${L[c.i]} ${c.rel} ${L[c.j]} is what is certain`);
      return { s: "Reasoning", st: [`I. ${x.t}`, `II. ${y.t}`], plain: true, q: `Take this as true: ${chain}. Which conclusion follows?`, o: [...FOLLOW], a: followIndex(x.ok, y.ok), why: `I: ${say(x)}. II: ${say(y)}.` };
    },
    seating() {
      const who = shuffle(NAMES).slice(0, 5), row = shuffle(who), at = n => row.indexOf(n), place = ["at the left end", "second from the left", "in the middle", "second from the right", "at the right end"];
      const all = permutations(who), clues = [];
      for (const n of who) if (at(n) !== 2) clues.push([`${n} sits ${place[at(n)]}.`, p => p.indexOf(n) === at(n), 2]);
      for (let i = 0; i < 4; i++) { const [l, r] = [row[i], row[i + 1]]; clues.push([`${l} sits just to the left of ${r}.`, p => p.indexOf(r) - p.indexOf(l) === 1, 1]); }
      for (const a of who) for (const b of who) { const d = at(b) - at(a); if (d > 1) clues.push([`Exactly ${["", "", "one person sits", "two people sit", "three people sit"][d]} between ${a} and ${b}.`, p => Math.abs(p.indexOf(b) - p.indexOf(a)) === d, 1]); }
      let left = all; const used = [];
      for (const c of [...shuffle(clues.filter(c => c[2] === 1)), ...shuffle(clues.filter(c => c[2] === 2))]) {
        if (left.length === 1) break;
        const next = left.filter(c[1]);
        if (next.length < left.length) { left = next; used.push(c[0]); }
      }
      if (left.length !== 1 || used.length > 5) return null;
      const k = rnd(0, 4), names = [...who].sort();
      return build("Reasoning", `${names.slice(0, 4).join(", ")} and ${names[4]} sit in a row facing north, not in that order. ${used.join(" ")} Who sits ${place[k]}?`, row[k], shuffle(who.filter(n => n !== row[k])), `From left to right: ${row.join(", ")}.`);
    }
  };
  function th(n) { const t = n % 100; return t > 10 && t < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"; }

  /* ---------- sets of questions ---------- */
  const key = q => q.q + (q.st ? q.st.join() : "");
  const GK = ["Polity", "History", "Geography", "Economy", "Science", "Culture", "World"];

  function take(sources, n, seen) {
    const out = [];
    let pool = shuffle(sources);
    for (let tries = 0; out.length < n && tries < n * 30; tries++) {
      if (!pool.length) pool = shuffle(sources);
      const q = pool.pop()();
      if (q && !seen.has(key(q))) { seen.add(key(q)); out.push(q); }
    }
    return out;
  }
  const sources = {
    Maths: () => Object.values(maths), Reasoning: () => Object.values(reasoning), English: () => facts("English"),
    "General knowledge": () => GK.flatMap(facts),
    Statements: () => STATE.filter(q => q[0] !== "Assam").map(q => () => statement(q)),
    Assam: () => [...facts("Assam"), ...STATE.filter(q => q[0] === "Assam").map(q => () => statement(q))],
    Banking: () => [...facts("Banking"), ...facts("Economy")]
  };
  /* ---------- games with Bindu ---------- */
  const claim = (t, k, v) => (t.claim || t.why)(k, v);
  // A true fact, or the same fact with another row's answer swapped in.
  function bluff(t, row, honest) {
    const others = t.rows.filter(r => r[1] !== row[1]), lie = t.near ? pick(others.sort((a, b) => Math.abs(a[1] - row[1]) - Math.abs(b[1] - row[1])).slice(0, 4)) : pick(others), truth = claim(t, row[0], row[1]);
    return { s: t.subject, q: honest ? truth : claim(t, row[0], lie[1]), o: ["True", "Bluff"], a: honest ? 0 : 1, why: honest ? "" : truth, full: fromTable(t, row) };
  }
  function bluffs(subjects, n) {
    const out = [], seen = new Set(), honest = shuffle(Array.from({ length: n }, (_, i) => (i < 2 ? true : i < 4 ? false : Math.random() < .5)));
    for (let tries = 0; out.length < n && tries < 500; tries++) {
      const s = pick(subjects), tables = TABLES.filter(t => t.subject === s && !t.noBluff);
      if (!tables.length) continue;
      const t = pick(tables), row = pick(t.rows), id = t.ask(row[0]);
      if (seen.has(id)) continue;
      seen.add(id);
      out.push(bluff(t, row, honest[out.length]));
    }
    return out;
  }
  // Three facts to learn and then recall. For maths and reasoning, one worked example and three to try.
  function lesson(names) {
    const name = pick(names), kinds = { Maths: maths, Reasoning: reasoning }[name];
    if (kinds) {
      const make = pick(Object.values(kinds)), got = take([make], 4, new Set());
      return got.length === 4 ? { worked: got[0], qs: got.slice(1) } : lesson(names);
    }
    const t = pick(TABLES.filter(t => t.subject === name && t.rows.length > 4)), rows = shuffle(t.rows).slice(0, 3);
    return { facts: rows.map(r => claim(t, r[0], r[1])), qs: shuffle(rows).map(r => fromTable(t, r)) };
  }
  const one = subject => { const list = sources[subject] ? sources[subject]() : facts(subject); return list.length ? take(list, 1, new Set())[0] : null; };

  // plan: [[source name, how many, section name]]
  function set(plan) {
    const seen = new Set(), qs = [], sections = [];
    for (const [name, n, title, minutes] of plan) {
      const got = take(sources[name](), n, seen);
      const last = sections[sections.length - 1];
      if (last && last.name === title) { last.to = qs.length + got.length; } else sections.push({ name: title, from: qs.length, to: qs.length + got.length, minutes });
      qs.push(...got);
    }
    // inside a section, mix the sources
    for (const s of sections) qs.splice(s.from, s.to - s.from, ...shuffle(qs.slice(s.from, s.to)));
    return { qs, sections };
  }
  return { set, bluffs, bluff, claim, fromTable, single, spell, take, shuffle, pick, lesson, one, GK, topics: Object.keys(sources), sources, maths, reasoning, facts, statement, relation, holds };
})();
