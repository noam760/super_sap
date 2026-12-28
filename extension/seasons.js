// The drawings of the year: holidays, fasts, days of remembrance and the days of the semesters. They are made with
// the pen of doodles.js, on the same page of 120 by 100, and take the place of the drawing of the hour on their day.
// Which day is whose is in year.js.
globalThis.CrackPieSeasons = ({ make, group, face, play: enter, run, ink, colour, about, round, rays, star, calm, GROUND, MOON }) => {
  // Whoever asked for less motion sees the end of every movement from the start.
  const settle = (el, { offset, ...end }) => { if (calm()) Object.assign(el.style, end); return el; };
  const play = (el, frames, ...timing) => settle(enter(el, frames, ...timing), frames.at(-1));
  const at = (x, y, el, more = '') => make('g', { transform: `translate(${x} ${y}) ${more}` }, el);
  const patch = (d, cls, when) => play(make('path', { d, class: cls }), [{ opacity: 0 }, { opacity: 1 }], when, 450); // colour with no shift, for small things
  const move = (el, frames, delay, duration, easing = 'ease-in-out') => { if (!calm()) run(el, frames, { delay, duration, easing, fill: 'both' }); return settle(el, frames.at(-1)); };
  const pop = (el, x, y, when, long = 420) => play(about(el, x, y), [{ transform: 'scale(0)' }, { transform: 'scale(1.18)', offset: 0.65 }, { transform: 'none' }], when, long);
  const swing = (el, x, y, wide, when, long) => move(about(el, x, y), [0, wide, -wide * 0.8, wide * 0.5, -wide * 0.25, 0].map((a) => ({ transform: `rotate(${a}deg)` })), when, long);
  const ground = (when = 0) => ink(GROUND, when, 600);

  const FLAME = 'M0 0C-7 -4 -7 -12 0 -22C1 -15 7 -12 5.5 -5C4.5 -1.5 2.5 0 0 0Z';
  function flame(x, y, size, when, long = 1500) {
    const inner = group(make('path', { d: FLAME, class: 'f-fire' }), make('path', { d: FLAME, class: 'f-sun', transform: 'translate(0 -.8) scale(.52)' }), ink(FLAME, when, 260, 'ink s-fire'));
    const lit = pop(inner, 0, 0, when), alive = move(about(group(lit), 0, 0), [0, 5, -4, 3, -5, 2, 0].map((a, i) => ({ transform: `rotate(${a}deg) scaleY(${1 + 0.07 * Math.sin(i * 2)})` })), when + 400, long, 'linear');
    return at(x, y, alive, `scale(${size})`);
  }
  // A memorial candle in its glass, with the wick at the top.
  const candle = (x, y, when = 0) => group(colour(`M${x - 11} ${y + 6}H${x + 11}L${x + 9.5} ${y + 34}H${x - 9.5}Z`, 'f-wax', when + 500), ink(`M${x - 13} ${y}C${x - 5} ${y + 1.5} ${x + 6} ${y + 1} ${x + 13} ${y}L${x + 10.5} ${y + 35}C${x + 4} ${y + 37} ${x - 5} ${y + 37} ${x - 10.5} ${y + 35}Z`, when, 700),
    face(ink(`M${x - 11.5} ${y + 8}C${x - 4} ${y + 10} ${x + 5} ${y + 6.5} ${x + 11.5} ${y + 8}`, when + 600, 250)), ink(`M${x} ${y + 8}V${y + 1}`, when + 800, 120));
  // Six points: two triangles, each in one stroke.
  const triangle = (x, y, r, up) => `M${[0, 1, 2].map((i) => { const a = (up ? -1 : 1) * Math.PI / 2 + i * Math.PI * 2 / 3; return `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z`;
  const david = (x, y, r, when, cls = 'ink', long = 500) => group(ink(triangle(x, y, r, true), when, long, cls), ink(triangle(x, y, r, false), when + long * 0.8, long, cls));
  function burst(x, y, r, when, cls, many = 9) {
    const all = group(...Array.from({ length: many }, (_, i) => { const a = Math.PI * 2 * i / many + 0.2, p = (n) => `${(x + Math.cos(a) * n).toFixed(1)} ${(y + Math.sin(a) * n).toFixed(1)}`; return ink(`M${p(r * 0.35)}L${p(r * (1 + 0.14 * Math.sin(i * 2.7)))}`, when + i * 18, 300, `ink ${cls}`); }));
    return play(about(all, x, y), [{ transform: 'scale(.2)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'none' }], when, 620);
  }
  const crescent = (x, y, size, when) => make('g', { transform: `translate(${x} ${y}) rotate(-12) scale(${size})` }, colour(MOON, 'moon', when + 500), ink(MOON, when, 800));
  const note = (x, y, when) => play(ink(`M${x} ${y}C${x - 3} ${y - 2} ${x - 5} ${y + 1} ${x - 3} ${y + 3}C${x - 1} ${y + 4} ${x + 1} ${y + 2} ${x + 0.5} ${y}V${y - 12}L${x + 6} ${y - 9.5}`, when, 300, 'ink tune'), [{ transform: 'translate(-5px,9px)' }, { transform: 'none' }], when, 700);
  // A soldier of the old days: helmet, shield and spear.
  const soldier = (x, y, size, side, when) => {
    const man = group(patch('M-6 -12C-7 -4 -6 0 -5 1H5C6 0 7 -4 6 -12Z', 'f-red', when), ink('M-6 -12C-7 -4 -6 0 -5 1H5C6 0 7 -4 6 -12C3 -14 -3 -14 -6 -12', when, 300), ink('M-3 1V10H-6M3 1V10H6', when + 200, 200),
      patch(round(0, -18, 4.6), 'f-skin', when), ink(round(0, -18, 4.6), when + 100, 250), patch('M-5.5 -18C-5 -27 5 -27 5.5 -18Z', 'f-grey', when + 200), ink('M-5.5 -18C-5 -27 5 -27 5.5 -18ZM0 -25V-29', when + 200, 250),
      ink('M10 11V-32L8 -27M10 -32L12 -27', when + 300, 250), patch(round(-6, -5, 5.5), 'f-gold', when + 350), ink(round(-6, -5, 5.5), when + 350, 250), face(ink('M-6 -5v.6', when + 500, 60, 'ink dot')));
    const steps = Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${side * 34 * (1 - i / 8)}px,${i % 2 ? -2.5 : 0}px) rotate(${i % 2 ? 2 : 0}deg)` }));
    return at(x, y, play(group(man), steps, when, 2300, 'linear'), `scale(${size})`);
  };
  const block = (x, y, w, h, cls = 'f-stone') => { const d = `M${x} ${y}L${x + w - 0.6} ${y + 0.4}L${x + w} ${y + h - 0.4}L${x + 0.5} ${y + h}Z`; return { d, el: group(make('path', { d, class: cls }), make('path', { d, class: 'ink edge' })) }; };
  const appear = (el, when, long = 260) => play(el, [{ opacity: 0 }, { opacity: 1 }], when, long);

  return {
    // ---- the holidays of Israel ----
    rosh() {
      const honey = 'M31 48C35 37 46 38 51 40C58 37 70 38 73 48C74 54 70 57 67 51C65 47 62 51 62 57C62 66 55 66 55 57C54 51 50 50 48 54C46 60 40 60 40 53C39 49 35 56 32 53C31 51 31 50 31 48Z';
      const drip = play(about(make('path', { d: 'M69 30C71 34 68 38 69 45H64C65 38 62 35 63 31Z', class: 'f-honey' }), 66, 29), [{ transform: 'scaleY(0)' }, { transform: 'none' }], 1500, 700, 'ease-in');
      return [colour('M52 41C40 33 25 42 27 60C29 78 42 88 52 83C62 88 76 78 77 60C78 42 63 34 52 41Z', 'f-red', 600), ink('M52 41C40 33 25 42 27 60C29 78 42 88 52 83C62 88 76 78 77 60C78 42 63 34 52 41', 0, 800), ink('M52 41C51 34 47 30 43 28', 750, 180), drip,
        play(about(make('path', { d: honey, class: 'f-honey' }), 52, 40), [{ transform: 'scaleY(0)' }, { transform: 'none' }], 2150, 900), face(ink('M37 45C40 42 44 42 46 43', 3050, 150, 'ink glint')),
        colour(round(66, 24, 8), 'f-wood', 1200), ink(round(66, 24, 8), 1000, 300), face(ink('M59 21C64 24 69 22 73 19M59 26C64 29 70 27 74 24', 1250, 200)), ink('M73 19L108 2', 1150, 250)];
    },
    kippur() {
      const horn = 'M103 34C105 58 84 80 58 73C50 71 44 71 39 73L33 43C42 50 54 55 68 52C82 49 91 42 95 32Z';
      const wave = (r, when) => play(ink(`M${35 - r * 0.75} ${58 - r}C${33 - r * 1.35} ${58 - r * 0.4} ${33 - r * 1.35} ${58 + r * 0.4} ${35 - r * 0.75} ${58 + r}`, when, 260, 'ink ray'), [{ transform: 'translateX(9px)' }, { transform: 'none' }], when, 420);
      const all = group(colour(horn, 'f-horn', 650), ink(horn, 0, 950), face(ink('M45 53C48 58 48 64 46 70M56 56C59 61 59 67 57 72M69 54C73 59 74 65 72 72M82 49C87 53 90 57 90 62', 900, 500)), patch('M33 43C40 48 43 66 39 73C32 70 29 50 33 43Z', 'f-dark', 1200), ink('M33 43C40 48 43 66 39 73C32 70 29 50 33 43', 1150, 300));
      return [move(about(all, 99, 34), [0, -2.5, 0, -2.5, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 1700, 1600), ...[7, 12, 17].map((r, i) => wave(r, 1750 + i * 260)), note(10, 26, 2700), note(26, 18, 3050)];
    },
    sukkot() {
      const fruit = (x, long, cls, when, el) => swing(group(ink(`M${x} 42V${42 + long}`, when, 150), patch(el, cls, when + 200), ink(el, when + 150, 200)), x, 42, 16, when + 400, 1700);
      return [ground(), colour('M22 39H98V82H22Z', 'f-cloth', 700), ink('M22 82V38M98 82V37', 200, 400), ink('M18 39C45 36 75 37 103 38', 500, 300), patch('M45 82V45H75V82Z', 'f-dusk', 1000), ink('M45 82V44M75 82V44', 750, 300),
        ...Array.from({ length: 13 }, (_, i) => ink(`M${17 + i * 7} 39C${16 + i * 7 + (i % 3) * 2} 33 ${20 + i * 7} 28 ${22 + i * 7 - (i % 2) * 8} 25`, 900 + i * 45, 180, 'ink s-green')),
        fruit(53, 7, 'f-honey', 1700, round(53, 53, 4)), fruit(61, 13, 'f-red', 1850, round(61, 59, 4)), fruit(69, 6, 'f-purple', 2000, 'M69 48L73 53L69 59L65 53Z'), face(ink('M30 50C32 54 36 54 38 50M82 50C84 54 88 54 90 50', 1500, 300)), star(34, 66, 5, 2100), star(87, 66, 5, 2250)];
    },
    torah() {
      const mantle = 'M32 36C42 32 56 32 66 36L69 78C56 83 42 83 29 78Z';
      const scroll = group(colour(mantle, 'f-blue', 700), ink(`${mantle}`, 0, 800), ink('M40 33V22M58 33V22M39 82V90M59 82V90', 700, 300), patch(round(40, 19, 3), 'f-gold', 950), ink(round(40, 19, 3), 900, 150), patch(round(58, 19, 3), 'f-gold', 1000), ink(round(58, 19, 3), 950, 150), face(david(49, 55, 11, 1100)), ink('M31 72C44 76 56 76 68 72', 1600, 200));
      const flag = group(colour('M90 30C98 25 104 34 114 29V48C104 53 98 44 90 49Z', 'f-red', 1700), ink('M90 86V29C98 25 104 34 114 29V48C104 53 98 44 90 49', 1300, 500));
      return [move(about(scroll, 49, 88), [0, -7, 6, -7, 6, 0].map((a, i) => ({ transform: `translateY(${i % 2 ? -4 : 0}px) rotate(${a}deg)` })), 1900, 1900), move(about(flag, 90, 86), [0, 9, -7, 9, -7, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 1900, 1900), note(80, 22, 2900)];
    },
    sigd() {
      const parts = [['M60 24C42 24 24 34 17 54C24 48 32 48 37 54C40 40 48 28 60 24Z', 'f-red'], ['M60 24C48 28 40 40 37 54C44 47 54 47 60 54Z', 'f-honey'], ['M60 24V54C66 47 76 47 83 54C80 40 72 28 60 24Z', 'f-green'], ['M60 24C72 28 80 40 83 54C88 48 96 48 103 54C96 34 78 24 60 24Z', 'f-blue']];
      const top = group(...parts.map(([d, cls], i) => colour(d, cls, 900 + i * 120)), ...parts.map(([d], i) => ink(d, 700 + i * 140, 500)), ...Array.from({ length: 11 }, (_, i) => ink(`M${20 + i * 8} ${i % 2 ? 51 : 53}v6`, 1700 + i * 40, 90, 'ink ray')));
      return [ink('M60 24V82C60 91 49 91 49 83', 0, 600), ink('M60 24V17', 550, 100), play(about(top, 60, 24), [{ transform: 'scaleX(.12) scaleY(1.25)' }, { transform: 'scaleX(1.1) scaleY(.95)', offset: 0.75 }, { transform: 'none' }], 1300, 1000)];
    },
    hanukkah(lit = 8) {
      const X = [106, 95, 84, 73, 47, 36, 25, 14]; // from the right; each evening the new candle is lit first
      return [ink('M60 40V87M42 90C50 86 70 86 78 90', 0, 500), ...[13, 24, 35, 46].map((r, i) => ink(`M${60 - r} 47C${60 - r} ${50 + r * 0.95} ${60 + r} ${50 + r * 0.95} ${60 + r} 47`, 300 + i * 200, 450)), ...X.map((x, i) => ink(`M${x - 3} 47H${x + 3}`, 1100 + i * 30, 80)),
        ink('M55 40H65', 900, 100), patch('M58 40V28H62V40Z', 'f-blue', 1300), flame(60, 27, 0.62, 1600, 2300),
        ...X.slice(0, lit).map((x, i) => group(patch(`M${x - 2} 47V35H${x + 2}V47Z`, i % 2 ? 'f-honey' : 'f-pink', 1300 + i * 40), flame(x, 34, 0.55, 2000 + (lit - 1 - i) * 200, 1300)))];
    },
    tubishvat() {
      const bloom = (x, y, r, when) => pop(group(...[0, 1, 2, 3, 4].map((i) => { const a = i * Math.PI * 0.4 - 1.5; return group(make('path', { d: round(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.78, i), class: 'f-pink' }), make('path', { d: round(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.78, i), class: 'ink s-pink' })); }), make('path', { d: round(x, y, r * 0.5), class: 'f-red' })), x, y, when, 380);
      return [ground(), colour('M55 82C58 68 54 60 58 48L64 48C62 60 65 70 67 82Z', 'f-wood', 600), ink('M54 82C58 68 54 58 57 46M68 82C64 70 63 60 64 47', 200, 600), ink('M58 56C50 48 40 48 30 40M57 47C54 38 50 30 46 20M63 48C66 38 72 28 80 20M64 55C74 48 84 48 94 40M40 46C36 42 34 34 34 28M76 48C82 42 88 34 88 28', 600, 900),
        ...[[28, 39, 4.2], [46, 19, 4.6], [81, 19, 4.4], [95, 39, 4.4], [34, 26, 3.6], [89, 26, 3.6], [62, 28, 4.6], [44, 48, 3.8], [78, 47, 3.8], [54, 36, 3.6], [70, 37, 3.6]].map(([x, y, r], i) => bloom(x, y, r, 1500 + i * 150)), move(patch('M22 70C24 67 27 68 27 70C26 73 23 73 22 70Z', 'f-pink', 3000), [{ transform: 'translate(16px,-30px) rotate(0deg)' }, { transform: 'translate(-6px,-12px) rotate(160deg)' }, { transform: 'none' }], 3000, 900)];
    },
    purim() {
      const mask = 'M12 42C24 31 38 35 45 42C52 35 66 31 78 42C79 60 67 70 57 63C50 58 40 58 33 63C23 70 11 60 12 42Z', eye = (x, turn) => `M${x - 9} 48C${x - 5} ${44 - turn} ${x + 5} ${44 + turn} ${x + 9} 48C${x + 4} 55 ${x - 4} 55 ${x - 9} 48Z`;
      const rattle = group(colour('M92 40H114V52H92Z', 'f-honey', 1500), ink('M92 40H114V52H92Z', 1250, 400), face(ink('M92 46H114', 1600, 150)));
      return [colour(mask, 'f-purple', 650), ink(mask, 0, 900), patch(eye(28, 1), 'f-page', 900), face(ink(eye(28, 1), 850, 250)), patch(eye(62, -1), 'f-page', 1000), face(ink(eye(62, -1), 950, 250)), ink('M45 40C42 28 34 20 24 18C28 26 34 34 45 40M45 40C46 26 52 16 62 12C60 24 54 34 45 40', 1200, 500, 'ink s-red'), star(45, 50, 4, 1500),
        ink('M12 50C6 56 8 66 4 74M78 50C82 56 79 64 82 70', 1100, 300), ink('M94 92V38', 1100, 300), move(about(rattle, 94, 46), [0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: `scaleX(${i % 2 ? -1 : 1})` })), 1900, 1900), ...[[84, 30, 78, 25], [94, 26, 94, 19], [105, 30, 111, 24]].map(([a, b, c, d], i) => ink(`M${a} ${b}L${c} ${d}`, 2100 + i * 200, 160, 'ink ray'))];
    },
    pesach() {
      const bread = 'M12 40C28 36 44 38 62 35C64 50 63 64 66 78C48 80 34 80 16 83C14 68 15 54 12 40Z';
      const wine = play(about(make('path', { d: 'M80 44H106C105 56 100 61 93 61S81 56 80 44Z', class: 'f-wine' }), 93, 61), [{ transform: 'scaleY(0)' }, { transform: 'none' }], 1900, 1000);
      return [colour(bread, 'f-bread', 700), ink(bread, 0, 900), face(...Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => ink(`M${20 + c * 7.6 + r * 0.5} ${45 + r * 7.6 - c * 0.5}v1.4`, 900 + (r * 6 + c) * 28, 50, 'ink crumb'))).flat()),
        wine, ink('M79 34C78 54 84 62 93 62S108 54 107 34M79 34C86 31 100 31 107 34C100 37 86 37 79 34', 1000, 700), ink('M93 62V82M82 85C88 81 98 81 104 85', 1500, 300), face(ink('M85 50C86 54 88 56 90 57', 2800, 120, 'ink glint')), move(ink('M93 28V21M84 27L80 21M102 27L106 21', 3000, 300, 'ink ray'), [{ transform: 'translateY(4px)' }, { transform: 'none' }], 3000, 400)];
    },
    lag() {
      const log = (d, when) => group(colour(d, 'f-wood', when + 200), ink(d, when, 350));
      return [ground(), flame(44, 80, 1.5, 1100, 2700), flame(76, 80, 1.6, 1300, 2500), flame(60, 81, 2.7, 900, 2900), log('M30 88L84 72L87 78L33 94Z', 200), log('M34 72L88 88L85 94L31 78Z', 450), ...[[40, 34], [80, 30], [52, 20], [70, 14], [92, 44], [28, 46], [61, 8]].map(([x, y], i) => play(ink(`M${x} ${y}l1.5 -3`, 1700 + i * 240, 120, 'ink ray'), [{ transform: 'translateY(24px)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], 1700 + i * 240, 700))];
    },
    shavuot() {
      const basket = 'M22 56C44 60 76 60 98 56L89 86C72 90 48 90 31 86Z', wheat = (x, lean, when) => group(ink(`M${x} 56C${x + lean * 0.3} 40 ${x + lean} 30 ${x + lean} 16`, when, 350, 'ink s-honey'), ...[0, 1, 2, 3].map((i) => ink(`M${x + lean} ${34 - i * 5}l-4 -4M${x + lean} ${34 - i * 5}l4 -4`, when + 300 + i * 70, 90, 'ink s-honey')));
      return [wheat(30, -8, 900), wheat(38, -3, 1050), wheat(90, 7, 1200), pop(group(patch(round(58, 45, 12), 'f-red', 1500), ink(round(58, 45, 12), 1400, 350), ink('M58 34C58 30 60 27 63 26', 1650, 120)), 58, 56, 1400), pop(group(...[[74, 40], [82, 41], [78, 47], [86, 48], [71, 48], [79, 54]].map(([x, y], i) => group(patch(round(x, y, 4.4, i), 'f-purple', 1800 + i * 60), ink(round(x, y, 4.4, i), 1750 + i * 60, 180)))), 78, 56, 1750), pop(group(patch(round(43, 49, 9), 'f-honey', 2100), ink(round(43, 49, 9), 2050, 260)), 43, 56, 2050),
        colour(basket, 'f-wood', 600), ink(basket, 0, 800), face(ink('M27 66C48 70 74 70 94 66M29 76C48 80 74 80 91 76', 700, 400), ink('M42 59L46 88M60 60V89M78 59L74 88', 900, 400)), pop(group(patch('M60 58C52 50 46 56 52 61C46 66 52 71 60 63C68 71 74 66 68 61C74 56 68 50 60 58Z', 'f-pink', 2500), ink('M60 60C52 50 46 56 52 61C46 66 52 71 60 62C68 71 74 66 68 61C74 56 68 50 60 60', 2450, 350)), 60, 60, 2450)];
    },
    // ---- days of the state ----
    vote() { // kept for the next elections: add their day to DRAWINGS in year.js
      const slip = group(make('path', { d: 'M46 6H74V40H46Z', class: 'f-blue' }), make('path', { d: 'M46 6H74V40H46ZM46 6L60 20L74 6', class: 'ink' }));
      const hidden = 'slot-of-the-box';
      return [make('defs', {}, make('clipPath', { id: hidden }, make('path', { d: 'M0 -60H120V46H0Z' }))), colour('M24 54L35 42H85L96 54Z', 'f-page', 500), ink('M24 54L35 42H85L96 54Z', 300, 400), ink('M44 47.500H76', 700, 150), make('g', { 'clip-path': `url(#${hidden})` }, play(slip, [{ transform: 'translateY(-26px)', opacity: 0 }, { transform: 'translateY(-10px)', opacity: 1, offset: 0.35 }, { transform: 'translateY(-6px)', offset: 0.5 }, { transform: 'translateY(27px)', opacity: 1 }], 1200, 2000)),
        colour('M24 54H96V90H24Z', 'f-page', 400), ink('M24 54H96V90H24Z', 0, 700), david(60, 72, 11, 900, 'ink s-blue'), ink('M100 34L105 40L115 24', 3200, 300, 'ink s-green')];
    },
    independence() {
      const cloth = 'M26 22C44 13 60 31 84 22V58C60 67 44 49 26 58Z';
      const flag = group(colour(cloth, 'f-white', 600), ink(cloth, 300, 800), ink('M26 29C44 20 60 38 84 29M26 51C44 42 60 60 84 51', 1000, 500, 'ink s-blue wide'), david(55, 40, 7.5, 1400, 'ink s-blue'));
      return [ink('M26 92V17', 0, 400), move(about(flag, 26, 40), [0, 3, -2, 3, -2, 0].map((a) => ({ transform: `skewY(${a}deg)` })), 1900, 2300), burst(102, 18, 13, 2100, 'ray', 10), burst(100, 62, 11, 2600, 's-red', 9), burst(60, 82, 9, 3100, 's-blue', 9)];
    },
    jerusalem() {
      const wall = 'M4 84V56H10V61H16V56H22V61H28V56H34V34H31V27H37V31H42V27H48V31H53V27H59V34H56V56H62V61H68V56H74V61H80V56H86V61H92V56H98V61H104V56H116V84Z';
      return [play(group(colour(round(86, 40, 13), 'sun', 900), ink(round(86, 40, 13), 600, 500)), [{ transform: 'translateY(22px)' }, { transform: 'none' }], 700, 1500), colour(wall, 'f-stone', 900), ink(wall, 0, 1700), patch('M60 84V74C60 66 74 66 74 74V84Z', 'f-dark', 1900), face(ink('M60 84V74C60 66 74 66 74 74V84', 1700, 350), ink('M43 40V46M47 40V46M10 70H20M26 76H38M22 66H30M84 70H94M98 77H108M46 62H53M88 78H92M40 56H48', 1900, 600)), ink('M45 27V14C50 11 53 17 58 14V20C53 23 50 17 45 20', 2300, 400, 'ink s-blue')];
    },
    // ---- holidays of others ----
    christmas() {
      const tree = 'M60 14L76 36L68 35L86 58L76 57L96 82H24L44 57L34 58L52 35L44 36Z';
      return [colour(tree, 'f-green', 700), ink(tree, 0, 1100), ink('M54 82V91H66V82', 1000, 200), face(ink('M48 45C56 50 66 49 73 43M40 68C54 74 70 72 82 64', 1300, 500, 'ink s-honey')), ...[[56, 32, 'f-red'], [66, 45, 'f-blue'], [50, 55, 'f-honey'], [70, 60, 'f-red'], [40, 74, 'f-blue'], [58, 71, 'f-red'], [78, 74, 'f-honey']].map(([x, y, cls], i) => pop(group(make('path', { d: round(x, y, 3.2, i), class: cls }), make('path', { d: round(x, y, 3.2, i), class: 'ink edge' })), x, y, 1800 + i * 170)), star(60, 10, 9, 3100), rays(60, 10, 11, 8, 3300)];
    },
    newyear() {
      const bits = [[12, 70, 'f-red'], [26, 86, 'f-blue'], [40, 74, 'f-honey'], [54, 90, 'f-green'], [68, 76, 'f-pink'], [82, 88, 'f-red'], [96, 74, 'f-blue'], [108, 86, 'f-honey'], [20, 52, 'f-green'], [100, 56, 'f-pink'], [60, 62, 'f-blue']];
      return [ink('M34 80C34 66 33 58 32 48', 0, 300, 'ink thin'), burst(32, 30, 18, 350, 'ray', 11), ink('M86 82C88 66 87 56 88 44', 500, 300, 'ink thin'), burst(88, 26, 17, 850, 's-red', 11), ink('M60 84C61 60 59 40 60 28', 1000, 300, 'ink thin'), burst(60, 13, 14, 1350, 's-blue', 10),
        ...bits.map(([x, y, cls], i) => play(make('path', { d: i % 2 ? `M${x} ${y}l5 -2l1.5 3.500l-5 2z` : round(x, y, 2.4, i), class: cls }), [{ transform: `translate(${(i % 3) * 5 - 5}px,-52px)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }], 1500 + i * 120, 1300, 'ease-out'))];
    },
    ramadan() {
      const lamp = group(ink('M84 4V22', 800, 200), colour('M73 38C75 30 80 26 84 24C88 26 93 30 95 38Z', 'f-honey', 1300), ink('M73 38C75 30 80 26 84 24C88 26 93 30 95 38Z', 1000, 400), patch('M74 40H94L98 58L91 74H77L70 58Z', 'f-sun', 1800), ink('M74 40H94L98 58L91 74H77L70 58Z', 1300, 500), face(ink('M81 40L78 58L81 74M87 40L90 58L87 74M70 58H98', 1700, 400)), ink('M77 74L74 80H94L91 74', 1900, 200));
      return [crescent(36, 46, 1.05, 0), swing(lamp, 84, 4, 9, 2100, 2200), star(60, 22, 5, 2300), star(18, 82, 4.5, 2600), star(58, 78, 4, 2900)];
    },
    fitr() {
      const cookie = (x, y, when) => pop(group(make('path', { d: `M${x - 12} ${y + 8}C${x - 13} ${y - 8} ${x + 13} ${y - 8} ${x + 12} ${y + 8}Z`, class: 'f-bread' }), make('path', { d: `M${x - 12} ${y + 8}C${x - 13} ${y - 8} ${x + 13} ${y - 8} ${x + 12} ${y + 8}Z`, class: 'ink edge' }), make('path', { d: `M${x} ${y - 3}V${y + 6}M${x - 6} ${y - 1}L${x - 4} ${y + 6}M${x + 6} ${y - 1}L${x + 4} ${y + 6}`, class: 'ink edge' })), x, y + 8, when);
      return [crescent(34, 32, 0.8, 0), star(62, 18, 5, 900), star(84, 32, 6, 1150), star(100, 14, 4, 1400), cookie(66, 58, 2000), cookie(46, 72, 1600), cookie(84, 72, 1750), colour('M18 81H112C106 91 26 91 18 81Z', 'f-blue', 1100), ink('M16 81C44 79 86 79 114 81C106 92 26 92 16 81', 900, 600), ...[0, 1, 2].map((i) => play(ink(`M${54 + i * 11} 46C${51 + i * 11} 42 ${57 + i * 11} 39 ${54 + i * 11} 34`, 2500 + i * 200, 350, 'ink soft'), [{ transform: 'translateY(6px)' }, { transform: 'none' }], 2500 + i * 200, 600))];
    },
    shuaib() {
      const p = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 5; return `${(60 + Math.cos(a) * r).toFixed(1)} ${(52 + Math.sin(a) * r).toFixed(1)}`; };
      return [...['f-green', 'f-red', 'f-sun', 'f-blue', 'f-white'].map((cls, i) => { const d = `M60 52L${p(i * 2 - 1, 17)}L${p(i * 2, 42)}L${p(i * 2 + 1, 17)}Z`; return group(pop(make('path', { d, class: cls }), 60, 52, 300 + i * 450, 500), ink(d, 200 + i * 450, 450)); }), rays(60, 52, 45, 10, 2700)];
    },
    easter() {
      const egg = (x, y, cls, lines, when) => pop(group(make('path', { d: `M${x} ${y - 20}C${x + 11} ${y - 20} ${x + 16} ${y - 4} ${x + 15} ${y + 5}C${x + 13} ${y + 18} ${x - 13} ${y + 18} ${x - 15} ${y + 5}C${x - 16} ${y - 4} ${x - 11} ${y - 20} ${x} ${y - 20}Z`, class: cls }), ink(`M${x} ${y - 20}C${x + 11} ${y - 20} ${x + 16} ${y - 4} ${x + 15} ${y + 5}C${x + 13} ${y + 18} ${x - 13} ${y + 18} ${x - 15} ${y + 5}C${x - 16} ${y - 4} ${x - 11} ${y - 20} ${x} ${y - 20}`, when, 500), face(ink(lines, when + 500, 500))), x, y + 16, when, 500);
      return [egg(60, 52, 'f-honey', 'M45 50L50 45L55 50L60 45L65 50L70 45L75 50M46 59C54 63 66 63 74 59', 0), egg(32, 66, 'f-pink', 'M18 62C26 66 38 66 46 62M18 71C26 75 38 75 46 71M32 52v1M26 55v1M38 55v1', 600), egg(88, 66, 'f-blue', 'M82 58v1.500M92 56v1.500M88 65v1.500M80 69v1.500M96 68v1.500M88 75v1.5', 1200), ...Array.from({ length: 17 }, (_, i) => ink(`M${10 + i * 6.3} 88C${10 + i * 6.3} 82 ${8 + i * 6.3 + (i % 3) * 2} 78 ${7 + i * 6.3 + (i % 3) * 3} 75`, 1900 + i * 45, 160, 'ink s-green'))];
    },
    adha() {
      const wool = 'M34 56C28 50 34 41 42 43C44 35 56 34 60 40C66 34 78 36 79 44C88 44 91 55 84 60C87 68 78 75 70 71C64 77 52 77 48 71C39 75 30 66 34 56Z', head = 'M84 46C88 40 98 41 100 48C101 56 97 62 92 62C86 62 82 54 84 46Z';
      const top = group(patch(head, 'f-dark', 1500), ink(head, 1200, 350), make('path', { d: 'M90 50v1.500M96 50v1.5', class: 'ink glint' }), ink('M85 46C80 43 78 46 79 49M99 45C104 42 107 45 105 49', 1450, 200));
      return [ground(), crescent(24, 24, 0.55, 1900), star(48, 14, 4, 2500), ink('M44 72V83M54 74V83M66 74V83M76 71V83', 900, 400), colour(wool, 'f-white', 600), ink(wool, 0, 1000), ink('M46 54C49 51 53 53 52 57M62 50C65 47 69 49 68 53M58 64C61 61 65 63 64 67', 1000, 400), move(about(top, 86, 56), [0, 8, 0, 8, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 2500, 1400), ink('M96 82C95 78 97 75 96 72M101 82C102 78 100 76 102 73', 2000, 250, 'ink s-green')];
    },
    // ---- days of remembrance: quiet, and nothing in them jumps ----
    october() {
      // The flame of the candle rises into a great fire. As it dies down the date is left standing, still burning from the wick,
      // and only then small flames come out above it. Three layers, all the red first and all the yellow last, melt into one fire.
      // Appearing and flickering are movements of two different elements: on one, the second would undo the first.
      const lines = [['M60 60C59 50 42 55 36 41', 2.6], ['M60 60C59 53 53 51 52.5 41', 2.4], ['M60 60C61 52 69 52 70 41', 2.6], ['M60 60C66 49 88 56 92 42', 2.6],
        ['M36 42C37 32 43 24 48 14C41 16 34 13 26 15', 5.5], ['M52.5 40.5V38', 6.5], ['M70 42C69 32 71 22 70 13C67 17 65 19 61 21', 5.5], ['M92 42C84 42 81 35 81 28C81 20 84 13 92 13C100 13 103 20 103 28C103 35 100 42 92 42', 5.5]];
      const tongues = [[27, 15, 0.42], [35, 14, 0.5], [46, 14, 0.62], [42, 27, 0.36], [52.5, 38, 0.3], [62, 21, 0.36], [70, 14, 0.6], [70, 30, 0.3], [82, 23, 0.4], [86, 16, 0.4], [92, 13, 0.62], [98, 15, 0.44], [102, 22, 0.44]];
      const date = (cls, thick) => group(...lines.map(([d, w]) => { const el = make('path', { d, class: `ink ${cls}` }); el.style.strokeWidth = thick(w); return el; }));
      const above = (cls, fill, size) => group(...tongues.map(([x, y, r], i) => { const when = 3500 + i * 45;
        return at(x, y, move(about(group(pop(group(make('path', { d: FLAME, class: `${fill}${size ? '' : ` ink ${cls} around`}`, ...(size ? { transform: `translate(0 -1) scale(${size})` } : {}) })), 0, 0, when)), 0, 0), [0, 9, -8, 6, -5, 0].map((a, k) => ({ transform: `rotate(${i % 2 ? a : -a}deg) scaleY(${1 + 0.16 * Math.sin(k * 2 + i)})` })), when + 420, 1600, 'linear'), `scale(${r})`); }));
      const reveal = (el) => play(about(el, 60, 60), [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(.8)', opacity: 1, offset: 0.45 }, { transform: 'none', opacity: 1 }], 2550, 850);
      const great = move(about(group(flame(60, 62, 0.8, 700, 4000)), 60, 62), [[1, 1, 0], [2.4, 1.7, 0.25], [4.6, 3, 0.45], [4.3, 3.25, 0.55], [4.7, 3.05, 0.65], [1, 1, 1]].map(([x, y, offset]) => ({ transform: `scale(${x},${y})`, offset })), 1000, 2400);
      return [candle(60, 62), reveal(date('s-fire', (w) => w + 2.6)), above('s-fire', 'f-ember', 0), reveal(date('s-flame', (w) => w)), above('', 'f-fire', 0.92), reveal(date('s-core', (w) => w * 0.36)), above('', 'f-sun', 0.5), great];
    },
    rabin() {
      return [ink('M39 41C38 52 39 61 43 68C47 76 54 81 61 81C68 81 75 76 79 68C83 61 84 52 83 41', 0, 1000),
        ink('M39 44C35 36 36 26 43 20C46 13 57 9 66 11C76 11 85 18 86 27C88 34 86 40 83 45', 900, 800), ink('M39 43C43 39 44 34 44 30C52 31 62 28 69 23C73 28 79 31 80 35C80 39 81 42 83 44', 1650, 550), ink('M46 23C52 16 62 14 71 17M44 28C50 25 58 24 64 20', 2150, 400),
        ink('M39 46C34 44 33 51 35 55C36 59 39 60 41 59M83 46C88 44 89 51 87 55C86 59 83 60 81 59', 2300, 400), ink('M45 44C48 41 53 41 57 43M65 43C69 41 74 41 77 44', 2600, 350, 'ink wide'),
        ink('M46 50C49 47 54 47 57 50M65 50C68 47 73 47 76 50', 2850, 300), ink('M52 50.500v.8M70.5 50.500v.8', 3050, 100, 'ink dot'), ink('M48 53C50 54.5 54 54.5 56 53M66 53C68 54.5 72 54.5 74 53', 3100, 250, 'ink fine'),
        ink('M59 48C59 54 56 58 56 61C57 64 60 63 61 64C63 63 66 64 66 61C66 59 65 58 64 56', 3150, 350), ink('M52 61C50 64 49 66 49 69M70 61C72 64 73 66 73 69', 3350, 250, 'ink fine'), ink('M54 70C58 69 65 69 69 70C70 69.5 70.5 69 71 68.5', 3500, 300), ink('M58 74C60 75 63 75 65 74', 3600, 200, 'ink fine'),
        ink('M48 75V81L61 93L74 81V75', 3700, 400), ink('M48 81C36 85 21 87 16 100M74 81C86 85 101 87 106 100', 3950, 500), ink('M58 90L61 93L64 90M61 93L57 97L60 104M61 93L65 97L62 104M48 81L42 91L49 102M74 81L80 91L73 102', 4300, 450)];
    },
    shoah() {
      const r = 38, p = (i, far) => { const a = -Math.PI / 2 + i * Math.PI / 6; return [60 + Math.cos(a) * far, 50 + Math.sin(a) * far]; }, edge = (far) => `M${Array.from({ length: 12 }, (_, i) => p(i, i % 2 ? far * 0.577 : far).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
      const stitches = Array.from({ length: 12 }, (_, i) => { const [a, b] = [p(i, (i % 2 ? r * 0.577 : r) * 0.99), p((i + 1) % 12, (i % 2 ? r : r * 0.577) * 0.99)]; return [0.3, 0.72].map((t, k) => { const [x, y] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; return ink(`M${(x - Math.cos(n) * 3).toFixed(1)} ${(y - Math.sin(n) * 3).toFixed(1)}L${(x + Math.cos(n) * 3).toFixed(1)} ${(y + Math.sin(n) * 3).toFixed(1)}`, 2300 + (i * 2 + k) * 60, 120); }); }).flat();
      return [colour(edge(r), 'f-patch', 1300), face(ink(triangle(60, 50, r * 0.8, true), 1500, 700), ink(triangle(60, 50, r * 0.8, false), 1900, 700)), ink(edge(r), 0, 1700), ...stitches];
    },
    fallen() {
      // The beret lies on the ground beside the candle.
      const hat = 'M45 86C42 71 55 61 76 60C99 59 118 69 116 81C115 89 106 91 99 89C84 93 61 94 49 91.5C46 91 45.5 89 45 86Z';
      return [ink('M4 93C34 91 80 94 117 92', 0, 600), candle(20, 56, 150), flame(20, 55, 0.8, 1150, 3600), ink('M48 90L39 91.5M49 91L42 95.5', 2100, 200), colour(hat, 'f-beret', 1800), ink(hat, 1300, 1000),
        face(ink('M46 84.5C62 89 84 87.5 101 81', 2100, 350), ink('M70 66C82 63 97 66 106 73', 2200, 300, 'ink fine'))];
    },
    // ---- the fasts: longer, and their name is written after them ----
    tevet() {
      const wall = 'M30 72V38H36V43H42V38H48V43H54V38H60V43H66V38H72V43H78V38H84V43H90V38H92V72C76 78 46 78 30 72Z';
      const city = group(ink('M44 38V28L51 22L58 28V38M66 38V26H78V38M70 26C70 20 76 20 76 26', 900, 700), patch('M44 38V28L51 22L58 28V38Z', 'f-page', 1300), patch('M66 38V26H78V38Z', 'f-page', 1400), colour(wall, 'f-stone', 700), ink(wall, 0, 1200), patch('M54 75V62C54 54 68 54 68 62V75Z', 'f-wood', 1400), face(ink('M54 75V62C54 54 68 54 68 62V75M61 56V76', 1200, 400), ink('M35 52H43M46 60H51M36 66H45M74 52H84M73 62H80M82 68H88M47 48H54', 1500, 500)));
      return [make('g', { transform: 'translate(8.5 -12) scale(.86)' }, city),
        soldier(9, 58, 0.62, -1, 1900), soldier(111, 58, 0.62, 1, 2050), soldier(17, 82, 0.74, -1, 2300), soldier(101, 82, 0.74, 1, 2450), soldier(39, 88, 0.78, -1, 2700), soldier(79, 88, 0.78, 1, 2850), soldier(59, 90, 0.8, -1, 3100)];
    },
    esther() {
      const sheet = group(make('path', { d: 'M22 28C48 25 74 31 98 28V74C74 77 48 71 22 74Z', class: 'f-parchment' }), make('path', { d: 'M22 28C48 25 74 31 98 28M98 74C74 77 48 71 22 74', class: 'ink' }));
      const rod = (x, when) => group(patch(`M${x - 4} 22H${x + 4}V80H${x - 4}Z`, 'f-wood', when + 200), ink(`M${x - 4} 22H${x + 4}V80H${x - 4}Z`, when, 400), patch(round(x, 17, 4), 'f-gold', when + 400), ink(round(x, 17, 4), when + 300, 200), ink(`M${x} 80V90M${x - 4} 90H${x + 4}`, when + 400, 200));
      const lines = [35, 42, 49, 56, 63].flatMap((y, r) => [0, 1].map((c) => { const x = 91 - c * 33; return ink(`M${x} ${y}${Array.from({ length: r === 4 && c ? 4 : 7 }, (_, i) => `q-1 ${i % 2 ? -2.6 : 2.6} -2 0t-2 0`).join('')}`, 2300 + c * 1500 + r * 280, 260, 'ink fine'); }));
      return [play(about(sheet, 98, 50), [{ transform: 'scaleX(0)' }, { transform: 'none' }], 700, 1700), rod(98, 0), play(rod(22, 300), [{ transform: 'translateX(68px)' }, { transform: 'none' }], 700, 1700), face(...lines), pop(group(patch('M53 6L57 13L62 5L67 13L71 6L69 18H55Z', 'f-gold', 5400), ink('M53 6L57 13L62 5L67 13L71 6L69 18H55Z', 5300, 400)), 62, 18, 5300)];
    },
    tammuz() {
      const out = [];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
        const x = 2 + c * 15 - (r % 2) * 7, y = 32 + r * 10.2, w = 14.6, wide = Math.abs(x + 7 - 60), broken = wide < 26 - r * 3.2, { el } = block(x, y, w, 9.8);
        appear(el, 100 + (4 - r) * 260 + c * 45);
        const side = x + 7 < 60 ? -1 : 1, far = 10 + ((c * 7 + r * 5) % 11), down = 84 - y - (c + r) % 3 * 4;
        out.push(broken ? play(about(group(el), x + 7, y + 5), [{ transform: 'none' }, { transform: `translate(${side * 3}px,-3px) rotate(${side * 9}deg)`, offset: 0.2 }, { transform: `translate(${side * far}px,${down}px) rotate(${side * (50 + far * 9)}deg) scale(.82)` }], 3000 + r * 130 + ((c * 3) % 4) * 90, 1200, 'cubic-bezier(.5,0,.8,.6)') : el);
      }
      const crack = play(group(face(ink('M61 32L55 43L64 52L57 62L63 74L59 83', 1900, 700, 'ink wide'), ink('M55 43L46 46M64 52L74 49M57 62L49 67', 2400, 400))), [{ opacity: 1 }, { opacity: 0 }], 3050, 250);
      return [...[8, 38, 68, 98].map((x, i) => { const el = appear(block(x, 25, 11, 7).el, 1400 + i * 90), side = i < 2 ? -1 : 1;
        return i % 3 ? play(about(group(el), x + 5, 28), [{ transform: 'none' }, { transform: `translate(${side * 16}px,59px) rotate(${side * 200}deg)` }], 3000, 1250, 'cubic-bezier(.5,0,.8,.6)') : el; }), ground(0), crack, ...out, ...[[30, 74], [88, 72], [60, 60], [46, 84], [76, 86]].map(([x, y], i) => play(ink(`M${x - 6} ${y}C${x - 8} ${y - 6} ${x} ${y - 8} ${x + 1} ${y - 4}C${x + 6} ${y - 7} ${x + 9} ${y - 1} ${x + 5} ${y + 1}`, 4300 + i * 130, 350, 'ink soft'), [{ transform: 'scale(.6)' }, { transform: 'none' }], 4300 + i * 130, 700))];
    },
    av() { // Jerusalem on fire: the Temple, the houses around it and the wall
      let wall = 'M4 90V66'; for (let x = 4; x < 116; x += 14) wall += `H${x + 7}V70H${x + 14}V${x + 14 < 116 ? 66 : 90}`; wall += 'Z';
      const temple = 'M42 68V32H47V27H53V32H57V27H63V32H67V27H73V32H78V68Z', house = (d, dome, when) => group(colour(d, 'f-stone', when + 300), ink(d, when, 450), dome ? group(patch(dome, 'f-stone2', when + 400), ink(dome, when + 300, 250)) : '');
      const smoke = (x, y, when) => play(ink(`M${x} ${y}C${x - 6} ${y - 6} ${x + 6} ${y - 10} ${x} ${y - 17}`, when, 500, 'ink soft'), [{ transform: 'translateY(8px)' }, { transform: 'none' }], when, 1200);
      return [play(make('path', { d: round(60, 46, 46), class: 'f-glow' }), [{ opacity: 0 }, { opacity: 1 }], 2700, 2200), flame(34, 58, 2.1, 3000, 3200), flame(87, 58, 2.2, 3150, 3100), flame(60, 50, 2.1, 3400, 2900), flame(12, 58, 1.2, 3500, 2700), flame(108, 54, 1.2, 3600, 2600),
        house('M6 70V53H24V70Z', 'M8 53C8 43 22 43 22 53Z', 700), house('M24 70V47H42V70Z', '', 850), house('M78 70V50H96V70Z', 'M80 50C80 40 94 40 94 50Z', 1000), house('M96 70V41H99V37H103V41H107V37H111V41H114V70Z', '', 1150),
        colour(temple, 'f-page', 1500), ink(temple, 1000, 900), patch('M43.5 34.5H76.5V38.5H43.5Z', 'f-gold', 1700), patch('M54 68V52C54 46 66 46 66 52V68Z', 'f-dark', 1900),
        face(ink('M42 39.5H78M48 40V68M72 40V68M54 68V52C54 46 66 46 66 52V68', 1700, 500), ink('M12 59V63M18 59V63M30 54V58M36 54V58M84 57V61M90 57V61M105 48V54', 1900, 400)),
        colour(wall, 'f-stone', 700), ink(wall, 0, 1400), patch('M53 90V81C53 74 67 74 67 81V90Z', 'f-dark', 1300), face(ink('M53 90V81C53 74 67 74 67 81V90', 1200, 300), ink('M12 77H20M27 83H36M41 76H48M74 80H82M88 75H96M99 84H108M14 85H19', 1400, 500)),
        flame(50, 29, 0.8, 3700, 2500), flame(70, 29, 0.95, 3800, 2400), flame(32, 48, 0.8, 3900, 2300), flame(105, 39, 0.75, 4000, 2200), flame(22, 68, 0.95, 4100, 2100), flame(96, 68, 1.05, 4200, 2000), flame(60, 90, 0.95, 4000, 2200), flame(8, 91, 0.9, 4300, 1900), flame(112, 91, 1, 4400, 1800), flame(38, 91, 0.7, 4500, 1700), flame(82, 91, 0.75, 4600, 1600),
        smoke(24, 16, 4600), smoke(98, 14, 4800), ink('M2 91C40 89 80 90 118 91', 0, 600)];
    },
    // ---- the semesters ----
    start() {
      const bag = 'M22 44C22 20 68 20 68 44V80C68 87 22 87 22 80Z', pencil = 'M86 62L98 20L106 22L94 64L87 70Z';
      const pen = group(patch(pencil, 'f-sun', 1700), ink(pencil, 1300, 500), patch('M98 20L100 13L108 15L106 22Z', 'f-pink', 1800), ink('M98 20L100 13L108 15L106 22M86 62L94 64', 1700, 250));
      return [colour(bag, 'f-blue', 700), ink(bag, 0, 900), ink('M36 26C36 14 54 14 54 26', 750, 250), face(ink('M30 58C38 55 52 55 60 58V78C50 81 40 81 30 78ZM30 65C40 68 50 68 60 65M45 66V72', 900, 600), ink('M31 40C38 37 52 37 59 40', 1300, 200)), ink('M22 52C15 54 14 70 21 76M68 52C75 54 76 70 69 76', 1100, 300), move(pen, [{ transform: 'translate(-12px,14px)' }, { transform: 'translate(-7px,12px)' }, { transform: 'translate(-2px,15px)' }, { transform: 'translate(4px,12px)' }, { transform: 'translate(10px,14px)' }], 2300, 1100, 'linear'), ink('M76 85C79 81 81 88 84 84S89 88 92 84S97 87 99 84', 2300, 1100, 'ink tune')];
    },
    exams() {
      const paper = 'M14 14C30 12 44 14 60 12C61 38 60 62 62 86C46 88 30 86 15 88C16 62 13 40 14 14Z', cup = 'M76 54H104C104 70 102 80 98 85H82C78 80 76 70 76 54Z';
      return [colour(paper, 'f-page', 600), ink(paper, 0, 900), face(ink('M22 25H40', 900, 150, 'ink wide'), ...[36, 45, 54, 63, 72].map((y, i) => ink(`M30 ${y}C38 ${y - 1} 46 ${y + 1} 53 ${y}`, 1100 + i * 130, 170, 'ink fine')), ...[36, 45, 54, 63, 72].map((y, i) => ink(round(23, y, 2.2, i), 1100 + i * 130, 120, 'ink fine'))), ...[36, 54, 63].map((y, i) => ink(`M20 ${y}L23 ${y + 3}L28 ${y - 4}`, 2600 + i * 300, 200, 'ink s-green')),
        colour(cup, 'f-wood', 1500), ink(cup, 1200, 500), ink('M104 60C113 58 113 73 102 74', 1600, 200), ...[0, 1, 2].map((i) => play(ink(`M${83 + i * 7} 48C${79 + i * 7} 42 ${87 + i * 7} 38 ${83 + i * 7} 31`, 2000 + i * 200, 400, 'ink soft'), [{ transform: 'translateY(7px)' }, { transform: 'none' }], 2000 + i * 200, 900)), ink('M70 88C84 86 100 87 114 88', 1500, 250)];
    },
    end() {
      const page = 'M44 20H90V84H44Z', cover = group(make('path', { d: page, class: 'f-green' }), make('path', { d: page, class: 'ink' }), make('path', { d: 'M54 34H80V48H54Z', class: 'f-page' }), make('path', { d: 'M54 34H80V48H54ZM59 41H75', class: 'ink edge' }));
      return [colour(page, 'f-page', 400), ink(page, 0, 700), face(...[30, 38, 46, 54, 62].map((y, i) => ink(`M52 ${y}C62 ${y - 1} 72 ${y + 1} 82 ${y}`, 500 + i * 120, 160, 'ink fine'))), play(about(cover, 44, 52), [{ transform: 'scaleX(-.86)', opacity: 0 }, { transform: 'scaleX(-.86)', opacity: 1, offset: 0.2 }, { transform: 'scaleX(-.8)', offset: 0.45 }, { transform: 'scaleX(1)', opacity: 1 }], 900, 1900), ...[28, 40, 52, 64, 76].map((y, i) => ink(`M48 ${y}C40 ${y - 5} 38 ${y + 3} 45 ${y + 2}`, 300 + i * 80, 140)), ...[[100, 30, 108, 25], [102, 46, 112, 45], [100, 62, 108, 66]].map(([a, b, c, d], i) => ink(`M${a} ${b}L${c} ${d}`, 2800 + i * 90, 150, 'ink ray')), ink('M60 66L66 72L78 58', 2900, 350, 'ink face wide')];
    },
    rest() {
      const palm = (x, side, when) => group(ink(`M${x} 84C${x + side * 3} 66 ${x + side * 2} 50 ${x - side * 2} 34`, when, 450, 'ink s-wood wide'), ...[[-15, 6], [-13, -7], [0, -14], [13, -8], [15, 5]].map(([dx, dy], i) => ink(`M${x - side * 2} 34C${x - side * 2 + dx * 0.4} ${34 + dy - 5} ${x - side * 2 + dx * 0.8} ${34 + dy - 3} ${x - side * 2 + dx} ${34 + dy + 3}`, when + 400 + i * 70, 200, 'ink s-green wide')));
      const bed = 'M24 52C38 78 82 78 96 52C84 66 36 66 24 52Z';
      const net = group(colour(bed, 'f-red', 1600), ink('M20 50L24 52C38 78 82 78 96 52L100 50M24 52C36 66 84 66 96 52', 1200, 600), patch(round(42, 58, 5), 'f-skin', 2000), ink(round(42, 58, 5), 1900, 250), ink('M47 61C56 65 68 65 78 61', 2000, 250), face(ink('M38 57H46', 2200, 120, 'ink wide')));
      return [colour(round(60, 22, 11), 'sun', 700), ink(round(60, 22, 11), 500, 400), rays(60, 22, 14, 9, 900), ground(), palm(18, 1, 200), palm(102, -1, 350), move(about(net, 60, 40), [0, 5, -5, 4, -4, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 2400, 2300)];
    },
    // ---- the campus ----
    race() {
      const shoe = 'M26 44C32 48 38 47 42 42L50 40C56 52 66 58 80 60C94 62 102 66 102 76H26C22 66 22 54 26 44Z';
      const all = group(colour(shoe, 'f-red', 700), ink(shoe, 0, 1000), patch('M24 76H103C103 84 98 84 92 84H34C27 84 24 82 24 76Z', 'f-white', 1100), ink('M24 76H103C103 84 98 84 92 84H34C27 84 24 82 24 76Z', 900, 400), face(ink('M54 50L62 45M60 54L68 49M67 57L74 52', 1300, 350), ink('M32 66C44 70 56 60 70 70', 1500, 300, 'ink glint wide')));
      return [move(about(all, 100, 84), [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(9deg)' }, { transform: 'none' }, { transform: 'translateY(-9px) rotate(9deg)' }, { transform: 'none' }, { transform: 'translateY(-9px) rotate(9deg)' }, { transform: 'none' }], 1900, 2000), ...[[2, 50, 16], [6, 62, 14], [0, 74, 17]].map(([x, y, w], i) => ink(`M${x + w} ${y}H${x}`, 2000 + i * 220, 220, 'ink ray')), ink('M4 90C40 88 80 89 118 90', 300, 500)];
    },
    student() {
      const beam = (d, when, wide) => move(about(play(make('path', { d, class: 'f-beam' }), [{ opacity: 0 }, { opacity: 1 }], when, 400), wide, 4), [0, 9, -7, 5, 0].map((a) => ({ transform: `rotate(${a}deg)` })), when + 300, 2200);
      return [group(beam('M20 4L36 82H66Z', 1500, 20)), group(beam('M100 4L54 82H84Z', 1700, 100)), ink('M12 2L28 2L24 10H16ZM92 2H108L104 10H96Z', 1200, 400), colour('M8 82H112V92H8Z', 'f-wood', 500), ink('M8 82H112V92H8Z', 0, 600), ink('M60 82V46M50 82H70', 500, 300), patch('M54 28C54 20 66 20 66 28V38C66 46 54 46 54 38Z', 'f-grey', 1000), ink('M54 28C54 20 66 20 66 28V38C66 46 54 46 54 38Z', 750, 400), face(ink('M55 29H65M55 34H65', 1100, 150)), ink('M49 34C49 53 71 53 71 34', 1100, 250), note(34, 44, 2300), note(88, 38, 2700), note(24, 66, 3100), star(94, 62, 5, 3300)];
    },
  };
};
