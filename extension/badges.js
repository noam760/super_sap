// The tiny drawings beside the names of the credits: a cap for the degree, an exclamation mark for what is
// compulsory, a globe, a running shoe, a price tag of 0$, and one for each faculty beside its electives.
// They are made with the pen of doodles.js, on a page of 48 by 40 (or 62 by 40), and play once.
globalThis.CrackPieBadges = ({ make, group, face, play: enter, run, ink, about, round, calm }) => {
  // Whoever asked for less motion sees the end of every movement from the start.
  const settle = (el, { offset, ...end }) => { if (calm()) Object.assign(el.style, end); return el; };
  const play = (el, frames, ...timing) => settle(enter(el, frames, ...timing), frames.at(-1));
  const move = (el, frames, delay, duration, more) => { if (!calm()) run(el, frames, { delay, duration, easing: 'ease-in-out', fill: 'both', ...more }); return settle(el, frames.at(-1)); };
  const wax = (d, cls, when = 600) => play(make('path', { d, class: cls, transform: 'translate(.8 .8)' }), [{ opacity: 0 }, { opacity: 1 }], when, 400);
  const pop = (el, x, y, when) => play(about(el, x, y), [{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: 0.65 }, { transform: 'none' }], when, 420);
  const swing = (el, x, y, wide, when, long) => move(about(el, x, y), [0, wide, -wide * 0.8, wide * 0.5, -wide * 0.25, 0].map((a) => ({ transform: `rotate(${a}deg)` })), when, long);
  // Rises through the liquid again and again, and at last stays where it was drawn.
  const bubble = (x, y, r, rise, when) => move(make('path', { d: round(x, y, r), class: 'ink fine' }), [{ transform: `translateY(${rise}px)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], when, 620, { iterations: 3 });
  let globes = 0; // each has its own edge to be cut by
  const gear = () => { // eight teeth
    const p = (a, r) => `${(24 + Math.cos(a) * r).toFixed(1)} ${(20 + Math.sin(a) * r).toFixed(1)}`;
    return `M${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [p(a - 0.24, 11.5), p(a - 0.17, 17), p(a + 0.17, 17), p(a + 0.24, 11.5)].join('L'); }).join('L')}Z`;
  };

  return {
    cap() {
      const TOP = 'M4 15L24 6L44 15L24 24Z', BASE = 'M13 19.500V29C18 34 30 34 35 29V19.500';
      const all = group(wax(`${BASE}L24 24Z`, 'f-dusk'), wax(TOP, 'f-dusk', 500), ink(BASE, 500, 450), ink(TOP, 50, 600),
        swing(group(ink('M24 15L40 18.500V28', 950, 300, 'ink s-tassel'), ink('M40 28L38 35M40 28V35.500M40 28L42.500 35', 1200, 200, 'ink s-tassel')), 40, 18, 16, 1500, 1300));
      return [move(about(all, 24, 20), [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-14deg)' }, { transform: 'translateY(1px) rotate(3deg)' }, { transform: 'none' }], 1500, 900)];
    },
    must() {
      const BAR = 'M19 5C21 2.500 27 2.500 29 5L26.500 24C26 26.500 22 26.500 21.500 24Z', DOT = round(24, 33.500, 3);
      const all = group(wax(BAR, 'f-red', 450), ink(BAR, 50, 600), pop(group(make('path', { d: DOT, class: 'f-red' }), make('path', { d: DOT, class: 'ink' })), 24, 33.5, 800));
      return [swing(all, 24, 37, 13, 1300, 1100)];
    },
    free() {
      const TAG = 'M5 20L17 6.500H55C57 6.500 58 7.500 58 9V31C58 32.500 57 33.500 55 33.500H17Z';
      const all = group(wax(TAG, 'f-honey', 450), ink(TAG, 50, 700), face(make('path', { d: round(15.5, 20, 2), class: 'ink' })),
        face(ink('M32 12.500C26.500 12.500 26.500 27.500 32 27.500C37.500 27.500 37.500 12.500 32 12.500', 900, 350, 'ink bold'), ink('M51 16C49.500 13 43 13 43 16.500C43 20.500 51.500 19.500 51.500 23.500C51.500 27.500 44.500 27.500 42.500 24.500', 1250, 350, 'ink bold'), ink('M47.300 10.500V29.500', 1600, 200)));
      return [swing(all, 15, 20, 12, 1700, 1200)];
    },
    sport() {
      const SHOE = 'M4 15C7 18 11 17.500 13 13.500C16 18 19 21 24 22.500C29 24 33 25 33 30.500H4Z';
      const shoe = group(wax(SHOE, 'f-red', 500), ink(SHOE, 50, 700), ink('M3.500 34H33.500', 650, 250, 'ink bold'), face(ink('M18 17.500L15.500 21M21.500 20L19 23.500', 850, 250)));
      const bell = group(ink('M41 22H57', 1000, 200, 'ink bold'), ink('M43 15V29M55 15V29', 1150, 300, 'ink heavy s-blue2'), ink('M39 18.500V25.500M59 18.500V25.500', 1400, 200, 'ink heavy s-blue2'));
      return [move(about(shoe, 8, 34), [{ transform: 'none' }, { transform: 'translate(3px,-5px) rotate(-10deg)' }, { transform: 'none' }], 1250, 450, { iterations: 3 }),
        move(bell, [{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], 1650, 650, { iterations: 2 })];
    },
    globe() { // two turns, slower and slower
      const BALL = round(25, 16, 12.5), id = `globe${++globes}`, LAND = 'M3 8C6 5 11 6 12 10C12 13 8 13 8 16C11 17 13 19 12 22C11 26 9 28 8 28C7 25 6 22 6 19C4 16 1 12 3 8ZM20 10C21 6 27 4 31 6C35 7 37 11 35 14C33 17 30 15 29 17C30 20 28 25 26 26C24 24 24 20 22 18C19 17 18 13 20 10ZM33 21C36 20 38 22 37 24C35 26 32 25 33 21Z';
      const land = move(make('g', {}, ...[0, 40, 80].map((x) => make('path', { d: LAND, class: 'f-land', transform: `translate(${x} 0)` }))), [{ transform: 'translateX(-80px)' }, { transform: 'none' }], 500, 2600, { easing: 'cubic-bezier(.3,.3,.25,1)' });
      return [ink('M31 1.500C44 6 46 24 33 30.500C27 33.500 19 32.500 14 28', 100, 700, 'ink bold s-bake'), ink('M26 33V37.500M17 37.500H35', 700, 300, 'ink bold s-bake'),
        make('defs', {}, make('clipPath', { id }, make('path', { d: BALL }))),
        play(make('g', { transform: 'rotate(18 25 16)' }, make('path', { d: BALL, class: 'f-blue' }), make('g', { 'clip-path': `url(#${id})` }, land)), [{ opacity: 0 }, { opacity: 1 }], 500, 500), ink(BALL, 50, 700)];
    },
    // ---- the faculties ----
    house() { // Architecture and town planning
      const TOWER = 'M30 36V8H43V36', HOUSE = 'M7 20V36H26V20', ROOF = 'M3.500 21.500L16.500 9L29.500 21.500Z';
      return [play(group(wax(`${TOWER}Z`, 'f-blue', 500), ink(TOWER, 50, 550), face(ink('M34 14V16.500M39 14V16.500M34 21V23.500M39 21V23.500M34 28V30.500M39 28V30.500', 1500, 700))), [{ transform: 'translateY(8px)' }, { transform: 'none' }], 50, 900),
        wax(`${HOUSE}Z`, 'f-bread', 900), wax(ROOF, 'f-red', 1100), ink(HOUSE, 500, 450), ink(ROOF, 850, 450), face(ink('M14 36V28H19.500V36', 1300, 300)), ink('M2 36.500H46', 0, 400)];
    },
    bridge() { // Civil and environmental engineering
      const wave = move(ink('M2 36C6 33.500 9 38 14 36S22 33.500 27 36S35 38 46 35.500', 300, 500, 'ink s-water'), [{ transform: 'none' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 1300, 1300);
      return [wave, ink('M14 33V6M34 33V6', 200, 500, 'ink heavy s-red2'), ink('M2 27H46', 0, 450, 'ink bold'), ink('M2 21C8 18 12 13 14 7C18 23 30 23 34 7C36 13 40 18 46 21', 700, 700), ink('M8 17.500V27M19 16.500V27M24 19V27M29 16.500V27M40 17.500V27', 1200, 500, 'ink fine')];
    },
    gear() { // Mechanical engineering
      return [move(about(group(wax(gear(), 'f-grey', 500), ink(gear(), 50, 900), face(make('path', { d: round(24, 20, 5), class: 'ink hole' }))), 24, 20), [{ transform: 'rotate(-180deg)' }, { transform: 'none' }], 500, 2200, { easing: 'cubic-bezier(.3,0,.2,1)' })];
    },
    bolt() { // Electrical and computer engineering
      const BOLT = 'M27.500 2.500L10.500 22.500H21.500L17 38L37.500 15.500H25.500L31.500 2.500Z';
      return [move(group(wax(BOLT, 'f-sun', 350), ink(BOLT, 50, 550)), [1, 0.25, 1, 0.4, 1].map((opacity) => ({ opacity })), 1000, 650, { easing: 'linear' }),
        ink('M7 9L4 7M6 16H2M41 24L45 26M40 31L43 34', 1300, 250, 'ink s-bake')];
    },
    tank() { // Chemical engineering
      const BODY = 'M10 14C10 7 34 7 34 14V28C34 34.500 10 34.500 10 28Z';
      return [wax('M10 19C15 17 18 21 23 19S30 18 34 19V28C34 34.500 10 34.500 10 28Z', 'f-blue', 700), ink(BODY, 50, 750), ink('M22 8.500V3H43V15', 600, 400, 'ink bold'), ink('M14 32.500L12 38M30 32.500L32 38', 900, 200),
        face(bubble(17, 24, 1.8, 6, 1000), bubble(23, 27, 1.5, 4, 1250), bubble(28, 23.5, 2, 7, 1120)), ...[0, 1].map((i) => play(make('path', { d: 'M43 19C40.500 23 41 25.500 43 25.500S45.500 23 43 19Z', class: 'f-blue' }), [{ transform: 'translateY(-4px)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: i ? 'none' : 'translateY(13px)', opacity: i }], 1300 + i * 800, 700, 'ease-in'))];
    },
    apple() { // Biotechnology and food engineering
      const APPLE = 'M24 13C18 9 9 11 10 21C11 31 18 38 24 35C30 38 37 31 38 21C39 11 30 9 24 13';
      return [swing(group(wax(APPLE, 'f-red', 500), ink(APPLE, 50, 750), ink('M24 13C24 9 24.500 6 26.500 3.500', 750, 200, 'ink bold s-wood2'), pop(group(make('path', { d: 'M26 9C29 3 35 3.500 38 5C36 10.500 30 11.500 26 9Z', class: 'f-green' }), make('path', { d: 'M26 9C29 3 35 3.500 38 5C36 10.500 30 11.500 26 9Z', class: 'ink' })), 26, 9, 1000), ink('M15 18C14.500 20 14.500 22 15.500 24', 1100, 200, 'ink s-shine')), 24, 36, 9, 1400, 1200)];
    },
    rocket() { // Aerospace engineering
      const BODY = 'M24 1.500C31 7 32.500 17 30 26H18C15.500 17 17 7 24 1.500Z', FINS = 'M17.500 17L11 27.500L18 26M30.500 17L37 27.500L30 26';
      const fire = move(about(make('path', { d: 'M20 28C19.500 33 22.500 35 24 39.500C25.500 35 28.500 33 28 28Z', class: 'f-fire' }), 24, 28), [0, 1.2, 0.7, 1.3, 0.8, 1].map((y) => ({ transform: `scaleY(${y})` })), 1000, 1500);
      const all = group(fire, wax(`${FINS.replace('M30.5', 'ZM30.5')}Z`, 'f-red', 600), wax(BODY, 'f-cloth', 500), ink(FINS, 500, 400), ink(BODY, 50, 600), face(make('path', { d: round(24, 13.5, 3), class: 'ink' })));
      return [move(all, [{ transform: 'translate(0,0)' }, { transform: 'translate(-.6px,2px)' }, { transform: 'translate(.6px,1px)' }, { transform: 'translate(0,-12px)' }, { transform: 'none' }], 1100, 1500)];
    },
    chart() { // Data and decision sciences
      const bar = (x, y, cls, when) => play(about(group(make('path', { d: `M${x} 35V${y}H${x + 7}V35Z`, class: cls }), make('path', { d: `M${x} 35V${y}H${x + 7}V35`, class: 'ink' })), x, 35), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.15)', offset: 0.7 }, { transform: 'none' }], when, 500);
      return [bar(11, 27, 'f-red', 500), bar(22, 22, 'f-sun', 750), bar(33, 16, 'f-green', 1000), ink('M6 3V35.500H45', 50, 550), ink('M10 19L20 12L28 14.500L42 4M36 3.500L42.500 3.500L41.500 10', 1500, 700, 'ink s-water')];
    },
    pi() { // Mathematics
      return [ink('M6 13.500C9 7.500 13 8.500 18 8.500H43', 50, 700, 'ink heavy s-bake'), ink('M18.500 9C18.500 20 17 30 11 35.500', 750, 500, 'ink heavy s-bake'), ink('M32 9C30.500 20 28.500 32 33 34.500C36.500 36 39.500 33.500 40.500 29.500', 1250, 600, 'ink heavy s-bake')];
    },
    atom() { // Physics
      const RING = 'M4.500 20A19.500 7.200 0 1 0 43.500 20A19.500 7.200 0 1 0 4.500 20', ring = (turn, when, cls, phase) => {
        const p = (i) => { const a = phase + i * Math.PI / 12; return `translate(${(Math.cos(a) * 19.5).toFixed(1)}px,${(Math.sin(a) * 7.2).toFixed(1)}px)`; };
        return make('g', { transform: `rotate(${turn} 24 20)` }, ink(RING, when, 600, `ink ${cls}`), play(group(move(make('path', { d: round(24, 20, 2.2), class: 'f-sun' }), Array.from({ length: 49 }, (_, i) => ({ transform: p(i) })), 700, 2100, { easing: 'cubic-bezier(.2,.3,.3,1)' })), [{ opacity: 0 }, { opacity: 1 }], when + 500, 200));
      };
      return [ring(0, 50, 's-water', 0.4), ring(60, 300, 's-leaf', 2.4), ring(120, 550, 's-petal', 4.4), pop(make('path', { d: round(24, 20, 3.4), class: 'f-red' }), 24, 20, 150)];
    },
    flask() { // Chemistry
      const GLASS = 'M20 4V15L8.500 33C7.500 35 8.500 37 11 37H37C39.500 37 40.500 35 39.500 33L28 15V4';
      return [wax('M15 24C18.500 21.500 21.500 26 25.500 24S30.500 22.500 33 24L39 33.500C40 35.500 39 36.500 37 36.500H11C9 36.500 8 35.500 9 33.500Z', 'f-green', 700), ink('M17 4H31', 50, 200, 'ink bold'), ink(GLASS, 200, 800),
        face(bubble(18, 31, 1.8, 5, 1000), bubble(25, 29, 2.2, 7, 1200), bubble(32, 32, 1.6, 4, 1100)), bubble(24, 16, 1.7, 9, 1300), bubble(26, 9, 1.3, 9, 1150), bubble(22, -1, 1.7, 10, 1400)];
    },
    helix() { // Biology
      const rung = (y, a, b, when) => ink(`M${a} ${y}H${b}`, when, 160, 'ink fine');
      return [move(about(group(rung(5, 15, 33, 900), rung(16.5, 17, 31, 1020), rung(20, 15, 33, 1140), rung(23.5, 17, 31, 1260), rung(35, 15, 33, 1380), ink('M14 2C14 12 34 12 34 20S14 28 14 38', 50, 800, 'ink bold s-leaf'), ink('M34 2C34 12 14 12 14 20S34 28 34 38', 250, 800, 'ink bold s-petal')), 24, 20),
        [1, -1, 1].map((x) => ({ transform: `scaleX(${x})` })), 1500, 1400)];
    },
    board() { // Education in science and technology
      const BOARD = 'M4 4H44V29H4Z';
      return [wax(BOARD, 'f-board', 400), ink('M14 29L10 38M34 29L38 38', 500, 250), ink(BOARD, 50, 650, 'ink bold s-wood2'), ink('M10 12.500L13 10V22', 1100, 250, 'ink chalk'), ink('M17.500 16.500H23.500M20.500 13.500V19.500', 1400, 250, 'ink chalk'), ink('M27.500 14.500H32M27.500 18.500H32', 1700, 200, 'ink chalk'), ink('M35 12.500C36 9.500 40.500 10 40 13.500C39.500 17 36.500 19 35 22H41', 2000, 350, 'ink chalk')];
    },
    laptop() { // Computer science
      const LID = 'M9 5H39V28H9Z', BASE = 'M9 28L4 34.500H44L39 28Z';
      return [wax(LID, 'f-screen', 400), wax(BASE, 'f-grey', 700), ink(LID, 50, 600), ink(BASE, 550, 400), ink('M18 12L13.500 16.500L18 21', 1100, 250, 'ink chalk bold'), ink('M26.500 10.500L21.500 22.500', 1350, 200, 'ink s-tassel bold'),
        move(ink('M30 12L34.500 16.500L30 21', 1550, 250, 'ink chalk bold'), [1, 1, 0, 0, 1].map((opacity) => ({ opacity })), 1900, 400, { iterations: 2, easing: 'steps(1)' })];
    },
    scope() { // Medicine
      const HEAD = round(37, 19, 4.6);
      return [ink('M11 3.500C6 3.500 7 9 8 13C9.500 19.500 12.500 22 17 22S24.500 19.500 26 13C27 9 28 3.500 23 3.500', 50, 800, 'ink bold'), ink('M17 22V28C17 39 37 39 37 28V24', 800, 600, 'ink bold s-water'),
        move(about(group(make('path', { d: HEAD, class: 'f-red' }), make('path', { d: HEAD, class: 'ink' })), 37, 19), [0, 1, 1.3, 1, 1.3, 1].map((x) => ({ transform: `scale(${x})` })), 1300, 1300)];
    },
    crystal() { // Materials science and engineering
      const GEM = 'M14 6H34L43.500 16.500L24 37.500L4.500 16.500Z';
      return [wax(GEM, 'f-blue', 500), ink(GEM, 50, 700), face(ink('M5 16.500H43', 700, 250), ink('M14 6L17.500 16.500L24 6L30.500 16.500L34 6', 900, 450), ink('M17.500 16.500L24 37L30.500 16.500', 1250, 350)),
        ...[[42, 5, 1500], [6, 28, 1750]].map(([x, y, when]) => pop(ink(`M${x} ${y - 4}V${y + 4}M${x - 4} ${y}H${x + 4}`, when, 100, 'ink s-tassel'), x, y, when))];
    },
    heart() { // Biomedical engineering
      const HEART = 'M24 36.500C10 27 3.500 20 6.500 11.500C10 3.500 20 4 24 12C28 4 38 3.500 41.500 11.500C44.500 20 38 27 24 36.500Z';
      return [move(about(group(wax(HEART, 'f-red', 500), ink(HEART, 50, 800)), 24, 20), [1, 1.14, 0.98, 1.12, 1].map((x) => ({ transform: `scale(${x})` })), 1500, 1100), face(ink('M10 19.500H17L20.500 12.500L25.500 26.500L29 17.500L30.500 19.500H38', 900, 600))];
    },
    // ---- between two faculties, and for advanced degrees ----
    plus() { return [pop(group(ink('M24 9V31', 500, 250, 'ink heavy s-bake'), ink('M13 20H35', 700, 250, 'ink heavy s-bake')), 24, 20, 400)]; },
    lens() { // research
      const GLASS = round(20, 16, 11.5), all = group(wax(GLASS, 'f-blue', 500), ink(GLASS, 50, 600), ink('M28.500 24.500L41 36.500', 600, 300, 'ink heavy s-bake'), face(ink('M13.500 14C14.500 11 17 9.500 19.500 9.500', 950, 250)));
      return [move(all, [{ transform: 'none' }, { transform: 'translate(5px,-2px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], 1300, 1200)];
    },
    letters() { // English
      return [pop(ink('M5 32L13.500 8L22 32M8.500 24H18.500', 100, 600, 'ink bold s-blue2'), 13, 32, 50), pop(ink('M28 8V32M28 20C31 15.500 42 16 42 24.500C42 33 31 34 28 28.500', 700, 600, 'ink bold s-red2'), 35, 32, 650)];
    },
    building() { // a faculty with no drawing of its own
      return [wax('M5 14.500L24 4L43 14.500Z', 'f-honey', 500), ink('M5 14.500L24 4L43 14.500Z', 50, 600), ink('M11 18V31M19.700 18V31M28.300 18V31M37 18V31', 600, 600, 'ink bold'), ink('M5 35.500H43', 1200, 300, 'ink bold')];
    },
  };
};
