// Past papers. The PDFs stay on the commissions' own websites and open there.
// Each id has a matching answer key in keys.js, for the same booklet series.
const PAPERS = (() => {
  const upsc = "https://www.upsc.gov.in/uploads/2026/07/";
  const apsc = "https://apsc.nic.in/";
  const paper = (id, exam, g, year, no, title, series, url, key, extra) => ({
    id, exam, g, year, no, title, series, url, key,
    n: no === 1 ? 100 : 80,
    marks: no === 1 ? 2 : 2.5,
    minutes: 120,
    ...extra
  });
  const u = (year, no, file, key, extra) => paper(`upsc-${year}-${no}`, "UPSC Civil Services Prelims", "upsc", year, no,
    no === 1 ? "General Studies I" : "CSAT (General Studies II)", "A", upsc + file, key, { cut: 1 / 3, pass: no === 2 ? 1 / 3 : 0, ...extra });
  const a = (year, no, file, series, key, extra) => paper(`apsc-${year}-${no}`, "APSC CCE Prelims", "assam", year, no,
    no === 1 ? "General Studies I" : "General Studies II", series, apsc + file, key, { cut: 1 / 4, pass: no === 2 ? 0.33 : 0, ...extra });
  const uk = "https://www.upsc.gov.in/exam-documents/answer-key/";
  const ak = "https://apsc.nic.in/answer_keys.php";
  return [
    u(2026, 1, "QP_CSP_2026_GENERAL_STUDIES_PAPER-I_25052026.pdf", uk, { provisional: true }),
    u(2026, 2, "QP_CSP_2026_GENERAL_STUDIES_PAPER-II_25052026.pdf", uk, { provisional: true }),
    u(2025, 1, "QP-CSP-25-GENERAL-STUDIES-PAPER-I-26052025.pdf", uk),
    u(2025, 2, "QP-CSP-25-GENERAL-STUDIES-PAPER-II-26052025-1.pdf", uk),
    u(2024, 1, "general-studies-paper-i-4-1.pdf", uk),
    u(2024, 2, "general-studies-paper-ii-4-1.pdf", uk),
    u(2023, 1, "general-studies-paper-i-6-1.pdf", uk),
    u(2023, 2, "general-studies-paper-ii-6-1.pdf", uk),
    a(2025, 1, "prev_qp/GS-I_CCE(P)_2025.pdf", "A", ak, { provisional: true }),
    a(2025, 2, "prev_qp/GS-II_CCE(P)_2025.pdf", "A", ak, { provisional: true }),
    a(2024, 1, "misc_2025/GS%20I_CCEP_2024.pdf", "A", ak, { provisional: true }),
    a(2024, 2, "misc_2025/GS%20II_CCEP_2024.pdf", "A", ak, { provisional: true }),
    a(2023, 1, "misc_2024/GS_I_CCEP_2023.pdf", "A", ak, { provisional: true }),
    a(2023, 2, "misc_2024/GS_II_CCEP_2023.pdf", "A", ak, { provisional: true }),
    a(2022, 1, "cce_2019/CCEP_GS_2022_1.pdf", "D", ak),
    a(2022, 2, "cce_2019/CCEP_GS_2022_2.pdf", "D", ak)
  ];
})();
