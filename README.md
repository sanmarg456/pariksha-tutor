# Pariksha tutor

**What it is.** A practice app for Indian government exams that looks and plays like a retro run-and-gun video game.

**Who it is for.** Anyone preparing for UPSC Civil Services, SSC CGL and CHSL, bank exams (IBPS, SBI), APSC or ADRE.

**The problem.** Reading for months is dull, and it is easy to forget things without noticing. Here, short lessons test you as you go and save your wrong answers until you get them right. It also tracks exam dates and registration.

The tutor is Bindu, a tiger who commands the mission over the radio. The name means "dot", the mark on the forehead.

**Try it:** https://sanmargborkakoti.netlify.app/tutor/

It runs in the browser, needs no account and no install, and saves your work on your own device.

## How to use it

1. **Pick your exam.** The lessons and quizzes follow it.
2. **Work through the stages.** A stage is one topic. 1-2 means stage 1, lesson 2. Each stage ends with a boss, which is a test of 10 questions: get 8 right and the whole stage is done.
3. **Answer.** Tap an answer, then Check. One clue per lesson. A wrong answer comes back at the end.
4. **Fix your mistakes.** Progress shows what is still waiting.
5. **Look around.** Practice has games, mock tests and past papers. Exam dates shows when to register, where, and when the exams are. Ask takes any question.

The app has the same five steps as a tour, with a question to try, under "How it works" on Home. "What the words mean" explains every label.

## The success metric: mistakes fixed

Of the questions a student gets wrong, how many do they later get right? The target is 8 of every 10, the same bar as beating a boss.

Points, streaks and time spent can all go up while someone learns nothing. This number goes up only when a student gets right something they used to get wrong, which is the problem the app is for.

What counts:

- A question is missed when the first try at it is wrong, or "I don't know".
- It is fixed when the first try at it is right in a later lesson, quiz or test.
- A second try in the same lesson does not count. Neither does a right "true or false", because that is half luck.

The app keeps the count on the student's own device and shows it on the Progress page. Nothing is sent anywhere, so there are no results across students to report.

## What it does

- **A dashboard first.** The app always opens on the dashboard: the next stage, your exam, today's goal and the race. It never starts in the middle of a lesson. A lesson you left half done waits behind a Continue button.
- **Stages of short lessons.** Each lesson is a mission of 5 to 9 tasks: read the facts or one worked example, then pick, type, match pairs, put events in order, or spot Bindu's bluff. Every task is an enemy machine. A right answer brings it down. After a wrong one it gets away and comes back at the end. Every answer is explained at once. The test at the end is a boss: get 8 of 10 right and the whole stage is done, even without its lessons.
- **A daily goal and a streak.** Lessons, games and tests give points. The app shows today's goal, the week and the days in a row.
- **A weekly race against yourself.** Your soldier races last week's you, using your own points up to the same weekday. If you had no points last week, the rival runs at the pace of your daily goal. There are no other players and no made-up ones.
- **Light and dark modes.** The app follows your device until you tap the sun or moon button. Progress > Settings has the same choice.
- **Bindu, the tutor.** Bindu asks, reacts and explains. Tap Bindu and you get an answer:
  - *On the dashboard:* "What now?" gives one order at a time from your own results and dates: points to go, wrong answers to fix, your weakest subject, the next form or exam date. "Test me" asks a quick true or false.
  - *In a lesson:* one clue per lesson. Bindu strikes out two wrong options, gives the size of a number, names the oldest event or gives away one pair. There are no clues in a boss fight or a bluff.
  - *Quiz me:* five questions, mixed for your exam, with one from your weakest subject.
  - *Catch my bluff:* Bindu says five things and some are false.
  - *Teach me something:* read three facts, then answer from memory. For maths and reasoning, see one worked example, then try three like it.
  - *Ask anything:* on claude.ai the page asks Claude directly, using the visitor's own Claude account. It can explain an answer, give a memory trick, plan your study or write a new quiz, in English, Hindi or Assamese. On any other host, the question opens in Claude in a new tab.
  - Bindu can be a commander, kind, strict or a cricket commentator. The games are not AI: they use the app's own questions and work without an account.
