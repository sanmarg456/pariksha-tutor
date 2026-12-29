// Bindu, the tutor. Bindu means "dot": the answer bubble you fill in, with a face.
// This file has the drawing, the things Bindu says, and the small burst of ink.
const Bindu = (() => {
  const EYES = `<g class="eyes"><ellipse cx="86" cy="94" rx="17" ry="20" class="w"/><ellipse cx="134" cy="94" rx="17" ry="20" class="w"/>
    <g class="pup"><circle cx="86" cy="96" r="9" class="k"/><circle cx="134" cy="96" r="9" class="k"/><circle cx="82" cy="91" r="3.2" class="w"/><circle cx="130" cy="91" r="3.2" class="w"/></g></g>
    <g class="lids"><rect x="66" y="70" width="40" height="21" class="k"/><rect x="114" y="70" width="40" height="21" class="k"/></g>`;
  const MOUTHS = `<path class="mo idle" d="M94 128Q110 143 126 128"/><path class="mo sly" d="M92 133Q117 144 131 124"/><path class="mo oops" d="M90 140q7-10 14-2t14-1t13-3"/><ellipse class="mo think" cx="119" cy="136" rx="6" ry="7"/>
    <g class="mo happy"><path class="w" d="M88 123H132Q131 154 110 154Q89 154 88 123Z"/><path class="tongue" d="M97 146Q110 135 123 146Q118 154 110 154Q102 154 97 146Z"/></g>`;
  const FACE = `<path class="k" d="M43 88C47 51 78 31 112 31C151 32 183 62 183 103C182 147 150 177 108 176C67 175 36 145 38 103Z"/>
    <path class="shine" d="M60 68Q80 45 110 44M53 84Q55 77 58 72"/><ellipse class="cheek" cx="62" cy="120" rx="10" ry="6"/><ellipse class="cheek" cx="158" cy="120" rx="10" ry="6"/>${EYES}${MOUTHS}`;
  // What each teaching style wears: a gamosa, spectacles or a cricket cap.
  const WEAR = {
    friend: `<g><path d="M54 151Q110 186 166 151L159 168Q110 200 61 168Z" fill="#fff"/><path d="M54 151Q110 186 166 151M61 168Q110 200 159 168" fill="none" stroke="#c4173f" stroke-width="4"/><path d="M134 172L142 208L164 203L153 164Z" fill="#fff" stroke="#c4173f" stroke-width="3" stroke-linejoin="round"/><path d="M140 193L161 188M141.5 200L162.5 195" stroke="#c4173f" stroke-width="3.5"/></g>`,
    strict: `<g fill="none" stroke="#f0799b" stroke-width="5"><circle cx="86" cy="95" r="25"/><circle cx="134" cy="95" r="25"/><path d="M61 91L41 84M159 91L179 84"/></g><path class="brow" d="M66 60L98 66M154 60L122 66"/>`,
    cricket: `<g><path d="M46 70Q54 20 110 19Q166 20 174 70Q110 50 46 70Z" fill="#c4173f"/><path d="M110 19Q92 36 90 57M110 19Q128 36 130 57" fill="none" stroke="#8f0f2d" stroke-width="3"/><path d="M46 70Q110 48 174 70Q202 73 208 86Q160 70 110 70Q76 70 46 70Z" fill="#8f0f2d"/><circle cx="110" cy="19" r="5" fill="#8f0f2d"/></g>`
  };
  const draw = (mood = "idle", style = "friend") => `<svg class="bindu m-${mood}" viewBox="0 0 220 222" aria-hidden="true" focusable="false">
    <ellipse class="shade" cx="110" cy="212" rx="60" ry="7"/>
    <g class="bod"><path class="limb" d="M90 168V204H80M130 168V204H140"/>
      <path class="limb a-idle" d="M44 118Q24 130 25 152M178 118Q197 130 196 152"/><path class="limb a-happy" d="M46 92Q24 76 19 46M174 92Q196 76 201 46"/><path class="limb a-think" d="M44 118Q24 130 25 152M174 96Q202 84 197 50"/>
      <circle class="ring" cx="114" cy="100" r="77"/>${FACE}${WEAR[style] || ""}
      <path class="limb a-oops" d="M52 78Q18 48 58 26M168 78Q202 48 162 26"/><path class="drop" d="M196 88q-10 15 0 20q11-5 0-20Z"/></g></svg>`;
  const face = () => `<svg class="bindu face m-idle" viewBox="30 23 160 160" aria-hidden="true" focusable="false">${FACE}</svg>`;

  /* ---------- what Bindu says ---------- */
  const STYLES = {
    friend: { name: "Kind", tone: "Be warm and encouraging, like a good friend who has already passed the exam.",
      right: ["Yes! That's it.", "Right. You knew that one.", "Correct. Nicely done.", "Got it in one."], wrong: ["Not this one.", "Close, but no.", "Easy to mix up.", "No, but now you'll remember it."],
      run: n => `${n} in a row! Keep going.`, caught: "You caught me!", fooled: "Ha, I was bluffing!", trust: "Yes, that was true.", doubt: "No bluff this time.",
      end: ["Every single one!", "That went well.", "Not bad. We'll fix the rest.", "A hard round. Let's go again."] },
    strict: { name: "Strict", tone: "Sound like a strict but fair teacher with dry humour. Never insult the student.",
      right: ["Correct. Next.", "Good. Don't smile yet.", "Right, as expected.", "Correct. Back straight."], wrong: ["Wrong. Write this down.", "No. Read it again, slowly.", "No. Say it three times.", "Wrong. Were you guessing?"],
      run: n => `${n} in a row. I am almost impressed.`, caught: "Correct. I was lying.", fooled: "You believed that?", trust: "Correct. It is true.", doubt: "It was true. Do not doubt your teacher.",
      end: ["Full marks. You may go early.", "Acceptable.", "You can do better. You will.", "Again. From the top."] },
    cricket: { name: "Cricket commentator", tone: "Talk like an excited cricket commentator, with a cricket image or two, but keep every fact clear and exact.",
      right: ["Four runs, through the covers!", "That's a six! Out of the ground.", "Lovely shot. Right answer.", "Straight off the middle of the bat."], wrong: ["Bowled! Middle stump is gone.", "Caught at slip. Here's the replay.", "A big swing, and a miss.", "Given out. Let's see why."],
      run: n => `${n} in a row. The crowd is on its feet!`, caught: "You read the googly!", fooled: "That was the googly, and you missed it.", trust: "Straight ball, well played.", doubt: "That was a straight ball. It's true.",
      end: ["A perfect over!", "A strong innings.", "A decent start. More in the nets.", "All out early. Next innings, now."] }
  };
  const POKES = ["That tickles.", "Careful, my ink is still wet.", "Fill in the answer, not me.", "Poking me is not revision.", "One dark circle only, please."];
  const any = list => list[Math.floor(Math.random() * list.length)];

  /* ---------- ink drops when an answer is right ---------- */
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function burst(box) {
    if (!box || still()) return;
    const w = document.createElement("div");
    w.className = "burst"; w.setAttribute("aria-hidden", "true");
    w.innerHTML = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.28, d = 90 + Math.random() * 90, s = 8 + Math.random() * 14; return `<i style="--x:${Math.cos(a) * d | 0}px;--y:${(Math.sin(a) * d | 0) - 40}px;width:${s | 0}px;height:${s | 0}px"></i>`; }).join("");
    box.append(w); setTimeout(() => w.remove(), 900);
  }
  // Bindu's eyes follow the pointer.
  addEventListener("pointermove", e => {
    const b = document.querySelector(".pal .bindu"); if (!b) return;
    const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .43, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160);
    b.style.setProperty("--px", (x / d * 7 * k).toFixed(1) + "px"); b.style.setProperty("--py", (y / d * 8 * k).toFixed(1) + "px");
  }, { passive: true });

  return { draw, face, STYLES, POKES, any, burst };
})();
