// Exam and registration dates.
// status "official": read on the commission's own calendar or notice.
// status "reported": not yet seen on an official notice.
// Exams with no date yet are in WAITING, never given a guessed date. There, kind "open" waits for
// registration and kind "exam" waits for an exam date.
const CHECKED_ON = "2026-12-29";

const GROUPS = [
  { id: "upsc", name: "UPSC" },
  { id: "ssc", name: "SSC" },
  { id: "bank", name: "Banking" },
  { id: "assam", name: "Assam" },
  { id: "upsc-more", name: "Other UPSC exams" }
];

const SRC = {
  upscCal: "https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf",
  ibpsCal: "https://www.ibps.in/wp-content/uploads/IBPS_CALENDAR_2026-27_final.pdf",
  apscInt: "https://apsc.nic.in/notif_2026/Interview_Schedule_CCE_2025_01_2026.pdf",
  ssc: "https://ssc.gov.in/home/notice-board",
  assamCareer: "https://www.assamcareer.com/"
};

// Where candidates register. The app cannot register anyone; it links to these.
// Checked on 2 January 2027: the UPSC and SSC sites were opened, apsc.nic.in sends applicants to
// apscrecruitment.in, and ibps.in lists its own registration links. The UPSC tip is from its portal
// and https://www.newsonair.gov.in/upsc-launches-new-online-application-portal
const REGISTER = {
  upsc: { url: "https://upsconline.nic.in/", site: "upsconline.nic.in", tip: "You can start before it opens: create your account, then fill in Universal Registration and the Common Application Form. Only the exam's own form is left for later." },
  ssc: { url: "https://ssc.gov.in/", site: "ssc.gov.in" },
  bank: { url: "https://www.ibps.in/", site: "ibps.in" },
  apsc: { url: "https://apscrecruitment.in/", site: "apscrecruitment.in" }
};

