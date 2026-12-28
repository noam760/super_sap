// The small drawings beside the greeting: a sun that rises and a bird, a sun that puts on
// sunglasses, a sun that yawns and gives way to the moon, and stars that come out one by one.
// Lines are drawn as if by a pen, once, in 2.7 seconds, and then stay still. The drawings of the fasts take longer.
// The drawings of the holidays and the other days of the year are in seasons.js.
globalThis.CrackPieDoodles = (() => {
  const SVG = 'http://www.w3.org/2000/svg', PEN = 'cubic-bezier(.45,.05,.35,1)', SOFT = 'cubic-bezier(.32,.72,0,1)';
  const LONG = 2700, FAST = { tevet: 5600, esther: 6200, tammuz: 5800, av: 6400 }; // each drawing is timed at its own pace, and then all of it is fitted into this
  const WIDE = new Set(['badge-free', 'badge-sport']);
  let still = false, turn = 0, moves = [];
  const run = (el, frames, timing) => moves.push(el.animate(frames, timing));
  const make = (tag, attrs = {}, ...kids) => {
    const el = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.append(...kids);
    return el;
  };
  const group = (...kids) => make('g', {}, ...kids);
  const face = (...kids) => make('g', { class: 'face' }, ...kids); // dark in both themes: it lies on a light colour
  const play = (el, frames, delay, duration, easing = SOFT) => {
    if (!still) run(el, frames, { delay, duration, easing, fill: 'both' });
    return el;
  };
  // A line that the pen draws from its first point to its last.
  const ink = (d, at, long = 400, className = 'ink') => play(make('path', { d, class: className, pathLength: 1 }),
    [{ strokeDasharray: '1 2', strokeDashoffset: 1.02, opacity: 0 }, { opacity: 1, offset: 0.02 }, { strokeDasharray: '1 2', strokeDashoffset: 0, opacity: 1 }], at, long, PEN);
  // Colour is laid under the line a little off it, as with a crayon.
  const colour = (d, className, at) => play(make('path', { d, class: className, transform: 'translate(1.6 1.4)' }), [{ opacity: 0 }, { opacity: 1 }], at, 450);
  const about = (el, x, y) => { el.style.transformOrigin = `${x}px ${y}px`; return el; };

  // A circle by hand: never quite round, and its end passes its beginning.
  function round(x, y, r, seed = 1) {
    const at = (i) => { const a = -1.9 + i * 0.62, far = r * (1 + 0.03 * Math.sin(i * 1.24 + seed) + i * 0.004); return [x + Math.cos(a) * far, y + Math.sin(a) * far]; };
    let d = `M${at(0).map((n) => n.toFixed(1))}`;
    for (let i = 0; i < 11; i++) {
      const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map((n) => n.toFixed(1))}`;
    }
    return d;
  }
  // Rays of uneven length, one after the other.
  function rays(x, y, r, many, at, from = 0, to = Math.PI * 2) {
    return group(...Array.from({ length: many }, (_, i) => {
      const a = from + (to - from) * i / many + 0.05 * Math.sin(i * 3), far = r + 8 + 2.5 * Math.sin(i * 2.1), p = (n) => `${(x + Math.cos(a) * n).toFixed(1)} ${(y + Math.sin(a) * n).toFixed(1)}`;
      return ink(`M${p(r)}L${p(far)}`, at + i * 55, 160, 'ink ray');
    }));
  }
  const dots = (x, y, wide, at) => face(...[-1, 1].map((side) => ink(`M${x + side * wide} ${y}v1.6`, at, 90, 'ink dot')));
  const GROUND = 'M4 83C20 79 34 85 52 82S88 80 116 83';
  // What is below the ground is not seen.
  function above(...kids) {
    const id = `sky${turn}`;
    return group(make('defs', {}, make('clipPath', { id }, make('path', { d: 'M4 82.5C20 78.5 34 84.5 52 81.5S88 79.5 116 82.5V-40H4Z' }))), make('g', { 'clip-path': `url(#${id})` }, ...kids));
  }
  const MOON = 'M10 -22C-12 -27 -27 -10 -23 8C-19 25 2 31 17 19C2 21 -8 11 -8 -2C-8 -12 0 -19 11 -22';

  const DRAW = {
    morning() {
      const sun = group(colour(round(40, 58, 17), 'sun', 700), ink(round(40, 58, 17), 250, 700), rays(40, 58, 22, 10, 900),
        dots(40, 55, 6, 1500), face(ink('M33 62C36 67 44 67 47 61', 1600, 260)));
      play(sun, [{ transform: 'translateY(30px)' }, { transform: 'none' }], 500, 1700);
      const beak = about(ink('M88 66L80 67.5L88 69.5', 2150, 160), 88, 67);
      const bird = group(colour('M88 68C87 60 95 57 100 61C105 65 107 68 115 65C113 74 105 79 98 78C91 78 88 74 88 68Z', 'bird', 2250),
        ink('M88 68C87 60 95 57 100 61C105 65 107 68 115 65C113 74 105 79 98 78C91 78 88 74 88 68', 1750, 450), face(ink('M97 69C100 74 106 73 108 69', 2200, 160), ink('M93.5 65v.8', 2250, 80, 'ink dot')), ink('M97 78L96 83M102 77.5L103 83', 2250, 120), beak);
      const chirp = [{ transform: 'none' }, { transform: 'scaleY(1.9) rotate(5deg)' }, { transform: 'none' }];
      if (!still) for (const at of [2500, 2850, 3500, 3850]) run(beak, chirp, { delay: at, duration: 260 });
      const note = (d, at) => play(ink(d, at, 300, 'ink tune'), [{ transform: 'translate(8px,9px)' }, { transform: 'none' }], at, 900);
      return [above(sun), ink(GROUND, 0, 600), bird, note('M74 52C71 50 69 53 71 55C73 56 75 54 74.500 52L74.500 41L80 43.500', 2500), note('M88 42C85 40 83 43 85 45C87 46 89 44 88.500 42L88.500 29L96 27L96 39C93 37 91 40 93 42C95 43 97 41 96 39', 3500)];
    },
    noon() {
      const beams = about(rays(60, 52, 27, 12, 700), 60, 52);
      if (!still) run(beams, [{ transform: 'scale(1)' }, { transform: 'scale(1.32)' }, { transform: 'scale(1.18)' }], { delay: 1650, duration: 1000, easing: SOFT, fill: 'both' });
      else beams.style.transform = 'scale(1.18)';
      const glasses = face(ink('M39 45L80 44', 2300, 1, 'ink'), make('path', { d: 'M41 45.500C41 55 45 58 50 57.500C56 57 58 52 57.500 45.500Z', class: 'lens' }), make('path', { d: 'M62.500 45.500C62 53 65 57.500 71 57C76.500 56.500 79 52 78.500 44.500Z', class: 'lens' }),
        make('path', { d: 'M46 48.500L44.500 52M67.500 48.500L66 52', class: 'glint' }));
      play(about(glasses, 60, 50), [{ transform: 'translateY(-56px) rotate(-14deg)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'translateY(3px) rotate(4deg)', offset: 0.75 }, { transform: 'none', opacity: 1 }], 2450, 850, 'ease-in-out');
      return [beams, colour(round(60, 52, 22), 'sun', 550), ink(round(60, 52, 22), 100, 800), dots(60, 49, 8, 1300), face(ink('M50 61C54 68 67 68 71 60', 1400, 300)), glasses];
    },
    evening() {
      const open = play(dots(48, 50, 7, 1100), [{ opacity: 1 }, { opacity: 0 }], 1500, 80, 'linear');
      const shut = play(face(make('path', { d: 'M37.500 50C39.500 53 43 53 45 50.500M51.500 50.500C53.500 53 57 53 59 50', class: 'ink' })), [{ opacity: 0 }, { opacity: 1 }], 1500, 80, 'linear');
      const mouth = about(make('path', { d: round(48, 60, 6, 3), class: 'ink yawn' }), 48, 60);
      if (!still) run(mouth, [{ transform: 'scale(.55,.12)', opacity: 0 }, { transform: 'scale(.55,.12)', opacity: 1, offset: 0.1 }, { transform: 'scale(1,1.15)', offset: 0.4 }, { transform: 'scale(1.05,1.2)', offset: 0.75 }, { transform: 'scale(.6,.14)', opacity: 1 }], { delay: 1150, duration: 1500, easing: 'ease-in-out', fill: 'both' });
      const sun = group(rays(48, 54, 25, 12, 600), colour(round(48, 54, 20), 'low', 450), ink(round(48, 54, 20), 100, 700), open, shut, mouth);
      if (still) sun.style.display = 'none';
      play(sun, [{ transform: 'none' }, { transform: 'translateY(66px)' }], 2550, 1100, 'cubic-bezier(.5,0,.75,.4)');
      const moon = group(make('g', { transform: 'translate(66 40) rotate(-12)' }, colour(MOON, 'moon', 3350), ink(MOON, 3050, 800), face(ink('M-19 2C-17 4.500 -14 4.500 -12.500 2.500', 3800, 160), ink('M-15 12C-12 14.500 -9 14 -7 12', 3900, 180))));
      play(moon, [{ transform: 'translateY(34px)' }, { transform: 'none' }], 3000, 1300);
      return [above(sun, moon), ink(GROUND, 0, 600), star(98, 26, 5, 4100)];
    },
    night() {
      const moon = make('g', { transform: 'translate(62 52) rotate(-12)' }, colour(MOON, 'moon', 650), ink(MOON, 100, 900), face(ink('M-19 2C-17 4.500 -14 4.500 -12.500 2.500', 1050, 200), ink('M-15 12C-12 14.500 -9 14 -7 12', 1200, 200)));
      return [moon, ...[[84, 44, 7], [24, 28, 6], [98, 68, 5], [66, 14, 4], [18, 72, 5], [104, 20, 6], [40, 90, 3.5]].map(([x, y, r], i) => star(x, y, r, 1500 + i * 420))];
    },
  };
  // Five points in one stroke, the way everybody draws a star.
  function star(x, y, r, at) {
    const p = (i) => { const a = -Math.PI / 2 + i * Math.PI * 0.8 + 0.12, far = r * (1 + 0.09 * Math.sin(i * 4 + x)); return `${(x + Math.cos(a) * far).toFixed(1)} ${(y + Math.sin(a) * far).toFixed(1)}`; };
    const d = `M${[0, 1, 2, 3, 4, 5].map(p).join('L')}`, all = about(group(make('path', { d, class: 'star' }), ink(d, at, 380, 'ink thin')), x, y);
    return play(all, [{ transform: 'scale(.3) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.2) rotate(6deg)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], at, 460);
  }
  let seasons, badges;
  // A kind may end with a number: hanukkah3 has three candles.
  return (kind, calm) => {
    const kit = { make, group, face, play, run, ink, colour, about, round, rays, star, calm: () => still, GROUND, MOON };
    seasons ||= globalThis.CrackPieSeasons?.(kit);
    badges ||= globalThis.CrackPieBadges?.(kit) || {};
    const [, name, count] = /^(\D+)(\d*)$/.exec(kind);
    still = calm; turn++; moves = [];
    const badge = kind.startsWith('badge-') && badges[kind.slice(6)]; // the tiny ones of badges.js
    const drawing = make('svg', { viewBox: badge ? `0 0 ${WIDE.has(kind) ? 62 : 48} 40` : '0 0 120 100', class: badge ? 'doodle badge' : 'doodle', 'aria-hidden': 'true', 'data-kind': kind }, ...(badge || DRAW[name] || seasons[name])(...(count ? [Number(count)] : [])));
    const effects = moves.map((a) => a.effect), pace = (FAST[name] || LONG) / Math.max(...effects.map((e) => e.getComputedTiming().endTime));
    for (const e of effects) { const { delay, duration } = e.getTiming(); e.updateTiming({ delay: delay * pace, duration: duration * pace }); }
    drawing.done = Promise.allSettled(moves.map((a) => a.finished));
    return drawing;
  };
})();
