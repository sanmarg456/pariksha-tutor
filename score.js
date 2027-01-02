// Scoring for past papers and mock tests.
//
// run: { n, marks, cut, ans: [-1 | 0..3], key: "ABCD..." or qs: [{a, s}], grace }
//   marks  marks for a right answer
//   cut    share of those marks lost for a wrong answer (1/3 for UPSC, 1/4 for APSC)
//   grace  true: a question marked X gives everyone full marks (APSC)
//          false: a question marked X is left out of the total (UPSC)
function scoreRun(run) {
  const out = { right: 0, wrong: 0, blank: 0, dropped: 0, marks: 0, max: 0, lost: 0, by: {}, each: [] };
  for (let i = 0; i < run.n; i++) {
    const mine = run.ans[i];
    const letter = run.key ? run.key[i] : "ABCD"[run.qs[i].a];
    let result;
    if (letter === "X") {
      result = "dropped";
      out.dropped++;
      if (run.grace) { out.marks += run.marks; out.max += run.marks; }
    } else {
      out.max += run.marks;
      if (mine < 0) { result = "blank"; out.blank++; }
      else if ("ABCD"[mine] === letter) { result = "right"; out.right++; out.marks += run.marks; }
      else { result = "wrong"; out.wrong++; out.lost += run.marks * run.cut; }
      if (run.qs) {
        const row = (out.by[run.qs[i].s] ||= [0, 0]);
        row[1]++;
        if (result === "right") row[0]++;
      }
    }
    out.each.push(result);
  }
  const round = x => Math.round(x * 100) / 100;
  out.marks = round(out.marks - out.lost);
  out.lost = round(out.lost);
  out.max = round(out.max);
  return out;
}

// The success metric, "mistakes fixed": of the questions a student got wrong, how many they later
// got right. A question is missed when it joins the list and fixed when it leaves it. app.js sends
// only the first try at a question in a round. It never sends a fix for a question missed in the
// same round, or for a true or false, which is half luck.
//
// book: { mistakes: [still waiting, newest first], missed, fixed }
function markMistake(book, q, ok) {
  const same = book.mistakes.findIndex(m => m.q === q.q && String(m.st) === String(q.st));
  if (!ok && same < 0) { book.mistakes.unshift(q); book.missed++; }
  if (ok && same >= 0) { book.mistakes.splice(same, 1); book.fixed++; }
  book.mistakes = book.mistakes.slice(0, 100);
}
// need: how many more to reach the target, 8 of every 10. It is the same bar as a boss.
function mistakesFixed({ missed, fixed }) {
  return { missed, fixed, share: missed ? fixed / missed : 0, need: Math.max(0, Math.ceil(missed * 8 / 10) - fixed) };
}