// kind: open (registration opens), close (last date to register), exam, other
const DATES = [
  { id: "chsl26-t1", g: "ssc", exam: "SSC CHSL 2026", what: "Tier 1 exam", kind: "exam", date: "2026-12-03", end: "2026-12-31", status: "reported", src: SRC.ssc },
  { id: "slrc-fa-admit", g: "assam", exam: "SLRC Field Assistant (Statistics)", what: "Admit card", kind: "other", date: "2027-01-08", status: "reported", src: SRC.assamCareer },
  { id: "cse27-open", g: "upsc", exam: "UPSC Civil Services 2027", what: "Registration opens", kind: "open", date: "2027-01-13", status: "official", src: SRC.upscCal, note: "Same form and same Prelims for the Indian Forest Service." },
  { id: "cce25-int", g: "assam", exam: "APSC CCE 2025", what: "Interviews", kind: "other", date: "2027-01-21", end: "2027-01-30", status: "official", src: SRC.apscInt, note: "Document verification starts on 20 January." },
  { id: "slrc-fa", g: "assam", exam: "SLRC Field Assistant (Statistics)", what: "Written exam", kind: "exam", date: "2027-01-24", status: "reported", src: SRC.assamCareer },
  { id: "rrb-oa-main", g: "bank", exam: "IBPS RRB Office Assistant 2026", what: "Main exam", kind: "exam", date: "2027-01-30", status: "official", src: SRC.ibpsCal },
  { id: "cse27-close", g: "upsc", exam: "UPSC Civil Services 2027", what: "Last date to register", kind: "close", date: "2027-02-02", status: "official", src: SRC.upscCal },
  { id: "cse27-pre", g: "upsc", exam: "UPSC Civil Services 2027", what: "Prelims", kind: "exam", date: "2027-05-23", status: "official", src: SRC.upscCal },
  { id: "cse27-main", g: "upsc", exam: "UPSC Civil Services 2027", what: "Mains, 5 days", kind: "exam", date: "2027-08-20", status: "official", src: SRC.upscCal },
  { id: "ifos27-main", g: "upsc", exam: "Indian Forest Service 2027", what: "Mains, 7 days", kind: "exam", date: "2027-11-21", status: "official", src: SRC.upscCal },

  { id: "geo27-pre", g: "upsc-more", exam: "Combined Geo-Scientist 2027", what: "Prelims", kind: "exam", date: "2027-01-10", status: "official", src: SRC.upscCal },
  { id: "ese27-pre", g: "upsc-more", exam: "Engineering Services 2027", what: "Prelims", kind: "exam", date: "2027-01-31", status: "official", src: SRC.upscCal },
  { id: "ies27-open", g: "upsc-more", exam: "IES and ISS 2027", what: "Registration opens", kind: "open", date: "2027-02-10", status: "official", src: SRC.upscCal },
  { id: "capf27-open", g: "upsc-more", exam: "CAPF Assistant Commandant 2027", what: "Registration opens", kind: "open", date: "2027-02-17", status: "official", src: SRC.upscCal },
  { id: "ies27-close", g: "upsc-more", exam: "IES and ISS 2027", what: "Last date to register", kind: "close", date: "2027-03-02", status: "official", src: SRC.upscCal },
  { id: "cms27-open", g: "upsc-more", exam: "Combined Medical Services 2027", what: "Registration opens", kind: "open", date: "2027-03-03", status: "official", src: SRC.upscCal },
  { id: "capf27-close", g: "upsc-more", exam: "CAPF Assistant Commandant 2027", what: "Last date to register", kind: "close", date: "2027-03-09", status: "official", src: SRC.upscCal },
  { id: "cms27-close", g: "upsc-more", exam: "Combined Medical Services 2027", what: "Last date to register", kind: "close", date: "2027-03-23", status: "official", src: SRC.upscCal },
  { id: "nda27-1", g: "upsc-more", exam: "NDA and CDS (I) 2027", what: "Exam", kind: "exam", date: "2027-04-11", status: "official", src: SRC.upscCal, note: "Registration has closed." },
  { id: "nda27-2-open", g: "upsc-more", exam: "NDA and CDS (II) 2027", what: "Registration opens", kind: "open", date: "2027-05-12", status: "official", src: SRC.upscCal },
  { id: "nda27-2-close", g: "upsc-more", exam: "NDA and CDS (II) 2027", what: "Last date to register", kind: "close", date: "2027-06-01", status: "official", src: SRC.upscCal },
  { id: "ese27-main", g: "upsc-more", exam: "Engineering Services 2027", what: "Mains", kind: "exam", date: "2027-06-18", status: "official", src: SRC.upscCal },
  { id: "ies27", g: "upsc-more", exam: "IES and ISS 2027", what: "Exam", kind: "exam", date: "2027-06-18", status: "official", src: SRC.upscCal },
  { id: "geo27-main", g: "upsc-more", exam: "Combined Geo-Scientist 2027", what: "Mains", kind: "exam", date: "2027-06-19", status: "official", src: SRC.upscCal },
  { id: "capf27", g: "upsc-more", exam: "CAPF Assistant Commandant 2027", what: "Exam", kind: "exam", date: "2027-07-04", status: "official", src: SRC.upscCal },
  { id: "cms27", g: "upsc-more", exam: "Combined Medical Services 2027", what: "Exam", kind: "exam", date: "2027-07-18", status: "official", src: SRC.upscCal },
  { id: "nda27-2", g: "upsc-more", exam: "NDA and CDS (II) 2027", what: "Exam", kind: "exam", date: "2027-09-19", status: "official", src: SRC.upscCal }
];

const WAITING = [
  { g: "ssc", kind: "exam", exam: "SSC CGL 2026, Tier 2", text: "No date yet, and the Tier 1 result is not out. The first notice said \"tentatively December 2026\".", link: SRC.ssc, site: "SSC notice board" },
  { g: "ssc", kind: "exam", exam: "SSC CHSL 2026, Tier 2", text: "No date yet. It comes after the Tier 1 result.", link: SRC.ssc, site: "SSC notice board" },
  { g: "ssc", kind: "open", exam: "SSC CGL and CHSL 2027", text: "The 2027–28 calendar is not out. Last year's came on 8 January 2026.", link: SRC.ssc, site: "SSC notice board" },
  { g: "bank", kind: "open", exam: "IBPS PO, Clerk, RRB and SO 2027", text: "The 2027–28 calendar is not out. Last year's came on 16 January 2026.", link: "https://www.ibps.in/", site: "ibps.in" },
  { g: "bank", kind: "open", exam: "SBI PO and Clerk 2027", text: "Not announced. SBI runs its own exams and does not publish a yearly calendar.", link: "https://sbi.bank.in/web/careers/current-openings", site: "SBI careers" },
  { g: "assam", kind: "open", exam: "APSC CCE, next cycle", text: "Not announced. The last two were advertised in March 2025 and April 2026, with Prelims about 11 to 12 weeks later.", link: "https://apsc.nic.in/", site: "apsc.nic.in" },
  { g: "assam", kind: "open", exam: "ADRE Grade III and IV, next round", text: "No official notice yet. Dates on other websites are guesses.", link: "https://assam.gov.in/", site: "assam.gov.in" }
];
