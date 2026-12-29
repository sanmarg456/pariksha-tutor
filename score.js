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
