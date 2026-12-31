// Bindu, the tutor: a grown tiger who commands the mission over the radio.
// The name means "dot", the mark on the forehead. The portrait is drawn in art.js.
// This file has the radio box, the things Bindu says, when Bindu moves and where the eyes
// point. The moves themselves are in style.css: a move for the mood first, then talking,
// then blinks, breathing and an ear flick now and then. The portrait is a button: app.js
// decides what Bindu answers.
const Bindu = (() => {
  // The page is drawn again after every tap. Bindu speaks a new line once, and a redraw in the
  // middle of it carries on from the same moment: every delay below is counted from the start.
  const LOOP = 8000, TALK = 320;
  let said = {};
  function draw(mood = "idle", line = "", place = "main", cls = "", label = "Talk to Bindu") {
    Art.face(mood);
    const now = Date.now(), key = mood + line;
    if (said[place]?.key !== key) said[place] = { key, at: now };
    const long = line.replace(/<[^>]*>/g, "").length, times = line ? Math.max(2, Math.min(7, Math.round((500 + long * 18) / TALK))) : 0;
    return `<button type="button" class="com ${mood} ${cls}" data-do="bindu" data-k="bindu-${place}" aria-label="${label}" title="${label}" style="--face:var(--bindu-${mood});--since:${said[place].at - now}ms;--beat:${-(now % LOOP)}ms;--times:${times}"><i></i><b>Bindu</b></button>`;
  }
  const quiet = () => { said = {}; };
  const radio = (mood, html, cls = "", line = html, label) => `<section class="radio ${cls}">${draw(mood, line, "main", /\btap\b/.test(cls) ? "tap" : "", label)}<div class="says">${html}</div></section>`;

  // The eyes follow the pointer or the last tap, and look ahead again when it rests.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let spot = null, rest = 0, due = false;
  function look() {
    due = false;
    for (const el of document.querySelectorAll(".com")) {
      const b = el.getBoundingClientRect(), x = spot ? spot.x - b.left - b.width / 2 : 0, y = spot ? spot.y - b.top - b.height * .4 : 0;
      el.style.setProperty("--gaze", still.matches || !spot ? 0 : (x < -b.width / 2 ? 1 : x > b.width / 2 ? 2 : 0) + (y < -b.height / 2 ? 3 : 0));
    }
  }
  function watch(e) {
    spot = { x: e.clientX, y: e.clientY };
    clearTimeout(rest); rest = setTimeout(() => { spot = null; look(); }, 2200);
    if (!due) { due = true; requestAnimationFrame(look); }
  }
  addEventListener("pointermove", watch, { passive: true });
  addEventListener("pointerdown", watch, { passive: true });

  const STYLES = {
    base: { name: "Commander", tone: "Sound like a calm commander on the radio: short, clear and on the student's side. Never talk about killing.",
      right: ["Direct hit.", "Target down.", "Clean shot.", "Confirmed. Move up."], wrong: ["Missed. Read this and aim again.", "You took a hit.", "Off target.", "Not that one. Regroup."],
      hey: ["Go ahead. I'm listening.", "Loud and clear.", "Standing by."], poke: ["I heard you the first time.", "Easy on the radio.", "That's enough. Back to work."],
      run: n => `${n} hits in a row. Keep moving.`, caught: "Good eye. That report was false.", fooled: "That report was false.", trust: "Confirmed. That report was true.", doubt: "That report was true.",
      end: ["Perfect run. Not one miss.", "Good work out there.", "You made it, with some damage. Fix the rest.", "Heavy fire. Regroup and go again."] },
    friend: { name: "Kind", tone: "Be warm and encouraging, like a good friend who has already passed the exam.",
      right: ["Yes! That's it.", "Right. You knew that one.", "Correct. Nicely done.", "Got it in one."], wrong: ["Not this one.", "Close, but no.", "Easy to mix up.", "No, but now you'll remember it."],
      hey: ["I'm right here.", "You're doing fine.", "Ready when you are."], poke: ["Okay, okay. I'm awake.", "Save some taps for the questions.", "I'm not going anywhere. Shall we study?"],
      run: n => `${n} in a row! Keep going.`, caught: "You caught me!", fooled: "Ha, I was bluffing!", trust: "Yes, that was true.", doubt: "No bluff this time.",
      end: ["Every single one!", "That went well.", "Not bad. We'll fix the rest.", "A hard round. Let's go again."] },
    strict: { name: "Strict", tone: "Sound like a strict but fair teacher with dry humour. Never insult the student.",
      right: ["Correct. Next.", "Good. Don't smile yet.", "Right, as expected.", "Correct. Back straight."], wrong: ["Wrong. Write this down.", "No. Read it again, slowly.", "No. Say it three times.", "Wrong. Were you guessing?"],
      hey: ["Yes?", "Speak up.", "I am waiting."], poke: ["Stop that.", "Tap the answers, not me.", "Is the syllabus finished? I thought not."],
      run: n => `${n} in a row. I am almost impressed.`, caught: "Correct. I was lying.", fooled: "You believed that?", trust: "Correct. It is true.", doubt: "It was true. Do not doubt your teacher.",
      end: ["Full marks. You may go early.", "Acceptable.", "You can do better. You will.", "Again. From the top."] },
    cricket: { name: "Cricket commentator", tone: "Talk like an excited cricket commentator, with a cricket image or two, but keep every fact clear and exact.",
      right: ["Four runs, through the covers!", "That's a six! Out of the ground.", "Lovely shot. Right answer.", "Straight off the middle of the bat."], wrong: ["Bowled! Middle stump is gone.", "Caught at slip. Here's the replay.", "A big swing, and a miss.", "Given out. Let's see why."],
      hey: ["The field is set.", "Next ball, please.", "In the commentary box and ready."], poke: ["The umpire is not amused.", "That's a warning for time wasting.", "No ball! Get back behind the line."],
      run: n => `${n} in a row. The crowd is on its feet!`, caught: "You read the googly!", fooled: "That was the googly, and you missed it.", trust: "Straight ball, well played.", doubt: "That was a straight ball. It's true.",
      end: ["A perfect over!", "A strong innings.", "A decent start. More in the nets.", "All out early. Next innings, now."] }
  };
  const any = list => list[Math.floor(Math.random() * list.length)];
  return { draw, radio, quiet, look, STYLES, any };
})();