- **Registration.** For each exam: when registration opens, the last date, the official website to do it on, and a tick for "I have registered". It changes by itself from "Opens in 11 days" to "Open now" to "Registration closed". The chosen exam's registration is also on the dashboard. The app cannot register anyone.
- **Exam dates.** Exam dates with days left, a source link for each one, and a button to add it to Google Calendar. Dates from an official calendar are marked "Official". Exams with no date yet are listed as not announced, never guessed. You can add your own dates.
- **Past papers.** 16 papers from four years: UPSC Civil Services Prelims 2023 to 2026 and APSC CCE Prelims 2022 to 2025. The paper opens on the commission's own website. You fill an answer sheet in the app, and it is marked with the official key, negative marks included.
- **Mock tests.** Six timed tests in the pattern of SSC Tier 1, bank Prelims, UPSC General Studies, CSAT, APSC and ADRE, plus practice by topic.
- **Progress.** Mistakes fixed, marks, weak subjects, and a retry list of the questions you got wrong.

## Where the design comes from

The look comes from the run-and-gun games of the late 1980s: a soldier, machines, bosses, a jungle at night. Every picture is original pixel art, drawn in code by `art.js`: the soldier, four machines, four battlefields, Bindu and the icons. No characters, logos, music or art from any real game are used. Dark mode is the battlefield at night, and light mode is the same place by day. Text meets the 4.5 to 1 contrast standard in both modes, and the movement stops for people who have reduced motion switched on.

Bindu is animated: blinks, breathes, flicks an ear and looks around, talks when there is something new to say, salutes a right answer, shakes the head at a wrong one and winks during a bluff. The eyes follow your pointer or your finger, and four quick taps in a row get an eye roll. Each mood is a sheet of 48 small drawings in `art.js`: 8 frames, each with the eyes pointing 6 ways. `style.css` plays them.

The way it teaches is borrowed from language apps such as Duolingo: short lessons, one task on each screen, a Check button, instant feedback, a daily goal and a streak. The app is not linked to Duolingo or to any game.

Three things were left out on purpose. There are no lives, even though it looks like a game, because losing a life for a wrong answer punishes practice. There are no leagues, because there are no other players to show. There are no reminders, because the app has no way to send them.

## What it does not do

- It does not copy past papers. UPSC's website allows links to its files but asks for permission to reproduce them, so the papers stay where they are.
- It has no SSC or bank past papers. Those bodies do not publish them for everyone, and most PDFs online are written down from memory.
- The mock questions are original. None of them is from a real paper.
- Dates do not update by themselves. The page shows the day they were last checked and warns you when that is more than a month ago.

## How the answers are checked

- **Official keys.** The keys are scanned PDFs, so they were typed in by reading them. UPSC and APSC print the same questions in different orders for each booklet series. `tools/check_keys.py` cuts one series into blocks and checks that they rebuild another series exactly. A misread letter shows up as a mismatch.
- **Maths and reasoning.** `tests.html` makes 1,500 questions of each kind and checks their shape. It then solves hundreds of each main kind again by a different method. For example, it tries all 120 orders for every seating puzzle, to be sure that only one fits.
- **Bluffs.** The tests make 3,000 statements and check that every true one is a real fact from the list and every false one is not.
- **The path.** The tests build every lesson 60 times and check that each task can be done, that a lesson only asks what it has just taught, and that every fact in the app is in some lesson.
- **Clues.** The tests take a clue for every task in every lesson, 40 times over, and check that it is true and never strikes out the right answer.
- **Scoring.** The tests cover one-third and one-fourth cuts, dropped questions and grace marks.
- **Mistakes fixed.** The tests check that a mistake is counted once, that the numbers always add up, and the target of 8 in 10.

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
| `art.js` | All the pixel art, drawn in code |
| `bindu.js` | The tutor: the radio box and the four teaching styles |
| `tutor.js` | Talking to Claude |
| `generate.js` | Building questions and mock tests |
| `path.js` | The stages, the lessons and their tasks |
| `score.js` | Marking, and the count of mistakes fixed |
| `data/exams.js` | Dates, with sources, and where to register |
| `data/papers.js`, `data/keys.js` | Links to official papers, and their keys |
| `data/questions.js` | The written questions |
| `tests.html`, `tools/check_keys.py` | The checks |

## Who made it

Sanmarg Borkakoti made this with Claude, which wrote the code and the questions. It is not linked to UPSC, SSC, IBPS, SBI, APSC or the Government of Assam. Check dates and answers on the official site before you rely on them.
