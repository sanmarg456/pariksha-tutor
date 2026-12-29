// The AI tutor. On claude.ai the page can ask Claude directly, using the visitor's
// own Claude account. Anywhere else, the same question opens in Claude in a new tab.
const Tutor = (() => {
  let sample = null, canSearch = false, state = "waiting"; // waiting | ready | link
  const ready = (async () => {
    try {
      sample = window.claude?.use ? await window.claude.use("sample") : null;
      if (sample) { try { canSearch = !!(await sample.limits()).webSearch; } catch { canSearch = false; } }
    } catch { sample = null; }
    state = sample ? "ready" : "link";
  })();

  const RULES = `You are Bindu, a patient tutor for Indian government exams: UPSC Civil Services, SSC CGL and CHSL, bank exams (IBPS, SBI), APSC and ADRE.
How to answer:
- Keep it short unless the student asks for more.
- For maths and reasoning, show the working step by step, then the quick method for the exam.
- For general studies, give the fact, the reason behind it and what examiners usually ask about it.
- If you are not sure, or the fact may have changed, say so and name the official source to check.
- Never say a question came from a past paper unless the student pasted it and said so.
- Do not use tables. Short lists are fine.
- End an explanation with one short question that checks understanding.`;

  const about = info => `Today is ${info.today}. The student is preparing for ${info.goal}.${info.results ? " Results so far in this app: " + info.results + "." : ""} ${info.tone || ""} ${info.lang || ""}`;

  function explain(err) {
    const code = err && err.code;
    if (code === "not_granted") { state = "link"; return "You chose not to let this page ask Claude. You can still press Ask to open your question in Claude."; }
    if (code === "rate_limited") return "You have reached your Claude limit for now. Wait a little and try again.";
    return "Claude could not answer just now. Your question is still here, so you can try again.";
  }

  // history: [{role, content}], ending with the student's message
  async function chat(history, info, { onText, signal, search } = {}) {
    let list = history.slice(-12);
    while (list.length && list[0].role !== "user") list = list.slice(1);
    list = list.map((m, i) => ({ role: m.role, content: i ? m.content : `${RULES}\n${about(info)}\n\nStudent: ${m.content}` }));
    const opts = { onText: x => onText?.(x.text), signal, cache: false };
    if (search && canSearch) opts.webSearch = true;
    const res = await sample(list, opts);
    return { text: res.text, sources: (res.sources || []).filter(s => /^https:\/\//.test(s.url)).slice(0, 6), cut: res.truncated };
  }

  function readQuestions(text, topic) {
    const from = text.indexOf("["), to = text.lastIndexOf("]");
    if (from < 0 || to < from) return [];
    let list;
    try { list = JSON.parse(text.slice(from, to + 1)); } catch { return []; }
    return (Array.isArray(list) ? list : []).filter(x => x && typeof x.q === "string" && Array.isArray(x.o) && x.o.length === 4
      && new Set(x.o.map(String)).size === 4 && Number.isInteger(x.a) && x.a >= 0 && x.a < 4)
      .map(x => ({ s: topic, q: x.q, o: x.o.map(String), a: x.a, why: String(x.why || "") }));
  }
  async function makeQuestions(topic, n, info, signal) {
    const res = await sample(`Write ${n} new multiple-choice questions on "${topic}" for a student preparing for ${info.goal}. Match the level and style of that exam, but write them yourself. Do not copy past papers.
Rules: exactly four options, exactly one right answer, no "all of the above". Use only facts you are sure of. Work out each answer before you write it, and spread the right answers across the four positions.
Reply with only a JSON array, nothing before or after it:
[{"q":"question","o":["option","option","option","option"],"a":0,"why":"one or two sentences on why the answer is right"}]
"a" is the position of the right answer, counting from 0.`, { signal, cache: false });
    return readQuestions(res.text, topic);
  }

  const link = text => "https://claude.ai/new?q=" + encodeURIComponent(text.slice(0, 1500));
  return { ready, chat, makeQuestions, readQuestions, explain, link, get state() { return state; }, get canSearch() { return canSearch; } };
})();
