// Bindu, the tutor: a tiger cub. Calm, but likes to win.
// The name means "dot", the mark on the forehead. This file has the drawings,
// the things Bindu says, and the small burst when an answer is right.
const Bindu = (() => {
  const both = part => `${part}<g transform="matrix(-1 0 0 1 220 0)">${part}</g>`;
  const EYES = `<g class="eyes"><ellipse cx="77" cy="99" rx="14.500" ry="16.500" class="wt"/><ellipse cx="143" cy="99" rx="14.500" ry="16.500" class="wt"/>
    <g class="pup"><circle cx="78.500" cy="101" r="9.500" class="dk"/><circle cx="141.500" cy="101" r="9.500" class="dk"/><circle cx="75" cy="96.500" r="3.400" class="wt"/><circle cx="138" cy="96.500" r="3.400" class="wt"/></g></g>
    <g class="lids"><path class="sk" d="M60.500 100a16.500 19 0 0 1 33 0ZM126.500 100a16.500 19 0 0 1 33 0Z"/></g>`;
  const MOUTHS = `<g transform="translate(0 -5)"><path class="mo idle" d="M93 146Q110 158 127 146"/><path class="mo sly" d="M93 149Q116 156 130 141"/><path class="mo oops" d="M90 151q7-9 13-2t14-1t13-2"/><ellipse class="mo think" cx="117" cy="150" rx="6" ry="6.500"/>
    <g class="mo happy"><path class="dk" d="M87 144H133Q132 166 110 166Q88 166 87 144Z"/><path class="tongue" d="M96 159Q110 148 124 159Q119 166 110 166Q101 166 96 159Z"/></g></g>`;
  const HEAD = `${both(`<circle class="sk" cx="54" cy="50" r="25"/><path class="st" d="M35 34A25 25 0 0 1 62 26L50 40Z"/><circle class="ear" cx="57" cy="53" r="13"/>`)}
    <path class="sk" d="M110 32C155 32 186 60 186 102C186 146 152 171 110 171C68 171 34 146 34 102C34 60 65 32 110 32Z"/>
    <path class="sh" d="M152 43C173 54 186 75 186 102C186 146 152 171 110 171C101 171 93 170 85 167.500C136 166 168 140 168 98C168 74 162 56 152 43Z"/>
    ${both(`<ellipse class="mz" cx="76" cy="75" rx="15" ry="10"/><path class="mz" d="M36 120C38 147 58 163 82 168C64 158 58 136 60 118Q46 112 36 120Z"/><path class="st" d="M34 98Q48 98 56 105Q46 108 34 107ZM37 124Q50 121 59 126Q50 131 40 133ZM90 34.500Q93 48 101 60Q87 54 81 37Z"/>`)}
    <path class="st" d="M104 32H116Q115 46 110 57Q105 46 104 32Z"/><circle class="st dot" cx="110" cy="66.500" r="5.500"/>
    <ellipse class="mz" cx="110" cy="140" rx="41" ry="27"/>${EYES}<path class="nose" d="M98 116H122Q123 122 110 131Q97 122 98 116Z"/>${MOUTHS}<path class="st" d="M78 133a2.200 2.200 0 1 0 .1 0ZM83 142a2.200 2.200 0 1 0 .1 0ZM142 133a2.200 2.200 0 1 0 .1 0ZM137 142a2.200 2.200 0 1 0 .1 0Z"/>`;
  // What each teaching style wears: nothing extra, spectacles or a cricket cap.
  const WEAR = {
    strict: `<g fill="none" stroke="#10242b" stroke-width="5.500"><circle cx="77" cy="100" r="23"/><circle cx="143" cy="100" r="23"/><path d="M100 97Q110 92 120 97M54 97L38 92M166 97L182 92"/></g><path class="brow" d="M58 68L93 75M162 68L127 75"/>`,
    cricket: `<path d="M38 72Q46 19 110 18Q174 19 182 72Q110 49 38 72Z" fill="#0d6f80"/><path d="M146 24Q175 36 182 72Q166 66 148 63Q155 43 146 24Z" fill="#0a5866"/><path d="M110 18Q91 34 90 56M110 18Q129 34 130 56" fill="none" stroke="#084e5b" stroke-width="3"/><path d="M38 72Q110 46 182 72Q209 76 216 90Q164 73 110 73Q72 73 38 72Z" fill="#084e5b"/><circle cx="110" cy="18" r="5" fill="#ff7a5c"/>`
  };
  const TAIL = `<path class="tl" d="M156 197Q210 200 204 158Q201 137 185 143"/><path class="tl st" d="M204.500 173L204.700 162M199.500 146.500Q194 139 185 143"/>`;
  const BODY = `<path class="sk" d="M110 140C152 140 171 162 171 188C171 201 160 206 110 206C60 206 49 201 49 188C49 162 68 140 110 140Z"/><path class="sh" d="M150 152C164 160 171 173 171 188C171 201 160 206 110 206C132 204 156 196 150 152Z"/><ellipse class="mz" cx="109" cy="184" rx="32" ry="22"/>
      <path class="sk" d="M56 206Q56 190 78 190Q100 190 100 206Q100 213 92 213H64Q56 213 56 206Z"/><path class="sh" d="M120 206Q120 190 142 190Q164 190 164 206Q164 213 156 213H128Q120 213 120 206Z"/><path class="nail" d="M65 213a5.500 6 0 0 1 11 0ZM80 213a5.500 6 0 0 1 11 0ZM129 213a5.500 6 0 0 1 11 0ZM144 213a5.500 6 0 0 1 11 0Z"/>`;
  const draw = (mood = "idle", style = "friend") => `<svg class="bindu m-${mood}" viewBox="0 0 220 222" aria-hidden="true" focusable="false">
    <ellipse class="shade" cx="110" cy="213" rx="72" ry="7"/>
    <g class="bod">${TAIL}<path class="limb a-happy" d="M62 170Q30 158 20 126M158 170Q190 158 200 126"/>${BODY}
      <path class="limb a-idle" d="M60 168Q42 178 45 194M160 168Q178 178 175 194"/><path class="limb a-think" d="M60 168Q42 178 45 194"/>
      ${HEAD}${WEAR[style] || ""}
      <path class="limb front a-think" d="M164 178Q196 164 172 144"/><path class="limb front a-oops" d="M56 172Q6 130 40 72M164 172Q214 130 180 72"/><path class="drop" d="M204 26q-10 15 0 20q11-5 0-20Z"/></g></svg>`;
  const face = () => `<svg class="bindu face m-idle" viewBox="22 14 176 170" aria-hidden="true" focusable="false">${HEAD}</svg>`;
  // Bindu from the side, running to the right.
  const run = () => `<svg class="bindu runner" viewBox="0 0 132 92" aria-hidden="true" focusable="false"><ellipse class="shade" cx="62" cy="87" rx="44" ry="4"/><g class="bod">
    <path class="tail" d="M22 42Q5 38 7 21Q8 11 17 12"/><path class="tail tip" d="M7.500 18Q9 11 17 12"/><path class="leg sh" d="M34 56L19 77M82 56L99 77"/>
    <path class="sk" d="M17 46C16 30 32 23 54 24C72 24 86 26 96 32V62C84 69 74 68 62 67H36C24 66 18 58 17 46Z"/><path class="mz" d="M30 65C46 58 72 58 92 63C82 68.500 73 68 62 67H36C34 67 32 66 30 65Z"/>
    <path class="st" d="M32 27Q38 38 34 50Q28 40 27 30ZM48 24H56Q57 36 52 48Q47 37 48 24ZM66 24.500L74 25Q75 36 70 46Q65 36 66 24.500Z"/>
    <circle class="sk" cx="92" cy="17" r="8.500"/><circle class="ear" cx="93" cy="18" r="4.500"/><path class="sk" d="M102 13C116 13 124 22 125 33C129 37 130 43 127 48C122 56 112 59 101 58C88 57 80 47 80 35C80 22 89 13 102 13Z"/>
    <path class="mz" d="M125 33C129 37 130 43 127 48C122 56 112 59 101 58C96 57.500 92 56 89 53C96 52 100 48 104 43C109 36 118 34 125 33Z"/><path class="st" d="M98 13.300H105Q105 20 102 25Q98 20 98 13.300ZM81 40Q88 38 93 41Q88 45 82 45ZM82 30Q88 28 92 30Q88 34 80.500 35Z"/>
    <ellipse class="wt" cx="111" cy="31" rx="4.500" ry="5.500"/><circle class="dk" cx="112.500" cy="32" r="3.100"/><path class="nose" d="M121 34.500Q129 33 129 38Q126 42 122 39.500Z"/><path class="grin" d="M112 49Q119 52 125 46"/>
    <path class="leg sk" d="M44 59L56 81M74 59L65 80"/></g></svg>`;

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
  const POKES = ["That tickles.", "Careful, I have claws. Small ones.", "I am calm. Mostly.", "Poking me is not revision.", "One more poke and I pounce."];
  const any = list => list[Math.floor(Math.random() * list.length)];

  /* ---------- a burst of colour when an answer is right ---------- */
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

  return { draw, face, run, STYLES, POKES, any, burst };
})();
