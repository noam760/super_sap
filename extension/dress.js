// Dresses any screen of SAP that the student added in the design of SuperSap, without knowing the screen in advance.
// It reads the style sheets of the page itself and writes each colour and font in them again in SuperSap's own: a rule
// keeps its selector, so what is pressed, chosen, wrong or disabled keeps its meaning. Then the shapes of the usual
// parts (buttons, fields, tables, cards) are set by what they are. Only the look changes: nothing is moved, hidden or
// pressed, and no text is read. It runs only in frames that SuperSap opened (frames.js). Exposes globalThis.SuperSapDress.
globalThis.SuperSapDress = (look) => {
  // The same palette as overlay.css: [light, dark].
  const INK = { page: ['#f5f6f7', '#121316'], label: ['#15171c', '#eceef2'], soft: ['#575d68', '#a4a9b3'], accent: ['#303d59', '#dce3ef'], link: ['#303d59', '#b9c8e0'], on: ['#fff', '#15171c'], cell: ['#fff', '#1a1c20'], fill: ['#f3f4f6', '#22252a'],
    second: ['#eceef1', '#2a2e34'], line: ['#e4e6ea', '#2e3238'], edge: ['#868c97', '#747b87'], bad: ['#b42318', '#f2877d'], 'bad-soft': ['#fdecea', '#3d211e'], good: ['#1a6b3c', '#86cfa2'], 'good-soft': ['#e7f4ec', '#1d3327'], care: ['#8a5a00', '#e3b565'], 'care-soft': ['#fbf1dc', '#3a2e17'] };
  const ink = (name) => `var(--ss-${name})`, inks = (at) => Object.entries(INK).map(([k, v]) => `--ss-${k}:${v[at]}`).join(';');
  const FONT = '"SuperSap Plex",-apple-system,"Segoe UI",Arial,sans-serif';

  // ---- one colour of SAP, as the closest of ours. It depends on what the colour is for ----
  const pen = document.createElement('canvas').getContext('2d'), known = new Map();
  function parts(text) {
    pen.fillStyle = '#000'; pen.fillStyle = text;
    const hex = /^#(..)(..)(..)$/.exec(pen.fillStyle);
    return hex ? [...hex.slice(1).map((x) => parseInt(x, 16)), 1] : (pen.fillStyle.match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number);
  }
  const turnOf = (r, g, b, max, c) => 60 * (max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4);
  // A theme has a colour of its own, such as the gold of the Technion's. It is found by how often it is used, and then
  // it means what our ink means, and not a warning.
  let brand = -1; const often = new Map();
  function count(text) {
    for (const x of text.match(/rgba?\([^)]*\)/g) || []) {
      const [r, g, b] = x.match(/[\d.]+/g).map(Number), max = Math.max(r, g, b), c = max - Math.min(r, g, b);
      if (c > 60) { const at = Math.round(turnOf(r, g, b, max, c) / 6) * 6; often.set(at, (often.get(at) || 0) + 1); }
    }
    const [most] = [...often].filter(([at]) => at >= 40 && at < 75).sort((a, b) => b[1] - a[1]), now = most?.[1] > 60 ? most[0] : -1;
    if (now === brand) return false;
    brand = now; known.clear(); return true;
  }
  function tone(text, use) {
    const key = `${use} ${text}`;
    if (known.has(key)) return known.get(key);
    const [r, g, b, a] = parts(text), max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255, l = (max + min) / 2, c = max - min;
    const hue = c ? turnOf(r / 255, g / 255, b / 255, max, c) : 0;
    const plain = c < (l > 0.85 ? 0.12 : 0.1), kind = plain ? '' : brand >= 0 && Math.abs(hue - brand) <= 5 ? 'blue' : hue < 18 || hue > 342 ? 'bad' : hue < 75 ? 'care' : hue < 172 ? 'good' : 'blue';
    let name;
    if (use === 'text') name = l > 0.88 ? 'on' : kind === 'blue' ? (l < 0.18 ? 'label' : 'link') : kind || (l < 0.42 ? 'label' : l < 0.7 ? 'soft' : 'edge');
    else if (use === 'back') name = kind && kind !== 'blue' ? (l > 0.78 ? `${kind}-soft` : kind) : l > 0.985 ? 'cell' : l > 0.87 ? 'fill' : l > 0.7 ? 'second' : plain && l > 0.45 ? 'edge' : 'accent';
    else name = kind && kind !== 'blue' ? kind : l > 0.72 ? 'line' : kind === 'blue' ? 'accent' : 'edge';
    if (use === 'back' && a < 0.45 && /^(accent|edge|second)$/.test(name)) name = 'fill'; // a veil over what is behind it
    const made = a === 0 ? 'transparent' : a < 1 && name !== 'fill' ? `color-mix(in srgb,${ink(name)} ${Math.round(a * 100)}%,transparent)` : ink(name);
    known.set(key, made);
    return made;
  }
  const KEEP = /^(inherit|initial|unset|revert|transparent|currentcolor|none|auto|solid|inset|repeat|scroll|center|top|left|right|bottom)$/i;
  const tones = (value, use) => value.split(/(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/).map((piece, i) => (i % 2 ? piece
    : piece.replace(/(?:rgb|hsl)a?\([^)]*\)|#[\da-f]{3,8}\b|(^|[^\w-])([a-z]{3,20})(?![\w(-])/gi, (x, before, word) => (!word ? tone(x, use) : KEEP.test(word) || !CSS.supports('color', word) ? x : before + tone(word, use))))).join('');

  // ---- a style sheet of SAP, written again ----
  const SIDES = ['top', 'right', 'bottom', 'left'];
  const USES = [['color', 'text'], ['fill', 'text'], ['-webkit-text-fill-color', 'text'], ['background-color', 'back'], ['background-image', 'back'], ...SIDES.map((s) => [`border-${s}-color`, 'line']), ['outline-color', 'line'], ['column-rule-color', 'line']];
  const ICONS = /icon|symbol|awesome|dings|glyph/i;
  function redo(style) {
    const out = [], put = (name, value) => out.push(`${name}:${value}${style.getPropertyPriority(name) ? '!important' : ''}`);
    for (const [name, use] of USES) { const value = style.getPropertyValue(name); if (value) put(name, tones(value, use)); }
    for (const name of ['box-shadow', 'text-shadow']) { const value = style.getPropertyValue(name); if (value) put(name, value === 'none' || name === 'box-shadow' && /inset/.test(value) ? tones(value, 'line') : 'none'); }
    const font = style.getPropertyValue('font-family');
    if (font) put('font-family', ICONS.test(font) || /^(inherit|initial|unset)$/.test(font) ? font : FONT);
    return out.join(';');
  }
  function rewrite(rules) {
    let out = '';
    for (const rule of rules) {
      if (rule.selectorText && rule.style) { const body = redo(rule.style); if (body) out += `${rule.selectorText}{${body}}\n`; }
      else if (rule.styleSheet) out += read(rule.styleSheet);
      else if (rule.cssRules && !/^@(-webkit-)?(keyframes|font)/.test(rule.cssText)) { const inner = rewrite(rule.cssRules), head = rule.cssText.slice(0, rule.cssText.indexOf('{')); if (inner && head.startsWith('@')) out += `${head}{${inner}}\n`; }
    }
    return out;
  }
  const read = (sheet) => { try { return rewrite(sheet.cssRules); } catch { return ''; } }; // a sheet of another site cannot be read

  // ---- the shapes: by the part's own kind, in SAP's three generations of screens (UI5, Web Dynpro and plain pages) ----
  const PRESS = 'button:not([class*=sapM]):not([class*=sapUi]),input:is([type=button],[type=submit],[type=reset]),.lsButton,.urBtnStd,.urBtnEmph', FIELD = 'input:not([type]):not([class*=sapM]),input:is([type=text],[type=search],[type=email],[type=tel],[type=number],[type=date],[type=password]):not([class*=sapM]):not([class*=sapUi]),textarea:not([class*=sapM]),select:not([class*=sapM])';
  const SHAPES = `
    :root[data-supersap] { ${inks(0)}; color-scheme:light; accent-color:${ink('accent')}; }
    :root[data-supersap=dark] { ${inks(1)}; color-scheme:dark; }
    :root[data-supersap],:root[data-supersap] body { background:${ink('cell')}!important; color:${ink('label')}; font-family:${FONT}; }
    :root[data-supersap] :is(#shell-hdr,.sapUshellShellHead,#sapUshellShellBG,.sapUiUfdShellHead,.sapUiShellBackgroundImage) { display:none!important; }
    :root[data-supersap] :is(#shell-cntnt,.sapUiUfdShellCntnt) { top:0!important; }
    :root[data-supersap] ::placeholder { font-style:normal!important; color:${ink('soft')}!important; }
    :root[data-supersap] :is(.sapUShellFullHeight,.sapUshellShell,.sapUshellShellCntnt,.sapMShell,.sapMShellBG,.sapUiGlobalBackgroundColor,.sapUxAPObjectPageContainer,.sapMPage,.sapMPageBgStandard,.sapMPageBgSolid,.sapFDynamicPage,.sapFDynamicPageContent,.sapFDynamicPageContentWrapper,.sapMSplitContainer,.sapMNav,[id$=ObjectPageLayout-spacer]) { background-color:${ink('cell')}!important; background-image:none!important; }
    :root[data-supersap] :is(.sapMPageHeader,.sapMIBar.sapMHeader-CTX,.sapFDynamicPageTitle,.sapFDynamicPageHeader,.sapUxAPObjectPageHeaderTitle,.sapUxAPObjectPageHeaderDetails,.sapUxAPObjectPageHeaderIdentifier,.sapUxAPObjectPageNavigation,.sapMITH) { background-color:${ink('cell')}!important; box-shadow:0 1px 0 ${ink('line')}!important; }
    :root[data-supersap] :is(.sapMPageFooter,.sapFDynamicPageActualFooterControl,.sapMFooter-CTX) { background-color:${ink('fill')}!important; border-radius:12px; box-shadow:none!important; }
    :root[data-supersap] :is(.sapMTB,.sapUiSimpleFixFlexFixed) { background-color:transparent!important; border-color:${ink('line')}!important; }
    :root[data-supersap] :is(.sapMIBar,.sapMHeader-CTX) { background-color:${ink('cell')}!important; border-color:${ink('line')}!important; text-shadow:none!important; }
    :root[data-supersap] :is(.sapMIBar,.sapMTB,.sapMPageHeader,.sapMPageFooter,.sapMFooter-CTX) :is(.sapMText,.sapMLabel,.sapMTitle,.sapMSltLabel,.sapMSltArrow,.sapMLnk,.sapUiIcon) { color:${ink('label')}!important; text-shadow:none!important; }
    :root[data-supersap] [data-ss-fix=label] { color:${ink('label')}!important; } :root[data-supersap] [data-ss-fix=on] { color:${ink('on')}!important; }
    :root[data-supersap] :is(.sapMTitle,.sapMPageHeader .sapMTitle,.sapUxAPObjectPageHeaderIdentifierTitle,.sapUxAPObjectPageSectionTitle,h1,h2,h3,h4) { color:${ink('label')}!important; font-weight:600!important; text-shadow:none!important; text-transform:none!important; }
    :root[data-supersap] :is(a:not([class]),.sapMLnk,.urLnk,.lsLink) { color:${ink('link')}!important; text-underline-offset:3px; }

    :root[data-supersap] :is(.sapMBtnInner,.sapUiBtn) { border:0!important; border-radius:10px!important; background:${ink('second')}!important; box-shadow:none!important; text-shadow:none!important; }
    :root[data-supersap] :is(.sapMBtnInner,.sapUiBtn),:root[data-supersap] .sapMBtnInner :is(.sapMBtnContent,.sapMBtnIcon) { color:${ink('accent')}!important; }
    :root[data-supersap] .sapMBtnInner:is(.sapMBtnTransparent,.sapMBtnBack,.sapMBtnUp,.sapMBtnUnstyled) { background:transparent!important; }
    :root[data-supersap] .sapMBtnHoverable:hover > .sapMBtnInner { background:${ink('line')}!important; }
    :root[data-supersap] .sapMBtnInner:is(.sapMBtnEmphasized,.sapMToggleBtnPressed,.sapMBtnActive),:root[data-supersap] .sapMBtnHoverable:hover > .sapMBtnInner.sapMBtnEmphasized,:root[data-supersap] .sapMSegBBtnSel { background:${ink('accent')}!important; }
    :root[data-supersap] .sapMBtnInner:is(.sapMBtnEmphasized,.sapMToggleBtnPressed,.sapMBtnActive) :is(.sapMBtnContent,.sapMBtnIcon),:root[data-supersap] .sapMSegBBtnSel :is(.sapMBtnContent,.sapUiIcon,.sapMSegBBtnInner) ,:root[data-supersap] .sapMSegBBtnSel { color:${ink('on')}!important; }
    :root[data-supersap] .sapMBtnInner.sapMBtnReject:not(.sapMBtnActive) :is(.sapMBtnContent,.sapMBtnIcon) { color:${ink('bad')}!important; }
    :root[data-supersap] :is(${PRESS}) { min-height:36px; padding-inline:14px; border:0!important; border-radius:10px!important; background-color:${ink('second')}!important; color:${ink('accent')}!important; font:600 15px/1.3 ${FONT}!important; cursor:pointer; }
    :root[data-supersap] :is(${PRESS}):hover { background-color:${ink('line')}!important; }
    :root[data-supersap] :is(input[type=submit],.urBtnEmph) { background-color:${ink('accent')}!important; color:${ink('on')}!important; }

    :root[data-supersap] :is(.sapMInputBaseContentWrapper,.sapMSlt,.sapMSF,.sapMTokenizer.sapMMultiInput) { border:1px solid ${ink('edge')}!important; border-radius:10px!important; background:${ink('cell')}!important; box-shadow:none!important; overflow:hidden; }
    :root[data-supersap] .sapMInputBaseContentWrapper:is(.sapMInputBaseContentWrapperError),:root[data-supersap] .sapMSltState.sapMSltError { border-color:${ink('bad')}!important; }
    :root[data-supersap] :is(.sapMInputBaseInner,.sapMSltLabel,.sapMSFF,.sapMSFI) { border-color:transparent!important; background:transparent!important; color:${ink('label')}!important; box-shadow:none!important; }
    :root[data-supersap] :is(.sapMInputBaseIconContainer,.sapMSltArrow,.sapMSFB) { border:0!important; background:transparent!important; }
    :root[data-supersap] :is(.sapMInputBaseFocused .sapMInputBaseContentWrapper,.sapMSlt:focus-within,.sapMFocus > .sapMInputBaseContentWrapper) { outline:2px solid ${ink('accent')}!important; outline-offset:1px; }
    :root[data-supersap] :is(${FIELD}) { min-height:36px; padding:4px 10px; border:1px solid ${ink('edge')}!important; border-radius:10px!important; background:${ink('cell')}!important; color:${ink('label')}!important; font:15px/1.3 ${FONT}!important; }
    :root[data-supersap] .sapMCbBg { border-radius:5px!important; border-color:${ink('edge')}!important; background:${ink('cell')}!important; }
    :root[data-supersap] .sapMCbMark { color:${ink('accent')}!important; }

    :root[data-supersap] :is(.sapMLIB,.sapMListTblRow,.sapMListTblCell) { border-color:${ink('line')}!important; }
    :root[data-supersap] .sapMLIB:not(.sapMLIBSelected):not(.sapMLIBActive) { background:${ink('cell')}!important; }
    :root[data-supersap] :is(.sapMLIB.sapMLIBHoverable:hover,.sapMLIBSelected) { background:${ink('fill')}!important; }
    :root[data-supersap] :is(.sapMListTblHeader,.sapMListTblHeaderCell,.sapUiTableColHdrCnt,.sapUiTableColHdr,.sapUiTableHeaderDataCell,.sapMListHdr,.sapMGHLI) { background:${ink('fill')}!important; border-color:${ink('line')}!important; }
    :root[data-supersap] :is(.sapMListTblHeader,.sapUiTableColHdr) :is(.sapMText,.sapMLabel,.sapMColumnHeader) { color:${ink('soft')}!important; font-weight:600; }
    :root[data-supersap] :is(.sapUxAPObjectPageSubSection,.sapUiForm,.sapMPanel,.sapUiTable,.sapMMessageStrip,.sapFCard,.sapMGT,.sapMObjLItem) { border-radius:12px!important; }
    :root[data-supersap] :is(.sapMPanel,.sapUiTable,.sapFCard,.sapMGT) { border:1px solid ${ink('line')}!important; background:${ink('cell')}!important; box-shadow:none!important; overflow:hidden; }
    :root[data-supersap] .sapMGT :is(.sapMGTTitle,.sapMGTSubHeaderTxt,.sapMText) { color:${ink('label')}!important; text-shadow:none!important; }
    :root[data-supersap] .sapMITBSelected .sapMITBText,:root[data-supersap] .sapMITBSelected .sapMITBTextFilter { color:${ink('accent')}!important; font-weight:600; }
    :root[data-supersap] :is(.sapMDialog,.sapMPopover,.sapMMessageToast,.sapMPopoverCont) { border-radius:16px!important; }
    :root[data-supersap] :is(.sapMDialog,.sapMPopover) { border:1px solid ${ink('line')}!important; background:${ink('cell')}!important; box-shadow:0 16px 44px -8px rgba(0,0,0,.35)!important; }
    :root[data-supersap] table:not([class*=sap]):not([role=presentation]) :is(td,th) { border-color:${ink('line')}!important; }
    :root[data-supersap] :focus-visible { outline-color:${ink('accent')}!important; }`;

  // ---- putting it on, and keeping it on: SAP brings style sheets and draws parts while it works ----
  const root = document.documentElement, done = new Map(); // SAP's sheet: { size, sheet }
  const made = (text) => { const s = new CSSStyleSheet(); s.replaceSync(text); return s; };
  const shapes = made(SHAPES), ours = new Set([shapes]);
  let wait = 0;
  function put() {
    wait = 0;
    const list = [], fresh = [...document.styleSheets].filter((s) => { try { return !s.disabled && s.cssRules.length && done.get(s)?.size !== s.cssRules.length; } catch { return false; } });
    if (fresh.length && count(fresh.map((s) => [...s.cssRules].map((r) => r.cssText).join('')).join(''))) done.clear();
    for (const sheet of document.styleSheets) {
      let size = -1; try { size = sheet.cssRules.length; } catch { /* another site's */ }
      if (size <= 0 || sheet.disabled) continue;
      let x = done.get(sheet);
      if (!x || x.size !== size) { x = { size, sheet: made(read(sheet)) }; done.set(sheet, x); ours.add(x.sheet); }
      list.push(x.sheet);
    }
    const next = [...document.adoptedStyleSheets.filter((s) => !ours.has(s)), ...list, shapes], now = document.adoptedStyleSheets;
    if (next.length !== now.length || next.some((s, i) => s !== now[i])) document.adoptedStyleSheets = next;
  }
  const later = () => { wait ||= setTimeout(put, 60); };
  // Colours that are written on the parts themselves.
  const OWN = '[style*=color],[style*=background],[bgcolor],font[color]', dressed = new WeakMap();
  function own(el) {
    if (el.matches?.('[bgcolor]')) el.style.backgroundColor ||= el.getAttribute('bgcolor');
    if (el.matches?.('font[color]')) el.style.color ||= el.getAttribute('color');
    const text = el.getAttribute('style');
    if (!text || dressed.get(el) === text || !/color|background/.test(text)) return;
    for (const [name, use] of USES) { const value = el.style.getPropertyValue(name); if (value && !value.includes('--ss-')) el.style.setProperty(name, tones(value, use), el.style.getPropertyPriority(name)); }
    dressed.set(el, el.getAttribute('style'));
  }
  const watch = new MutationObserver((all) => {
    if (all.some((m) => m.type === 'childList')) soon();
    for (const m of all) {
      if (m.type === 'attributes') { own(m.target); continue; }
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (/^(STYLE|LINK)$/.test(n.nodeName)) later();
        if (n.matches(OWN)) own(n);
        for (const el of n.querySelectorAll(OWN)) own(el);
      }
      if (m.target.nodeName === 'STYLE') later();
    }
  });
  // A last look at what came out: words that can hardly be told from what is behind them get the ink that can.
  const light = (c) => { const [r, g, b] = c.slice(0, 3).map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const apart = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const numbers = (text) => { const n = (text.match(/[\d.]+/g) || []).map(Number); return text.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : [n[0], n[1], n[2], n[3] ?? 1]; };
  function behind(el) {
    for (let x = el; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage.includes('url(')) return null; const c = numbers(s.backgroundColor); if (c[3] > 0.6) return light(c); }
    return light(parts(INK.cell[Number(look() === 'dark')]));
  }
  let due = 0;
  function check() {
    due = 0;
    if (!innerWidth || !document.body) return;
    const at = Number(look() === 'dark'), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), seen = new Set(), wrong = [];
    for (let n = walk.nextNode(); n && seen.size < 2500; n = walk.nextNode()) if (n.data.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentElement.nodeName)) seen.add(n.parentElement);
    for (const el of seen) el.removeAttribute('data-ss-fix');
    for (const el of seen) {
      if (!el.offsetParent) continue;
      const back = behind(el), c = numbers(getComputedStyle(el).color);
      if (back == null || c[3] < 0.3 || apart(light(c), back) >= 3) continue;
      wrong.push([el, apart(light(parts(INK.label[at])), back) >= apart(light(parts(INK.on[at])), back) ? 'label' : 'on']);
    }
    for (const [el, name] of wrong) el.setAttribute('data-ss-fix', name);
  }
  const soon = () => { due ||= setTimeout(() => (window.requestIdleCallback || setTimeout)(check), 350); };
  const paint = () => { const now = look(); if (root.dataset.supersap !== now) root.dataset.supersap = now; soon(); };
  paint(); put();
  for (const el of document.querySelectorAll(OWN)) own(el);
  watch.observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  document.addEventListener('load', (e) => { if (e.target.nodeName === 'LINK') later(); }, true);
  window.addEventListener('load', later);
  for (const t of ['click', 'keyup', 'resize']) window.addEventListener(t, soon, true);
  let checks = 0; const again = setInterval(() => { put(); if (++checks > 40) clearInterval(again); }, 1500); // rules that were added from code are not announced
  return { paint, check };
};
