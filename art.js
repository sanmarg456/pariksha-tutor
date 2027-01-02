// Every picture in the app, drawn here in code as pixel art: the soldier, the
// machines, Bindu's portrait, the four battlefields and the icons.
// All of it is original. Nothing is taken from another game.
//
// A picture is a small grid of coloured squares. The page shows it at 2 or 3
// screen pixels per square (--u in style.css), so the edges stay sharp.
const Art = (() => {
  /* ---------- the drawing board ---------- */
  const INKS = new Map(), ink = c => { let v = INKS.get(c); if (v === undefined) { const n = parseInt(c.slice(1).padEnd(8, "f"), 16); v = ((n & 255) << 24 | (n >>> 8 & 255) << 16 | (n >>> 16 & 255) << 8 | n >>> 24) >>> 0; INKS.set(c, v); } return v; };
  function pic(w, h) {
    const px = Array(w * h).fill("");
    const o = {
      w, h, px,
      at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : ""),
      dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = c; return o; },
      box(x, y, a, b, c) { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) o.dot(x + i, y + j, c); return o; },
      oval(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) o.dot(x, y, c); return o; },
      disc: (x, y, r, c) => o.oval(x, y, r + .3, r + .3, c),
      line(x0, y0, x1, y1, t, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), k = (t - 1) / 2; for (let i = 0; i <= n; i++) o.box(Math.round(x0 + (x1 - x0) * i / n - k), Math.round(y0 + (y1 - y0) * i / n - k), t, t, c); return o; },
      // A dark line around everything drawn so far.
      rim(c) { const old = px.slice(), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && old[y * w + x]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!old[y * w + x] && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) px[y * w + x] = c; return o; },
      put(p, x, y) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.px[j * p.w + i]) o.dot(x + i, y + j, p.px[j * p.w + i]); return o; },
      url() { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), m = g.createImageData(w, h), all = new Uint32Array(m.data.buffer); px.forEach((v, i) => { if (v) all[i] = ink(v); }); g.putImageData(m, 0, 0); return c.toDataURL(); }
    };
    return o;
  }
  const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const sheet = list => { const p = pic(list[0].w * list.length, list[0].h); list.forEach((f, i) => p.put(f, i * list[0].w, 0)); return p; };
  const INK = "#0a0c14";

  /* ---------- the soldier: 40 by 36, facing right ----------
     Frames: 0 to 5 run, 6 aim, 7 fire, 8 hit, 9 win, 10 aim and breathe in */
  const KIT = {
    me: { cap: "#5f7f4a", cap2: "#3d5a34", visor: "#7be0ff", skin: "#d9925a", skin2: "#a9643a", vest: "#f07a1c", vest2: "#b04a10", mark: "#24140c", leg: "#2f6f8f", leg2: "#1c4660", boot: "#3a2a20", gun: "#c9d3dc", gun2: "#6d7a88", pack: "#4a5b3a" },
    ghost: { cap: "#7f8ea6", cap2: "#5d6b84", visor: "#c9d6ea", skin: "#93a2ba", skin2: "#6f7d96", vest: "#8796b0", vest2: "#64728c", mark: "#4b586f", leg: "#6c7a94", leg2: "#525f78", boot: "#465268", gun: "#a6b3c8", gun2: "#66748c", pack: "#5a6780" }
  };
  // Where the knee and the foot are, from the hip, through one step.
  const STEP = [[[4, 5], [8, 10]], [[3, 6], [2, 12]], [[-1, 6], [-5, 11]], [[-2, 5], [-9, 7]], [[1, 6], [-4, 8]], [[5, 4], [5, 9]]];
  function soldier(k, frame) {
    const p = pic(40, 36), run = frame < 6, hit = frame === 8, win = frame === 9;
    const bob = run ? [0, 1, 0, 0, 1, 0][frame] : 0, x = hit ? 14 : 16, y = 22 + bob + (hit ? 1 : 0), lean = hit ? -3 : run ? 2 : 1, back = frame === 7 ? -1 : 0;
    const leg = ([knee, foot], a) => { p.line(x, y, x + knee[0], y + knee[1], 4, a).line(x + knee[0], y + knee[1], x + foot[0], y + foot[1] - 1, 3, a); p.box(x + foot[0] - 2, y + foot[1] - 1, 6, 3, k.boot); };
    const stand = hit ? [[[-3, 5], [-7, 11]], [[5, 4], [7, 11]]] : [[[-3, 5], [-6, 12]], [[4, 5], [5, 12]]];
    const legs = run ? [STEP[(frame + 3) % 6], STEP[frame]] : stand;
    leg(legs[0], k.leg2);
    const sx = x + lean + back, sy = y - 9 + (frame === 10 ? 1 : 0);
    p.box(sx - 7, sy, 4, 8, k.pack);
    leg(legs[1], k.leg);
    p.box(x - 4, y - 2, 8, 3, k.leg2);
    p.box(sx - 4, sy, 8, 8, k.vest).box(sx - 4, sy, 2, 8, k.vest2).box(sx - 4, sy + 7, 8, 1, k.mark);
    p.line(sx - 1, sy + 1, sx + 1, sy + 2, 1, k.mark).line(sx - 2, sy + 4, sx, sy + 5, 1, k.mark);
    // helmet, face and visor
    const hx = sx + (hit ? -2 : 1), hy = sy - 9;
    p.box(hx - 3, hy + 5, 7, 4, k.skin).box(hx - 3, hy + 5, 2, 4, k.skin2);
    p.box(hx - 4, hy, 8, 1, k.cap).box(hx - 5, hy + 1, 10, 5, k.cap).box(hx - 5, hy + 3, 3, 4, k.cap2).box(hx - 4, hy + 1, 4, 1, "#ffffff55");
    p.box(hx, hy + 4, 6, 2, k.visor).box(hx, hy + 5, 6, 1, k.gun2);
    // arms and the blaster
    if (win) { p.line(sx + 1, sy + 2, sx + 5, sy + 1, 3, k.skin).line(sx + 5, sy + 1, sx + 9, sy - 5, 3, k.skin).box(sx + 8, sy - 12, 3, 12, k.gun2).box(sx + 8, sy - 12, 1, 12, k.gun).box(sx + 7, sy - 4, 5, 2, k.gun2).line(sx - 2, sy + 2, sx - 4, sy + 6, 3, k.skin2); }
    else if (hit) { p.line(sx + 1, sy + 1, sx + 7, sy - 3, 3, k.skin); p.line(sx + 5, sy - 6, sx + 15, sy - 10, 2, k.gun2); }
    else {
      const gy = sy + 4;
      p.box(sx - 1, gy, 17, 2, k.gun2).box(sx + 1, gy, 14, 1, k.gun).box(sx - 3, gy + 1, 4, 3, k.gun2).box(sx + 5, gy + 2, 3, 3, k.gun2).box(sx + 15, gy - 1, 3, 3, k.gun);
      p.line(sx, sy + 2, sx + 2, sy + 6, 3, k.skin).line(sx + 2, sy + 6, sx + 7, sy + 5, 3, k.skin).dot(sx + 8, sy + 6, k.skin2);
    }
    p.rim(INK);
    if (frame === 7) { const mx = sx + 19, my = sy + 5; p.box(mx, my - 1, 5, 2, "#ffe14d").box(mx + 1, my - 3, 2, 6, "#ffb02e").box(mx, my - 1, 3, 2, "#ffffff"); }
    return p;
  }

  /* ---------- the machines: 52 by 48, facing left ---------- */
  const STEEL = { a: "#c4d0dc", b: "#8493a6", c: "#4f5d70", d: "#2c3646", red: "#ff4a36", red2: "#9c1a12", gold: "#ffc93c" };
  const MACHINES = {
    // two legs and a cockpit
    walker(p, t) {
      const s = STEEL;
      for (const [x, c] of [[33, s.d], [21, s.c]]) p.line(x, 28, x + 5, 36, 4, c).line(x + 5, 36, x, 43, 4, c).box(x - 6, 43, 13, 4, c).box(x - 6, 43, 13, 1, s.b).disc(x + 5, 36, 2, s.b);
      p.box(14, 8, 28, 20, t).box(14, 8, 28, 3, s.a).box(14, 24, 28, 4, s.d).box(36, 11, 6, 13, s.c).box(10, 12, 6, 10, s.b).box(10, 12, 6, 1, s.a);
      p.box(12, 14, 12, 6, INK).box(13, 15, 5, 4, s.red).box(14, 15, 2, 2, "#ffd0c0");
      p.box(1, 23, 18, 4, s.b).box(1, 23, 18, 1, s.a).box(0, 22, 3, 6, s.c).box(28, 3, 2, 5, s.b).box(27, 1, 4, 2, s.red);
      for (const x of [27, 31, 35]) p.box(x, 14, 2, 7, s.d);
    },
    // a gun on an armoured post
    turret(p, t) {
      const s = STEEL;
      p.box(13, 34, 32, 13, s.c).box(13, 34, 32, 2, s.a).box(10, 42, 38, 5, s.d).box(10, 42, 38, 1, s.b);
      for (let x = 14; x < 44; x += 8) p.box(x, 38, 4, 3, s.gold).box(x + 4, 38, 4, 3, INK);
      p.box(22, 27, 14, 8, s.b).disc(29, 18, 12, t).oval(27, 13, 8, 4, s.a).oval(29, 25, 12, 5, s.d);
      p.box(1, 15, 18, 6, s.c).box(1, 15, 18, 2, s.a).box(0, 13, 4, 10, s.b).box(0, 13, 1, 10, s.a);
      p.disc(29, 18, 5, INK).disc(29, 18, 3, s.red).box(28, 16, 2, 2, "#ffd0c0");
    },
    // a hovering craft
    flyer(p, t) {
      const s = STEEL;
      p.box(4, 5, 44, 2, s.a).box(14, 4, 24, 1, "#ffffff").box(24, 7, 4, 5, s.c);
      p.oval(26, 21, 19, 10, t).oval(26, 16, 15, 4, s.a).oval(27, 26, 17, 5, s.d).box(40, 14, 11, 4, s.c).box(47, 8, 4, 10, s.b).box(47, 8, 4, 1, s.a);
      p.oval(14, 20, 7, 5, INK).oval(14, 20, 5, 3, s.red).box(11, 18, 3, 2, "#ffd0c0");
      p.box(12, 32, 22, 4, s.c).box(12, 32, 22, 1, s.b).box(6, 33, 8, 3, s.b).box(30, 36, 3, 4, s.d).box(17, 36, 3, 4, s.d);
      p.box(28, 18, 3, 2, s.gold).box(33, 18, 3, 2, s.gold);
    },
    // tracks and a long barrel
    tank(p, t) {
      const s = STEEL;
      p.box(5, 34, 44, 12, s.d).box(8, 33, 38, 1, s.b).box(3, 37, 2, 6, s.d).box(49, 37, 2, 6, s.d);
      for (const x of [11, 20, 29, 38, 45]) p.disc(x - 1, 40, 3, s.b).disc(x - 1, 40, 1, s.d);
      p.box(8, 24, 38, 9, t).box(8, 24, 38, 2, s.a).box(8, 31, 38, 2, s.c).box(20, 12, 22, 12, t).box(20, 12, 22, 2, s.a).box(36, 14, 6, 10, s.c);
      p.box(1, 15, 20, 5, s.b).box(1, 15, 20, 1, s.a).box(0, 13, 4, 9, s.c);
      p.box(22, 16, 10, 5, INK).box(23, 17, 5, 3, s.red).box(24, 17, 2, 1, "#ffd0c0").box(37, 4, 1, 8, s.b).box(36, 3, 3, 2, s.red);
    }
  };
  function machine(kind, tint) { const p = pic(54, 50), q = pic(52, 48); MACHINES[kind](q, tint); return p.put(q, 1, 1).rim(INK); }
  // The unit test: a fortress wall with a core.
  function boss(t) {
    const p = pic(78, 66), s = STEEL;
    p.box(18, 6, 58, 59, s.c).box(18, 6, 58, 3, s.a).box(24, 12, 48, 48, t).box(24, 12, 48, 2, s.b).box(68, 14, 4, 46, s.d);
    for (const y of [2, 0]) for (let x = 20; x < 74; x += 12) p.box(x, y, 7, 6, s.b).box(x, y, 7, 1, s.a);
    for (const y of [16, 48]) { p.box(4, y, 26, 8, s.b).box(4, y, 26, 2, s.a).box(1, y - 2, 5, 12, s.c).box(1, y - 2, 5, 1, s.a).box(1, y + 2, 2, 4, INK); }
    p.disc(48, 36, 17, s.d).disc(48, 36, 14, s.b).disc(48, 36, 12, INK).disc(48, 36, 9, s.red2).disc(48, 36, 7, s.red).disc(46, 34, 3, "#ffb09c").box(45, 32, 2, 2, "#ffffff");
    for (let i = 0; i < 8; i++) p.disc(48 + Math.cos(i * .785) * 15.5, 36 + Math.sin(i * .785) * 15.5, 1, s.gold);
    for (let x = 19; x < 75; x += 8) p.box(x, 61, 4, 4, s.gold).box(x + 4, 61, 4, 4, INK);
    return p.rim(INK);
  }
  const boom = f => {
    const p = pic(40, 40), r = dice(7), R = [7, 12, 16, 17, 16][f], ring = [["#ffffff", 1], ["#ffe14d", .8], ["#ff9a1f", .62], ["#d8321e", .4]];
    for (let i = 0; i < 9; i++) { const a = i * .7 + f * .2, d = R * .55 * r(), x = 20 + Math.cos(a) * d, y = 20 + Math.sin(a) * d, q = R * (.45 + r() * .2); (f < 3 ? [...ring].reverse() : [["#3a3440", 1], ["#6a5a5a", .7], ["#d8321e", .35]]).forEach(([c], j, all) => p.disc(x, y, q * (all.length - j) / all.length, c)); }
    if (f > 2) for (let i = 0; i < 26 * (f - 2); i++) p.disc(4 + r() * 32, 4 + r() * 32, f - 1.5, "");
    for (let i = 0; i < 10; i++) { const a = i * .63, d = R + 2 + f; p.box(20 + Math.cos(a) * d, 20 + Math.sin(a) * d, 2, 2, f < 3 ? "#ffe14d" : "#ff9a1f"); }
    return p;
  };

  /* ---------- Bindu, a grown tiger: 44 by 44 ----------
     Frames: 0 rest, 1 breathing in, 2 blink, 3 ear flick, 4 and 5 talking, and 6 and 7 are
     the mood's own move: look left and right, salute, shake the head, wink, or roll the eyes.
     g is where the eyes point: 0 ahead, 1 left, 2 right, and 3 to 5 the same but up. */
  function bindu(mood, f, g = 0) {
    const turn = [0, -1, 1][g % 3], up = g > 2;
    const p = pic(44, 44), o = "#f0851f", o2 = "#c25c10", w = "#fbe9cf", w2 = "#d9b48c", k = "#1b1210", gold = "#ffd84a", M = 21.5;
    const two = draw => { draw(x => x, 0); draw((x, a = 1) => 43 - x - a + 1, 1); };
    const move = f > 5, shake = mood === "oops" && move, look = move && (mood === "idle" || mood === "think" || mood === "flat") ? (f === 6 ? -1 : 1) : turn, wink = mood === "sly" && f === 7, talk = f === 4 ? 2 : f === 5 ? 1 : 0;
    two((X, side) => { const flick = shake || (f === 3 && !side), x = flick ? 5 : 7, y = flick ? 14 : 11; p.disc(X(x), y, flick ? 4 : 5, o).disc(X(x), y, flick ? 2 : 3, k); }); // ears
    p.oval(M, 22, 16.500, 15, o).oval(M, 27, 15, 11, o);
    two(X => { p.oval(X(8), 28, 5, 7, w); for (const [x, y] of [[3, 25], [2, 29], [4, 33]]) p.box(X(x, 3), y, 3, 2, w); });
    p.oval(M, 32, 9, 6.500, w).oval(M, 37 + (talk > 1 ? 1 : 0), 6, 3, w2);
    p.box(33, 14, 4, 10, o2).box(35, 20, 3, 5, o2);
    // stripes and the dot that gives the name
    p.box(21, 8, 2, 4, k); two(X => p.line(X(17), 8, X(18), 12, 1, k).line(X(13), 10, X(15), 13, 1, k).box(X(5, 6), 20, 6, 2, k).box(X(4, 5), 25, 5, 2, k).box(X(6, 4), 31, 4, 2, k));
    p.box(20, 14, 4, 3, "#d8321e");
    // eyes
    two((X, side) => {
      const x = X(13, 5);
      if (f === 2 || shake || (wink && side)) return p.box(X(12, 7), 21, 7, 2, k);
      p.box(X(12, 7), 19, 7, 5, k);
      if (mood === "happy") p.box(x + turn, 21 - (up ? 1 : 0), 5, 2, gold);
      else if (mood === "sly") p.box(x + turn, 22 - (up ? 1 : 0), 5, 1, gold);
      else { const lid = mood === "flat" && !move ? 1 : 0, high = g ? up : mood === "think" || (mood === "flat" && move); p.box(x, 20 + lid, 5, 3 - lid, gold).box(look ? x + (look < 0 ? 0 : 3) : X(15, 2), high && !lid ? 20 : 21, 2, 2, k); }
    });
    const brow = mood === "sly" && move ? 2 : 0;
    if (mood === "oops") two(X => p.line(X(11), 19, X(18), 16, 2, k)); else if (mood === "flat") two((X, side) => p.box(X(11, 9), move && side ? 14 : 17, 9, 2, k)); else two((X, side) => p.line(X(10), 16 - (side ? 0 : brow), X(18), 19 - (side ? 0 : brow), 2, k));
    p.box(18, 26, 8, 3, "#8a2f2a").box(19, 26, 3, 1, "#d06a60").box(21, 29, 2, 3, k);
    // mouth
    if (talk) { const h = talk > 1 ? 6 : 3; p.box(16, 32, 12, h, k).box(17, 32, 1, 2, "#ffffff").box(26, 32, 1, 2, "#ffffff"); if (talk > 1) p.box(18, 36, 8, 2, "#c4453a"); }
    else if (mood === "happy") p.box(16, 32, 12, 4, k).box(17, 32, 10, 1, "#ffffff").box(17, 33, 1, 2, "#ffffff").box(26, 33, 1, 2, "#ffffff");
    else if (mood === "oops") p.box(17, 34, 10, 1, k).box(16, 35, 1, 1, k).box(27, 35, 1, 1, k);
    else if (mood === "flat") p.box(16, 33, 12, 1, k);
    else if (mood === "sly") p.box(16, 33, 9, 1, k).box(25, 32, 2, 1, k).box(27, 31, 1, 1, k);
    else p.box(17, 33, 10, 1, k).box(16, 32, 1, 1, k).box(27, 32, 1, 1, k);
    // beret and headset
    p.oval(20, 6, 15, 5, "#3d5a34").oval(16, 4, 9, 2.500, "#5f7f4a").box(6, 9, 31, 2, "#24361f").box(25, 5, 4, 4, "#ffc93c").box(26, 6, 2, 2, "#d8321e");
    p.box(39, 17, 4, 10, "#4f5d70").box(39, 17, 4, 1, "#c4d0dc").line(40, 27, 31, 35, 1, "#8493a6").box(28, 34, 4, 3, "#2c3646");
    // the head moves, the collar stays where it is
    const all = pic(44, 44).put(p, shake ? (f === 6 ? -1 : 1) : 0, f === 1 ? 1 : 0);
    all.box(8, 40, 28, 4, "#3d5a34").box(8, 40, 28, 1, "#5f7f4a").box(19, 40, 6, 4, "#f07a1c").rim(INK);
    if (mood === "happy" && move) {
      const a = pic(44, 44), up = f === 6;
      a.line(5, 44, 5, up ? 30 : 38, 7, "#3d5a34").box(2, up ? 28 : 36, 7, 2, "#5f7f4a").line(5, up ? 26 : 34, up ? 6 : 8, up ? 19 : 30, 6, o).box(3, up ? 22 : 32, 4, 1, k);
      if (up) a.line(7, 18, 13, 12, 5, o).box(12, 9, 4, 3, w).box(9, 16, 3, 1, k); else a.box(7, 26, 6, 5, o).box(8, 24, 5, 2, w);
      all.put(a.rim(INK), 0, 0);
    }
    return all;
  }

  /* ---------- battlefields ---------- */
  const W = 640, H = 100;
  const NIGHT = {
    jungle: { sky: ["#04060e", "#0a1530", "#143058", "#1f4f78"], star: 70, far: ["#12304a", "#1b4660"], cliff: ["#234a5e", "#33637a", "#5a90a4"], leaf: [["#08251c", "#0c3a26", "#13522f"], ["#0b3f22", "#14682f", "#2c9440"]], wood: "#3a2414", fall: ["#4aa8d8", "#bfe8f8"] },
    base: { sky: ["#0a0508", "#170a12", "#24101c", "#331826"], star: 0, wall: ["#2c1c2c", "#40283c", "#5a3a50", "#1a0f1a"], lamp: "#ff4a36" },
    ruins: { sky: ["#0a0618", "#1a0e34", "#38184e", "#6a2a58"], star: 60, far: ["#24143c", "#341d50"], stone: ["#3a2c50", "#574470", "#7c6794", "#231a34"], leaf: [["#122a24", "#1b4030", "#2b5a3a"]] },
    ice: { sky: ["#030818", "#08183a", "#10305e", "#2a6090"], star: 80, far: ["#1a3a64", "#2c5884"], snow: ["#7fa6cc", "#d8ecfa"], pine: ["#0a2a3a", "#124456", "#b8d8ec"] }
  };
  const DAY = {
    jungle: { sky: ["#3f9fe0", "#62b6ec", "#8fd0f4", "#cdeefa"], star: 0, far: ["#6fa6b8", "#8cc0c8"], cliff: ["#a87c54", "#c49a6c", "#e4c498"], leaf: [["#2c7a48", "#3f9a55", "#5cb868"], ["#126a34", "#239044", "#58c058"]], wood: "#7a4a24", fall: ["#8fd4f4", "#ffffff"] },
    base: { sky: ["#d8a07a", "#e2b28c", "#ecc6a0", "#f4d8b8"], star: 0, wall: ["#a88a80", "#c4a698", "#e0c8b8", "#7c6058"], lamp: "#d8321e" },
    ruins: { sky: ["#e88a5a", "#f0a468", "#f6c080", "#fbe0a8"], star: 0, far: ["#c08a7a", "#d4a48c"], stone: ["#a8886a", "#c4a680", "#e4cca0", "#7a5e48"], leaf: [["#3f6f38", "#5a9048", "#80b058"]] },
    ice: { sky: ["#5fa8e8", "#8cc4f2", "#b4dcf8", "#e0f4fc"], star: 0, far: ["#8cb0d0", "#a8c8e0"], snow: ["#c4dcf0", "#ffffff"], pine: ["#2a5a5a", "#3a7a70", "#ffffff"] }
  };
  const wave = (x, list) => list.reduce((n, [k, a, f]) => n + Math.sin(x / W * 6.28318 * k + f) * a, 0); // the picture joins up with itself, so k is whole
  function sky(p, c, r) {
    for (let y = 0; y < H; y++) { const f = Math.min(2.999, y / 76 * 3), i = f | 0; for (let x = 0; x < W; x++) p.px[y * W + x] = (f - i) * 16 > BAYER[(y % 4) * 4 + x % 4] + .5 ? c.sky[i + 1] : c.sky[i]; }
    for (let i = 0; i < c.star; i++) { const x = r() * W, y = r() * 52; p.dot(x, y, i % 4 ? "#8fa8d8" : "#ffffff"); if (i % 9 === 0) p.dot(x + 1, y, "#8fa8d8").dot(x - 1, y, "#8fa8d8").dot(x, y + 1, "#8fa8d8").dot(x, y - 1, "#8fa8d8"); }
  }
  const ridge = (p, list, base, c, cap) => { for (let x = 0; x < W; x++) { const jag = (x * 7 % 13 < 6 ? 1 : 0), top = Math.round(base - wave(x, list)) + jag, up = wave(x + 3, list) > wave(x - 3, list); for (let y = top; y < H; y++) p.dot(x, y, cap && y < top + 9 + (x * 5 % 7) - (up ? 0 : 4) ? cap[up ? 1 : 0] : up && (x + y) % 2 && y < top + 22 ? c[1] : c[0]); } };
  const wrap = f => (x, ...a) => { for (const d of [-W, 0, W]) f(x + d, ...a); };
  function backdrop(kind, c) {
    const p = pic(W, H), r = dice(kind.length * 97 + 5);
    sky(p, c, r);
    const tuft = wrap((x, y, s, [a, b, d]) => { p.disc(x, y, s, a).disc(x - 1, y - 1, s - 1.500, b); for (let j = -s; j < s; j++) for (let i = -s; i < s; i++) if ((i + 2) ** 2 + (j + 3) ** 2 < (s * .55) ** 2 && (i + j & 1 || i * i + j * j < 5)) p.dot(x + i, y + j, d); });
    const trunk = wrap((x, y, t) => { p.box(x, y, t, H - y, c.wood); p.box(x, y, 1, H - y, "#00000055"); });
    const palm = wrap((x, y, [a, b, d]) => { for (let i = 0; i < H - y; i++) p.box(x + Math.round(Math.sin(i / 15) * 3), y + i, 3, 1, i % 4 ? c.wood : "#00000066"); for (const [s, l, t] of [[-1, 17, 9], [1, 17, 9], [-1, 14, 1], [1, 14, 1], [-1, 9, 14], [1, 9, 14]]) for (let i = 0; i < l; i++) { const yy = y - 3 + Math.round((i * i) / (l * l) * t * 1.300 - Math.sin(i / l * 3.140) * 5); p.box(x + 1 + s * i, yy, 1, 2, i % 3 ? b : d).box(x + 1 + s * i, yy + 2, 1, i % 2 ? 3 : 1, a); } });
    if (kind === "jungle") {
      ridge(p, [[3, 9, 1], [7, 5, 2], [17, 2, 0]], 52, c.far);
      for (const fx of [118, 402]) wrap(x => { for (let i = -26; i < 34; i++) { const y = 34 + Math.abs(i - 4) * .5 + (i * 7 % 5); p.box(x + i, y, 1, 60, i < -12 || i % 9 === 0 ? c.cliff[1] : c.cliff[0]).box(x + i, y, 1, 2, c.cliff[2]); } for (let y = 35; y < 92; y++) for (let i = 0; i < 9; i++) p.dot(x + i, y, (i * 3 + (y >> 1)) % 5 < 2 ? c.fall[1] : c.fall[0]); })(fx);
      for (let x = 0; x < W; x += 9) tuft(x + r() * 5, 72 + r() * 8, 7 + r() * 5, c.leaf[0]);
      p.box(0, 82, W, 18, c.leaf[0][0]);
      for (const x of [30, 176, 232, 330, 470, 540, 610]) trunk(x + r() * 10, 58, 4);
      for (const x of [30, 176, 232, 330, 470, 540, 610]) for (let i = 0; i < 6; i++) tuft(x + r() * 30 - 12, 50 + r() * 14, 7 + r() * 5, c.leaf[1]);
      for (const [x, y] of [[82, 46], [284, 40], [380, 50], [578, 42]]) palm(x, y, c.leaf[1]);
      for (let x = 0; x < W; x += 8) tuft(x + r() * 6, 96 + r() * 3, 6 + r() * 4, c.leaf[1]);
    }
    if (kind === "base") {
      const [a, b, d, e] = c.wall;
      for (let x = 0; x < W; x += 80) {
        p.box(x, 14, 80, 86, a);
        for (let y = 16; y < 100; y += 28) for (const i of [0, 40]) { p.box(x + i + 1, y, 38, 26, b).box(x + i + 1, y, 38, 1, d).box(x + i + 1, y, 1, 26, d).box(x + i + 1, y + 25, 38, 1, e).box(x + i + 38, y, 1, 26, e); for (const [m, n] of [[4, 3], [34, 3], [4, 21], [34, 21]]) p.box(x + i + m, y + n, 2, 2, e); }
        p.box(x + 8, 46, 24, 14, e).box(x + 10, 48, 20, 10, INK); for (let i = 0; i < 5; i++) p.box(x + 11 + i * 4, 49, 2, 8, i % 2 ? c.lamp : "#7a2018");
        p.box(x + 56, 14, 8, 86, e).box(x + 57, 14, 5, 86, d).box(x + 58, 14, 1, 86, "#ffffff44"); for (const y of [30, 62]) p.box(x + 54, y, 12, 4, a).box(x + 54, y, 12, 1, d);
        p.box(x, 8, 80, 6, e).box(x, 8, 80, 1, d); for (let i = 0; i < 80; i += 16) p.box(x + i, 2, 9, 6, a).box(x + i, 2, 9, 1, d);
        p.box(x + 44, 80, 4, 4, c.lamp).box(x + 43, 79, 6, 1, e);
      }
    }
    if (kind === "ruins") {
      ridge(p, [[4, 8, 0], [9, 4, 2]], 60, c.far);
      const [a, b, d, e] = c.stone;
      const tower = wrap((x, h, n) => { for (let i = 0; i < n; i++) { const w = 44 - i * 6, y = 100 - h - i * 9; p.box(x - w / 2, y, w, i ? 9 : h, i % 2 ? a : b).box(x - w / 2, y, w, 1, d).box(x + w / 2 - 4, y, 4, i ? 9 : h, e); } const y = 100 - h - n * 9; p.box(x - 3, y + 2, 6, 7, b).box(x - 1, y - 4, 2, 6, d); p.box(x - 7, 100 - h + 6, 14, h, e).box(x - 5, 100 - h + 8, 10, h, INK); });
      const pillar = wrap((x, h) => { p.box(x, 100 - h, 9, h, b).box(x, 100 - h, 2, h, d).box(x + 7, 100 - h, 2, h, e).box(x - 2, 100 - h, 13, 4, d).box(x - 2, 97 - h + 6, 13, 1, e); for (let y = 100 - h + 12; y < 100; y += 11) p.box(x, y, 9, 1, e); });
      for (const [x, h, n] of [[70, 34, 5], [300, 40, 6], [500, 30, 4]]) tower(x, h, n);
      for (const [x, h] of [[142, 42], [172, 28], [214, 46], [390, 36], [420, 44], [580, 40], [606, 24]]) pillar(x, h);
      for (let x = 0; x < W; x += 10) tuft(x + r() * 7, 99, 4 + r() * 4, c.leaf[0]);
    }
    if (kind === "ice") {
      ridge(p, [[3, 13, 1], [8, 7, 0], [21, 2, 1]], 54, c.far, c.snow);
      const pine = wrap((x, y, s) => { p.box(x - 1, y + s * 5, 3, 100 - y, "#2a1c1c"); for (let i = 0; i < s; i++) for (let j = 0; j < 7; j++) { const w = 2 + i * 1.500 + j; p.box(x - w, y + i * 5 + j, w * 2 + 1, 1, j < 2 ? c.pine[2] : j < 4 ? c.pine[1] : c.pine[0]); } });
      for (let x = 0; x < W; x += 23) pine(x + r() * 14, 58 + r() * 16, 4 + (r() * 2 | 0));
      for (let x = 0; x < W; x++) p.box(x, Math.round(94 - wave(x, [[9, 2, 0], [23, 1, 1]])), 1, 10, (x + 1) % 5 ? c.snow[0] : c.snow[1]);
    }
    return p;
  }
  // The ground: 64 by 16, and it repeats.
  function floor(kind, night) {
    const p = pic(64, 16), r = dice(kind.length * 31), c = { jungle: night ? ["#7a3a14", "#a8561c", "#4a200c", "#2f9a3c", "#7ada5a"] : ["#a8602c", "#cc8444", "#6e3a18", "#2f9a3c", "#8ee05a"], base: night ? ["#4f5d70", "#8493a6", "#2c3646", "#c4d0dc", "#ffffff"] : ["#8493a6", "#b0bccc", "#5a687c", "#dce4ec", "#ffffff"], ruins: night ? ["#5a4a68", "#7c6794", "#352a48", "#8c78a4", "#b8a4cc"] : ["#b08c68", "#d0ac80", "#7a5e48", "#e4cca0", "#fff0cc"], ice: night ? ["#2c5884", "#4a80b0", "#1a3a64", "#b8d8ec", "#ffffff"] : ["#7ab0dc", "#a4ccec", "#5488b8", "#ffffff", "#ffffff"] }[kind];
    p.box(0, 0, 64, 16, c[0]);
    if (kind === "base") { p.box(0, 0, 64, 1, c[4]).box(0, 1, 64, 2, c[3]).box(0, 3, 64, 1, c[2]); for (let x = 0; x < 64; x += 16) p.box(x + 1, 6, 14, 9, c[1]).box(x + 2, 7, 13, 8, c[0]).box(x + 3, 8, 2, 2, c[2]).box(x + 11, 8, 2, 2, c[2]); return p; }
    for (const [x, y, w] of [[0, 4, 14], [16, 3, 19], [38, 5, 11], [51, 4, 12], [6, 10, 18], [27, 9, 15], [45, 11, 16]]) p.box(x, y, w, 5, c[1]).box(x, y + 4, w, 1, c[2]).box(x + w - 1, y, 1, 5, c[2]).box(x + 2, y + 1, 3, 1, c[4] + "66");
    for (let i = 0; i < 18; i++) p.dot(r() * 64, 5 + r() * 10, c[2]);
    p.box(0, 0, 64, 2, c[4]).box(0, 2, 64, 1, c[3]);
    for (let x = 0; x < 64; x++) p.box(x, 3, 1, kind === "ruins" ? 0 : [2, 1, 3, 1, 2, 4, 1][x % 7], c[3]);
    return p;
  }
  const orb = night => { const p = pic(32, 32); if (night) p.disc(16, 16, 13, "#e8e4cc").disc(13, 14, 11, "#fffbe4").disc(20, 12, 2, "#cfc8a4").disc(12, 20, 3, "#d8d2b0").disc(22, 21, 2, "#cfc8a4"); else p.disc(16, 16, 14, "#ffcf3c").disc(16, 16, 11, "#fff0a0"); return p; };
  const flag = () => pic(20, 34).box(3, 1, 2, 33, "#c4d0dc").box(5, 2, 13, 10, "#d8321e").box(5, 2, 13, 2, "#ff7a5c").box(9, 5, 5, 4, "#ffc93c").box(16, 5, 2, 4, "").rim(INK);

  /* ---------- icons, as shapes that take the colour of the text ---------- */
  const ICONS = {
    dates: "............|.##......##.|############|############|#..........#|#.##.##.##.#|#..........#|#.##.##.##.#|#..........#|#.##.##....#|#..........#|############",
    practice: ".....##.....|...######...|..#..##..#..|.#...##...#.|.#........#.|####....####|####....####|.#........#.|.#...##...#.|..#..##..#..|...######...|.....##.....",
    home: ".#..........|.########...|.##########.|.##########.|.########...|.##########.|.##...#####.|.#..........|.#..........|.#..........|.#..........|####........",
    ask: "..........#.|......#...#.|.......#..#.|....#..#..#.|.....#.#..#.|.....#.#..#.|####........|#..#..####..|####..#..#..|.##...####..|.##########.|.##########.",
    progress: "##..##..##..|.##.##.##...|..######....|...####.....|..######....|.##....##...|.#..##..#...|.#.####.#...|.#.####.#...|.#..##..#...|.##....##...|..######....",
    sun: ".....##.....|.#...##...#.|..#......#..|....####....|...######...|##.######.##|##.######.##|...######...|....####....|..#......#..|.#...##...#.|.....##.....",
    moon: "....####....|..####......|.####.......|.###........|####........|####........|####........|####......#.|.####....##.|.##########.|..########..|....####....",
    shut: "##........##|###......###|.###....###.|..###..###..|...######...|....####....|....####....|...######...|..###..###..|.###....###.|###......###|##........##",
    tick: "............|..........##|.........###|........###.|##.....###..|###...###...|.###.###....|..#####.....|...###......|....#.......|............|............",
    lock: "...######...|..##....##..|..##....##..|..##....##..|.##########.|.##########.|.####..####.|.####..####.|.#####.####.|.##########.|.##########.|............",
    star: ".....##.....|.....##.....|....####....|....####....|############|.##########.|..########..|...######...|..########..|..###..###..|.##......##.|.#........#.",
    fire: "......#.....|.....##.....|.....###....|..#.####....|..##.####.#.|.###.#####..|.#########..|.####.####..|.###...###..|.###...###..|..###.###...|...#####....",
    go: "##..........|####........|######......|########....|##########..|############|############|##########..|########....|######......|####........|##.........."
  };
  const icon = name => { let d = ""; ICONS[name].split("|").forEach((row, y) => { for (const m of row.matchAll(/#+/g)) d += `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`; }); return `<svg class="icon" viewBox="0 0 12 12" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path d="${d}"/></svg>`; };

  /* ---------- hand the pictures to the style sheet, once for each light mode ---------- */
  const FIELDS = { river: "jungle", berry: "base", violet: "ruins", blue: "ice" }, FOES = { river: "flyer", berry: "turret", violet: "walker", blue: "tank" };
  const TINT = { river: "#4a7a3a", berry: "#8a3040", violet: "#6a4a90", blue: "#3a68a0" };
  const MOODS = ["idle", "happy", "oops", "think", "sly", "flat"];
  const set = (name, p) => document.documentElement.style.setProperty("--" + name, `url(${p.url()})`);
  // Bindu's portraits: 8 frames across and 6 ways to look down, one picture for each mood. The one
  // on the page is drawn at once and the rest a moment later, so the first page does not wait.
  const drawn = new Set();
  function face(mood) {
    if (drawn.has(mood)) return;
    drawn.add(mood);
    const all = pic(8 * 44, 6 * 44);
    for (let g = 0; g < 6; g++) for (let f = 0; f < 8; f++) all.put(bindu(mood, f, g), f * 44, g * 44);
    set("bindu-" + mood, all);
  }
  let ready = false, shown = null;
  function paint(night) {
    if (!ready) {
      for (const k in KIT) set(k, sheet(Array.from({ length: 11 }, (_, f) => soldier(KIT[k], f))));
      for (const k in FOES) { set("foe-" + k, machine(FOES[k], TINT[k])); set("boss-" + k, boss(TINT[k])); }
      MOODS.forEach((m, i) => setTimeout(face, 60 + 40 * i, m));
      set("boom", sheet([0, 1, 2, 3, 4].map(boom))); set("flag", flag());
      ready = true;
    }
    if (shown === night) return;
    shown = night;
    for (const k in FIELDS) { set("back-" + k, backdrop(FIELDS[k], (night ? NIGHT : DAY)[FIELDS[k]])); set("floor-" + k, floor(FIELDS[k], night)); }
    set("orb", orb(night));
  }
  return { paint, icon, face };
})();
