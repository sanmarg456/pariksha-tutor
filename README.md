# Pariksha tutor

A tutor for Indian government exams: UPSC Civil Services, SSC CGL and CHSL, bank exams (IBPS, SBI), APSC and ADRE. The tutor is Bindu ("dot"), the answer bubble you fill in on an exam sheet, with a face.

**Try it:** https://sanmargborkakoti.netlify.app/tutor/

It runs in the browser, needs no account and no install, and saves your work on your own device.

## What it does

- **Bindu, the tutor.** The app opens on Bindu, who asks, reacts and explains:
  - *Quiz me:* five questions, mixed for your exam, with one from your weakest subject.
  - *Catch my bluff:* Bindu says five things and some are false.
  - *Teach me something:* read three facts, then answer from memory. For maths and reasoning, see one worked example, then try three like it.
  - *Ask anything:* on claude.ai the page asks Claude directly, using the visitor's own Claude account. It can explain an answer, give a memory trick, plan your study or write a new quiz, in English, Hindi or Assamese. On any other host, the question opens in Claude in a new tab.
  - Bindu can be kind, strict or a cricket commentator. The games are not AI: they use the app's own questions and work without an account.
- **Dates.** Form and exam dates with days left, a source link for each one, and a button to add it to Google Calendar. Dates from an official calendar are marked "Official". Exams with no date yet are listed as not announced, never guessed. You can add your own dates.
- **Past papers.** 16 papers from four years: UPSC Civil Services Prelims 2023 to 2026 and APSC CCE Prelims 2022 to 2025. The paper opens on the commission's own website. You fill an answer sheet in the app, and it is marked with the official key, negative marks included.
- **Mock tests.** Six timed tests in the pattern of SSC Tier 1, bank Prelims, UPSC General Studies, CSAT, APSC and ADRE, plus practice by topic.
- **Progress.** Marks, weak subjects, and a retry list of the questions you got wrong.

## What it does not do

- It does not copy past papers. UPSC's website allows links to its files but asks for permission to reproduce them, so the papers stay where they are.
- It has no SSC or bank past papers. Those bodies do not publish them for everyone, and most PDFs online are written down from memory.
- The mock questions are original. None of them is from a real paper.
- Dates do not update by themselves. The page shows the day they were last checked and warns you when that is more than a month ago.

## How the answers are checked

- **Official keys.** The keys are scanned PDFs, so they were typed in by reading them. UPSC and APSC print the same questions in different orders for each booklet series. `tools/check_keys.py` cuts one series into blocks and checks that they rebuild another series exactly. A misread letter shows up as a mismatch.
- **Maths and reasoning.** `tests.html` makes 1,500 questions of each kind and checks their shape. It then solves hundreds of each main kind again by a different method. For example, it tries all 120 orders for every seating puzzle, to be sure that only one fits.
- **Bluffs.** The tests make 3,000 statements and check that every true one is a real fact from the list and every false one is not.
- **Scoring.** The tests cover one-third and one-fourth cuts, dropped questions and grace marks.

This caught a real fault: some seating puzzles never named the fifth person.

## Run it

Open `index.html` in a browser. To run the tests, open `tests.html`. To check the keys:

```
python tools/check_keys.py
```

## Files

| File | What is in it |
| --- | --- |
| `index.html`, `style.css`, `app.js` | The pages and how they work |
| `bindu.js` | The character: the drawing, the reactions and the teaching styles |
| `tutor.js` | Talking to Claude |
| `generate.js` | Building questions and mock tests |
| `score.js` | Marking |
| `data/exams.js` | Dates, with sources |
| `data/papers.js`, `data/keys.js` | Links to official papers, and their keys |
| `data/questions.js` | The written questions |
| `tests.html`, `tools/check_keys.py` | The checks |

## Who made it

Sanmarg Borkakoti made this with Claude, which wrote the code and the questions. It is not linked to UPSC, SSC, IBPS, SBI, APSC or the Government of Assam. Check dates and answers on the official site before you rely on them.
