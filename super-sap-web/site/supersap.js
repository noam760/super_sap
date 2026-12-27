// SuperSap 0.40.0. Built from extension/ and web/ by tools/build-web.js.
(() => {
'use strict';
const FRAMES = "// Dresses any screen of SAP that the student added in the design of SuperSap, without knowing the screen in advance.\n// It reads the style sheets of the page itself and writes each colour and font in them again in SuperSap's own: a rule\n// keeps its selector, so what is pressed, chosen, wrong or disabled keeps its meaning. Then the shapes of the usual\n// parts (buttons, fields, tables, cards) are set by what they are. Only the look changes: nothing is moved, hidden or\n// pressed, and no text is read. It runs only in frames that SuperSap opened (frames.js). Exposes globalThis.SuperSapDress.\nglobalThis.SuperSapDress = (look) => {\n  // The same palette as overlay.css: [light, dark].\n  const INK = { page: ['#f5f6f7', '#121316'], label: ['#15171c', '#eceef2'], soft: ['#575d68', '#a4a9b3'], accent: ['#303d59', '#dce3ef'], link: ['#303d59', '#b9c8e0'], on: ['#fff', '#15171c'], cell: ['#fff', '#1a1c20'], fill: ['#f3f4f6', '#22252a'],\n    second: ['#eceef1', '#2a2e34'], line: ['#e4e6ea', '#2e3238'], edge: ['#868c97', '#747b87'], bad: ['#b42318', '#f2877d'], 'bad-soft': ['#fdecea', '#3d211e'], good: ['#1a6b3c', '#86cfa2'], 'good-soft': ['#e7f4ec', '#1d3327'], care: ['#8a5a00', '#e3b565'], 'care-soft': ['#fbf1dc', '#3a2e17'] };\n  const ink = (name) => `var(--ss-${name})`, inks = (at) => Object.entries(INK).map(([k, v]) => `--ss-${k}:${v[at]}`).join(';');\n  const FONT = '\"SuperSap Plex\",-apple-system,\"Segoe UI\",Arial,sans-serif';\n\n  // ---- one colour of SAP, as the closest of ours. It depends on what the colour is for ----\n  const pen = document.createElement('canvas').getContext('2d'), known = new Map();\n  function parts(text) {\n    pen.fillStyle = '#000'; pen.fillStyle = text;\n    const hex = /^#(..)(..)(..)$/.exec(pen.fillStyle);\n    return hex ? [...hex.slice(1).map((x) => parseInt(x, 16)), 1] : (pen.fillStyle.match(/[\\d.]+/g) || [0, 0, 0, 1]).map(Number);\n  }\n  const turnOf = (r, g, b, max, c) => 60 * (max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4);\n  // A theme has a colour of its own, such as the gold of the Technion's. It is found by how often it is used, and then\n  // it means what our ink means, and not a warning.\n  let brand = -1; const often = new Map();\n  function count(text) {\n    for (const x of text.match(/rgba?\\([^)]*\\)/g) || []) {\n      const [r, g, b] = x.match(/[\\d.]+/g).map(Number), max = Math.max(r, g, b), c = max - Math.min(r, g, b);\n      if (c > 60) { const at = Math.round(turnOf(r, g, b, max, c) / 6) * 6; often.set(at, (often.get(at) || 0) + 1); }\n    }\n    const [most] = [...often].filter(([at]) => at >= 40 && at < 75).sort((a, b) => b[1] - a[1]), now = most?.[1] > 60 ? most[0] : -1;\n    if (now === brand) return false;\n    brand = now; known.clear(); return true;\n  }\n  function tone(text, use) {\n    const key = `${use} ${text}`;\n    if (known.has(key)) return known.get(key);\n    const [r, g, b, a] = parts(text), max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255, l = (max + min) / 2, c = max - min;\n    const hue = c ? turnOf(r / 255, g / 255, b / 255, max, c) : 0;\n    const plain = c < (l > 0.85 ? 0.12 : 0.1), kind = plain ? '' : brand >= 0 && Math.abs(hue - brand) <= 5 ? 'blue' : hue < 18 || hue > 342 ? 'bad' : hue < 75 ? 'care' : hue < 172 ? 'good' : 'blue';\n    let name;\n    if (use === 'text') name = l > 0.88 ? 'on' : kind === 'blue' ? (l < 0.18 ? 'label' : 'link') : kind || (l < 0.42 ? 'label' : l < 0.7 ? 'soft' : 'edge');\n    else if (use === 'back') name = kind && kind !== 'blue' ? (l > 0.78 ? `${kind}-soft` : kind) : l > 0.985 ? 'cell' : l > 0.87 ? 'fill' : l > 0.7 ? 'second' : plain && l > 0.45 ? 'edge' : 'accent';\n    else name = kind && kind !== 'blue' ? kind : l > 0.72 ? 'line' : kind === 'blue' ? 'accent' : 'edge';\n    if (use === 'back' && a < 0.45 && /^(accent|edge|second)$/.test(name)) name = 'fill'; // a veil over what is behind it\n    const made = a === 0 ? 'transparent' : a < 1 && name !== 'fill' ? `color-mix(in srgb,${ink(name)} ${Math.round(a * 100)}%,transparent)` : ink(name);\n    known.set(key, made);\n    return made;\n  }\n  const KEEP = /^(inherit|initial|unset|revert|transparent|currentcolor|none|auto|solid|inset|repeat|scroll|center|top|left|right|bottom)$/i;\n  const tones = (value, use) => value.split(/(url\\((?:\"[^\"]*\"|'[^']*'|[^)]*)\\))/).map((piece, i) => (i % 2 ? piece\n    : piece.replace(/(?:rgb|hsl)a?\\([^)]*\\)|#[\\da-f]{3,8}\\b|(^|[^\\w-])([a-z]{3,20})(?![\\w(-])/gi, (x, before, word) => (!word ? tone(x, use) : KEEP.test(word) || !CSS.supports('color', word) ? x : before + tone(word, use))))).join('');\n\n  // ---- a style sheet of SAP, written again ----\n  const SIDES = ['top', 'right', 'bottom', 'left'];\n  const USES = [['color', 'text'], ['fill', 'text'], ['-webkit-text-fill-color', 'text'], ['background-color', 'back'], ['background-image', 'back'], ...SIDES.map((s) => [`border-${s}-color`, 'line']), ['outline-color', 'line'], ['column-rule-color', 'line']];\n  const ICONS = /icon|symbol|awesome|dings|glyph/i;\n  function redo(style) {\n    const out = [], put = (name, value) => out.push(`${name}:${value}${style.getPropertyPriority(name) ? '!important' : ''}`);\n    for (const [name, use] of USES) { const value = style.getPropertyValue(name); if (value) put(name, tones(value, use)); }\n    for (const name of ['box-shadow', 'text-shadow']) { const value = style.getPropertyValue(name); if (value) put(name, value === 'none' || name === 'box-shadow' && /inset/.test(value) ? tones(value, 'line') : 'none'); }\n    const font = style.getPropertyValue('font-family');\n    if (font) put('font-family', ICONS.test(font) || /^(inherit|initial|unset)$/.test(font) ? font : FONT);\n    return out.join(';');\n  }\n  function rewrite(rules) {\n    let out = '';\n    for (const rule of rules) {\n      if (rule.selectorText && rule.style) { const body = redo(rule.style); if (body) out += `${rule.selectorText}{${body}}\\n`; }\n      else if (rule.styleSheet) out += read(rule.styleSheet);\n      else if (rule.cssRules && !/^@(-webkit-)?(keyframes|font)/.test(rule.cssText)) { const inner = rewrite(rule.cssRules), head = rule.cssText.slice(0, rule.cssText.indexOf('{')); if (inner && head.startsWith('@')) out += `${head}{${inner}}\\n`; }\n    }\n    return out;\n  }\n  const read = (sheet) => { try { return rewrite(sheet.cssRules); } catch { return ''; } }; // a sheet of another site cannot be read\n\n  // ---- the shapes: by the part's own kind, in SAP's three generations of screens (UI5, Web Dynpro and plain pages) ----\n  const PRESS = 'button:not([class*=sapM]):not([class*=sapUi]),input:is([type=button],[type=submit],[type=reset]),.lsButton,.urBtnStd,.urBtnEmph', FIELD = 'input:not([type]):not([class*=sapM]),input:is([type=text],[type=search],[type=email],[type=tel],[type=number],[type=date],[type=password]):not([class*=sapM]):not([class*=sapUi]),textarea:not([class*=sapM]),select:not([class*=sapM])';\n  const SHAPES = `\n    :root[data-supersap] { ${inks(0)}; color-scheme:light; accent-color:${ink('accent')}; }\n    :root[data-supersap=dark] { ${inks(1)}; color-scheme:dark; }\n    :root[data-supersap],:root[data-supersap] body { background:${ink('cell')}!important; color:${ink('label')}; font-family:${FONT}; }\n    :root[data-supersap] :is(#shell-hdr,.sapUshellShellHead,#sapUshellShellBG,.sapUiUfdShellHead,.sapUiShellBackgroundImage) { display:none!important; }\n    :root[data-supersap] :is(#shell-cntnt,.sapUiUfdShellCntnt) { top:0!important; }\n    :root[data-supersap] ::placeholder { font-style:normal!important; color:${ink('soft')}!important; }\n    :root[data-supersap] :is(.sapUShellFullHeight,.sapUshellShell,.sapUshellShellCntnt,.sapMShell,.sapMShellBG,.sapUiGlobalBackgroundColor,.sapUxAPObjectPageContainer,.sapMPage,.sapMPageBgStandard,.sapMPageBgSolid,.sapFDynamicPage,.sapFDynamicPageContent,.sapFDynamicPageContentWrapper,.sapMSplitContainer,.sapMNav,[id$=ObjectPageLayout-spacer]) { background-color:${ink('cell')}!important; background-image:none!important; }\n    :root[data-supersap] :is(.sapMPageHeader,.sapMIBar.sapMHeader-CTX,.sapFDynamicPageTitle,.sapFDynamicPageHeader,.sapUxAPObjectPageHeaderTitle,.sapUxAPObjectPageHeaderDetails,.sapUxAPObjectPageHeaderIdentifier,.sapUxAPObjectPageNavigation,.sapMITH) { background-color:${ink('cell')}!important; box-shadow:0 1px 0 ${ink('line')}!important; }\n    :root[data-supersap] :is(.sapMPageFooter,.sapFDynamicPageActualFooterControl,.sapMFooter-CTX) { background-color:${ink('fill')}!important; border-radius:12px; box-shadow:none!important; }\n    :root[data-supersap] :is(.sapMTB,.sapUiSimpleFixFlexFixed) { background-color:transparent!important; border-color:${ink('line')}!important; }\n    :root[data-supersap] :is(.sapMIBar,.sapMHeader-CTX) { background-color:${ink('cell')}!important; border-color:${ink('line')}!important; text-shadow:none!important; }\n    :root[data-supersap] :is(.sapMIBar,.sapMTB,.sapMPageHeader,.sapMPageFooter,.sapMFooter-CTX) :is(.sapMText,.sapMLabel,.sapMTitle,.sapMSltLabel,.sapMSltArrow,.sapMLnk,.sapUiIcon) { color:${ink('label')}!important; text-shadow:none!important; }\n    :root[data-supersap] [data-ss-fix=label] { color:${ink('label')}!important; } :root[data-supersap] [data-ss-fix=on] { color:${ink('on')}!important; }\n    :root[data-supersap] :is(.sapMTitle,.sapMPageHeader .sapMTitle,.sapUxAPObjectPageHeaderIdentifierTitle,.sapUxAPObjectPageSectionTitle,h1,h2,h3,h4) { color:${ink('label')}!important; font-weight:600!important; text-shadow:none!important; text-transform:none!important; }\n    :root[data-supersap] :is(a:not([class]),.sapMLnk,.urLnk,.lsLink) { color:${ink('link')}!important; text-underline-offset:3px; }\n\n    :root[data-supersap] :is(.sapMBtnInner,.sapUiBtn) { border:0!important; border-radius:10px!important; background:${ink('second')}!important; box-shadow:none!important; text-shadow:none!important; }\n    :root[data-supersap] :is(.sapMBtnInner,.sapUiBtn),:root[data-supersap] .sapMBtnInner :is(.sapMBtnContent,.sapMBtnIcon) { color:${ink('accent')}!important; }\n    :root[data-supersap] .sapMBtnInner:is(.sapMBtnTransparent,.sapMBtnBack,.sapMBtnUp,.sapMBtnUnstyled) { background:transparent!important; }\n    :root[data-supersap] .sapMBtnHoverable:hover > .sapMBtnInner { background:${ink('line')}!important; }\n    :root[data-supersap] .sapMBtnInner:is(.sapMBtnEmphasized,.sapMToggleBtnPressed,.sapMBtnActive),:root[data-supersap] .sapMBtnHoverable:hover > .sapMBtnInner.sapMBtnEmphasized,:root[data-supersap] .sapMSegBBtnSel { background:${ink('accent')}!important; }\n    :root[data-supersap] .sapMBtnInner:is(.sapMBtnEmphasized,.sapMToggleBtnPressed,.sapMBtnActive) :is(.sapMBtnContent,.sapMBtnIcon),:root[data-supersap] .sapMSegBBtnSel :is(.sapMBtnContent,.sapUiIcon,.sapMSegBBtnInner) ,:root[data-supersap] .sapMSegBBtnSel { color:${ink('on')}!important; }\n    :root[data-supersap] .sapMBtnInner.sapMBtnReject:not(.sapMBtnActive) :is(.sapMBtnContent,.sapMBtnIcon) { color:${ink('bad')}!important; }\n    :root[data-supersap] :is(${PRESS}) { min-height:36px; padding-inline:14px; border:0!important; border-radius:10px!important; background-color:${ink('second')}!important; color:${ink('accent')}!important; font:600 15px/1.3 ${FONT}!important; cursor:pointer; }\n    :root[data-supersap] :is(${PRESS}):hover { background-color:${ink('line')}!important; }\n    :root[data-supersap] :is(input[type=submit],.urBtnEmph) { background-color:${ink('accent')}!important; color:${ink('on')}!important; }\n\n    :root[data-supersap] :is(.sapMInputBaseContentWrapper,.sapMSlt,.sapMSF,.sapMTokenizer.sapMMultiInput) { border:1px solid ${ink('edge')}!important; border-radius:10px!important; background:${ink('cell')}!important; box-shadow:none!important; overflow:hidden; }\n    :root[data-supersap] .sapMInputBaseContentWrapper:is(.sapMInputBaseContentWrapperError),:root[data-supersap] .sapMSltState.sapMSltError { border-color:${ink('bad')}!important; }\n    :root[data-supersap] :is(.sapMInputBaseInner,.sapMSltLabel,.sapMSFF,.sapMSFI) { border-color:transparent!important; background:transparent!important; color:${ink('label')}!important; box-shadow:none!important; }\n    :root[data-supersap] :is(.sapMInputBaseIconContainer,.sapMSltArrow,.sapMSFB) { border:0!important; background:transparent!important; }\n    :root[data-supersap] :is(.sapMInputBaseFocused .sapMInputBaseContentWrapper,.sapMSlt:focus-within,.sapMFocus > .sapMInputBaseContentWrapper) { outline:2px solid ${ink('accent')}!important; outline-offset:1px; }\n    :root[data-supersap] :is(${FIELD}) { min-height:36px; padding:4px 10px; border:1px solid ${ink('edge')}!important; border-radius:10px!important; background:${ink('cell')}!important; color:${ink('label')}!important; font:15px/1.3 ${FONT}!important; }\n    :root[data-supersap] .sapMCbBg { border-radius:5px!important; border-color:${ink('edge')}!important; background:${ink('cell')}!important; }\n    :root[data-supersap] .sapMCbMark { color:${ink('accent')}!important; }\n\n    :root[data-supersap] :is(.sapMLIB,.sapMListTblRow,.sapMListTblCell) { border-color:${ink('line')}!important; }\n    :root[data-supersap] .sapMLIB:not(.sapMLIBSelected):not(.sapMLIBActive) { background:${ink('cell')}!important; }\n    :root[data-supersap] :is(.sapMLIB.sapMLIBHoverable:hover,.sapMLIBSelected) { background:${ink('fill')}!important; }\n    :root[data-supersap] :is(.sapMListTblHeader,.sapMListTblHeaderCell,.sapUiTableColHdrCnt,.sapUiTableColHdr,.sapUiTableHeaderDataCell,.sapMListHdr,.sapMGHLI) { background:${ink('fill')}!important; border-color:${ink('line')}!important; }\n    :root[data-supersap] :is(.sapMListTblHeader,.sapUiTableColHdr) :is(.sapMText,.sapMLabel,.sapMColumnHeader) { color:${ink('soft')}!important; font-weight:600; }\n    :root[data-supersap] :is(.sapUxAPObjectPageSubSection,.sapUiForm,.sapMPanel,.sapUiTable,.sapMMessageStrip,.sapFCard,.sapMGT,.sapMObjLItem) { border-radius:12px!important; }\n    :root[data-supersap] :is(.sapMPanel,.sapUiTable,.sapFCard,.sapMGT) { border:1px solid ${ink('line')}!important; background:${ink('cell')}!important; box-shadow:none!important; overflow:hidden; }\n    :root[data-supersap] .sapMGT :is(.sapMGTTitle,.sapMGTSubHeaderTxt,.sapMText) { color:${ink('label')}!important; text-shadow:none!important; }\n    :root[data-supersap] .sapMITBSelected .sapMITBText,:root[data-supersap] .sapMITBSelected .sapMITBTextFilter { color:${ink('accent')}!important; font-weight:600; }\n    :root[data-supersap] :is(.sapMDialog,.sapMPopover,.sapMMessageToast,.sapMPopoverCont) { border-radius:16px!important; }\n    :root[data-supersap] :is(.sapMDialog,.sapMPopover) { border:1px solid ${ink('line')}!important; background:${ink('cell')}!important; box-shadow:0 16px 44px -8px rgba(0,0,0,.35)!important; }\n    :root[data-supersap] table:not([class*=sap]):not([role=presentation]) :is(td,th) { border-color:${ink('line')}!important; }\n    :root[data-supersap] :focus-visible { outline-color:${ink('accent')}!important; }`;\n\n  // ---- putting it on, and keeping it on: SAP brings style sheets and draws parts while it works ----\n  const root = document.documentElement, done = new Map(); // SAP's sheet: { size, sheet }\n  const made = (text) => { const s = new CSSStyleSheet(); s.replaceSync(text); return s; };\n  const shapes = made(SHAPES), ours = new Set([shapes]);\n  let wait = 0;\n  function put() {\n    wait = 0;\n    const list = [], fresh = [...document.styleSheets].filter((s) => { try { return !s.disabled && s.cssRules.length && done.get(s)?.size !== s.cssRules.length; } catch { return false; } });\n    if (fresh.length && count(fresh.map((s) => [...s.cssRules].map((r) => r.cssText).join('')).join(''))) done.clear();\n    for (const sheet of document.styleSheets) {\n      let size = -1; try { size = sheet.cssRules.length; } catch { /* another site's */ }\n      if (size <= 0 || sheet.disabled) continue;\n      let x = done.get(sheet);\n      if (!x || x.size !== size) { x = { size, sheet: made(read(sheet)) }; done.set(sheet, x); ours.add(x.sheet); }\n      list.push(x.sheet);\n    }\n    const next = [...document.adoptedStyleSheets.filter((s) => !ours.has(s)), ...list, shapes], now = document.adoptedStyleSheets;\n    if (next.length !== now.length || next.some((s, i) => s !== now[i])) document.adoptedStyleSheets = next;\n  }\n  const later = () => { wait ||= setTimeout(put, 60); };\n  // Colours that are written on the parts themselves.\n  const OWN = '[style*=color],[style*=background],[bgcolor],font[color]', dressed = new WeakMap();\n  function own(el) {\n    if (el.matches?.('[bgcolor]')) el.style.backgroundColor ||= el.getAttribute('bgcolor');\n    if (el.matches?.('font[color]')) el.style.color ||= el.getAttribute('color');\n    const text = el.getAttribute('style');\n    if (!text || dressed.get(el) === text || !/color|background/.test(text)) return;\n    for (const [name, use] of USES) { const value = el.style.getPropertyValue(name); if (value && !value.includes('--ss-')) el.style.setProperty(name, tones(value, use), el.style.getPropertyPriority(name)); }\n    dressed.set(el, el.getAttribute('style'));\n  }\n  const watch = new MutationObserver((all) => {\n    if (all.some((m) => m.type === 'childList')) soon();\n    for (const m of all) {\n      if (m.type === 'attributes') { own(m.target); continue; }\n      for (const n of m.addedNodes) {\n        if (n.nodeType !== 1) continue;\n        if (/^(STYLE|LINK)$/.test(n.nodeName)) later();\n        if (n.matches(OWN)) own(n);\n        for (const el of n.querySelectorAll(OWN)) own(el);\n      }\n      if (m.target.nodeName === 'STYLE') later();\n    }\n  });\n  // A last look at what came out: words that can hardly be told from what is behind them get the ink that can.\n  const light = (c) => { const [r, g, b] = c.slice(0, 3).map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };\n  const apart = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);\n  const numbers = (text) => { const n = (text.match(/[\\d.]+/g) || []).map(Number); return text.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : [n[0], n[1], n[2], n[3] ?? 1]; };\n  function behind(el) {\n    for (let x = el; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage.includes('url(')) return null; const c = numbers(s.backgroundColor); if (c[3] > 0.6) return light(c); }\n    return light(parts(INK.cell[Number(look() === 'dark')]));\n  }\n  let due = 0;\n  function check() {\n    due = 0;\n    if (!innerWidth || !document.body) return;\n    const at = Number(look() === 'dark'), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), seen = new Set(), wrong = [];\n    for (let n = walk.nextNode(); n && seen.size < 2500; n = walk.nextNode()) if (n.data.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentElement.nodeName)) seen.add(n.parentElement);\n    for (const el of seen) el.removeAttribute('data-ss-fix');\n    for (const el of seen) {\n      if (!el.offsetParent) continue;\n      const back = behind(el), c = numbers(getComputedStyle(el).color);\n      if (back == null || c[3] < 0.3 || apart(light(c), back) >= 3) continue;\n      wrong.push([el, apart(light(parts(INK.label[at])), back) >= apart(light(parts(INK.on[at])), back) ? 'label' : 'on']);\n    }\n    for (const [el, name] of wrong) el.setAttribute('data-ss-fix', name);\n  }\n  const soon = () => { due ||= setTimeout(() => (window.requestIdleCallback || setTimeout)(check), 350); };\n  const paint = () => { const now = look(); if (root.dataset.supersap !== now) root.dataset.supersap = now; soon(); };\n  paint(); put();\n  for (const el of document.querySelectorAll(OWN)) own(el);\n  watch.observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });\n  document.addEventListener('load', (e) => { if (e.target.nodeName === 'LINK') later(); }, true);\n  window.addEventListener('load', later);\n  for (const t of ['click', 'keyup', 'resize']) window.addEventListener(t, soon, true);\n  let checks = 0; const again = setInterval(() => { put(); if (++checks > 40) clearInterval(again); }, 1500); // rules that were added from code are not announced\n  return { paint, check };\n};\n\n// Runs in the portal's page and in every SAP frame inside it.\n// 1. Choosing a shortcut: while the student chooses, a press on a SAP link is not followed.\n//    Its name and address are handed to the overlay instead.\n//    With a mouse it is a press while Shift or Ctrl is held, and every other press works in SAP as always.\n// 2. SAP screens shown inside SuperSap: SAP's own top bar is hidden, and dress.js gives them SuperSap's design.\n// The frames and the top page share sessionStorage, so no message passes through SAP's code.\n// Exposes globalThis.SuperSapLinks.\n(() => {\n  const PICKING = 'supersap:picking', PICKED = 'supersap:picked', SCREEN = 'supersap:screen', BACK = 'supersap:back', BLANK = 'supersap:blank', LOOK = 'supersap:look';\n  const FRAME = 'supersap-app:'; // the name of a frame that SuperSap opened, followed by the shortcut's id\n  const SHELL = '/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html';\n  const clean = (s) => (s || '').replace(/\\s+/g, ' ').trim();\n  const read = (key) => { try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; } };\n  const picking = () => sessionStorage.getItem(PICKING) === '1';\n\n  // One lasting address per screen, or '' for what is not a screen of its own.\n  function tidy(href, base = location.href) {\n    let u;\n    try { u = new URL(clean(href), base); } catch { return ''; }\n    if (!/^https?:$/.test(u.protocol) || u.username || /log-?(off|out)/i.test(u.pathname)) return '';\n    if (u.origin !== location.origin) return u.href;\n    u.pathname = u.pathname.replace(/;jsessionid=[^/]*/i, '');\n    if (u.pathname === SHELL) return /^#[A-Za-z]\\w*-\\w+/.test(u.hash) && !u.hash.startsWith('#Shell-') ? `${u.origin}${SHELL}?sap-client=700&sap-language=HE&p-ushell-config=headerless${u.hash}` : '';\n    const here = new URL(location.href);\n    if (u.pathname === here.pathname && u.search === here.search) return ''; // a place in the same page\n    return u.href;\n  }\n  globalThis.SuperSapLinks = { PICKING, PICKED, SCREEN, BACK, BLANK, LOOK, FRAME, tidy, read, picked: null };\n\n  const top = window.top === window;\n  const ours = !top && window.name.startsWith(FRAME);\n  if (ours) return inside();\n  // A frame of SAP's own within such a screen: only its look.\n  const within = () => { try { for (let w = window.parent; w !== window.top; w = w.parent) if (w.name.startsWith(FRAME)) return true; } catch { /* another site */ } return false; };\n  if (!top && within()) return dress();\n\n  // ---- choosing ----\n  function hand(item) {\n    if (top) globalThis.SuperSapLinks.picked?.(item);\n    else sessionStorage.setItem(PICKED, JSON.stringify({ ...item, at: Date.now() }));\n  }\n  // By touch, what only moves between SAP's screens stays usable, so that every screen can be reached.\n  const MOVES = '[id^=tabIndex],[id^=subTabIndex],[class*=sapUshellAnchor],[class*=AnchorNavigationBar]';\n  function meant(el) {\n    const tile = el.closest('.sapUshellTile,.sapUshellLinkTile');\n    const link = tile?.querySelector('a[href]') || el.closest('a[href]');\n    const label = tile?.querySelector('.sapMGTTitle') || tile?.querySelector('[aria-label]') || link || el.closest('button,[role=button],[title],[aria-label]') || el;\n    const name = clean(label.innerText || label.getAttribute('aria-label') || label.title).slice(0, 60);\n    const url = link ? tidy(link.getAttribute('href')) : '';\n    return url ? { name: name || 'קיצור', url } : { none: true };\n  }\n  // The screen of SAP that this frame shows, if it is one.\n  function screen() {\n    if (top || innerWidth < 300 || innerHeight < 300 || !location.pathname.startsWith('/sap/bc/')) return null;\n    const url = tidy(location.href) || (location.pathname === SHELL ? '' : location.href);\n    return url ? { name: clean(document.title).slice(0, 60) || 'מסך מ-SAP', url } : null;\n  }\n  const touch = matchMedia('(pointer:coarse)'); // no keys to hold: there every press is a choice\n  const held = (e) => e.shiftKey || e.ctrlKey || e.metaKey;\n  function caught(e) {\n    if (!picking() || !(e.target instanceof Element) || e.target.id === 'supersap-host') return;\n    const key = e.type.startsWith('key');\n    if (key && e.key === 'Escape') { if (!top && e.type === 'keydown') hand({ cancel: true }); return; }\n    if (e.type === 'pointerdown') byTouch = e.pointerType === 'touch';\n    if (key && e.key !== 'Enter' && e.key !== ' ') return;\n    if (!held(e) && (!(byTouch || touch.matches) || e.target.closest(MOVES))) return;\n    if (e.type === 'contextmenu' && e.button) return; // on a Mac, Ctrl and a press ask for the menu\n    e.preventDefault();\n    e.stopImmediatePropagation();\n    if (e.type === 'click' || e.type === 'contextmenu' || (e.type === 'keydown' && !e.repeat)) {\n      const it = meant(e.target);\n      mark(null);\n      hand(it.none && held(e) ? screen() || it : it);\n    }\n  }\n  let byTouch = false;\n  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'auxclick', 'dblclick', 'contextmenu', 'keydown', 'keyup']) {\n    window.addEventListener(type, caught, { capture: true, passive: false });\n  }\n\n  // While the key is held, a frame around what the press would add, with its name.\n  let ring = null, over = null;\n  function mark(el) {\n    const it = el && meant(el), what = it && (it.none ? screen() : it);\n    if (!what) { ring?.remove(); ring = null; return; }\n    const box = (it.none ? document.documentElement : el.closest('.sapUshellTile,.sapUshellLinkTile') || el.closest('a[href]') || el).getBoundingClientRect(), css = 'all:initial;position:fixed;pointer-events:none;box-sizing:border-box;';\n    if (!ring) { ring = document.createElement('div'); ring.append(document.createElement('div')); document.documentElement.append(ring); }\n    const y = Math.max(0, box.top - 4), x = Math.max(0, box.left - 4);\n    ring.style.cssText = `${css}z-index:2147483646;top:${y}px;left:${x}px;width:${Math.min(innerWidth - x, box.right + 4 - x)}px;height:${Math.min(innerHeight - y, box.bottom + 4 - y)}px;border:3px solid #303d59;border-radius:10px;box-shadow:0 0 0 2px #fff,inset 0 0 0 2px #fff`;\n    ring.firstChild.style.cssText = `${css}position:absolute;inset:${box.height < 70 && box.bottom + 40 < innerHeight ? 'calc(100% + 4px) 0 auto 0;border-radius:8px' : 'auto 0 0 0'};padding:4px 10px;background:#303d59;color:#fff;font:600 14px/1.4 \"Segoe UI\",Arial,sans-serif;direction:rtl;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap`;\n    ring.firstChild.textContent = `+ ${what.name}`;\n  }\n  const follow = (e) => {\n    if (e.type === 'mousemove') over = e.target instanceof Element && e.target.id !== 'supersap-host' ? e.target : null;\n    if (ring || held(e)) mark(picking() && held(e) && over?.isConnected ? over : null);\n  };\n  for (const type of ['mousemove', 'keydown', 'keyup']) window.addEventListener(type, follow, { capture: true, passive: true });\n  for (const type of ['blur', 'scroll', 'mouseout']) window.addEventListener(type, (e) => { if (ring && (type !== 'mouseout' || !e.relatedTarget)) mark(null); }, { capture: true, passive: true });\n\n  // The screen that is open now can be added as it is.\n  if (!top) setInterval(() => {\n    const now = picking() && !document.hidden && screen();\n    if (now) sessionStorage.setItem(SCREEN, JSON.stringify({ ...now, at: Date.now() }));\n  }, 700);\n\n  // ---- a SAP screen inside SuperSap ----\n  function inside() {\n    dress();\n    // Some SAP screens stay empty inside another page. The overlay then offers a tab of their own.\n    // Only time in which the student sees the screen counts: one that is read in advance may be slow.\n    let waited = 0;\n    const seen = () => { try { return !document.hidden && innerWidth > 0 && (window.frameElement?.checkVisibility?.({ checkVisibilityCSS: true, visibilityProperty: true }) ?? true); } catch { return true; } };\n    const look = setInterval(() => {\n      if (document.body?.innerText.trim()) clearInterval(look);\n      else if (seen() && ++waited >= 15) { clearInterval(look); sessionStorage.setItem(BLANK, JSON.stringify({ name: window.name, at: Date.now() })); }\n    }, 1000);\n    const start = location.hash;\n    window.addEventListener('hashchange', () => { // SAP's home screen would open here: show the chosen screen again\n      if (location.pathname === SHELL && start && (!location.hash || location.hash.startsWith('#Shell-'))) location.replace(start);\n    });\n    window.addEventListener('storage', (e) => {\n      if (e.key === BACK && read(BACK)?.name === window.name && window.navigation?.canGoBack) window.navigation.back();\n    });\n  }\n\n  // ---- SuperSap's design, and its font ----\n  function dress() {\n    const go = () => {\n      if (!globalThis.SuperSapDress) return;\n      const { paint } = SuperSapDress(() => (sessionStorage.getItem(LOOK) === 'dark' ? 'dark' : 'light'));\n      window.addEventListener('storage', (e) => { if (e.key === LOOK) paint(); });\n    };\n    if (document.documentElement) go(); else document.addEventListener('readystatechange', go, { once: true });\n    const RANGE = { hebrew: 'U+0590-05FF,U+20AA,U+FB1D-FB4F', latin: 'U+0000-02FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212' };\n    for (const script of ['hebrew', 'latin']) for (const weight of ['400', '600']) (async () => {\n      const web = window.top.SuperSapWeb, bytes = web ? web.plex[script][weight] : await (await fetch(chrome.runtime.getURL(`fonts/Plex-${script}-${weight}.woff2`))).arrayBuffer();\n      document.fonts.add(await new FontFace('SuperSap Plex', bytes, { weight, unicodeRange: RANGE[script] }).load());\n    })().catch(() => { /* the font of the system */ });\n  }\n})();\n";
const FONT = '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';
const CSS_TEXT = "/* The design: an engineer's page. Quiet neutral surfaces, hairlines instead of shadows and glass, one ink blue\n   (#303D59, from the student's palette) that marks what is pressed or chosen, and colour only where it means a course.\n   The drawing, the handwriting and the timetable are where the colour is. Spacing is in steps of 4.\n   Radii: 16 for the page itself, 12 for a card, 10 for a control, 6 for a tag.\n   Worked out with unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. */\n:host { --page:#f5f6f7; --label:#15171c; --label-2:#575d68; --accent:#303d59; --accent-text:#303d59; --on:#fff; --cell:#fff; --fill:#f3f4f6; --line:#e4e6ea; --warn:#b42318; --good:#17703f; --owed-on:#ffb9b0; --edge:#868c97; --desk:#eceef1; --sheet:#fff; --sheet-ink:#15171c; --corner:#c3c8d0; --rail:#e4e6ea; --partly:#9aa6ba;\n  --arrow:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23868c97' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E\");\n  --second:#eceef1; --second-2:#e0e3e8; --hover:rgba(21,23,28,.05); --active:rgba(21,23,28,.09); --shade:rgba(21,23,28,.16);\n  --sans:\"SuperSap Plex\",-apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",Roboto,Arial,sans-serif;\n  --ease:cubic-bezier(.22,1,.36,1); }\n/* One colour per course, the same in the list, the credit bar and the timetable. */\n.mine,.bar span,.meeting { --tint:hsl(var(--hue) 48% 94%); --ink:hsl(var(--hue) 48% 23%); --solid:hsl(var(--hue) 50% 33%); }\n* { box-sizing:border-box; }\n[hidden] { display:none !important; }\n.panel,.dock { font:16px/1.45 var(--sans); color:var(--label); }\n:host { interpolate-size:allow-keywords; }\n.panel { position:fixed; inset:0; overflow-y:auto; overscroll-behavior:contain; scroll-padding:160px 0 20px; padding:0 clamp(12px,2.4vw,32px) 32px; background:var(--page);\n  opacity:0; visibility:hidden; transition:opacity .3s var(--ease),visibility 0s .35s; }\n.is-open .panel { opacity:1; visibility:visible; pointer-events:auto; transition-delay:0s; }\nbutton,input,select,textarea { font:inherit; color:inherit; }\nbutton { cursor:pointer; border:0; background:none; }\n:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }\nh2,h3,p { margin:0; }\nbdi { overflow-wrap:anywhere; } bdi[dir=ltr] { white-space:nowrap; }\nsvg { flex:none; width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round; }\nsmall { display:block; color:var(--label-2); font-size:14px; font-weight:400; }\n\n/* the frame: a bar and a menu that lie on the page itself */\nheader { position:sticky; top:0; z-index:2; display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr); align-items:center; gap:8px; max-width:1440px; margin:0 auto; padding:8px 0 16px; background:var(--page); }\n.panel:focus-visible { outline:0; }\n.side { display:flex; align-items:center; gap:6px; min-width:0; } .brand + .side { justify-content:flex-end; }\n.brand { display:flex; align-items:center; gap:8px; } .brand svg { width:32px; height:29px; } .hero { fill:var(--label); stroke:none; } .arms { stroke:var(--label); stroke-width:19; } .cape { fill:var(--label-2); stroke:none; opacity:.75; }\n.brand { padding:6px 12px; border-radius:10px; font-size:18px; font-weight:600; }\n/* progress towards the degree, always in sight */\n.meters { grid-column:1/-1; display:grid; grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); gap:0; min-height:76px; padding:12px 4px; border-radius:12px; background:var(--cell); box-shadow:inset 0 0 0 1px var(--line); text-align:start; }\n.meters:hover { box-shadow:inset 0 0 0 1px var(--edge); }\n.meters[aria-pressed=true] { box-shadow:inset 0 0 0 2px var(--accent); }\n.meters > .soft { align-self:center; padding:0 14px; }\n.meter { display:grid; align-content:start; gap:3px; min-width:0; padding:0 14px; border-inline-start:1px solid var(--line); }\n.meter:first-child { border:0; }\n.meter .name { overflow:hidden; font-size:14px; line-height:1.3; text-overflow:ellipsis; white-space:nowrap; color:var(--label-2); }\n.amount { font-size:15px; line-height:1.25; text-align:right; font-variant-numeric:tabular-nums; color:var(--label-2); }\n.amount b { font-size:20px; font-weight:600; color:var(--label); }\n.unsure .amount b,.unsure small { color:var(--accent-text); }\n.track { position:relative; display:block; height:4px; margin-top:6px; overflow:hidden; border-radius:2px; background:var(--rail); }\n.track > span { position:absolute; inset:0 0 0 auto; border-radius:2px; background:var(--accent); }\n.track > .now,.key .part { background:var(--partly); }\n.degree { margin:18px 0 20px; }\n.degree li { display:grid; grid-template-columns:150px minmax(0,1fr) 170px auto; align-items:center; gap:20px; min-height:76px; border-top:1px solid var(--line); }\n.degree .whole { border-top:0; font-size:19px; }\n.degree .track { height:8px; margin:0; border-radius:4px; }\n.sum .amount { display:block; }\n.degree label { display:flex; align-items:center; gap:10px; font-size:15px; color:var(--label-2); }\n.degree input { width:92px; height:44px; padding:0 12px; border:1px solid var(--edge); border-radius:10px; background:var(--cell); color:var(--label); font-size:16px; }\n.key { display:flex; align-items:center; gap:8px; margin:14px 0 26px; font-size:15px; color:var(--label-2); }\n.key span { width:22px; height:10px; border-radius:5px; background:var(--accent); }\n.key .part { margin-inline-start:14px; }\n\n/* when registration opens or closes */\n.window { box-shadow:inset 0 0 0 1px var(--line); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px 28px; margin-bottom:26px; padding:20px; border-radius:12px; background:var(--fill); }\n.window b { font-size:18px; }\n.pull > div:first-child { flex:1; min-width:240px; } .pull .tick { flex-basis:100%; margin-top:-6px; font-size:15px; }\n.note { order:1; flex-basis:100%; display:flex; flex-wrap:wrap; align-items:center; gap:10px 14px; padding:12px 16px; border-radius:10px; background:var(--cell); white-space:pre-line; } .note:empty { display:none; } .note p { flex:1; min-width:240px; font-weight:600; }\n.clock { display:flex; gap:18px; }\n.clock span { min-width:46px; text-align:center; }\n.clock b { display:block; font-size:28px; line-height:1.15; font-weight:600; font-variant-numeric:tabular-nums; }\n.clock small,.window small { font-size:14px; }\n\n.theme { display:grid; place-items:center; min-width:72px; padding:0 14px; }\n.theme svg { width:auto; height:24px; } .theme svg[viewBox=\"0 0 44 32\"] { height:32px; }\n\n/* the way into the catalogue */\n.find { position:relative; margin-bottom:26px; }\n.find svg { position:absolute; inset-inline-start:18px; top:18px; color:var(--label-2); pointer-events:none; }\ninput[type=search] { width:100%; height:56px; padding:0 20px; padding-inline-start:52px; border:1px solid var(--edge); border-radius:12px; background:var(--cell); font-size:18px; }\n.seek { margin-bottom:20px; } .seek input[type=search] { height:56px; padding-inline-start:20px; font-size:18px; }\ninput[type=search]::placeholder { color:var(--label-2); opacity:1; }\n.auto::placeholder { color:var(--label-2); opacity:.7; }\n.tag.mark { --tint:hsl(145 50% 90%); --ink:hsl(150 80% 18%); }\n.naming { display:flex; flex-wrap:wrap; gap:8px; margin:8px 0; } .naming input { width:min(320px,100%); height:44px; padding:0 14px; border:1px solid var(--edge); border-radius:10px; background:var(--cell); } .hello > .pill { margin:4px 0 8px; }\n.hello { margin-bottom:22px; } .hello b { display:block; margin-bottom:6px; font:400 clamp(34px,4.4vw,46px)/1.25 var(--hand,\"OH Yael Leibushor\"),\"OH Yael Leibushor\",-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif; overflow-wrap:anywhere; } .hello .greeting { display:flex; align-items:center; gap:4px 18px; } .greeting b { min-width:0; } .greeting i { font:inherit; color:inherit; } .typing { display:grid !important; } .typing i { grid-area:1/1; } .typing i:first-child { opacity:0; }\n/* the drawing beside it: ink of the same colour as the handwriting, over crayon */\n.doodle { width:118px; height:98px; margin:-14px 0 -4px; overflow:visible; stroke-width:2.1; } .doodle .ray { stroke:#e08a00; stroke-width:2.6; } .doodle .thin { stroke:#d99200; stroke-width:1.5; } .doodle .dot { stroke-width:3.6; } .doodle .tune { stroke:var(--accent-text); } .doodle .glint { stroke:#fff; stroke-width:1.8; }\n.sun,.low,.moon,.bird,.star,.lens,.yawn { stroke:none; } .sun { fill:#ffd35c; } .low { fill:#ffb45e; } .moon,.star { fill:#ffe08a; } .bird { fill:#8fd0f5; } .doodle .face,.doodle .yawn { stroke:#1b1d24; } .doodle .lens { fill:#1b1d24; stroke:#1b1d24; stroke-width:1.6; } .doodle .yawn { fill:#b8473d; }\n.extra:empty { display:none; } .fresh { display:flex; align-items:center; gap:2px; font-size:14px; color:var(--label-2); } .fresh .pill { display:grid; place-items:center; min-width:44px; padding:0 10px; } .fresh svg { width:20px; height:20px; } .fresh.failed { color:var(--warn); } .fresh [aria-busy=true] svg { animation:spin 1s linear infinite; } @keyframes spin { to { transform:rotate(1turn); } } @media (prefers-reduced-motion:reduce) { .fresh [aria-busy=true] svg { animation:none; } }\n.hello span { display:block; color:var(--label-2); } .hello small { margin-top:4px; }\n.onphone { display:none; } .howto { margin:0 0 14px; padding-inline-start:22px; } .howto li { padding:3px 0; }\n.sides { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-bottom:24px; } .attached li { min-height:52px; } .attached { margin:0 0 12px; } .side-of { display:grid; align-content:start; gap:2px; padding:16px; border-radius:12px; background:var(--fill); text-align:start; } .side-of[aria-pressed=true] { background:var(--accent); color:var(--on); } .side-of small { font-size:14px; color:inherit; } .side-of .big { font-size:22px; }\n.choice { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:18px; }\n.same textarea { width:100%; min-height:88px; margin:10px 0; padding:10px 14px; border:1px solid var(--edge); border-radius:10px; background:var(--cell); font-size:16px; overflow-wrap:anywhere; }\n.link { flex-basis:100%; }\n.pill { height:44px; padding:0 16px; border-radius:10px; white-space:nowrap; font-weight:500; }\n.pill:hover { background:var(--hover); }\n.pill[aria-pressed=true] { background:var(--active); font-weight:600; }\n.primary,.primary:hover { background:var(--accent); color:var(--on); }\n.pill:active:not(:disabled),.chip:active,.pick:active,.dock:active { transform:scale(.97); }\n.layout { display:grid; grid-template-columns:240px minmax(0,1fr); gap:24px; max-width:1440px; margin:0 auto; align-items:start; }\naside { position:sticky; top:160px; max-height:calc(100vh - 176px); overflow-y:auto; scrollbar-width:thin; scrollbar-color:var(--line) transparent; padding:1px 1px 8px; }\n.entry { display:flex; align-items:center; gap:12px; width:100%; min-height:48px; padding:8px 12px; border-radius:10px; text-align:start; font-weight:500; }\n.entry { position:relative; isolation:isolate; }\n.entry[aria-current=page] { font-weight:600; }\n.entry[aria-current=page]::before { content:\"\"; position:absolute; inset:0; z-index:-1; pointer-events:none; border-radius:inherit; background:var(--cell); box-shadow:inset 0 0 0 1px var(--line); }\n.entry:hover { background:var(--hover); }\n.entry small { color:inherit; }\naside .entry { min-height:40px; margin-bottom:2px; padding-block:6px; font-weight:400; color:var(--label-2); } aside .entry[aria-current=page] { font-weight:600; color:var(--label); }\n.entry[aria-expanded] svg:last-child { width:16px; height:16px; margin-inline-start:auto; transition:transform .2s var(--ease); } .entry[aria-expanded=true] svg:last-child { transform:rotate(180deg); } .entry[aria-expanded] svg:first-child { stroke-width:3.4; } nav > .soft { padding:8px 12px; font-size:14px; }\naside label { display:flex; align-items:center; gap:10px; min-height:44px; margin-top:8px; padding:0 12px; font-size:14px; cursor:pointer; }\ninput[type=checkbox] { width:18px; height:18px; margin:0; accent-color:var(--accent); }\n.dock { position:fixed; left:20px; bottom:20px; height:48px; padding:0 20px; border-radius:12px; background:var(--accent); color:var(--on); box-shadow:0 0 0 1px rgba(255,255,255,.2),0 8px 24px var(--shade); font-weight:600; pointer-events:auto; }\n.is-open .dock { opacity:0; pointer-events:none; }\n\n/* content */\nmain { padding:24px 28px 32px; border-radius:16px; background:var(--cell); box-shadow:inset 0 0 0 1px var(--line); }\n.row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px 20px; margin-bottom:22px; }\n.row h2 { flex:1; }\nmain h2 { font-size:28px; line-height:1.2; font-weight:600; }\nh3 { font-size:16px; font-weight:600; }\n.soft { margin-bottom:10px; color:var(--label-2); }\n.credits { margin-bottom:14px; }\n.credits b { font-size:20px; font-weight:600; }\n.bar { display:flex; gap:2px; height:24px; margin-top:8px; border-radius:6px; overflow:hidden; }\n.bar span { flex:1 1 0; display:grid; place-items:center; background:var(--solid); color:#fff; font-size:14px; font-weight:600; }\nul.kinds { display:flex; flex-wrap:wrap; gap:2px 18px; margin-top:10px; color:var(--label-2); font-size:15px; }\n.kinds b { color:var(--label); font-size:15px; }\n.section { margin:28px 0 4px; font-size:20px; }\n.asks li { display:flex; align-items:center; gap:14px; min-height:68px; padding:10px 8px; border-top:1px solid var(--line); }\n.asks li:first-child { border-top:0; }\n.asks .name { min-width:min(250px,100%); } .asks .sorter { flex:0 1 auto; justify-content:flex-end; }\n.rooms li { display:grid; grid-template-columns:minmax(0,230px) minmax(120px,1fr) minmax(0,300px); gap:10px 24px; padding-block:14px; }\n.taken { display:grid; gap:4px; } .slotline { display:flex; gap:2px; height:14px; } .slotline i { flex:1 1 0; border-radius:3px; background:var(--partly); } .slotline .free { background:var(--accent); } .slotline .past { background:var(--rail); }\n.edges { display:flex; justify-content:space-between; font-size:13px; line-height:1.3; color:var(--label-2); font-variant-numeric:tabular-nums; }\n.when { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:14px; } .when .chips { margin-bottom:0; } .when .chip { background:var(--fill); color:var(--label); } .when .chip:hover { background:var(--second-2); } .when .chip[aria-pressed=true] { background:var(--accent); color:var(--on); }\n.legend { display:flex; flex-wrap:wrap; gap:6px 18px; font-size:14px; color:var(--label-2); } .legend span { display:flex; align-items:center; gap:7px; } .legend i { width:16px; height:10px; border-radius:3px; background:var(--partly); } .legend .free { background:var(--accent); } .legend .past { background:var(--rail); }\n.ranges { display:flex; flex-wrap:wrap; gap:8px; } .ranges .points { align-self:center; }\n.rooms .plain { grid-template-columns:minmax(0,1fr) minmax(0,1.6fr); }\n.where { margin-bottom:26px; } .where h3 { margin-bottom:4px; } .bookings li { justify-content:space-between; } .bookings .ranges { justify-content:flex-end; } .form.thirds { grid-template-columns:repeat(3,minmax(0,1fr)); }\n.said { scroll-margin-top:90px; } .notice.done { box-shadow:inset 0 0 0 1.5px var(--accent); }\n.approve { grid-column:1/-1; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px 20px; } .approve > span { display:grid; gap:2px; } .roomrules { display:grid; gap:6px; font-size:14px; line-height:1.5; overflow-wrap:anywhere; }\n.booking { grid-column:1/-1; display:grid; grid-template-columns:repeat(2,minmax(0,170px)) minmax(0,1fr); align-items:end; gap:12px 16px; padding:16px; border-radius:12px; background:var(--fill); } .booking .soft { grid-column:1/-1; }\n.sorter,.split { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }\n.sorter input { width:72px; height:44px; padding:0 10px; border:1px solid var(--edge); border-radius:10px; background:var(--cell); color:var(--label); font-size:16px; }\n.split { flex-basis:100%; justify-content:inherit; font-size:15px; color:var(--label-2); } \n.more { margin-top:22px; border-top:1px solid var(--line); } .more > summary::before { display:none; } .more > .soft { padding:0 8px; }\n/* each exam ends in a door sign */\n.exams { margin-top:16px; }\n.exams li { display:grid; grid-template-columns:84px minmax(0,1fr) auto; align-items:center; gap:18px; padding:16px 8px; border-top:1px solid var(--line); }\n.exams li:first-child { border-top:0; }\n.date { display:grid; justify-items:center; padding-inline-end:14px; border-inline-end:5px solid var(--solid); font-size:15px; color:var(--label-2); }\n.date b { font-size:30px; line-height:1.1; font-weight:600; color:var(--label); font-variant-numeric:tabular-nums; }\n.what { display:grid; gap:2px; font-size:15px; color:var(--label-2); } .what .name { color:var(--label); }\n.room { display:grid; justify-items:center; min-width:150px; padding:10px 18px; border-radius:10px; background:var(--solid); color:#fff; } .room small { font-size:14px; color:inherit; }\n.room b { max-width:260px; font-size:20px; line-height:1.25; font-weight:600; text-align:center; } .room span { font-size:17px; }\n.saved { font-size:15px; font-weight:600; color:var(--accent-text); } .saved:empty { display:none; } .saved:not(:empty)::before { content:\"\"; display:inline-block; width:5px; height:10px; margin-inline-end:8px; border:solid; border-width:0 2px 2px 0; transform:rotate(45deg) translate(-1px,-2px); }\n.room.none { background:none; box-shadow:inset 0 0 0 1px var(--edge); font-size:15px; color:var(--label-2); }\n.course { border-top:1px solid var(--line); }\n.course:first-child { border-top:0; }\nsummary { display:flex; align-items:center; gap:14px; min-height:68px; padding:10px 8px; border-radius:10px; cursor:pointer; list-style:none; }\nsummary:hover { background:var(--fill); }\nsummary::before { content:\"\"; flex:none; align-self:stretch; width:5px; margin:4px 0; border-radius:3px; background:var(--line); }\n.mine > summary::before { background:var(--solid); }\n.name { flex:1; min-width:0; font-size:17px; font-weight:600; }\n.tag { padding:3px 8px; border-radius:6px; background:var(--tint); color:var(--ink); font-size:14px; font-weight:500; }\n.points { min-width:64px; color:var(--label-2); white-space:nowrap; text-align:end; }\nsummary svg { color:var(--label-2); transition:transform .3s var(--ease); }\n[open] > summary svg { transform:rotate(180deg); }\n.body { padding:6px 27px 22px; }\n.facts { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:20px; margin-bottom:18px; }\n.fact { color:var(--label-2); font-size:15px; }\n.fact h3 { margin-bottom:4px; color:var(--label); }\n.fact b { color:var(--label); }\n.big { font-size:28px; line-height:1.1; font-weight:600; }\nul { margin:6px 0 0; padding:0; list-style:none; }\n.group { display:flex; align-items:center; gap:18px; padding:14px 0; border-top:1px solid var(--line); }\n.group h3 { flex:0 0 92px; }\n.events { flex:1; min-width:0; }\n.event { display:grid; grid-template-columns:64px minmax(0,1fr) minmax(0,1fr); gap:12px; padding:3px 0; font-size:15px; }\n.event b { font-weight:500; }\n.event span:last-child { color:var(--label-2); }\n.seats { display:block; margin-top:4px; color:var(--label-2); font-size:14px; }\n.seats b { color:var(--label); font-weight:600; }\n.full b { color:var(--warn); }\n.clash { color:var(--warn); font-size:14px; font-weight:600; }\n.take { display:flex; flex-direction:column; gap:8px; }\n.group .primary:not(.send) { background:var(--second); color:var(--accent-text); font-weight:600; }\nbutton:disabled { cursor:default; color:var(--label-2); background:none; }\n.notice { margin-bottom:20px; padding:12px 18px; border-radius:10px; background:var(--fill); }\n.empty { display:grid; justify-items:center; gap:8px; margin:12vh auto; max-width:420px; text-align:center; color:var(--label-2); }\n.empty h3 { color:var(--label); font-size:20px; }\n.empty .pill { margin-top:10px; }\n\n/* the semester list, and every other choice */\nselect { height:44px; max-width:100%; padding:0 16px; padding-inline-end:38px; border:0; border-radius:10px; appearance:none; cursor:pointer; background:var(--fill) var(--arrow) no-repeat left 14px center/12px; }\n.row select { font-weight:600; }\noption { background:var(--cell); color:var(--label); }\n.soft-fill { background:var(--second); color:var(--accent-text); font-weight:600; }\n.soft-fill:hover { background:var(--second-2); } .window .soft-fill { background:var(--cell); }\n.danger-text { background:var(--fill); color:var(--warn); } .danger-text:hover { background:var(--line); }\n.danger,.danger:hover { background:#c0281f; color:#fff; }\n.actions,.buttons { display:flex; flex-wrap:wrap; gap:10px; margin:6px 0 20px; }\n.problem { white-space:pre-line; color:var(--warn); font-weight:600; }\nul.plain { margin:0; }\ni { font-style:normal; font-weight:400; font-size:14px; color:var(--label-2); }\na { color:var(--accent-text); }\n\n/* the one place where something is sent to SAP */\n.sheet { width:min(480px,calc(100vw - 32px)); max-height:calc(100vh - 48px); overflow-y:auto; padding:26px 28px 24px; border:0; border-radius:16px; pointer-events:auto; background:var(--cell); color:var(--label); font:16px/1.45 var(--sans); box-shadow:0 0 0 1px var(--line),0 16px 48px rgba(21,23,28,.2); }\n.sheet::backdrop { background:rgba(21,23,28,.4); }\n.sheet h2 { margin-bottom:12px; font-size:22px; line-height:1.25; }\n.sheet p,.sheet ul { margin-bottom:12px; } .sheet [aria-live] p { margin-bottom:8px; }\n.dates { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:12px; margin:4px 0 14px; }\n.sheet .buttons { margin:18px 0 0; }\n\n/* a document from SAP */\n.wide.sheet { width:min(1040px,calc(100vw - 32px)); }\n.sheet .row { flex-wrap:nowrap; margin-bottom:16px; }\n.sheet .row h2 { margin:0; overflow-wrap:anywhere; }\n.page iframe { display:block; width:100%; height:calc(100vh - 190px); border:0; border-radius:10px; background:#fff; }\n.page canvas { display:block; width:100%; height:auto; margin-bottom:12px; border-radius:6px; background:#fff; }\n.page img { display:block; max-width:100%; margin:0 auto; }\na.pill { display:inline-flex; align-items:center; text-decoration:none; }\nh4 { margin:14px 0 4px; font-size:16px; font-weight:600; }\n.alert { position:fixed; inset:auto 0 24px; z-index:5; display:flex; align-items:center; gap:14px; width:fit-content; max-width:calc(100vw - 32px); margin:0 auto; padding:10px 20px; border-radius:12px; background:#b3261e; color:#fff; font-weight:600; }\n.alert .pill { background:#fff; color:#8c1d18; } .undo { margin-inline:auto 24px; background:#24272c; box-shadow:0 8px 24px var(--shade),0 0 0 1px rgba(255,255,255,.16); } .undo .pill { color:#15171c; }\n\n/* choosing from a long list of names */\n.filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; margin:-6px 0 20px; }\n.filters label { display:grid; gap:6px; font-size:15px; color:var(--label-2); } .filters select { width:100%; font-weight:500; color:var(--label); text-overflow:ellipsis; }\n.avg { font-size:15px; white-space:nowrap; color:var(--label-2); } .avg b { font-size:17px; color:var(--label); }\n.loading { display:grid; gap:10px; } .loading progress { width:100%; height:8px; accent-color:var(--accent); }\n.faculties { columns:2; column-gap:32px; }\n.faculties button { display:flex; justify-content:space-between; align-items:center; gap:14px; width:100%; min-height:52px; padding:8px; border-radius:10px; text-align:start; break-inside:avoid; font-weight:500; }\n.faculties button:hover { background:var(--fill); }\n\n/* requests: certificates lie on a desk as sheets of paper with a turned corner */\n.lead { margin-bottom:14px; font-size:20px; }\n.shelf { display:grid; grid-template-columns:repeat(auto-fill,minmax(148px,1fr)); gap:18px 16px; margin:0 -28px; padding:24px 28px 28px; background:var(--desk); }\n.shelf .soft { grid-column:1/-1; margin:0; color:var(--label); }\n.paper { --fold:26px; position:relative; display:flex; flex-direction:column; justify-content:space-between; gap:18px; min-height:176px; padding:18px 16px 14px; text-align:start; background:linear-gradient(135deg,transparent calc(var(--fold)*.707),var(--sheet) 0); color:var(--sheet-ink); filter:drop-shadow(0 1px 1px rgba(21,23,28,.16)); transition:transform .25s var(--ease); }\n.paper::before { content:\"\"; position:absolute; top:0; left:0; width:var(--fold); height:var(--fold); background:var(--corner); clip-path:polygon(100% 0,100% 100%,0 100%); }\n.paper b { padding-inline-end:14px; font-size:17px; line-height:1.3; font-weight:600; }\n.paper span { font-size:14px; }\n.paper:hover,.paper:focus-visible { transform:translateY(-2px); }\n.paper:active { transform:translateY(-1px); }\n.state { font-size:15px; }\n.off { color:var(--label-2); }\n.open summary::before { background:var(--accent); }\n.nested { padding-block:0 14px; }\n.nested .name { font-size:16px; font-weight:500; }\n.nested summary { min-height:52px; }\n.files li { padding:6px 0; font-size:17px; font-weight:600; }\n\n/* forms */\n.form { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px 24px; margin-bottom:22px; align-items:end; }\n.form h3,.form .explain,.wide { grid-column:1/-1; }\n.explain { max-width:70ch; color:var(--label-2); font-size:15px; }\n.field { display:grid; gap:6px; font-weight:600; }\n.field input,.field select,.field textarea { width:100%; min-height:44px; padding:0 14px; border:1px solid var(--edge); border-radius:10px; background-color:var(--cell); font-weight:400; }\n.field select { padding-inline-end:38px; }\n.field textarea { min-height:110px; padding-block:10px; }\n.field :disabled { background-color:var(--fill); }\n.filed { display:flex; flex-wrap:wrap; align-items:center; gap:8px 14px; font-weight:400; } .filed .soft { margin:0; min-width:0; overflow-wrap:anywhere; } .words { display:grid; gap:6px; line-height:1.55; overflow-wrap:anywhere; } .words p { margin:0; } .words :is(ol,ul),.terms > ul { margin:0; padding-inline-start:22px; }\n.terms { display:grid; gap:12px; max-height:320px; margin-bottom:14px; padding:16px; border-radius:12px; background:var(--fill); overflow-y:auto; font-size:15px; } .permit > .wide { padding:0; } .permit > .wide > .tick { align-items:flex-start; padding-block:8px; } .permit > .wide > .tick input { flex:none; margin-top:4px; }\n.bad :is(input,select,textarea) { border:2px solid var(--warn); } .why { color:var(--warn); font-weight:500; }\n.tick { display:flex; align-items:center; gap:10px; min-height:44px; cursor:pointer; }\n\n/* building a timetable */\n.chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px; }\n.chip { display:grid; padding:8px 16px; border-radius:10px; background:var(--tint); color:var(--ink); text-align:start; font-size:14px; line-height:1.35; }\n.chip b { font-size:15px; font-weight:600; }\n.chip[aria-pressed=true] { background:var(--solid); color:#fff; }\n.sift .chip { background:var(--second); color:var(--label); } .sift .chip[aria-pressed=true] { background:var(--accent); color:var(--on); } .bubble .chip { background:var(--cell); color:var(--label); } .bubble .chip[aria-pressed=true] { background:var(--accent); color:var(--on); } .pill.chosen { background:var(--fill); color:var(--label); }\n.bubble { display:flex; flex-wrap:wrap; gap:8px; width:fit-content; max-width:100%; margin:10px 0 20px; padding:12px; border-radius:12px; background:var(--fill); } .bubble p { margin:4px 8px; } .kinds li:has(button) { margin-inline-start:auto; }\n.builder { margin-bottom:22px; }\n.table { display:grid; grid-template-columns:52px repeat(var(--days),minmax(96px,1fr)); }\n.head { padding-bottom:10px; text-align:center; font-weight:600; }\n.hours span { display:block; height:60px; color:var(--label-2); font-size:14px; transform:translateY(-.7em); }\n.day { position:relative; height:calc(var(--hours)*60px); border-inline-start:1px solid var(--line);\n  background:repeating-linear-gradient(var(--line) 0 1px,transparent 1px 60px); }\n.meeting { position:absolute; overflow:hidden; padding-block:7px; padding-inline:13px 8px; border:2px solid var(--cell); border-radius:10px; background:var(--tint) padding-box; color:var(--ink); font-size:14px; line-height:1.35; }\n.meeting::before { content:\"\"; position:absolute; inset-block:7px; inset-inline-start:5px; width:3px; border-radius:2px; background:var(--solid); }\n.meeting b,.meeting span { display:block; }\n.meeting b { overflow-wrap:anywhere; font-size:15px; line-height:1.25; font-weight:600; }\n.overlap { padding-block:6px; padding-inline:13px 4px; font-size:13px; box-shadow:inset 0 0 0 2px var(--warn); }\n\n.overlap b { font-size:13.5px; }\n\n.slot { border-style:dashed; border-color:var(--solid); background:var(--cell); }\n.slot::before { display:none; }\n.slot,.narrow { padding-block:6px; padding-inline:13px 4px; font-size:13px; } .slot { padding-inline:6px; }\n.picks { display:flex; flex-wrap:wrap; gap:4px; margin-top:4px; }\n.pick { min-width:30px; height:26px; padding:0 6px; border-radius:9px; background:var(--tint); color:var(--ink); font-weight:600; font-size:13px; }\n.pick:hover,.lit,.pick[aria-pressed=true] { background:var(--solid); color:#fff; }\n.pick.full { text-decoration:line-through; opacity:.75; }\n\n/* arranging: everything that can be moved gets a handle */\n.custom { display:grid; place-items:center; min-width:56px; padding:0 14px; } .custom svg { width:26px; height:26px; } a.entry { color:inherit; text-decoration:none; } .extra { display:flex; flex-wrap:wrap; gap:10px; }\n.custom[aria-pressed=true] { background:var(--accent); color:var(--on); }\n.moving { cursor:grab; touch-action:none; user-select:none; }\n.held { position:relative; z-index:1; cursor:grabbing; background:var(--cell); box-shadow:0 10px 26px -8px var(--shade),inset 0 0 0 2px var(--accent); }\n.grip,.drop { display:grid; flex:none; place-items:center; width:32px; height:32px; padding:0; border-radius:10px; }\n.grip { cursor:inherit; color:var(--label-2); } .grip svg { stroke-width:3; }\n.drop:hover { background:var(--fill); color:var(--warn); } .drop svg { width:18px; height:18px; }\n.entry.moving { gap:6px; padding:8px 6px; } .entry.moving span { flex:1; min-width:0; }\n.editing .entry.moving,.editing .meter.moving { border-radius:10px; box-shadow:inset 0 0 0 1px var(--edge); } .editing .entry.moving { margin-bottom:6px; }\n.editing .entry.held,.editing .meter.held { box-shadow:0 10px 26px -8px var(--shade),inset 0 0 0 2px var(--accent); }\ndiv.meters { gap:8px; padding:8px; } .meter.moving { gap:0; padding:4px 10px 8px; border:0; } .tools { display:flex; justify-content:space-between; margin-inline:-6px; }\n.parts li { border-radius:10px; } .names input { flex:1; min-width:0; height:44px; padding:0 14px; border:1px solid var(--edge); border-radius:10px; background:var(--cell); }\n.window .primary { flex:none; } .window .actions { margin:0; } .end { margin-top:30px; }\n/* a SAP screen inside SuperSap */\n.app iframe { display:block; width:100%; height:max(520px,calc(100vh - 300px)); border:1px solid var(--line); border-radius:10px; background:var(--cell); }\n/* Opened in advance: it has its size, so SAP draws it right, and nobody sees it */\n.aside { position:relative; height:0; } .app.early { position:absolute; z-index:-1; top:0; inset-inline:0; height:520px; overflow:hidden; visibility:hidden; pointer-events:none; }\n/* the search on the home screen: while it is used, the results take the place of the rest */\n.seekall .find { margin-bottom:0; } .seekall { margin-bottom:26px; } .seekall > p:empty { display:none; } .seeking > :not(.seekall) { display:none; } .found section { margin-top:18px; } .found .section { margin:0 0 6px; }\n.hit { display:flex; align-items:center; gap:14px; width:100%; min-height:52px; padding:8px 14px; border-radius:10px; text-align:start; color:var(--label); text-decoration:none; } .hit:hover,.hit:focus-visible { background:var(--fill); } .hit svg { flex:none; color:var(--accent-text); } .hit b { display:block; font-weight:600; } .hit small { display:block; color:var(--label-2); }\n/* CheeseFork on nearly the whole window: the credit bar steps aside, and the side bar stays */\n.wide { padding:10px; } .wide header { display:none; }\n.about { display:flex; align-items:center; justify-content:space-between; gap:12px; }\n.wide .layout { grid-template-columns:216px minmax(0,1fr); gap:10px; max-width:none; } .wide aside { top:0; max-height:calc(100vh - 20px); }\n.wide main { padding:10px; } .wide .row { margin:0 8px 8px; } .wide h2 { font-size:22px; } .wide .app:not([hidden]) { display:flex; flex-direction:column; height:calc(100vh - 92px); } .wide .app iframe { flex:1; height:auto; min-height:0; } .wide .app .soft { margin:0 8px 8px; }\n/* waiting for a press in SAP */\n.picker { position:fixed; inset:auto 0 24px; display:flex; align-items:center; gap:14px; width:fit-content; max-width:min(920px,calc(100vw - 32px)); margin:0 auto; padding:14px 22px; border-radius:12px; pointer-events:auto; background:var(--cell); color:var(--label); font:16px/1.45 var(--sans); box-shadow:0 0 0 3px var(--accent),0 16px 44px -8px rgba(0,0,0,.5); }\n.picker b { display:block; font-size:18px; } .picker small:not(:empty) { margin-top:4px; font-weight:600; color:var(--warn); } .picker .primary { max-width:300px; overflow:hidden; text-overflow:ellipsis; }\n\n/* what SAP tells about a course, and the screens the student may add (campus.js) */\n.lines { white-space:pre-line; overflow-wrap:anywhere; } .said { max-width:75ch; margin-bottom:16px; } .said[hidden] { display:none; } .said h3 { margin-bottom:2px; } .block { display:block; }\n.needs { color:var(--warn); font-weight:600; } .problem p { margin:0; }\n.dropped .why { display:grid; justify-items:end; font-size:15px; color:var(--label-2); } .dropped .why b { font-weight:600; color:var(--label); }\n.flat { display:flex; align-items:center; gap:14px; min-height:68px; padding:10px 8px; } .flat::before { content:\"\"; flex:none; align-self:stretch; width:5px; margin:4px 0; border-radius:3px; background:var(--line); } .flat .tag,.flat .points { margin-inline-end:38px; }\n.money { flex-wrap:wrap; } .money b { font-variant-numeric:tabular-nums; }\n.charges .state { min-width:92px; } .charges .sum { min-width:110px; text-align:end; font-variant-numeric:tabular-nums; } .credit { color:var(--good); } .side-of[aria-pressed=true] .credit { color:#93dfb1; } :host([data-theme=dark]) .side-of[aria-pressed=true] .credit { color:#17703f; } .charge { color:var(--warn); } .side-of[aria-pressed=true] .charge { color:var(--owed-on); } .state.owed { color:var(--warn); font-weight:600; }\n.month { align-items:center; justify-content:space-between; } .hits { margin:0; } .chosen::after { content:\"×\"; margin-inline-start:8px; font-weight:400; } .field .chips { margin:0; } .field .chips:empty { display:none; } .swap .row { grid-column:1/-1; margin:0; }\n\n/* motion. Opening is the one arranged moment: the content rises a little. Everything else is short and follows a press. */\nmain { transition:transform .35s var(--ease); transform:translateY(8px); }\nmain { position:relative; } .sliding { overflow:hidden; overflow:clip; } .leaving { position:absolute; inset-inline:0; padding:inherit; pointer-events:none; }\n.is-open main { transform:none; }\n.pill,.entry,.chip,.pick,.faculties button,summary,.grip,.drop,.meters { transition:background-color .2s,color .2s,box-shadow .2s,transform .2s var(--ease); }\n.dock { transition:opacity .25s,transform .25s var(--ease); } \n.sheet,.sheet::backdrop { opacity:0; transition:opacity .16s,transform .16s,overlay .16s allow-discrete,display .16s allow-discrete; }\n.sheet { transform:translateY(16px) scale(.98); }\n.sheet:not([open]),.sheet:not([open])::backdrop { pointer-events:none; } /* a window that fades out does not catch the next press */\n.sheet[open],.sheet[open]::backdrop { opacity:1; transform:none; transition-duration:.32s; transition-timing-function:var(--ease); }\n@starting-style { .sheet[open],.sheet[open]::backdrop { opacity:0; } .sheet[open] { transform:translateY(16px) scale(.98); } }\n@supports selector(::details-content) {\n  details::details-content { block-size:0; opacity:0; overflow:clip; transition:block-size .25s var(--ease),opacity .25s,content-visibility .25s allow-discrete; }\n  details[open]::details-content { block-size:auto; opacity:1; }\n}\n\n@media (max-width:900px) {\n  .picker { flex-wrap:wrap; }\n  .faculties { columns:1; } .filters { grid-template-columns:minmax(0,1fr); } summary { flex-wrap:wrap; } .form { grid-template-columns:minmax(0,1fr); } .shelf { margin-inline:-16px; padding-inline:16px; }\n  header { position:static; } .meters { grid-auto-flow:row; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px 0; } .meter:nth-child(3n+1) { border:0; } .degree li { grid-template-columns:1fr auto; gap:8px 16px; padding:12px 0; }\n  .layout,.wide .layout { grid-template-columns:minmax(0,1fr); } aside,.wide aside { position:static; max-height:none; } nav { display:flex; flex-wrap:wrap; } .entry { width:auto; }\n  .when { flex-direction:column; align-items:stretch; }\n  .rooms li,.rooms .plain,.booking,.form.thirds { grid-template-columns:minmax(0,1fr); } .bookings .ranges { justify-content:flex-start; } .approve .pill { flex:1 1 100%; }\n  .asks li { flex-wrap:wrap; } .visits .name { flex-basis:100%; } .unsent li { flex-wrap:nowrap; gap:8px; } .unsent .name { flex:1; min-width:0; } .visits .pill { margin-inline-start:auto; } .exams li { grid-template-columns:72px minmax(0,1fr); } .room { grid-column:2; justify-items:start; }\n  main { padding:20px 16px; } .group { flex-wrap:wrap; } .table { overflow-x:auto; }\n}\n/* a tablet held upright: the credits in one row and the menu in two, so that the screen itself starts high */\n@media (min-width:701px) and (max-width:900px) {\n  .meters { grid-auto-flow:column; grid-template-columns:none; gap:0; } .meters .meter { padding:0 8px; } .meters .meter:not(:first-child) { border-inline-start:1px solid var(--line); }\n  .meters .name { display:grid; align-items:end; min-height:2.6em; white-space:normal; } .meters .amount { font-size:15px; } .meters .amount b { font-size:19px; }\n  aside { display:flex; flex-wrap:wrap; padding:6px; } aside nav { display:contents; } aside :is(.entry,label) { width:auto; min-height:44px; margin:0; padding:6px 8px; gap:6px; border-top:0; font-size:15px; } aside .entry svg { width:20px; height:20px; }\n  .panel.editing aside nav { display:flex; }\n}\n@media (min-width:701px) and (max-width:800px) { aside nav .entry svg:first-child { display:none; } } /* two rows, with the names alone */\n/* the on-screen keyboard is open (content.js): nothing stays stuck over the little that is seen,\n   and there is always enough below a field to bring it to the top */\n.keys { scroll-padding:12px 0; } .keys :is(header,aside) { position:static; } .keys main { min-height:100vh; }\n/* other languages: a handwriting for each, and what was drawn for right to left is turned around */\n.panel:lang(ar) { --hand:\"Playpen Sans Arabic\"; } .panel:lang(ru) { --hand:\"Caveat\"; } .panel:lang(fr) { --hand:\"Playwrite FR Moderne\"; }\n.panel:lang(ar) .hello b { font-size:clamp(30px,3.6vw,40px); line-height:1.5; } .panel:lang(fr) .hello b { font-size:clamp(24px,2.8vw,32px); line-height:1.7; } .panel:lang(ru) .hello b { font-size:clamp(38px,5vw,54px); line-height:1.15; }\n.lang { border-radius:12px; background-color:transparent; font-weight:500; } .lang:hover { background-color:var(--hover); } .entry select { margin-inline-start:auto; }\n.panel[dir=ltr] .amount { text-align:left; }\n.panel[dir=ltr] select { background-position:right 14px center; }\n.panel[dir=ltr] .track > span { inset:0 auto 0 0; }\n.panel[dir=ltr] .paper { background:linear-gradient(225deg,transparent calc(var(--fold)*.707),var(--sheet) 0); } .panel[dir=ltr] .paper::before { left:auto; right:0; clip-path:polygon(0 0,100% 100%,0 100%); }\n/* dark: the student's choice, or the system's (content.js sets data-theme) */\n:host([data-theme=dark]) { color-scheme:dark; --page:#121316; --label:#eceef2; --label-2:#a4a9b3; --accent:#dce3ef; --accent-text:#b9c8e0; --on:#15171c; --cell:#1a1c20; --fill:#22252a; --line:#2e3238; --warn:#f2877d; --good:#7fd3a1; --owed-on:#b42318; --edge:#747b87; --desk:#22252a; --sheet:#e4e6ea; --corner:#9aa0ab; --rail:#30343b; --partly:#6d7c97;\n  --second:#2a2e34; --second-2:#343941; --hover:rgba(236,238,242,.06); --active:rgba(236,238,242,.1); --shade:rgba(0,0,0,.5); }\n:host([data-theme=dark]) .tag.mark { --tint:hsl(150 40% 20%); --ink:hsl(145 60% 88%); }\n:host([data-theme=dark]) :is(.mine,.bar span,.meeting) { --tint:hsl(var(--hue) 22% 21%); --ink:hsl(var(--hue) 45% 88%); --solid:hsl(var(--hue) 38% 38%); }\n:host([data-theme=dark]) :is(select,input,textarea) { color-scheme:dark; }\n@media (prefers-contrast:more) { :host { --line:var(--edge); } }\n@media (prefers-reduced-motion:reduce) { *,*::before,::backdrop,details::details-content { transition:none !important; } header,aside,main,.sheet,.paper,.paper:hover,.paper:active,.dock:hover,button:active { transform:none !important; } }\n\n/* small screens: a bar at the bottom instead of the header and the side bar */\n.tabs,.days { display:none; }\n.back { display:inline-flex; align-items:center; gap:6px; padding:0 12px; } .back svg { width:20px; height:20px; } .panel[dir=ltr] .back svg { transform:scaleX(-1); }\nbutton.meeting { display:flex; flex-direction:column; justify-content:flex-start; text-align:start; }\ndl { display:grid; grid-template-columns:auto 1fr; gap:8px 18px; margin:0; } dt { color:var(--label-2); } dd { margin:0; font-weight:600; }\n.doing { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:12px; } .small .doing { grid-template-columns:repeat(2,minmax(0,1fr)); } .edit { margin-top:8px; color:var(--accent-text); }\n.action { display:grid; justify-items:start; align-content:start; gap:4px; min-height:116px; padding:16px; border-radius:12px; background:var(--cell); box-shadow:inset 0 0 0 1px var(--line); text-align:start; } .action:active { transform:scale(.98); }\n.action svg { width:22px; height:22px; margin-bottom:8px; color:var(--accent-text); } .action b { font-size:17px; line-height:1.25; }\n.nextexam .hours { display:grid; min-width:52px; text-align:center; } .nextexam .hours b { font-size:20px; }\n.nextexam { display:flex; align-items:center; gap:18px; width:100%; padding:16px 18px; border-radius:12px; background:var(--tint); color:var(--ink); text-align:start; }\n.nextexam :is(.what,.name,small) { color:inherit; } .nextexam .big { min-width:52px; text-align:center; }\n.nextexam { --tint:hsl(var(--hue) 48% 94%); --ink:hsl(var(--hue) 48% 23%); --solid:hsl(var(--hue) 50% 33%); }\n:host([data-theme=dark]) .nextexam { --tint:hsl(var(--hue) 22% 21%); --ink:hsl(var(--hue) 45% 88%); --solid:hsl(var(--hue) 38% 38%); }\n.menu .entry { width:100%; min-height:56px; padding-inline:4px; border-radius:0; border-top:1px solid var(--line); font-size:17px; } .menu .entry:first-child { border-top:0; }\n@media (max-width:700px), (max-height:500px) and (pointer:coarse) {\n  .panel { padding:0; scroll-padding:12px 0 88px; background:var(--cell); }\n  .panel :is(header,aside) { display:none; }\n  .moving { cursor:default; touch-action:auto; } .grip { touch-action:none; cursor:grab; } .grip,.drop { width:44px; height:44px; } .parts li { flex-wrap:nowrap; gap:6px; padding:6px 0; min-height:58px; } .parts .name { flex:1; min-width:0; }\n  .layout { grid-template-columns:minmax(0,1fr); }\n  main { min-height:100vh; min-height:100dvh; padding:max(18px,env(safe-area-inset-top)) 16px calc(88px + env(safe-area-inset-bottom)); border-radius:0; box-shadow:none; }\n  small,.tag,.seats,.clash,.clock small,.window small { font-size:15px; }\n  main h2 { font-size:28px; } .row { gap:10px; margin-bottom:16px; } .row h2 { flex:1 0 auto; max-width:100%; }\n  .tabs { position:fixed; inset:auto 0 0; z-index:3; display:block; padding:6px 8px calc(6px + env(safe-area-inset-bottom)); overflow:hidden; background:var(--cell); border-top:1px solid var(--line); }\n  .strip { display:flex; overflow-x:auto; overscroll-behavior-x:contain; scrollbar-width:none; border-radius:10px; } .strip::-webkit-scrollbar { display:none; }\n  .strip { --l:0px; --r:0px; -webkit-mask:linear-gradient(to right,transparent,#000 var(--l),#000 calc(100% - var(--r)),transparent); mask:linear-gradient(to right,transparent,#000 var(--l),#000 calc(100% - var(--r)),transparent); } .strip.left { --l:44px; } .strip.right { --r:44px; }\n  .tab { flex:1 0 auto; min-width:21.6%; display:grid; justify-items:center; align-content:center; gap:2px; min-height:52px; padding:0 9px; border-radius:10px; font-size:12.5px; font-weight:600; color:var(--label-2); }\n  .tab[aria-current=page] { background:var(--second); color:var(--accent-text); } .tab:active { transform:scale(.96); }\n  .tab span { white-space:nowrap; }\n  .onphone { display:flex; justify-content:center; padding:0 0 10px; font-size:22px; } .onphone svg { width:44px; height:40px; }\n  .back { margin-inline-end:calc(100% - 140px); } .upward { display:none; }\n  .days { display:grid; grid-auto-flow:column; grid-auto-columns:1fr; gap:4px; margin-bottom:16px; padding:4px; border-radius:10px; background:var(--fill); }\n  .dayname { position:relative; min-height:46px; padding:0 2px 6px; border-radius:10px; font-weight:600; } .dayname[aria-pressed=true] { background:var(--accent); color:var(--on); }\n  .dot { position:absolute; bottom:7px; left:calc(50% - 2.5px); width:5px; height:5px; border-radius:50%; background:currentColor; color:inherit; }\n  .head { position:static; } .hours { position:sticky; inset-inline-start:0; z-index:1; background:var(--cell); } .nextexam .hours { position:static; background:none; }\n  .table { padding-top:2px; } .table .head { padding-bottom:14px; }\n  .pick { min-width:44px; height:44px; font-size:16px; border-radius:8px; } .slot { overflow:auto; }\n  .chips { flex-wrap:nowrap; overflow-x:auto; margin-inline:-16px; padding-inline:16px; scrollbar-width:none; } .chip { flex:none; max-width:210px; } \n  input[type=search] { height:56px; font-size:17px; } \n  .event { grid-template-columns:58px minmax(0,1fr); } .event span:last-child { grid-column:2; }\n  .group { gap:10px; } .group h3 { flex-basis:100%; } .take { width:100%; }\n  .body { padding:6px 4px 20px; } summary { gap:10px; } summary .name { flex:1 1 60%; }\n  .clock { gap:10px; } .clock b { font-size:26px; } .window { padding:16px; }\n  .actions .pill { flex:1 1 auto; }\n  .sheet,.wide.sheet { width:100%; max-width:none; max-height:88vh; max-height:88dvh; margin:auto 0 0; padding:24px 20px calc(20px + env(safe-area-inset-bottom)); border-radius:16px 16px 0 0; transform:translateY(40px); }\n  .sheet .buttons { flex-direction:column; } .sheet .buttons .pill { min-height:50px; width:100%; justify-content:center; border-radius:10px; }\n  .sheet .paperhead { position:sticky; top:-24px; z-index:1; margin:-24px -20px 14px; padding:20px 20px 12px; background:var(--cell); } .sheet .paperhead { flex-wrap:wrap; } .sheet .paperhead h2 { flex:1 0 100%; font-size:20px; } .paperhead .pill { flex:1; justify-content:center; text-align:center; min-height:46px; }\n  .sheet { overflow-x:hidden; }\n  .alert { bottom:calc(84px + env(safe-area-inset-bottom)); } .page iframe { height:66vh; } .app iframe { height:calc(100vh - 230px); }\n  .picker { left:12px; right:12px; width:auto; }\n}\n";
const PLEX = {"hebrew":{"400":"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","600":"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"},"latin":{"400":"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","600":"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"}};
// The start of the web version: what the extension gets from the browser, done by a page.
// tools/build-web.js puts the files of the extension after it, inside one function, so that
// `chrome` here is seen by them only and never by SAP's own code.
const PORTAL = 'https://portalex.technion.ac.il/';
const SITE = /^https:/.test(document.currentScript?.src) ? new URL('.', document.currentScript.src).href : ''; // '' when it was opened from a file (tools/file-bookmark.txt)
if (globalThis.SuperSapWeb) return globalThis.SuperSapWeb.show?.(); // the bookmark was pressed again
if (document.getElementById('supersap-host')) return alert('SuperSap כבר מותקן כאן כתוסף, ולכן אין צורך בסימנייה. פותחים אותו מהכפתור SuperSap שבדף.');
let viewer = null;
const inner = new WeakSet(), nameOf = (w) => { try { return w.name || ''; } catch { return ''; } };
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer;
globalThis.SuperSapWeb = {
  // A phone shows only a cut piece of a PDF inside a page, so its pages are drawn here with Mozilla's pdf.js.
  async pages(file, into, name) {
    if (!SITE) throw new Error('no site to bring the viewer from');
    viewer ||= import(`${SITE}pdf/pdf.worker.min.mjs`).then(() => import(`${SITE}pdf/pdf.min.mjs`));
    const lib = await viewer.catch((e) => { viewer = null; throw e; });
    const work = lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false, standardFontDataUrl: `${SITE}pdf/standard_fonts/` });
    const doc = await work.promise;
    try {
      const wide = into.clientWidth, sharp = Math.min(devicePixelRatio || 1, 3) * (doc.numPages > 4 ? 1 : 1.5); // sharp also when it is enlarged with two fingers
      for (let n = 1; n <= doc.numPages && into.isConnected; n++) {
        const page = await doc.getPage(n), size = page.getViewport({ scale: 1 }), canvas = document.createElement('canvas');
        const view = page.getViewport({ scale: Math.min(wide * sharp / size.width, Math.sqrt(12e6 / (size.width * size.height))) });
        canvas.width = view.width; canvas.height = view.height;
        canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', name(n, doc.numPages));
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: view }).promise;
        if (n === 1) into.replaceChildren();
        into.append(canvas); page.cleanup();
      }
    } finally { work.destroy(); }
  },
  site: SITE, show: null, font: bytes(FONT), plex: Object.fromEntries(Object.entries(PLEX).map(([script, all]) => [script, Object.fromEntries(Object.entries(all).map(([weight, text]) => [weight, bytes(text)]))])),
  login() { alert('קודם מתחברים לפורטל, ואז מפעילים שוב את הסימנייה של SuperSap.'); },
  // The extension runs frames.js in every frame by itself. Here it is brought in.
  enter(w, all = !!w && nameOf(w).startsWith('supersap-app:')) {
    try { if (w && !w.SuperSapLinks && w.document?.documentElement) { const s = w.document.createElement('script'); s.textContent = FRAMES; w.document.documentElement.append(s); s.remove(); } } catch { /* another site */ }
    if (!all || inner.has(w)) return;
    inner.add(w); // the frames that SAP opens later inside this one
    setInterval(() => { const walk = (x) => { try { for (let i = 0; i < x.length; i++) { globalThis.SuperSapWeb.enter(x[i], false); walk(x[i]); } } catch { /* another site, or closed */ } }; if (w && !w.closed) walk(w); }, 1500);
  },
};

const KEY = 'supersap:store';
const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const storage = {
  local: {
    async get(what) {
      const now = all();
      if (typeof what === 'string') return what in now ? { [what]: now[what] } : {};
      return Object.fromEntries(Object.entries(what).map(([k, v]) => [k, k in now ? now[k] : v]));
    },
    async set(values) { localStorage.setItem(KEY, JSON.stringify({ ...all(), ...values })); },
    async remove(keys) { const now = all(); for (const k of keys) delete now[k]; localStorage.setItem(KEY, JSON.stringify(now)); },
  },
  onChanged: { addListener(tell) {
    window.addEventListener('storage', (e) => {
      if (e.key !== KEY || !e.newValue) return;
      const old = JSON.parse(e.oldValue || '{}'), now = JSON.parse(e.newValue);
      tell(Object.fromEntries(Object.keys(now).filter((k) => JSON.stringify(now[k]) !== JSON.stringify(old[k])).map((k) => [k, { newValue: now[k] }])));
    });
  } },
};

// Courses that the same bookmark copied in CheeseFork.
const COPIED = 'supersap-cheese:';
async function copied() {
  let text = '';
  try { text = await navigator.clipboard.readText(); } catch { /* refused: the link is pasted in its field */ }
  if (/^https:\/\/cheesefork\.cf\/\S*uid=/.test(text.trim())) return [{ id: { link: text.trim() } }];
  const [, semester, ids] = /^supersap-cheese:(\d{4}-20[0-2]):((?:\d{8},?)*)$/.exec(text.trim()) || [];
  return semester ? [{ id: { semester, ids: ids.split(',').filter(Boolean) } }] : []; // sendMessage() below gives it back
}

// background.js answers here as it does in the extension.
const services = [];
const background = {
  action: { onClicked: { addListener() {} } },
  runtime: { onMessage: { addListener: (f) => services.push(f) } },
  windows: { onRemoved: { addListener() {} } },
  tabs: { query: copied, sendMessage: async (id) => id, onUpdated: { addListener() {} } },
};
const chrome = {
  storage,
  runtime: { id: 'web', getURL: () => URL.createObjectURL(new Blob([CSS_TEXT], { type: 'text/css' })), onMessage: { addListener() {} },
    sendMessage: (m) => new Promise((done) => { for (const f of services) f(m, {}, done); }) },
};

if (location.hostname === 'cheesefork.cf') {
delete globalThis.SuperSapWeb; // may be pressed again after the schedule changed
// The bookmark, pressed in CheeseFork: copies the courses and leads back to SAP.
// `ask` is the answer of extension/cheesefork.js.
async function copyCourses(ask) {
  const { semester, ids = [], other } = await ask();
  if (!semester) return alert(other ? 'צריך לפתוח בצ\'יזפורק את המערכת שלך, ולא מערכת ששיתפו או דף אחר.' : 'צ\'יזפורק עוד נטען. מנסים שוב בעוד רגע.');
  if (!ids.length) return alert('אין קורסים במערכת שפתוחה כאן.');
  const text = `${COPIED}${semester}:${ids.join()}`;
  document.getElementById('supersap-copy')?.remove();
  const box = document.createElement('div');
  box.id = 'supersap-copy';
  box.dir = 'rtl';
  box.style.cssText = 'position:fixed;inset:auto 12px 16px;z-index:2147483647;padding:18px;border-radius:22px;background:#fff;color:#000;font:17px/1.4 -apple-system,Roboto,Arial,sans-serif;box-shadow:0 10px 50px rgba(0,0,0,.45)';
  const p = document.createElement('p');
  p.style.margin = '0 0 12px';
  p.textContent = `${ids.length === 1 ? 'נמצא קורס אחד' : `נמצאו ${ids.length} קורסים`} במערכת שלך.`;
  const button = (name, color, back, run) => { const b = document.createElement('button'); b.textContent = name; b.style.cssText = `min-height:48px;margin-inline-end:8px;padding:0 20px;border:0;border-radius:24px;font:inherit;font-weight:600;color:${color};background:${back}`; b.onclick = run; return b; };
  box.append(p, button('העתקה ומעבר ל-SAP', '#fff', '#303d59', async () => {
    try { await navigator.clipboard.writeText(text); } catch { prompt('מעתיקים את השורה הזאת:', text); }
    location.href = PORTAL;
  }), button('ביטול', '#303d59', 'none', () => box.remove()));
  document.body.append(box);
}

let ask;
const page = { storage: { local: { get: async () => ({}), set: async () => {} } }, runtime: { id: 'web', onMessage: { addListener: (f) => { ask = () => new Promise((done) => f({ type: 'supersap:cheese-read' }, {}, done)); } } } };
(function (chrome) {
// Runs on cheesefork.cf only, in a tab or inside SuperSap. Notes the numbers of the courses in the student's own schedule,
// so that SuperSap can pin them in SAP. Nothing on the site is changed, and nothing is sent to it.
// The list is read from the page: for a signed-in student CheeseFork keeps the schedule in
// its own cloud, for a guest in the browser, and the page shows both the same way.
(() => {
  // SuperSap asks when the student presses "pull". Until the page is ready, the answer waits.
  let answer = async () => ({ other: true });
  chrome.runtime.onMessage.addListener((m, sender, reply) => {
    if (m.type !== 'supersap:cheese-read') return;
    answer().then(reply, () => reply({ silent: true }));
    return true;
  });
  const params = new URLSearchParams(location.search);
  // Someone else's shared schedule, or a page about a course, a lecturer or a room.
  if (['uid', 'course', 'staff', 'room'].some((k) => params.has(k))) return;
  // CheeseFork writes here which semester it shows. Another tab may change it later, so read once.
  // 202601 is winter 2026-27, which SAP calls 2026-200.
  const [, year, n] = /^(\d{4})0([1-3])$/.exec(localStorage.getItem('lastSelectedSemester') || '') || [];
  const list = document.getElementById('course-button-list');
  if (!year || !list) return;
  const semester = `${year}-${199 + Number(n)}`;

  // While CheeseFork loads, its list is empty although the schedule is not.
  const loading = () => { const el = document.getElementById('page-loader'); return !el || getComputedStyle(el).display !== 'none'; };
  // Courses that were clicked off stay in the list without "active".
  const read = () => [...new Set([...list.querySelectorAll('li.active[data-course-number]')].map((x) => x.dataset.courseNumber).filter((id) => /^\d{8}$/.test(id)))].sort();

  async function save() {
    if (!chrome.runtime?.id) return watch.disconnect(); // the extension was updated: this page needs a refresh
    if (loading()) return later();
    const ids = read();
    // Inside SuperSap CheeseFork starts empty, and that says nothing about the schedule in its own tab.
    if (window.top !== window && !ids.length) return;
    const { cheese = {} } = await chrome.storage.local.get('cheese');
    if (String(cheese[semester]?.ids || []) === String(ids)) return;
    await chrome.storage.local.set({ cheese: { ...cheese, [semester]: { ids, at: Date.now() } } });
  }
  answer = async () => {
    for (let i = 0; loading(); i++) { if (i > 30) return { silent: true }; await new Promise((done) => setTimeout(done, 300)); }
    return { semester, ids: read() };
  };
  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(() => save().catch(() => {}), 1500); };
  const watch = new MutationObserver(later);
  watch.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  later();
})();

})(page);
copyCourses(ask);
return;
}
if (location.origin + '/' !== PORTAL) { location.href = PORTAL; return; }
if (!document.querySelector('meta[name=viewport]')) { const m = document.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width, initial-scale=1'; document.head.append(m); }
(function (chrome) {
// Toolbar button: toggle the overlay in the current tab.
chrome.action.onClicked.addListener((tab) => {
  // Rejects on tabs without our content script, where there is nothing to toggle.
  chrome.tabs.sendMessage(tab.id, { type: 'supersap:toggle' }).catch(() => {});
});

// Make and colour of a car, from the Ministry of Transport's open data. Only the number is sent.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'supersap:car' || !/^\d{5,8}$/.test(m.number)) return;
  const query = new URLSearchParams({ resource_id: '053cea08-09bc-40ec-8f7a-156f0677aff3', filters: JSON.stringify({ mispar_rechev: Number(m.number) }), fields: 'tozeret_nm,kinuy_mishari,tzeva_rechev', limit: '1' });
  fetch(`https://data.gov.il/api/3/action/datastore_search?${query}`, { credentials: 'omit' })
    .then(async (r) => {
      const j = await r.json();
      if (!r.ok || !j.success) throw new Error(r.status);
      return { data: j.result.records[0] || null };
    })
    .catch(() => ({ error: true }))
    .then(reply);
  return true;
});

// "Pull from CheeseFork": asks every open CheeseFork tab for the courses in it,
// and the CheeseFork that is open inside SuperSap, in the tab that asked.
// A tab that does not answer was open before the extension was installed or updated.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'supersap:cheese') return;
  const late = () => new Promise((done) => setTimeout(done, 12e3, { silent: true }));
  const read = (id, silent, ...frame) => Promise.race([chrome.tabs.sendMessage(id, { type: 'supersap:cheese-read' }, ...frame).then((x) => x || silent, () => silent), late()]);
  chrome.tabs.query({ url: 'https://cheesefork.cf/*' })
    .then((tabs) => Promise.all([...tabs.map((t) => read(t.id, { silent: true }, { frameId: 0 })), sender.tab ? read(sender.tab.id, null) : null]))
    .then((tabs) => ({ tabs: tabs.filter(Boolean) }), () => ({ error: true }))
    .then(reply);
  return true;
});

// Grade averages live on another site, so they are fetched here.
// Only the course number leaves the browser.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'supersap:grades' || !/^\d{8}$/.test(m.id)) return;
  fetch(`https://michael-maltsev.github.io/technion-histograms/${m.id}/index.min.json`, { credentials: 'omit' })
    .then(async (r) => {
      if (r.status === 404) return { data: {} };
      if (!r.ok) throw new Error(r.status);
      return { data: await r.json() };
    })
    .catch(() => ({ error: true }))
    .then(reply);
  return true; // reply asynchronously
});

// The grades site writes in windows-1255, and Response.text() reads everything as UTF-8.
async function decoded(r) {
  const bytes = await r.arrayBuffer(), named = (x) => /charset\s*=\s*["']?([\w-]+)/i.exec(x || '')?.[1];
  const charset = named(r.headers.get('content-type')) || named(new TextDecoder('latin1').decode(bytes.slice(0, 2048)));
  try { return new TextDecoder(charset || 'utf-8', { fatal: !charset }).decode(bytes); } catch { return new TextDecoder('windows-1255').decode(bytes); }
}

async function gradesPage(id = '') {
  const r = await fetch(`https://grades.technion.ac.il/${id ? `content.aspx?cID=${id}` : 'index.aspx'}`, { credentials: 'include', cache: 'no-store' });
  const page = await decoded(r);
  if (/\/login/i.test(new URL(r.url).pathname) || /name=["']?Passwordtxt/i.test(page)) return { signin: true };
  if (!r.ok) throw new Error(r.status);
  return { page };
}

// Signing in to the grades site or to BookMe: the site itself in a small window, which closes when the student is in.
const SITES = {
  marks: { url: 'https://grades.technion.ac.il/index.aspx', home: 'https://grades.technion.ac.il/', inside: async () => !!(await gradesPage()).page },
  book: { url: 'https://bookme.technion.ac.il/booked/Web/dashboard.php', home: 'https://bookme.technion.ac.il/booked/Web/', inside: async () => !!(await bookme('dashboard')).page },
};
// marksWindow, bookWindow: { id, tab }, kept for the session, because this worker may be stopped meanwhile
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  const name = /^supersap:(marks|book)-signin$/.exec(m.type)?.[1], key = `${name}Window`;
  if (!name || !sender.tab) return;
  (async () => {
    const { [key]: old } = await chrome.storage.session.get(key);
    if (old && await chrome.windows.update(old.id, { focused: true }).catch(() => null)) return;
    const size = { width: 520, height: 680 };
    const at = await chrome.windows.get(sender.tab.windowId).catch(() => ({}));
    const place = at.width > size.width && at.height > size.height ? { left: Math.round(at.left + (at.width - size.width) / 2), top: Math.round(at.top + (at.height - size.height) / 2) } : {};
    const made = await chrome.windows.create({ url: SITES[name].url, type: 'popup', ...size, ...place });
    await chrome.storage.session.set({ [key]: { id: made.id, tab: sender.tab.id } });
    const [tab] = await chrome.tabs.query({ windowId: made.id }); // it may have loaded before this was kept
    if (tab?.status === 'complete') await signedIn(tab);
  })().then(() => reply({}), () => reply({ error: true }));
  return true;
});
async function signedIn(tab) {
  for (const [name, site] of Object.entries(SITES)) {
    if (!tab.url?.startsWith(site.home) || /\/login/i.test(new URL(tab.url).pathname)) continue;
    const key = `${name}Window`, { [key]: open } = await chrome.storage.session.get(key);
    if (!open || tab.windowId !== open.id || !(await site.inside().catch(() => false))) continue; // the site itself says who is in
    await chrome.storage.session.remove(key);
    await chrome.windows.remove(open.id).catch(() => {});
    chrome.tabs.sendMessage(open.tab, { type: `supersap:${name}-ready` }).catch(() => {});
  }
}
chrome.tabs.onUpdated.addListener((id, change, tab) => { if (change.status === 'complete') signedIn(tab).catch(() => {}); });

// The student's own grades, from the Technion's grades site. The browser adds the sign-in that the
// student made there. No password passes here, and nothing is kept.
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'supersap:marks' || !/^\d{0,12}$/.test(m.id)) return;
  gradesPage(m.id).catch(() => ({ error: true })).then(reply);
  return true;
});

// BookMe (Booked Scheduler), with the sign-in that the student made there. No password passes here, and nothing is kept.
// Only these pages are read, and only these four things are sent.
const BOOKME = 'https://bookme.technion.ac.il/booked/Web/';
const BOOK_READS = { dashboard: 'dashboard.php', calendar: 'my-calendar.php', details: 'ajax/resource_details.php', form: 'reservation.php' };
const BOOK_SENDS = { search: 'search-availability.php?action=search', save: 'ajax/reservation_save.php', delete: 'ajax/reservation_delete.php', checkin: 'ajax/reservation_checkin.php?action=checkin' };
async function bookme(what, query = {}, fields = null) {
  let url = BOOKME + (fields ? BOOK_SENDS : BOOK_READS)[what], body;
  if (fields) { body = new FormData(); for (const [name, value] of fields) body.append(name, value); if (what === 'save') body.append('reservationFile[]', new File([], '')); } else url += `?${new URLSearchParams(query)}`;
  let r;
  // Whoever is not signed in is sent to the sign-in, which is on another site: the redirect itself is the answer.
  try { r = await fetch(url, { credentials: 'include', cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(30e3), ...(fields && { method: 'POST', body }) }); } catch { return { away: true }; } // no answer at all
  if (r.type === 'opaqueredirect') return { signin: true };
  if (!r.ok) throw new Error(r.status);
  return { page: await r.text() };
}
// The rooms of one BookMe schedule and when they are taken. Read as anyone inside the Technion's network may, without
// cookies. Only the times go on from here: whatever else BookMe says about a booking stays behind.
async function rooms(id, from) {
  const get = (url, more) => fetch(url, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(12e3), ...more });
  let r;
  try { r = await get(`${BOOKME}view-schedule.php?${new URLSearchParams({ sid: id, ...(from && { sd: from }) })}`); } catch { return { away: true }; }
  if (!r.ok) throw new Error(r.status);
  const page = await r.text(), date = (name) => new RegExp(`name=["']${name}["'] value="(\\d{4}-\\d\\d-\\d\\d)"`).exec(page)[1];
  const taken = await get(`${BOOKME}view-schedule.php?dr=reservations`, { method: 'POST', body: new URLSearchParams({ beginDate: date('beginDate'), endDate: date('endDate'), scheduleId: id, MIN_CAPACITY: '', RESOURCE_TYPE_ID: '', userId: '', PARTICIPANT_ID: '', CSRF_TOKEN: '' }) });
  if (!taken.ok) throw new Error(taken.status);
  return { page, busy: (await taken.json()).map((x) => ({ room: String(x.ResourceId), from: Number(x.BufferedStartDate || x.StartDate), to: Number(x.BufferedEndDate || x.EndDate) })) };
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'supersap:book') return;
  let answer;
  if (m.what === 'schedule') { if (/^\d{1,6}$/.test(m.id) && /^(\d{4}-\d\d-\d\d)?$/.test(m.from)) answer = rooms(m.id, m.from); }
  else if (Object.hasOwn(m.fields ? BOOK_SENDS : BOOK_READS, m.what)) answer = bookme(m.what, m.query, m.fields);
  if (!answer) return;
  answer.catch(() => ({ error: true })).then(reply);
  return true;
});

// The order of a parking permit, at the security unit's own form. With no fields the form is read. With them, one page of
// it is sent as the site's own page sends it. Only this address, and nothing is kept.
const PERMIT = 'https://bitachon.web.technion.ac.il/';
const file = ({ name, type, data }) => new File([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], name, { type });
async function permit(fields) {
  let body, r;
  if (fields) { body = new FormData(); for (const [name, value] of fields) body.append(name, typeof value === 'string' ? value : file(value)); }
  try { r = await fetch(PERMIT, { credentials: 'include', cache: 'no-store', signal: AbortSignal.timeout(fields ? 150e3 : 30e3), ...(fields && { method: 'POST', body }) }); } catch { return { away: true }; }
  if (!r.ok || !r.url.startsWith(PERMIT)) throw new Error(r.status);
  return { page: await r.text() };
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type !== 'supersap:permit') return;
  permit(m.fields).catch(() => ({ error: true })).then(reply);
  return true;
});

// Files to print, by email from the student's own Outlook: its window for writing an email is opened with the address,
// and outlook.js fills it there. The files wait in the tab of SuperSap and are never stored.
// mailWindow: { id, tab, to, state, again }, kept for the session, because this worker may be stopped meanwhile
const COMPOSE = 'https://outlook.office.com/mail/deeplink/compose';
const mailWindow = async () => (await chrome.storage.session.get('mailWindow')).mailWindow;
async function mailState(open, state) {
  if (state) await chrome.storage.session.set({ mailWindow: { ...open, state } }); else await chrome.storage.session.remove('mailWindow');
}
const tellMail = (open, state) => chrome.tabs.sendMessage(open.tab, { type: 'supersap:mail-now', state }).catch(() => {});
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  const what = /^supersap:mail-(open|mine|files|state|close)$/.exec(m.type)?.[1];
  if (!what || !sender.tab) return;
  (async () => {
    const open = await mailWindow();
    if (what === 'open') {
      if (!/^print\.\w+@campus\.technion\.ac\.il$/.test(m.to)) return { error: true };
      if (open) { await mailState(open); await chrome.windows.remove(open.id).catch(() => {}); }
      const made = await chrome.windows.create({ url: `${COMPOSE}?${new URLSearchParams({ to: m.to })}`, type: 'popup', width: 960, height: 760 });
      await mailState({ id: made.id, tab: sender.tab.id, to: m.to }, 'open');
      return {};
    }
    if (open?.id !== sender.tab.windowId) return {};
    if (what === 'mine') return { mine: open.state === 'open' };
    if (what === 'files') return chrome.tabs.sendMessage(open.tab, { type: 'supersap:mail-files' });
    if (what === 'close') { await chrome.windows.remove(open.id); return {}; }
    if (/^(filling|pressed|sent|stuck)$/.test(m.state)) { await mailState(open, m.state); await tellMail(open, m.state); }
    return {};
  })().then(reply, () => reply({ error: true }));
  return true;
});
chrome.windows.onRemoved.addListener(async (id) => {
  const open = await mailWindow();
  if (open?.id !== id) return;
  await mailState(open);
  // It closes by itself after sending. Closed at any other time, nobody knows what became of the email.
  if (open.state !== 'sent') tellMail(open, open.state === 'pressed' ? 'sent' : 'closed');
});
// After signing in, Microsoft may lead to the mailbox and not to the email. It is opened again, once.
chrome.tabs.onUpdated.addListener(async (id, change, tab) => {
  if (change.status !== 'complete' || !/^https:\/\/outlook\.(office\.com|cloud\.microsoft)\/mail\//.test(tab.url || '') || tab.url.includes('/deeplink/compose')) return;
  const open = await mailWindow();
  if (open?.id !== tab.windowId || open.again || open.state !== 'open') return;
  await mailState({ ...open, again: true }, 'open');
  chrome.tabs.update(id, { url: `${COMPOSE}?${new URLSearchParams({ to: open.to })}` }).catch(() => {});
});

})(background);
// Runs in the page's own world: "javascript:" links, common in SAP portals,
// are blocked by the extension's CSP when clicked from the content script.
(() => {
  const ATTR = 'data-supersap-click';
  const find = (doc) => {
    const el = doc.querySelector(`[${ATTR}]`);
    if (el) return el;
    for (const frame of doc.querySelectorAll('iframe, frame')) {
      try {
        const hit = frame.contentDocument && find(frame.contentDocument);
        if (hit) return hit;
      } catch { /* cross-origin frame */ }
    }
    return null;
  };
  document.addEventListener('supersap:click', () => {
    const el = find(document);
    if (!el) return;
    el.removeAttribute(ATTR);
    // SAP controls may listen to the mouse events rather than to the click.
    const view = el.ownerDocument.defaultView;
    for (const type of ['mousedown', 'mouseup']) {
      el.dispatchEvent(new view.MouseEvent(type, { bubbles: true, cancelable: true, view }));
    }
    el.click();
  });
})();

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

// Runs in the portal's page and in every SAP frame inside it.
// 1. Choosing a shortcut: while the student chooses, a press on a SAP link is not followed.
//    Its name and address are handed to the overlay instead.
//    With a mouse it is a press while Shift or Ctrl is held, and every other press works in SAP as always.
// 2. SAP screens shown inside SuperSap: SAP's own top bar is hidden, and dress.js gives them SuperSap's design.
// The frames and the top page share sessionStorage, so no message passes through SAP's code.
// Exposes globalThis.SuperSapLinks.
(() => {
  const PICKING = 'supersap:picking', PICKED = 'supersap:picked', SCREEN = 'supersap:screen', BACK = 'supersap:back', BLANK = 'supersap:blank', LOOK = 'supersap:look';
  const FRAME = 'supersap-app:'; // the name of a frame that SuperSap opened, followed by the shortcut's id
  const SHELL = '/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html';
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const read = (key) => { try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; } };
  const picking = () => sessionStorage.getItem(PICKING) === '1';

  // One lasting address per screen, or '' for what is not a screen of its own.
  function tidy(href, base = location.href) {
    let u;
    try { u = new URL(clean(href), base); } catch { return ''; }
    if (!/^https?:$/.test(u.protocol) || u.username || /log-?(off|out)/i.test(u.pathname)) return '';
    if (u.origin !== location.origin) return u.href;
    u.pathname = u.pathname.replace(/;jsessionid=[^/]*/i, '');
    if (u.pathname === SHELL) return /^#[A-Za-z]\w*-\w+/.test(u.hash) && !u.hash.startsWith('#Shell-') ? `${u.origin}${SHELL}?sap-client=700&sap-language=HE&p-ushell-config=headerless${u.hash}` : '';
    const here = new URL(location.href);
    if (u.pathname === here.pathname && u.search === here.search) return ''; // a place in the same page
    return u.href;
  }
  globalThis.SuperSapLinks = { PICKING, PICKED, SCREEN, BACK, BLANK, LOOK, FRAME, tidy, read, picked: null };

  const top = window.top === window;
  const ours = !top && window.name.startsWith(FRAME);
  if (ours) return inside();
  // A frame of SAP's own within such a screen: only its look.
  const within = () => { try { for (let w = window.parent; w !== window.top; w = w.parent) if (w.name.startsWith(FRAME)) return true; } catch { /* another site */ } return false; };
  if (!top && within()) return dress();

  // ---- choosing ----
  function hand(item) {
    if (top) globalThis.SuperSapLinks.picked?.(item);
    else sessionStorage.setItem(PICKED, JSON.stringify({ ...item, at: Date.now() }));
  }
  // By touch, what only moves between SAP's screens stays usable, so that every screen can be reached.
  const MOVES = '[id^=tabIndex],[id^=subTabIndex],[class*=sapUshellAnchor],[class*=AnchorNavigationBar]';
  function meant(el) {
    const tile = el.closest('.sapUshellTile,.sapUshellLinkTile');
    const link = tile?.querySelector('a[href]') || el.closest('a[href]');
    const label = tile?.querySelector('.sapMGTTitle') || tile?.querySelector('[aria-label]') || link || el.closest('button,[role=button],[title],[aria-label]') || el;
    const name = clean(label.innerText || label.getAttribute('aria-label') || label.title).slice(0, 60);
    const url = link ? tidy(link.getAttribute('href')) : '';
    return url ? { name: name || 'קיצור', url } : { none: true };
  }
  // The screen of SAP that this frame shows, if it is one.
  function screen() {
    if (top || innerWidth < 300 || innerHeight < 300 || !location.pathname.startsWith('/sap/bc/')) return null;
    const url = tidy(location.href) || (location.pathname === SHELL ? '' : location.href);
    return url ? { name: clean(document.title).slice(0, 60) || 'מסך מ-SAP', url } : null;
  }
  const touch = matchMedia('(pointer:coarse)'); // no keys to hold: there every press is a choice
  const held = (e) => e.shiftKey || e.ctrlKey || e.metaKey;
  function caught(e) {
    if (!picking() || !(e.target instanceof Element) || e.target.id === 'supersap-host') return;
    const key = e.type.startsWith('key');
    if (key && e.key === 'Escape') { if (!top && e.type === 'keydown') hand({ cancel: true }); return; }
    if (e.type === 'pointerdown') byTouch = e.pointerType === 'touch';
    if (key && e.key !== 'Enter' && e.key !== ' ') return;
    if (!held(e) && (!(byTouch || touch.matches) || e.target.closest(MOVES))) return;
    if (e.type === 'contextmenu' && e.button) return; // on a Mac, Ctrl and a press ask for the menu
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'click' || e.type === 'contextmenu' || (e.type === 'keydown' && !e.repeat)) {
      const it = meant(e.target);
      mark(null);
      hand(it.none && held(e) ? screen() || it : it);
    }
  }
  let byTouch = false;
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'auxclick', 'dblclick', 'contextmenu', 'keydown', 'keyup']) {
    window.addEventListener(type, caught, { capture: true, passive: false });
  }

  // While the key is held, a frame around what the press would add, with its name.
  let ring = null, over = null;
  function mark(el) {
    const it = el && meant(el), what = it && (it.none ? screen() : it);
    if (!what) { ring?.remove(); ring = null; return; }
    const box = (it.none ? document.documentElement : el.closest('.sapUshellTile,.sapUshellLinkTile') || el.closest('a[href]') || el).getBoundingClientRect(), css = 'all:initial;position:fixed;pointer-events:none;box-sizing:border-box;';
    if (!ring) { ring = document.createElement('div'); ring.append(document.createElement('div')); document.documentElement.append(ring); }
    const y = Math.max(0, box.top - 4), x = Math.max(0, box.left - 4);
    ring.style.cssText = `${css}z-index:2147483646;top:${y}px;left:${x}px;width:${Math.min(innerWidth - x, box.right + 4 - x)}px;height:${Math.min(innerHeight - y, box.bottom + 4 - y)}px;border:3px solid #303d59;border-radius:10px;box-shadow:0 0 0 2px #fff,inset 0 0 0 2px #fff`;
    ring.firstChild.style.cssText = `${css}position:absolute;inset:${box.height < 70 && box.bottom + 40 < innerHeight ? 'calc(100% + 4px) 0 auto 0;border-radius:8px' : 'auto 0 0 0'};padding:4px 10px;background:#303d59;color:#fff;font:600 14px/1.4 "Segoe UI",Arial,sans-serif;direction:rtl;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap`;
    ring.firstChild.textContent = `+ ${what.name}`;
  }
  const follow = (e) => {
    if (e.type === 'mousemove') over = e.target instanceof Element && e.target.id !== 'supersap-host' ? e.target : null;
    if (ring || held(e)) mark(picking() && held(e) && over?.isConnected ? over : null);
  };
  for (const type of ['mousemove', 'keydown', 'keyup']) window.addEventListener(type, follow, { capture: true, passive: true });
  for (const type of ['blur', 'scroll', 'mouseout']) window.addEventListener(type, (e) => { if (ring && (type !== 'mouseout' || !e.relatedTarget)) mark(null); }, { capture: true, passive: true });

  // The screen that is open now can be added as it is.
  if (!top) setInterval(() => {
    const now = picking() && !document.hidden && screen();
    if (now) sessionStorage.setItem(SCREEN, JSON.stringify({ ...now, at: Date.now() }));
  }, 700);

  // ---- a SAP screen inside SuperSap ----
  function inside() {
    dress();
    // Some SAP screens stay empty inside another page. The overlay then offers a tab of their own.
    // Only time in which the student sees the screen counts: one that is read in advance may be slow.
    let waited = 0;
    const seen = () => { try { return !document.hidden && innerWidth > 0 && (window.frameElement?.checkVisibility?.({ checkVisibilityCSS: true, visibilityProperty: true }) ?? true); } catch { return true; } };
    const look = setInterval(() => {
      if (document.body?.innerText.trim()) clearInterval(look);
      else if (seen() && ++waited >= 15) { clearInterval(look); sessionStorage.setItem(BLANK, JSON.stringify({ name: window.name, at: Date.now() })); }
    }, 1000);
    const start = location.hash;
    window.addEventListener('hashchange', () => { // SAP's home screen would open here: show the chosen screen again
      if (location.pathname === SHELL && start && (!location.hash || location.hash.startsWith('#Shell-'))) location.replace(start);
    });
    window.addEventListener('storage', (e) => {
      if (e.key === BACK && read(BACK)?.name === window.name && window.navigation?.canGoBack) window.navigation.back();
    });
  }

  // ---- SuperSap's design, and its font ----
  function dress() {
    const go = () => {
      if (!globalThis.SuperSapDress) return;
      const { paint } = SuperSapDress(() => (sessionStorage.getItem(LOOK) === 'dark' ? 'dark' : 'light'));
      window.addEventListener('storage', (e) => { if (e.key === LOOK) paint(); });
    };
    if (document.documentElement) go(); else document.addEventListener('readystatechange', go, { once: true });
    const RANGE = { hebrew: 'U+0590-05FF,U+20AA,U+FB1D-FB4F', latin: 'U+0000-02FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212' };
    for (const script of ['hebrew', 'latin']) for (const weight of ['400', '600']) (async () => {
      const web = window.top.SuperSapWeb, bytes = web ? web.plex[script][weight] : await (await fetch(chrome.runtime.getURL(`fonts/Plex-${script}-${weight}.woff2`))).arrayBuffer();
      document.fonts.add(await new FontFace('SuperSap Plex', bytes, { weight, unicodeRange: RANGE[script] }).load());
    })().catch(() => { /* the font of the system */ });
  }
})();

// The interface in other languages. The screens are written in Hebrew, and what they show is translated
// here on its way to the page, so no screen has to know about languages. What has no line below, such as
// the names of courses and SAP's own messages, stays as it came.
// A line is: Hebrew | English | Arabic | Russian | French. {0} is any text, and is translated by itself.
globalThis.SuperSapWords = (() => {
  const LANGS = { he: ['עברית', 'he-IL'], en: ['English', 'en-GB'], ar: ['العربية', 'ar-u-hc-h23-nu-latn'], ru: ['Русский', 'ru-RU'], fr: ['Français', 'fr-FR'] };
  const WORDS = `
שפה|Language|اللغة|Язык|Langue
הקורסים שלי|My courses|مساقاتي|Мои курсы|Mes cours
רישום|Registration|التسجيل|Запись|Inscription
הנעוצים שלי|Pinned courses|المثبّتة لديّ|Закреплённые|Cours épinglés
קטלוג קורסים|Course catalogue|دليل المساقات|Каталог курсов|Catalogue des cours
הבקשות שלי|My requests|طلباتي|Мои заявления|Mes demandes
הזמנת אורח|Invite a guest|دعوة ضيف|Пригласить гостя|Inviter un visiteur
חדרי בחינה|Exam rooms|قاعات الامتحانات|Аудитории экзаменов|Salles d’examen
מערכת השעות שלי|My timetable|جدولي الدراسي|Моё расписание|Mon emploi du temps
הנק"ז שלי|My credits|نقاطي|Мои зачётные единицы|Mes crédits
כמה הושלם וכמה נדרש, לפי סיווג|Completed and required credits, by category|كم أُنجز وكم مطلوب، حسب التصنيف|Сколько набрано и сколько нужно, по категориям|Crédits acquis et requis, par catégorie
בית|Home|الرئيسية|Главная|Accueil
צ'יזפורק|CheeseFork|CheeseFork|CheeseFork|CheeseFork
הציונים שלי|My grades|علاماتي|Мои оценки|Mes notes
הפעולה נכשלה בגלל תקלה ב-SuperSap. רענון הדף אמור לפתור אותה.|The action failed because of a fault in SuperSap. Refreshing the page should fix it.|فشلت العملية بسبب خلل في SuperSap. تحديث الصفحة يُفترض أن يحلّه.|Действие не выполнено из-за сбоя SuperSap. Обновление страницы должно помочь.|L’action a échoué à cause d’un problème dans SuperSap. Actualiser la page devrait le régler.
התוסף עודכן, והדף הזה עדיין מריץ את הגרסה הקודמת. צריך לרענן אותו.|The extension was updated, and this page still runs the previous version. Please refresh it.|تم تحديث الإضافة، وهذه الصفحة ما زالت تعمل بالنسخة السابقة. يجب تحديثها.|Расширение обновлено, а эта страница работает на прежней версии. Обновите её.|L’extension a été mise à jour, mais cette page utilise encore l’ancienne version. Il faut l’actualiser.
אחרי הרענון מפעילים שוב את הסימנייה.|After refreshing, run the bookmark again.|بعد التحديث شغّلوا الإشارة المرجعية من جديد.|После обновления снова запустите закладку.|Après l’actualisation, relancez le favori.
רענון הדף|Refresh the page|تحديث الصفحة|Обновить страницу|Actualiser la page
{0}, חדר {1}|{0}, room {1}|{0}، غرفة {1}|{0}, ауд. {1}|{0}, salle {1}
{0} (בתכנון)|{0} (planned)|{0} (في التخطيط)|{0} (в плане)|{0} (prévu)
השעות של {0} לא ידועות, ולכן לא נבדקה חפיפה איתו.|The hours of {0} are not known, so an overlap with it was not checked.|ساعات {0} غير معروفة، لذلك لم يُفحص التداخل معه.|Часы курса {0} неизвестны, поэтому пересечение с ним не проверено.|Les horaires de {0} ne sont pas connus : le chevauchement n’a pas été vérifié.
יום {0} {1}-{2}|{0} {1}-{2}|{0} {1}-{2}|{0} {1}-{2}|{0} {1}-{2}
{0} חופף בשעות עם {1}: {2}.|{0} overlaps with {1}: {2}.|{0} يتداخل في الساعات مع {1}: {2}.|{0} пересекается по времени с {1}: {2}.|{0} chevauche {1} : {2}.
המבחנים של {0} לא נטענו, ולכן לא נבדקה התנגשות במבחנים.|The exams of {0} did not load, so exam clashes were not checked.|لم تُحمَّل امتحانات {0}، لذلك لم يُفحص تعارض الامتحانات.|Экзамены курса {0} не загрузились, поэтому совпадения не проверены.|Les examens de {0} n’ont pas été chargés : les conflits d’examens n’ont pas été vérifiés.
המבחנים של {0} לא נטענו, ולכן לא נבדקה התנגשות איתם.|The exams of {0} did not load, so a clash with them was not checked.|لم تُحمَّل امتحانات {0}، لذلك لم يُفحص التعارض معها.|Экзамены курса {0} не загрузились, поэтому совпадение с ними не проверено.|Les examens de {0} n’ont pas été chargés : le conflit avec eux n’a pas été vérifié.
{0} מול {1}|{0} against {1}|{0} مقابل {1}|{0} и {1}|{0} contre {1}
{0} באותן שעות ({1})|{0} at the same hours ({1})|{0} في الساعات نفسها ({1})|{0} в те же часы ({1})|{0} aux mêmes heures ({1})
{0} באותו יום ({1})|{0} on the same day ({1})|{0} في اليوم نفسه ({1})|{0} в тот же день ({1})|{0} le même jour ({1})
מבחנים של {0} ושל {1}: {2}.|Exams of {0} and {1}: {2}.|امتحانات {0} و{1}: {2}.|Экзамены курсов {0} и {1}: {2}.|Examens de {0} et de {1} : {2}.
חזרה|Back|رجوع|Назад|Retour
סגירה|Close|إغلاق|Закрыть|Fermer
בודק מול SAP...|Checking with SAP...|يتم الفحص مع SAP...|Проверяю в SAP...|Vérification auprès de SAP...
שולח...|Sending...|يتم الإرسال...|Отправляю...|Envoi...
פותח את המסמך...|Opening the document...|يتم فتح المستند...|Открываю документ...|Ouverture du document...
הורדה|Download|تنزيل|Скачать|Télécharger
אי אפשר להציג כאן קובץ מהסוג הזה, אבל אפשר להוריד אותו.|A file of this kind cannot be shown here, but it can be downloaded.|لا يمكن عرض ملف من هذا النوع هنا، لكن يمكن تنزيله.|Файл такого типа нельзя показать здесь, но можно скачать.|Ce type de fichier ne peut pas être affiché ici, mais il peut être téléchargé.
לא הצלחתי לקבל את המסמך מ-SAP. אפשר לסגור ולנסות שוב.|The document could not be loaded from SAP. Close this and try again.|تعذّر الحصول على المستند من SAP. يمكن الإغلاق والمحاولة مجددًا.|Не удалось получить документ из SAP. Закройте и попробуйте ещё раз.|Impossible de récupérer le document depuis SAP. Fermez et réessayez.
הרשמה ל{0}|Register for {0}|التسجيل لـ{0}|Запись на {0}|Inscription à {0}
הרשמה ל-{0} קורסים|Register for {0} courses|التسجيل لـ{0} مساقات|Запись на курсы: {0}|Inscription à {0} cours
הרשמה|Register|تسجيل|Записаться|S’inscrire
, קבוצה {0}|, group {0}|، مجموعة {0}|, группа {0}|, groupe {0}
הבקשה תישלח ל-SAP לסמסטר {0}.|The request will be sent to SAP for {0}.|سيُرسل الطلب إلى SAP لفصل {0}.|Запрос будет отправлен в SAP, семестр: {0}.|La demande sera envoyée à SAP pour le semestre : {0}.
קבוצה {0} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.|Group {0} was not found in SAP. Please choose a group again.|لم يُعثر على المجموعة {0} في SAP. يجب اختيار مجموعة من جديد.|Группа {0} не найдена в SAP. Выберите группу заново.|Le groupe {0} est introuvable dans SAP. Il faut en choisir un autre.
{0}: אין כרגע מקום פנוי בקבוצה {1}.|{0}: no free place in group {1} right now.|{0}: لا يوجد مكان شاغر حاليًا في المجموعة {1}.|{0}: в группе {1} сейчас нет мест.|{0} : aucune place libre dans le groupe {1} pour le moment.
{0} לא יישלח: {1}|{0} will not be sent: {1}|لن يُرسل {0}: {1}|{0} не будет отправлен: {1}|{0} ne sera pas envoyé : {1}
נשלחו {0} מתוך {1}.|{0} of {1} were sent.|أُرسل {0} من {1}.|Отправлено {0} из {1}.|{0} envoyés sur {1}.
הבקשה להרשמה ל{0} נשלחה. הסטטוס מתעדכן מ-SAP.|The request to register for {0} was sent. The status is updated from SAP.|أُرسل طلب التسجيل لـ{0}. تُحدَّث الحالة من SAP.|Запрос на запись на {0} отправлен. Статус обновляется из SAP.|La demande d’inscription à {0} a été envoyée. Le statut est mis à jour depuis SAP.
הבקשות להרשמה נשלחו. הסטטוס מתעדכן מ-SAP.|The registration requests were sent. The status is updated from SAP.|أُرسلت طلبات التسجيل. تُحدَّث الحالة من SAP.|Запросы на запись отправлены. Статус обновляется из SAP.|Les demandes d’inscription ont été envoyées. Le statut est mis à jour depuis SAP.
ביטול הרישום ל{0}|Cancel the registration for {0}|إلغاء التسجيل لـ{0}|Отмена записи на {0}|Annuler l’inscription à {0}
ביטול הרישום|Cancel registration|إلغاء التسجيل|Отменить запись|Annuler l’inscription
הרישום ב-SAP לקבוצה {0} יבוטל. המקום בקבוצה עלול להיתפס, ולא בטוח שאפשר יהיה לחזור.|The registration in SAP for group {0} will be cancelled. The place may be taken, and you may not be able to return.|سيُلغى التسجيل في SAP للمجموعة {0}. قد يُشغل المكان، وليس مؤكدًا أن العودة ستكون ممكنة.|Запись в SAP в группу {0} будет отменена. Место могут занять, и вернуться, возможно, не получится.|L’inscription dans SAP au groupe {0} sera annulée. La place peut être prise, et un retour n’est pas garanti.
הרישום ב-SAP יבוטל. המקום בקבוצה עלול להיתפס, ולא בטוח שאפשר יהיה לחזור.|The registration in SAP will be cancelled. The place may be taken, and you may not be able to return.|سيُلغى التسجيل في SAP. قد يُشغل المكان، وليس مؤكدًا أن العودة ستكون ممكنة.|Запись в SAP будет отменена. Место могут занять, и вернуться, возможно, не получится.|L’inscription dans SAP sera annulée. La place peut être prise, et un retour n’est pas garanti.
הביטול של {0} נשלח ל-SAP.|The cancellation of {0} was sent to SAP.|أُرسل إلغاء {0} إلى SAP.|Отмена курса {0} отправлена в SAP.|L’annulation de {0} a été envoyée à SAP.
החלפת קבוצה ב{0}|Change group in {0}|تغيير المجموعة في {0}|Смена группы: {0}|Changer de groupe en {0}
החלפת קבוצה|Change group|تغيير المجموعة|Сменить группу|Changer de groupe
מקבוצה {0} לקבוצה {1}.|From group {0} to group {1}.|من المجموعة {0} إلى المجموعة {1}.|Из группы {0} в группу {1}.|Du groupe {0} au groupe {1}.
מקבוצה {0} לקבוצה {1}|From group {0} to group {1}|من المجموعة {0} إلى المجموعة {1}|Из группы {0} в группу {1}|Du groupe {0} au groupe {1}
אין כרגע מקום פנוי בקבוצה {0}.|No free place in group {0} right now.|لا يوجد مكان شاغر حاليًا في المجموعة {0}.|В группе {0} сейчас нет мест.|Aucune place libre dans le groupe {0} pour le moment.
הבקשה להחלפת קבוצה ב{0} נשלחה ל-SAP.|The request to change group in {0} was sent to SAP.|أُرسل طلب تغيير المجموعة في {0} إلى SAP.|Запрос на смену группы ({0}) отправлен в SAP.|La demande de changement de groupe en {0} a été envoyée à SAP.
הסרת הנעיצה של {0}|Unpin {0}|إزالة تثبيت {0}|Открепить {0}|Désépingler {0}
הסרת הנעיצה|Unpin|إزالة التثبيت|Открепить|Désépingler
הקורס יוסר מרשימת הפריטים שנבחרו ב-SAP. הרישום לא משתנה.|The course will be removed from the selected items in SAP. The registration does not change.|سيُزال المساق من قائمة العناصر المختارة في SAP. التسجيل لا يتغيّر.|Курс будет удалён из списка выбранного в SAP. Запись не изменится.|Le cours sera retiré des éléments sélectionnés dans SAP. L’inscription ne change pas.
הנעיצה הוסרה.|Unpinned.|أُزيل التثبيت.|Откреплено.|Cours désépinglé.
נעיצת {0}|Pin {0}|تثبيت {0}|Закрепить {0}|Épingler {0}
נעיצה|Pin|تثبيت|Закрепить|Épingler
הקורס יישמר ברשימת הפריטים שנבחרו ב-SAP. נעיצה היא לא רישום.|The course will be kept in the selected items in SAP. Pinning is not registration.|سيُحفظ المساق في قائمة العناصر المختارة في SAP. التثبيت ليس تسجيلًا.|Курс сохранится в списке выбранного в SAP. Закрепление — это не запись.|Le cours sera gardé dans les éléments sélectionnés de SAP. Épingler n’est pas s’inscrire.
הקורס ננעץ.|The course was pinned.|ثُبّت المساق.|Курс закреплён.|Le cours a été épinglé.
הרשמה לקבוצה {0}|Register for group {0}|التسجيل للمجموعة {0}|Записаться в группу {0}|S’inscrire au groupe {0}
החלפה לקבוצה {0}|Change to group {0}|التغيير إلى المجموعة {0}|Перейти в группу {0}|Passer au groupe {0}
החלפה|Change|تغيير|Сменить|Changer
נעיצה ב-SAP|Pin in SAP|تثبيت في SAP|Закрепить в SAP|Épingler dans SAP
{0} הוסר מהתכנון.|{0} was removed from the plan.|أُزيل {0} من التخطيط.|Убрано из плана: {0}.|{0} a été retiré du plan.
ביטול ההסרה|Undo|تراجع|Вернуть|Annuler le retrait
ייצוא ליומן|Export to calendar|تصدير إلى التقويم|Экспорт в календарь|Exporter vers l’agenda
ייצוא השיעורים ליומן|Export lessons to a calendar|تصدير الدروس إلى التقويم|Экспорт занятий в календарь|Exporter les cours vers l’agenda
ייצוא המבחנים ליומן|Export exams to a calendar|تصدير الامتحانات إلى التقويم|Экспорт экзаменов в календарь|Exporter les examens vers l’agenda
כל השיעורים שבמערכת של {0}, גם של קורסים בתכנון שעוד לא נרשמת אליהם. כל שיעור חוזר פעם בשבוע.|All the lessons in the timetable for {0}, including planned courses you have not registered for yet. Each lesson repeats weekly.|كل الدروس في جدول {0}، بما فيها المساقات المخطّطة التي لم تسجّل لها بعد. يتكرر كل درس أسبوعيًا.|Все занятия расписания ({0}), включая запланированные курсы без регистрации. Каждое занятие повторяется еженедельно.|Tous les cours de l’emploi du temps ({0}), y compris ceux prévus sans inscription. Chaque séance se répète chaque semaine.
SAP לא מפרסם מתי הלימודים מסתיימים, לכן כדאי לבדוק את התאריכים מול לוח השנה של הטכניון. חגים ושינויים חד-פעמיים לא נכללים, והיומן לא מתעדכן לבד.|SAP does not publish when lessons end, so check the dates against the Technion’s academic calendar. Holidays and one-time changes are not included, and the calendar does not update by itself.|لا ينشر SAP موعد انتهاء الدروس، لذا يُستحسن التحقق من التواريخ في تقويم التخنيون. العطل والتغييرات لمرة واحدة غير مشمولة، والتقويم لا يتحدث تلقائيًا.|SAP не публикует дату окончания занятий, поэтому сверьте даты с календарём Техниона. Праздники и разовые изменения не учтены, календарь сам не обновляется.|SAP ne publie pas la fin des cours : vérifiez les dates dans le calendrier du Technion. Les fêtes et changements ponctuels ne sont pas inclus, et l’agenda ne se met pas à jour seul.
תחילת הלימודים|First day of lessons|أول يوم دراسي|Начало занятий|Premier jour de cours
סוף הלימודים|Last day of lessons|آخر يوم دراسي|Конец занятий|Dernier jour de cours
בוחרים יום התחלה, ויום סיום שאחריו.|Choose a first day, and a last day after it.|اختر يوم البداية ثم يوم نهاية بعده.|Выберите первый день и последний после него.|Choisissez un premier jour, puis un dernier jour après celui-ci.
אין מה לייצא בין התאריכים האלה.|Nothing to export between these dates.|لا يوجد ما يُصدَّر بين هذين التاريخين.|Между этими датами нечего экспортировать.|Rien à exporter entre ces dates.
הורדת הקובץ|Download the file|تنزيل الملف|Скачать файл|Télécharger le fichier
הקובץ ירד למחשב.|The file was downloaded.|تم تنزيل الملف.|Файл скачан.|Le fichier est téléchargé.
ביומן Google: הגדרות, ואז "ייבוא וייצוא", ואז בוחרים את הקובץ. כדאי לייבא ליומן חדש, כדי שיהיה קל למחוק הכול ביחד.|In Google Calendar: Settings, then “Import & export”, then choose the file. Import into a new calendar, so that it is easy to delete everything at once.|في تقويم Google: الإعدادات، ثم «الاستيراد والتصدير»، ثم اختر الملف. يُفضّل الاستيراد إلى تقويم جديد ليسهل حذف الكل معًا.|В Google Календаре: Настройки, затем «Импорт и экспорт», затем выберите файл. Лучше импортировать в новый календарь, чтобы легко удалить всё сразу.|Dans Google Agenda : Paramètres, puis « Importer et exporter », puis choisissez le fichier. Mieux vaut un nouvel agenda, pour tout supprimer facilement.
ב-Outlook וביומן של Apple פותחים את הקובץ.|In Outlook and Apple Calendar, open the file.|في Outlook وتقويم Apple افتح الملف.|В Outlook и Календаре Apple просто откройте файл.|Dans Outlook et Calendrier d’Apple, ouvrez le fichier.
כל המבחנים ובחני האמצע שמופיעים כאן, עם השעה והחדר אם SAP כבר פרסם אותם. מבחן בלי שעה נכנס כאירוע של יום שלם.|All the exams and midterms shown here, with the time and room if SAP has published them. An exam without a time becomes an all-day event.|كل الامتحانات الظاهرة هنا، مع الساعة والقاعة إن نشرها SAP. الامتحان بلا ساعة يُضاف كحدث ليوم كامل.|Все показанные здесь экзамены, со временем и аудиторией, если SAP их опубликовал. Экзамен без времени станет событием на весь день.|Tous les examens affichés ici, avec l’heure et la salle si SAP les a publiées. Un examen sans heure devient un événement d’une journée.
החדר והשעה עוד יכולים להשתנות, והיומן לא מתעדכן לבד. כדאי לבדוק שוב לפני כל מבחן.|The room and time may still change, and the calendar does not update by itself. Check again before every exam.|قد تتغير القاعة والساعة، والتقويم لا يتحدث تلقائيًا. تحقق مجددًا قبل كل امتحان.|Аудитория и время могут измениться, а календарь сам не обновляется. Проверяйте перед каждым экзаменом.|La salle et l’heure peuvent changer, et l’agenda ne se met pas à jour seul. Vérifiez avant chaque examen.
הסרה מהתכנון|Remove from plan|إزالة من التخطيط|Убрать из плана|Retirer du plan
{0} (נוכחי)|{0} (current)|{0} (الحالي)|{0} (текущий)|{0} (en cours)
נקודות זכות|credits|نقاط استحقاق|зачётных единиц|crédits
{0}: {1} נק"ז|{0}: {1} credits|{0}: {1} نقاط|{0}: {1} з. е.|{0} : {1} crédits
מביא את סיווג הנק"ז מ-SAP...|Loading the credit categories from SAP...|يتم جلب تصنيف النقاط من SAP...|Загружаю категории из SAP...|Chargement des catégories depuis SAP...
נקודות זכות לפי סיווג|Credits by category|نقاط الاستحقاق حسب التصنيف|Зачётные единицы по категориям|Crédits par catégorie
לא מסווג ב-SAP|Not categorised in SAP|غير مصنّف في SAP|Без категории в SAP|Sans catégorie dans SAP
תלוי בגרסת התוכנית|Depends on the version of the programme|يتعلق بنسخة البرنامج|Зависит от версии программы|Dépend de la version du programme
חובה|Compulsory|إلزامي|Обязательные|Obligatoire
בחירה פקולטית|Faculty electives|اختياري من الكلية|По выбору факультета|Options de faculté
מל"ג|Enrichment|إثراء|Общеобразоват.|Enrichissement
ספורט|Sport|رياضة|Спорт|Sport
בחירה חופשית|Free electives|اختيار حر|Свободный выбор|Options libres
אנגלית|English|الإنجليزية|Английский|Anglais
לתואר|Degree|للقب|На степень|Diplôme
הנק"ז לא נטען מ-SAP|The credits did not load from SAP|لم تُحمَّل النقاط من SAP|Зачётные единицы не загрузились из SAP|Les crédits n’ont pas été chargés depuis SAP
מביא את הנק"ז שלך...|Loading your credits...|يتم جلب نقاطك...|Загружаю зачётные единицы...|Chargement de vos crédits...
לסיווג|To sort|للتصنيف|Без категории|À classer
לחיצה לסיווג|Press to sort|اضغط للتصنيف|Распределить|Cliquer pour classer
{0} בלימודים|{0} in progress|{0} قيد الدراسة|{0} изучается|{0} en cours
בלימודים|in progress|قيد الدراسة|изучается|en cours
השמירה נכשלה|Saving failed|فشل الحفظ|Не удалось сохранить|Échec de l’enregistrement
נשמר|Saved|حُفظ|Сохранено|Enregistré
סיווג|Category|التصنيف|Категория|Catégorie
{0} (לפי SAP)|{0} (by SAP)|{0} (حسب SAP)|{0} (по SAP)|{0} (selon SAP)
בחירת סיווג|Choose a category|اختيار تصنيف|Выберите категорию|Choisir une catégorie
היתר, {0} נק"ז: {1}|The rest, {0} credits: {1}|الباقي، {0} نقاط: {1}|Остальное, {0} з. е.: {1}|Le reste, {0} crédits : {1}
נק"ז בסיווג הנוסף: {0}|Credits in the other category: {0}|نقاط في التصنيف الإضافي: {0}|З. е. в другой категории: {0}|Crédits dans l’autre catégorie : {0}
צריך להיות בין 0 ל-{0}|Must be between 0 and {0}|يجب أن يكون بين 0 و-{0}|Должно быть от 0 до {0}|Doit être entre 0 et {0}
שמור: {0}|Save: {0}|حفظ: {0}|Сохранить: {0}|Enregistrer : {0}
שמור|Save|حفظ|Сохранить|Enregistrer
ביטול הפיצול: {0}|Undo the split: {0}|إلغاء التقسيم: {0}|Отменить разделение: {0}|Annuler la répartition : {0}
ביטול הפיצול|Undo the split|إلغاء التقسيم|Отменить разделение|Annuler la répartition
מתוכו|Of these|منه|Из них|Dont
נק"ז|credits|نقاط|з. е.|crédits
סיווג נוסף|Another category|تصنيف إضافي|Другая категория|Autre catégorie
פיצול הנק"ז: {0}|Split the credits: {0}|تقسيم النقاط: {0}|Разделить з. е.: {0}|Répartir les crédits : {0}
פיצול הנק"ז|Split the credits|تقسيم النقاط|Разделить з. е.|Répartir les crédits
לא הצלחתי לקבל את הנק"ז מ-SAP.|The credits could not be loaded from SAP.|تعذّر الحصول على النقاط من SAP.|Не удалось получить зачётные единицы из SAP.|Impossible de récupérer les crédits depuis SAP.
ניסיון נוסף|Try again|محاولة أخرى|Повторить|Réessayer
מביא את הנק"ז והסיווג מ-SAP...|Loading credits and categories from SAP...|يتم جلب النقاط والتصنيف من SAP...|Загружаю единицы и категории из SAP...|Chargement des crédits et catégories depuis SAP...
חזרה למספרים של הקטלוג|Back to the catalogue’s numbers|العودة إلى أرقام الدليل|Вернуть числа из каталога|Revenir aux chiffres du catalogue
ועוד {0} בלימודים|and {0} in progress|و{0} أخرى قيد الدراسة|и ещё {0} изучается|et {0} en cours
כמה?|How many?|كم؟|Сколько?|Combien ?
נדרש: {0}|Required: {0}|مطلوب: {0}|Требуется: {0}|Requis : {0}
נדרש|Required|مطلوب|Требуется|Requis
, {0} נק"ז|, {0} credits|، {0} نقاط|, {0} з. е.|, {0} crédits
מה שהושלם מגיע מ-SAP.|What is completed comes from SAP.|ما أُنجز يأتي من SAP.|Набранное берётся из SAP.|Les crédits acquis viennent de SAP.
הנדרש לפי|The requirements are from the|المطلوب حسب|Требования — по|Les exigences viennent du
קטלוג הטכניון {0}|Technion catalogue {0}|دليل التخنيون {0}|каталогу Техниона {0}|catalogue du Technion {0}
, {0}. אפשר לסיים לפי הקטלוג של השנה שבה התחלת או לפי קטלוג מאוחר יותר. אם שלך אחר, מתקנים את המספרים.|, {0}. You may graduate by the catalogue of the year you started or by a later one. If yours is different, correct the numbers.|، {0}. يمكن إنهاء اللقب حسب دليل سنة البداية أو دليل لاحق. إن كان دليلك مختلفًا، صحّحوا الأرقام.|, {0}. Закончить можно по каталогу года поступления или более позднему. Если ваш другой, исправьте числа.|, {0}. On peut terminer selon le catalogue de l’année de début ou un catalogue plus récent. Si le vôtre est différent, corrigez les chiffres.
את הנדרש בתוכנית שלך לא מצאתי בצורה חד משמעית בקטלוג, אז כותבים אותו כאן פעם אחת והוא נשמר.|The requirements of your programme are not stated clearly in the catalogue, so write them here once and they are kept.|لم أجد متطلبات برنامجك بشكل قاطع في الدليل، لذلك تُكتب هنا مرة واحدة وتُحفظ.|Требования вашей программы в каталоге указаны неоднозначно: впишите их здесь один раз, и они сохранятся.|Les exigences de votre programme ne sont pas claires dans le catalogue : écrivez-les ici une fois, elles seront gardées.
לפי איזה קטלוג|Which catalogue|حسب أي دليل|По какому каталогу|Selon quel catalogue
{0} (החדש ביותר)|{0} (newest)|{0} (الأحدث)|{0} (новейший)|{0} (le plus récent)
הושלם|Completed|أُنجز|Набрано|Acquis
בלימודים עכשיו|In progress now|قيد الدراسة الآن|Изучается сейчас|En cours actuellement
מביא את הסיווג מ-SAP...|Loading the categories from SAP...|يتم جلب التصنيف من SAP...|Загружаю категории из SAP...|Chargement des catégories depuis SAP...
קורסים ש-SAP לא מסווג|Courses that SAP does not categorise|مساقات لا يصنّفها SAP|Курсы без категории в SAP|Cours que SAP ne classe pas
בוחרים סיווג ולוחצים "שמור". הוא נשמר בדפדפן שלך ונספר בסרגל.|Choose a category and press “Save”. It is kept in your browser and counted in the bar.|اختاروا تصنيفًا واضغطوا "حفظ". يُحفظ في متصفحك ويُحتسب في الشريط.|Выберите категорию и нажмите «Сохранить». Она хранится в браузере и учитывается на панели.|Choisissez une catégorie et cliquez sur « Enregistrer ». Elle est gardée dans votre navigateur et comptée dans la barre.
שינוי הסיווג של שאר הקורסים|Change the category of the other courses|تغيير تصنيف باقي المساقات|Изменить категории остальных курсов|Changer la catégorie des autres cours
ברירת המחדל היא הסיווג של SAP. אם קורס נחשב לך אחרת, בוחרים כאן ולוחצים "שמור".|The default is SAP’s category. If a course counts differently for you, choose here and press “Save”.|الافتراضي هو تصنيف SAP. إن كان المساق يُحتسب لك بشكل آخر، اختاروا هنا واضغطوا "حفظ".|По умолчанию — категория SAP. Если курс засчитывается иначе, выберите здесь и нажмите «Сохранить».|Par défaut, la catégorie est celle de SAP. Si un cours compte autrement pour vous, choisissez ici et cliquez sur « Enregistrer ».
{0} בשעה {1}|{0} at {1}|{0} الساعة {1}|{0} в {1}|{0} à {1}
הזמן שנותר|Time left|الوقت المتبقي|Осталось времени|Temps restant
ימים|days|أيام|дней|jours
שעות|hours|ساعات|часов|heures
דקות|minutes|دقائق|минут|minutes
שניות|seconds|ثوانٍ|секунд|secondes
נפתחת ב{0}|Opens on {0}|تُفتح في {0}|Откроется: {0}|Ouvre le {0}
פתוח עד {0}|Open until {0}|مفتوح حتى {0}|Открыто до: {0}|Ouvert jusqu’au {0}
נפתח ב{0}|Opens on {0}|يُفتح في {0}|Откроется: {0}|Ouvre le {0}
נסגר בעוד|Closes in|يُغلق بعد|Закроется через|Ferme dans
נפתח בעוד|Opens in|يُفتح بعد|Откроется через|Ouvre dans
לרישום|To registration|إلى التسجيل|К записи|Vers l’inscription
הרישום ל{0} נסגר. מועד תקופת השינויים עוד לא פורסם ב-SAP, וכשיפורסם הוא יופיע כאן.|Registration for {0} is closed. The changes period is not published in SAP yet. Once it is, it will appear here.|أُغلق التسجيل لـ{0}. لم يُنشر موعد فترة التغييرات في SAP بعد، وعند نشره سيظهر هنا.|Запись ({0}) закрыта. Период изменений в SAP ещё не опубликован; когда появится, он будет здесь.|L’inscription ({0}) est fermée. La période de changements n’est pas encore publiée dans SAP ; elle apparaîtra ici.
הרישום נסגר. מועד תקופת השינויים עוד לא פורסם ב-SAP, וכשיפורסם הוא יופיע כאן.|Registration is closed. The changes period is not published in SAP yet. Once it is, it will appear here.|أُغلق التسجيل. لم يُنشر موعد فترة التغييرات في SAP بعد، وعند نشره سيظهر هنا.|Запись закрыта. Период изменений в SAP ещё не опубликован; когда появится, он будет здесь.|L’inscription est fermée. La période de changements n’est pas encore publiée dans SAP ; elle apparaîtra ici.
אין כרגע חלון רישום מתוכנן ב-SAP. כשיפורסם, תופיע כאן ספירה לאחור.|No registration window is planned in SAP right now. Once it is published, a countdown will appear here.|لا توجد حاليًا فترة تسجيل مخططة في SAP. عند نشرها سيظهر هنا عدّ تنازلي.|Сейчас в SAP нет запланированного окна записи. Когда оно появится, здесь будет обратный отсчёт.|Aucune période d’inscription n’est prévue dans SAP pour le moment. Un compte à rebours apparaîtra ici.
לא הצלחתי לקבל את הקורסים שלך מ-SAP.|Your courses could not be loaded from SAP.|تعذّر الحصول على مساقاتك من SAP.|Не удалось получить ваши курсы из SAP.|Impossible de récupérer vos cours depuis SAP.
בוקר טוב|Good morning|صباح الخير|Доброе утро|Bonjour
צהריים טובים|Good afternoon|طاب نهارك|Добрый день|Bon après-midi
ערב טוב|Good evening|مساء الخير|Добрый вечер|Bonsoir
לילה טוב|Good night|ليلة سعيدة|Доброй ночи|Bonne nuit
הפקולטה: {0}|Faculty: {0}|الكلية: {0}|Факультет: {0}|Faculté : {0}
מסלול הלימודים: {0}|Programme: {0}|مسار الدراسة: {0}|Программа: {0}|Programme : {0}
באתר נעשה שימוש בגופן "יעל לייבושור" מתוך|This site uses the “Yael Leibushor” font from|يستخدم هذا الموقع خط "ياعيل ليبوشور" من|На сайте используется шрифт «Яэль Лейбушор» из проекта|Ce site utilise la police « Yael Leibushor » de
אות.חיים|Ot.Hayim|Ot.Hayim|Ot.Hayim|Ot.Hayim
מיזם הנצחה בכתב ידם.|, a memorial project in their own handwriting.|، مشروع تخليد بخط أيديهم.|— увековечение памяти их собственным почерком.|, un projet de mémoire dans leur propre écriture.
חיפוש קורס|Search for a course|البحث عن مساق|Поиск курса|Chercher un cours
מביא את הקורסים שלך מ-SAP...|Loading your courses from SAP...|يتم جلب مساقاتك من SAP...|Загружаю ваши курсы из SAP...|Chargement de vos cours depuis SAP...
לא היית רשום לקורסים בסמסטר הזה.|You were not registered for courses in this semester.|لم تكن مسجّلًا لمساقات في هذا الفصل.|В этом семестре записей на курсы не было.|Aucune inscription à des cours ce semestre-là.
עוד אין קורסים בסמסטר הזה|No courses in this semester yet|لا توجد مساقات في هذا الفصل بعد|В этом семестре пока нет курсов|Pas encore de cours ce semestre
חיפוש קורס מראה שעות, מרצים, מקומות פנויים וממוצעים, ומשם אפשר להוסיף אותו למערכת.|Searching for a course shows hours, lecturers, free places and averages, and from there it can be added to the timetable.|البحث عن مساق يعرض الساعات والمحاضرين والأماكن الشاغرة والمعدلات، ومن هناك يمكن إضافته إلى الجدول.|Поиск курса показывает часы, преподавателей, свободные места и средние баллы; оттуда его можно добавить в расписание.|La recherche montre les horaires, les enseignants, les places libres et les moyennes, et permet d’ajouter le cours à l’emploi du temps.
הסמסטר הזה הסתיים, ואין בו רישום.|This semester is over, and has no registration.|انتهى هذا الفصل ولا تسجيل فيه.|Этот семестр закончился, записи в нём нет.|Ce semestre est terminé, il n’y a plus d’inscription.
SAP לא מציג כרגע חלון רישום לסמסטר הזה. אפשר לבנות מערכת ולשמור אותה, ולשלוח כשהרישום ייפתח.|SAP does not show a registration window for this semester right now. You can build a timetable, keep it, and send it once registration opens.|لا يعرض SAP حاليًا فترة تسجيل لهذا الفصل. يمكن بناء جدول وحفظه وإرساله عند فتح التسجيل.|SAP сейчас не показывает окно записи на этот семестр. Можно составить расписание, сохранить и отправить, когда запись откроется.|SAP n’affiche pas de période d’inscription pour ce semestre. Vous pouvez préparer un emploi du temps, le garder et l’envoyer à l’ouverture.
קבוצה {0}|Group {0}|مجموعة {0}|Группа {0}|Groupe {0}
לא נבחרה קבוצה|No group chosen|لم تُختر مجموعة|Группа не выбрана|Aucun groupe choisi
בחירת קבוצה ל{0}|Choose a group for {0}|اختيار مجموعة لـ{0}|Выбрать группу: {0}|Choisir un groupe pour {0}
בחירת קבוצה|Choose a group|اختيار مجموعة|Выбрать группу|Choisir un groupe
הרשמה לכל {0} הקורסים|Register for all {0} courses|التسجيل لكل المساقات ({0})|Записаться на все курсы ({0})|S’inscrire aux {0} cours
אין קורסים שממתינים לרישום|No courses are waiting for registration|لا توجد مساقات بانتظار التسجيل|Нет курсов, ожидающих записи|Aucun cours en attente d’inscription
קורס שמוסיפים למערכת השעות מופיע כאן, עם הקבוצה שנבחרה.|A course added to the timetable appears here, with the chosen group.|المساق الذي يُضاف إلى الجدول يظهر هنا مع المجموعة المختارة.|Курс, добавленный в расписание, появится здесь с выбранной группой.|Un cours ajouté à l’emploi du temps apparaît ici, avec le groupe choisi.
לקטלוג הקורסים|To the course catalogue|إلى دليل المساقات|К каталогу курсов|Vers le catalogue
נעוצים ב-SAP|Pinned in SAP|مثبّتة في SAP|Закреплены в SAP|Épinglés dans SAP
מביא את הקורסים הנעוצים מ-SAP...|Loading the pinned courses from SAP...|يتم جلب المساقات المثبّتة من SAP...|Загружаю закреплённые курсы из SAP...|Chargement des cours épinglés depuis SAP...
אין קורסים נעוצים בסמסטר הזה|No pinned courses in this semester|لا توجد مساقات مثبّتة في هذا الفصل|В этом семестре нет закреплённых курсов|Aucun cours épinglé ce semestre
בקטלוג פותחים קורס ולוחצים "נעיצה ב-SAP", והוא נשמר כאן לקראת הרישום.|Open a course in the catalogue and press “Pin in SAP”, and it is kept here for registration.|افتحوا مساقًا في الدليل واضغطوا "تثبيت في SAP"، فيُحفظ هنا تمهيدًا للتسجيل.|Откройте курс в каталоге и нажмите «Закрепить в SAP» — он сохранится здесь до записи.|Ouvrez un cours dans le catalogue et cliquez sur « Épingler dans SAP » : il est gardé ici pour l’inscription.
הסמסטר הזה הסתיים.|This semester is over.|انتهى هذا الفصل.|Этот семестр закончился.|Ce semestre est terminé.
פותחים קורס כדי לבחור קבוצה, להירשם או להסיר את הנעיצה.|Open a course to choose a group, register or unpin it.|افتحوا مساقًا لاختيار مجموعة أو التسجيل أو إزالة التثبيت.|Откройте курс, чтобы выбрать группу, записаться или открепить его.|Ouvrez un cours pour choisir un groupe, vous inscrire ou le désépingler.
לא הצלחתי לקבל את המבחנים מ-SAP.|The exams could not be loaded from SAP.|تعذّر الحصول على الامتحانات من SAP.|Не удалось получить экзамены из SAP.|Impossible de récupérer les examens depuis SAP.
מביא את המבחנים שלך מ-SAP...|Loading your exams from SAP...|يتم جلب امتحاناتك من SAP...|Загружаю ваши экзамены из SAP...|Chargement de vos examens depuis SAP...
אין מבחנים קרובים|No coming exams|لا توجد امتحانات قريبة|Ближайших экзаменов нет|Aucun examen à venir
מבחנים ובחני אמצע של הקורסים שלך יופיעו כאן כשיפורסמו ב-SAP.|Exams and midterms of your courses will appear here once SAP publishes them.|ستظهر هنا امتحانات مساقاتك وامتحانات منتصف الفصل عند نشرها في SAP.|Экзамены и промежуточные работы ваших курсов появятся здесь после публикации в SAP.|Les examens et partiels de vos cours apparaîtront ici dès leur publication dans SAP.
העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם.|The last update from SAP failed, and the previous information is shown.|فشل آخر تحديث من SAP، وتُعرض المعلومات السابقة.|Последнее обновление из SAP не удалось, показаны прежние данные.|La dernière mise à jour depuis SAP a échoué ; les informations précédentes sont affichées.
החדר מופיע כאן ברגע ש-SAP משבץ אותו, והוא עוד יכול להשתנות. כדאי לבדוק שוב ביום המבחן.|The room appears here as soon as SAP assigns it, and may still change. Check again on the day of the exam.|تظهر القاعة هنا حال تحديدها في SAP، وقد تتغيّر. يُستحسن الفحص مجددًا يوم الامتحان.|Аудитория появится здесь, как только SAP её назначит, и ещё может измениться. Проверьте снова в день экзамена.|La salle apparaît ici dès que SAP l’attribue et peut encore changer. Vérifiez à nouveau le jour de l’examen.
השעה עוד לא פורסמה|The hour is not published yet|لم تُنشر الساعة بعد|Время ещё не опубликовано|L’heure n’est pas encore publiée
מחר|tomorrow|غدًا|завтра|demain
בעוד {0} ימים|in {0} days|بعد {0} أيام|через {0} дн.|dans {0} jours
היום|today|اليوم|сегодня|aujourd’hui
ההרשמה למבחן ב-SAP: {0} עד {1}|Exam sign-up in SAP: {0} to {1}|التسجيل للامتحان في SAP: {0} حتى {1}|Запись на экзамен в SAP: {0} – {1}|Inscription à l’examen dans SAP : {0} au {1}
חדר|Room|قاعة|Аудитория|Salle
עם תוספת זמן|with extra time|مع وقت إضافي|с доп. временем|avec temps supplémentaire
החדר עוד לא פורסם|The room is not published yet|لم تُنشر القاعة بعد|Аудитория ещё не опубликована|La salle n’est pas encore publiée
קורס אחד|1 course|مساق واحد|1 курс|1 cours
{0} קורסים|{0} courses|{0} مساقات|Курсов: {0}|{0} cours
נפתח בלשונית חדשה|Opens in a new tab|يُفتح في علامة تبويب جديدة|Откроется в новой вкладке|S’ouvre dans un nouvel onglet
לא הצלחתי לקבל את הסמסטרים מ-SAP.|The semesters could not be loaded from SAP.|تعذّر الحصول على الفصول من SAP.|Не удалось получить семестры из SAP.|Impossible de récupérer les semestres depuis SAP.
טוען סמסטרים...|Loading semesters...|يتم تحميل الفصول...|Загружаю семестры...|Chargement des semestres...
פקולטה|Faculty|الكلية|Факультет|Faculté
כל הפקולטות|All faculties|كل الكليات|Все факультеты|Toutes les facultés
כל הסיווגים|All categories|كل التصنيفات|Все категории|Toutes les catégories
הסיווגים נטענים...|Loading categories...|يتم تحميل التصنيفات...|Загружаю категории...|Chargement des catégories...
מיון|Sort|ترتيب|Сортировка|Tri
ללא מיון|Not sorted|بدون ترتيب|Без сортировки|Sans tri
ממוצע מנמוך לגבוה|Average, low to high|المعدل من الأدنى إلى الأعلى|Средний балл по возрастанию|Moyenne croissante
ממוצע מגבוה לנמוך|Average, high to low|المعدل من الأعلى إلى الأدنى|Средний балл по убыванию|Moyenne décroissante
SAP לא מסמן קורסי בחירה חופשית. אלה הקורסים שלא מופיעים בתוכנית הלימודים שלך, ואלה שסיווגת כך.|SAP does not mark free electives. These are the courses outside your study plan, and those you categorised so.|لا يشير SAP إلى مساقات الاختيار الحر. هذه هي المساقات غير الموجودة في برنامجك، وتلك التي صنّفتها كذلك.|SAP не отмечает курсы свободного выбора. Это курсы вне вашей программы и те, что вы так обозначили.|SAP ne signale pas les options libres. Ce sont les cours hors de votre programme et ceux que vous avez classés ainsi.
טעינת ממוצעים|Loading averages|تحميل المعدلات|Загрузка средних баллов|Chargement des moyennes
מביא ממוצעים: {0} מתוך {1}|Loading averages: {0} of {1}|يتم جلب المعدلات: {0} من {1}|Загружаю средние баллы: {0} из {1}|Chargement des moyennes : {0} sur {1}
לפי הממוצע בסמסטר האחרון שיש עליו נתונים.|By the average in the last semester with data.|حسب المعدل في آخر فصل تتوفر عنه معطيات.|По среднему баллу последнего семестра с данными.|Selon la moyenne du dernier semestre disponible.
קורס אחד בלי ממוצע מופיע בסוף.|1 course without an average is at the end.|مساق واحد بلا معدل يظهر في النهاية.|1 курс без среднего балла — в конце.|1 cours sans moyenne est à la fin.
{0} קורסים בלי ממוצע מופיעים בסוף.|{0} courses without an average are at the end.|{0} مساقات بلا معدل تظهر في النهاية.|Курсы без среднего балла ({0}) — в конце.|{0} cours sans moyenne sont à la fin.
ממוצע אחד לא נטען.|1 average did not load.|لم يُحمَّل معدل واحد.|1 средний балл не загрузился.|1 moyenne n’a pas été chargée.
{0} ממוצעים לא נטענו.|{0} averages did not load.|لم تُحمَّل {0} معدلات.|Не загрузилось средних баллов: {0}.|{0} moyennes n’ont pas été chargées.
טוען קורסים...|Loading courses...|يتم تحميل المساقات...|Загружаю курсы...|Chargement des cours...
לא הצלחתי לקבל את הקורסים מ-SAP.|The courses could not be loaded from SAP.|تعذّر الحصول على المساقات من SAP.|Не удалось получить курсы из SAP.|Impossible de récupérer les cours depuis SAP.
תוצאה אחת|1 result|نتيجة واحدة|1 результат|1 résultat
{0} תוצאות|{0} results|{0} نتائج|Результатов: {0}|{0} résultats
הצגת עוד קורסים|Show more courses|عرض المزيد من المساقات|Показать ещё курсы|Afficher plus de cours
תוצאות חיפוש|Search results|نتائج البحث|Результаты поиска|Résultats
טוען קבוצות...|Loading groups...|يتم تحميل المجموعات...|Загружаю группы...|Chargement des groupes...
מקום פנוי אחד|1 free place|مكان شاغر واحد|1 свободное место|1 place libre
{0} מקומות פנויים|{0} free places|{0} أماكن شاغرة|Свободных мест: {0}|{0} places libres
אין מקום פנוי|No free places|لا يوجد مكان شاغر|Нет мест|Aucune place libre
מתוך {0}|of {0}|من {0}|из {0}|sur {0}
, {0} בהמתנה|, {0} waiting|، {0} في الانتظار|, в очереди: {0}|, {0} en attente
המקומות הפנויים לא נטענו|The free places did not load|لم تُحمَّل الأماكن الشاغرة|Свободные места не загрузились|Les places libres n’ont pas été chargées
רשום ב-SAP|Registered in SAP|مسجّل في SAP|Запись в SAP|Inscrit dans SAP
אין שעות|No hours|لا توجد ساعات|Нет часов|Pas d’horaires
לא סדיר|Irregular|غير منتظم|Нерегулярно|Irrégulier
סגל לא פורסם|Staff not published|لم يُنشر الطاقم|Преподаватели не указаны|Enseignants non publiés
חופף עם {0}|Overlaps with {0}|يتداخل مع {0}|Пересекается с: {0}|Chevauche {0}
במערכת|In the timetable|في الجدول|В расписании|Dans l’emploi du temps
הוספה למערכת|Add to timetable|إضافة إلى الجدول|В расписание|Ajouter
קבוצה {0}: {1}|Group {0}: {1}|مجموعة {0}: {1}|Группа {0}: {1}|Groupe {0} : {1}
SAP לא פרסם עדיין קבוצות לקורס בסמסטר הזה.|SAP has not published groups for this course in this semester yet.|لم ينشر SAP بعد مجموعات للمساق في هذا الفصل.|SAP ещё не опубликовал группы этого курса на семестр.|SAP n’a pas encore publié de groupes pour ce cours ce semestre.
שמירה בתכנון|Keep in the plan|حفظ في التخطيط|Сохранить в плане|Garder dans le plan
לא הצלחתי לטעון את הקבוצות.|The groups could not be loaded.|تعذّر تحميل المجموعات.|Не удалось загрузить группы.|Impossible de charger les groupes.
מ-SAP|From SAP|من SAP|Из SAP|De SAP
בתכנון|Planned|في التخطيط|В плане|Prévu
הקבוצה נטענת|Loading the group|يتم تحميل المجموعة|Группа загружается|Chargement du groupe
בתכנון {0}|planned {0}|في التخطيط {0}|в плане {0}|prévu {0}
ממוצע|Average|المعدل|Средний балл|Moyenne
אין ממוצע|No average|لا يوجد معدل|Нет среднего балла|Pas de moyenne
{0} נק"ז|{0} credits|{0} نقاط|{0} з. е.|{0} crédits
ממוצע הקורס|Course average|معدل المساق|Средний балл курса|Moyenne du cours
טוען...|Loading...|يتم التحميل...|Загружаю...|Chargement...
מבחנים|Exams|الامتحانات|Экзамены|Examens
סיווג הנק"ז|Credit category|تصنيف النقاط|Категория з. е.|Catégorie des crédits
לא הצלחתי לטעון|Could not load|تعذّر التحميل|Не удалось загрузить|Chargement impossible
אין נתונים במאגר|No data|لا توجد معطيات|Нет данных|Aucune donnée
לא פורסם|Not published|لم يُنشر|Не опубликовано|Non publié
מועד א:|First sitting:|موعد أ:|Срок A:|Session A :
מועד ב:|Second sitting:|موعد ب:|Срок B:|Session B :
{0}:|{0}:|{0}:|{0}:|{0} :
המערכת לסמסטר הזה ריקה|The timetable for this semester is empty|جدول هذا الفصل فارغ|Расписание на этот семестр пустое|L’emploi du temps de ce semestre est vide
בוחרים קורסים בקטלוג, ואז מתאימים לכל אחד קבוצה. התכנון נשמר לבד.|Choose courses in the catalogue, then a group for each. The plan is saved by itself.|اختاروا مساقات من الدليل ثم مجموعة لكل منها. يُحفظ التخطيط تلقائيًا.|Выберите курсы в каталоге, затем группу для каждого. План сохраняется сам.|Choisissez des cours dans le catalogue, puis un groupe pour chacun. Le plan est enregistré automatiquement.
לכל הקורסים נבחרה קבוצה. לחיצה על קורס מציגה את הקבוצות האחרות שלו.|Every course has a group. Press a course to see its other groups.|اختيرت مجموعة لكل المساقات. الضغط على مساق يعرض مجموعاته الأخرى.|Для всех курсов выбрана группа. Нажмите на курс, чтобы увидеть другие группы.|Chaque cours a un groupe. Cliquez sur un cours pour voir ses autres groupes.
נבחרה קבוצה ל-{0} מתוך {1} קורסים. לחיצה על קורס מציגה את כל הקבוצות שלו.|{0} of {1} courses have a group. Press a course to see all its groups.|اختيرت مجموعة لـ{0} من {1} مساقات. الضغط على مساق يعرض كل مجموعاته.|Группа выбрана для {0} из {1} курсов. Нажмите на курс, чтобы увидеть все группы.|{0} cours sur {1} ont un groupe. Cliquez sur un cours pour voir tous ses groupes.
בלי שעות קבועות: {0}.|Without fixed hours: {0}.|بدون ساعات ثابتة: {0}.|Без постоянных часов: {0}.|Sans horaires fixes : {0}.
הקבוצות של {0}|Groups of {0}|مجموعات {0}|Группы курса {0}|Groupes de {0}
אין שיעורים ביום {0}.|No classes on {0}.|لا دروس يوم {0}.|Занятий нет: {0}.|Pas de cours : {0}.
בחירת קבוצה {0}|Choose group {0}|اختيار المجموعة {0}|Выбрать группу {0}|Choisir le groupe {0}
שמירה למכשיר|Save to this device|حفظ على الجهاز|Сохранить на устройстве|Enregistrer sur l’appareil
התאמה אישית|Personalise|تخصيص|Настройка|Personnaliser
מראה: {0}. לחיצה מחליפה|Appearance: {0}. Press to change|المظهر: {0}. الضغط يغيّر|Вид: {0}. Нажмите, чтобы сменить|Apparence : {0}. Cliquer pour changer
מראה: {0}|Appearance: {0}|المظهر: {0}|Вид: {0}|Apparence : {0}
אוטומטי, לפי המחשב|automatic, like the computer|تلقائي، حسب الحاسوب|авто, как в системе|automatique, comme l’ordinateur
אוטומטי, לפי המכשיר|automatic, like the device|تلقائي، حسب الجهاز|авто, как в системе|automatique, comme l’appareil
בהיר|light|فاتح|светлый|clair
כהה|dark|داكن|тёмный|sombre
התנתקות|Log off|تسجيل الخروج|Выйти|Déconnexion
ל-SAP הרגיל|To regular SAP|إلى SAP العادي|В обычный SAP|Vers SAP classique
המערכת של {0}, המבחנים והנק"ז יישמרו במכשיר הזה ויהיו זמינים גם בלי אינטרנט. הם לא נשלחים לשום שרת.|The timetable of {0}, the exams and the credits will be kept on this device and work without internet. They are not sent to any server.|سيُحفظ جدول {0} والامتحانات والنقاط على هذا الجهاز وستتوفر دون إنترنت. لا تُرسل إلى أي خادم.|Расписание ({0}), экзамены и зачётные единицы сохранятся на этом устройстве и будут доступны без интернета. Они никуда не отправляются.|L’emploi du temps ({0}), les examens et les crédits seront gardés sur cet appareil, même sans internet. Rien n’est envoyé à un serveur.
חלק מהנתונים עוד לא הגיעו מ-SAP, ולכן יחסרו בעותק. אפשר לחכות רגע ולפתוח שוב.|Some of the data has not arrived from SAP yet and will be missing from the copy. Wait a moment and open this again.|بعض المعطيات لم تصل من SAP بعد وستنقص في النسخة. يمكن الانتظار قليلًا والفتح مجددًا.|Часть данных ещё не пришла из SAP и не попадёт в копию. Подождите немного и откройте снова.|Certaines données ne sont pas encore arrivées de SAP et manqueront dans la copie. Attendez un instant et rouvrez.
שמירה באתר|Save on the site|حفظ في الموقع|Сохранить на сайте|Enregistrer sur le site
הועתק. פותחים את SuperSap מהאייקון ולוחצים "הדבקה".|Copied. Open SuperSap from its icon and press “Paste”.|نُسخ. افتحوا SuperSap من الأيقونة واضغطوا "لصق".|Скопировано. Откройте SuperSap с иконки и нажмите «Вставить».|Copié. Ouvrez SuperSap depuis l’icône et cliquez sur « Coller ».
ההעתקה נחסמה. אפשר להשתמש ב"שמירה באתר".|Copying was blocked. Use “Save on the site” instead.|حُظر النسخ. يمكن استخدام "حفظ في الموقع".|Копирование заблокировано. Используйте «Сохранить на сайте».|La copie a été bloquée. Utilisez « Enregistrer sur le site ».
העתקה לאייקון|Copy for the icon|نسخ للأيقونة|Копировать для иконки|Copier pour l’icône
חלון הרישום|Registration window|فترة التسجيل|Окно записи|Période d’inscription
סיכום הנק"ז|Credit summary|ملخص النقاط|Сводка з. е.|Résumé des crédits
הקורסים|The courses|المساقات|Курсы|Les cours
חזרה במסך|Back in this screen|رجوع في الشاشة|Назад на экране|Retour dans l’écran
טעינה מחדש|Reload|إعادة تحميل|Перезагрузить|Recharger
פותח את המסך מ-SAP...|Opening the screen from SAP...|يتم فتح الشاشة من SAP...|Открываю экран SAP...|Ouverture de l’écran SAP...
מחזיקים Shift ולוחצים על מה שרוצים להוסיף|Hold Shift and click what you want to add|اضغطوا Shift وانقروا على ما تريدون إضافته|Удерживая Shift, нажмите на то, что хотите добавить|Maintenez Maj et cliquez sur ce que vous voulez ajouter
לחיצה בלי Shift פותחת מסכים ב-SAP כרגיל, עד שמגיעים למה שמחפשים.|A click without Shift opens SAP screens as usual, until you reach what you are looking for.|النقر بدون Shift يفتح شاشات SAP كالمعتاد، حتى تصلوا إلى ما تبحثون عنه.|Нажатие без Shift открывает экраны SAP как обычно, пока не найдёте нужное.|Un clic sans Maj ouvre les écrans de SAP comme d’habitude, jusqu’à trouver ce que vous cherchez.
SuperSap יזוז הצידה. מחזיקים Shift ולוחצים ב-SAP על מה שרוצים, והוא יתווסף לסרגל הצד.|SuperSap will step aside. Hold Shift and click what you want in SAP, and it is added to the side bar.|سيتنحّى SuperSap جانبًا. اضغطوا Shift وانقروا في SAP على ما تريدون فيُضاف إلى الشريط الجانبي.|SuperSap отойдёт в сторону. Удерживая Shift, нажмите в SAP на нужное, и оно появится на боковой панели.|SuperSap s’écarte. Maintenez Maj et cliquez dans SAP sur ce que vous voulez : c’est ajouté à la barre latérale.
לוחצים על מה שרוצים להוסיף|Press what you want to add|اضغطوا على ما تريدون إضافته|Нажмите на то, что хотите добавить|Cliquez sur ce que vous voulez ajouter
הלחיצה לא תפתח אותו. הלשוניות למעלה, כמו Campus, עדיין מחליפות מסך.|The press will not open it. The tabs above, like Campus, still change screens.|لن تفتحه الضغطة. علامات التبويب في الأعلى، مثل Campus، ما زالت تبدّل الشاشات.|Нажатие его не откроет. Вкладки сверху, например Campus, по-прежнему переключают экраны.|Le clic ne l’ouvrira pas. Les onglets du haut, comme Campus, changent toujours d’écran.
ביטול|Cancel|إلغاء|Отмена|Annuler
הוספת המסך הפתוח: {0}|Add the open screen: {0}|إضافة الشاشة المفتوحة: {0}|Добавить открытый экран: {0}|Ajouter l’écran ouvert : {0}
זה לא קישור למסך, ולכן אי אפשר להוסיף אותו. אפשר לבחור כרטיסייה, קישור או את המסך הפתוח.|This is not a link to a screen, so it cannot be added. Choose a tile, a link or the open screen.|هذا ليس رابطًا لشاشة ولذلك لا يمكن إضافته. يمكن اختيار بطاقة أو رابط أو الشاشة المفتوحة.|Это не ссылка на экран, добавить её нельзя. Выберите плитку, ссылку или открытый экран.|Ce n’est pas un lien vers un écran, il ne peut pas être ajouté. Choisissez une vignette, un lien ou l’écran ouvert.
סרגל הצד|the side bar|الشريط الجانبي|боковая панель|la barre latérale
"{0}" נוסף ל{1}.|“{0}” was added to {1}.|أُضيف "{0}" إلى {1}.|«{0}» добавлено: {1}.|« {0} » a été ajouté : {1}.
תפריט|Menu|القائمة|Меню|Menu
"{0}" כבר נמצא ב{1}.|“{0}” is already in {1}.|"{0}" موجود أصلًا في {1}.|«{0}» уже есть: {1}.|« {0} » est déjà présent : {1}.
SAP לא מציג את המסך הזה בתוך SuperSap.|SAP does not show this screen inside SuperSap.|لا يعرض SAP هذه الشاشة داخل SuperSap.|SAP не показывает этот экран внутри SuperSap.|SAP n’affiche pas cet écran dans SuperSap.
פתיחה בלשונית חדשה|Open in a new tab|فتح في علامة تبويب جديدة|Открыть в новой вкладке|Ouvrir dans un nouvel onglet
סיום ההתאמה|Finish|إنهاء التخصيص|Завершить настройку|Terminer
להתאמה אישית|Personalise|للتخصيص|Настроить|Personnaliser
חיפוש קורס לפי שם או מספר|Search for a course by name or number|البحث عن مساق بالاسم أو الرقم|Поиск курса по названию или номеру|Chercher un cours par nom ou numéro
סידור הסרגל העליון|Arrange the top bar|ترتيب الشريط العلوي|Порядок верхней панели|Organiser la barre du haut
בחירת קיצור מ-SAP|Choose a shortcut from SAP|اختيار اختصار من SAP|Выбрать ярлык из SAP|Choisir un raccourci dans SAP
סמסטר|Semester|الفصل|Семестр|Semestre
מסכים|Screens|الشاشات|Экраны|Écrans
לעמוד הראשי|To the main page|إلى الصفحة الرئيسية|На главную|Vers la page principale
לפתוח אחרי התחברות|Open after sign-in|الفتح بعد تسجيل الدخول|Открывать после входа|Ouvrir après la connexion
פתיחת SuperSap (Alt+S)|Open SuperSap (Alt+S)|فتح SuperSap ‏(Alt+S)|Открыть SuperSap (Alt+S)|Ouvrir SuperSap (Alt+S)
מביא מ-SAP...|Loading from SAP...|يتم الجلب من SAP...|Загружаю из SAP...|Chargement depuis SAP...
חסר: {0}.|Missing: {0}.|ناقص: {0}.|Не заполнено: {0}.|Manquant : {0}.
שדה חובה, וצריך למלא אותו.|This field is required.|حقل إلزامي ويجب ملؤه.|Обязательное поле, его нужно заполнить.|Ce champ est obligatoire.
המילוי התחיל, ועוד לא נשלח|Started, not sent yet|بدأت التعبئة ولم تُرسل بعد|Начато, но не отправлено|Commencé, pas encore envoyé
המשך: {0}|Continue: {0}|متابعة: {0}|Продолжить: {0}|Continuer : {0}
המשך|Continue|متابعة|Продолжить|Continuer
מחיקה: {0}|Delete: {0}|حذف: {0}|Удалить: {0}|Supprimer : {0}
מחיקה|Delete|حذف|Удалить|Supprimer
בקשה אחרת|Another request|طلب آخر|Другое заявление|Autre demande
בקשות שלא הוגשו|Requests not submitted|طلبات لم تُقدَّم|Неподанные заявления|Demandes non envoyées
לא הצלחתי לקבל את הבקשות מ-SAP.|The requests could not be loaded from SAP.|تعذّر الحصول على الطلبات من SAP.|Не удалось получить заявления из SAP.|Impossible de récupérer les demandes depuis SAP.
בטיפול|In progress|قيد المعالجة|В обработке|En traitement
הסתיימו|Finished|انتهت|Завершены|Terminées
עוד לא הגשת בקשות.|You have not submitted requests yet.|لم تقدّم طلبات بعد.|Вы ещё не подавали заявлений.|Vous n’avez pas encore envoyé de demande.
מביא את המסמכים מ-SAP...|Loading the documents from SAP...|يتم جلب المستندات من SAP...|Загружаю документы из SAP...|Chargement des documents depuis SAP...
צפייה ב{0}|View {0}|عرض {0}|Просмотр: {0}|Voir {0}
צפייה|View|عرض|Просмотр|Voir
לבקשות האחרונות שאושרו עוד לא צורפו מסמכים.|No documents are attached to the recently approved requests yet.|لم تُرفق مستندات بعد بالطلبات الأخيرة المقبولة.|К недавно одобренным заявлениям документы ещё не приложены.|Aucun document n’est encore joint aux dernières demandes approuvées.
הצגת כל {0} המסמכים|Show all {0} documents|عرض كل المستندات ({0})|Показать все документы ({0})|Afficher les {0} documents
הצגת פחות מסמכים|Show fewer documents|عرض مستندات أقل|Показать меньше документов|Afficher moins de documents
חלק מהמסמכים לא נטענו.|Some documents did not load.|بعض المستندات لم تُحمَّل.|Часть документов не загрузилась.|Certains documents n’ont pas été chargés.
מסמכים שאושרו|Approved documents|مستندات مقبولة|Одобренные документы|Documents approuvés
אישורים ותדפיסים|Certificates and transcripts|شهادات وكشوف|Справки и выписки|Attestations et relevés
הזמנת {0}|Order {0}|طلب {0}|Заказать: {0}|Commander {0}
מביא את רשימת האישורים...|Loading the list of certificates...|يتم جلب قائمة الشهادات...|Загружаю список справок...|Chargement de la liste des attestations...
SAP לא מציע כרגע אישורים להזמנה.|SAP offers no certificates right now.|لا يعرض SAP حاليًا شهادات للطلب.|SAP сейчас не предлагает справок.|SAP ne propose pas d’attestations pour le moment.
רשימת האישורים לא נטענה. אפשר להגיש דרך "בקשה אחרת".|The list of certificates did not load. You can submit through “Another request”.|لم تُحمَّل قائمة الشهادات. يمكن التقديم عبر "طلب آخر".|Список справок не загрузился. Можно подать через «Другое заявление».|La liste des attestations n’a pas été chargée. Passez par « Autre demande ».
איזה אישור צריך?|Which certificate do you need?|أي شهادة تحتاج؟|Какая справка нужна?|De quelle attestation avez-vous besoin ?
הזמנה|Order|طلب|Заказать|Commander
הבקשה תוגש ל-SAP. כשהיא תאושר, המסמך יופיע כאן תחת "מסמכים שאושרו".|The request will be submitted to SAP. Once approved, the document will appear here under “Approved documents”.|سيُقدَّم الطلب إلى SAP. عند قبوله سيظهر المستند هنا تحت "مستندات مقبولة".|Заявление будет подано в SAP. После одобрения документ появится здесь в разделе «Одобренные документы».|La demande sera envoyée à SAP. Une fois approuvée, le document apparaîtra ici sous « Documents approuvés ».
מספר הבקשה: {0}.|Request number: {0}.|رقم الطلب: {0}.|Номер заявления: {0}.|Numéro de la demande : {0}.
הבקשה הוגשה.|The request was submitted.|قُدّم الطلب.|Заявление подано.|La demande a été envoyée.
הצגת כל {0} הבקשות|Show all {0} requests|عرض كل الطلبات ({0})|Показать все заявления ({0})|Afficher les {0} demandes
{0} בקשות, האחרונה ב-{1}|{0} requests, the last on {1}|{0} طلبات، آخرها في {1}|Заявлений: {0}, последнее {1}|{0} demandes, la dernière le {1}
SAP לא מאפשר לצפות בפרטי הבקשה הזאת.|SAP does not allow viewing the details of this request.|لا يسمح SAP بعرض تفاصيل هذا الطلب.|SAP не позволяет посмотреть это заявление.|SAP ne permet pas de voir cette demande.
לא הצלחתי לקבל את פרטי הבקשה מ-SAP.|The details of the request could not be loaded from SAP.|تعذّر الحصول على تفاصيل الطلب من SAP.|Не удалось получить детали заявления из SAP.|Impossible de récupérer les détails de la demande depuis SAP.
מספר {0}|Number {0}|رقم {0}|Номер {0}|Numéro {0}
עוד לא צורף קובץ|No file attached yet|لم يُرفق ملف بعد|Файл ещё не приложен|Aucun fichier joint
צירוף קובץ: {0}|Attach a file: {0}|إرفاق ملف: {0}|Приложить файл: {0}|Joindre un fichier : {0}
צירוף הקובץ|Attach the file|إرفاق الملف|Приложить файл|Joindre le fichier
{0} יישלח ל-SAP.|{0} will be sent to SAP.|سيُرسل {0} إلى SAP.|{0} будет отправлен в SAP.|{0} sera envoyé à SAP.
הקובץ צורף. אחרי שכל הקבצים צורפו, צריך לשלוח את ההשלמה.|The file was attached. Once all the files are attached, send the completion.|أُرفق الملف. بعد إرفاق كل الملفات يجب إرسال الاستكمال.|Файл приложен. Когда приложены все файлы, отправьте дополнение.|Le fichier est joint. Une fois tous les fichiers joints, envoyez le complément.
החלפת הקובץ|Replace the file|استبدال الملف|Заменить файл|Remplacer le fichier
בחירת קובץ: {0}|Choose a file: {0}|اختيار ملف: {0}|Выбрать файл: {0}|Choisir un fichier : {0}
בחירת קובץ|Choose a file|اختيار ملف|Выбрать файл|Choisir un fichier
ביטול הבקשה: {0}|Cancel the request: {0}|إلغاء الطلب: {0}|Отменить заявление: {0}|Annuler la demande : {0}
ביטול הבקשה|Cancel the request|إلغاء الطلب|Отменить заявление|Annuler la demande
בקשה מספר {0} תבוטל ב-SAP.|Request number {0} will be cancelled in SAP.|سيُلغى الطلب رقم {0} في SAP.|Заявление номер {0} будет отменено в SAP.|La demande numéro {0} sera annulée dans SAP.
הבקשה בוטלה.|The request was cancelled.|أُلغي الطلب.|Заявление отменено.|La demande a été annulée.
אישור ההחלטה|Confirm the decision|تأكيد القرار|Подтвердить решение|Confirmer la décision
אישור|Confirm|تأكيد|Подтвердить|Confirmer
האישור של בקשה מספר {0} יישלח ל-SAP.|The confirmation of request number {0} will be sent to SAP.|سيُرسل تأكيد الطلب رقم {0} إلى SAP.|Подтверждение заявления номер {0} будет отправлено в SAP.|La confirmation de la demande numéro {0} sera envoyée à SAP.
האישור נשלח.|The confirmation was sent.|أُرسل التأكيد.|Подтверждение отправлено.|La confirmation a été envoyée.
שליחת ההשלמה|Send the completion|إرسال الاستكمال|Отправить дополнение|Envoyer le complément
הקבצים שצורפו לבקשה מספר {0} יישלחו לבדיקה.|The files attached to request number {0} will be sent for review.|ستُرسل الملفات المرفقة بالطلب رقم {0} للفحص.|Файлы, приложенные к заявлению номер {0}, будут отправлены на проверку.|Les fichiers joints à la demande numéro {0} seront envoyés pour vérification.
ההשלמה נשלחה.|The completion was sent.|أُرسل الاستكمال.|Дополнение отправлено.|Le complément a été envoyé.
SAP לא צירף מסמכים לבקשה הזאת.|SAP did not attach documents to this request.|لم يرفق SAP مستندات بهذا الطلب.|SAP не приложил документов к этому заявлению.|SAP n’a joint aucun document à cette demande.
מסמכים נדרשים|Required documents|مستندات مطلوبة|Требуемые документы|Documents requis
מספר הבקשה {0}|Request number {0}|رقم الطلب {0}|Номер заявления {0}|Numéro de la demande {0}
בקשה חדשה|New request|طلب جديد|Новое заявление|Nouvelle demande
לכל סוגי הבקשות|All kinds of requests|كل أنواع الطلبات|Все виды заявлений|Tous les types de demandes
לבקשות שלי|To my requests|إلى طلباتي|К моим заявлениям|Vers mes demandes
SAP לא מציע כרגע בקשות להגשה.|SAP offers no requests to submit right now.|لا يعرض SAP حاليًا طلبات للتقديم.|SAP сейчас не предлагает заявлений.|SAP ne propose aucune demande pour le moment.
לא הצלחתי לקבל את סוגי הבקשות מ-SAP.|The kinds of requests could not be loaded from SAP.|تعذّر الحصول على أنواع الطلبات من SAP.|Не удалось получить виды заявлений из SAP.|Impossible de récupérer les types de demandes depuis SAP.
לאיזו תקופה הבקשה?|Which period is the request for?|لأي فترة الطلب؟|На какой период заявление?|Pour quelle période ?
פותח את הטופס...|Opening the form...|يتم فتح النموذج...|Открываю форму...|Ouverture du formulaire...
SAP לא פתח כרגע תקופה להגשת הבקשה הזאת.|SAP has no open period for this request right now.|لم يفتح SAP حاليًا فترة لتقديم هذا الطلب.|SAP сейчас не открыл период для этого заявления.|SAP n’a pas de période ouverte pour cette demande.
לא הצלחתי לקבל את התקופות מ-SAP.|The periods could not be loaded from SAP.|تعذّر الحصول على الفترات من SAP.|Не удалось получить периоды из SAP.|Impossible de récupérer les périodes depuis SAP.
לא הצלחתי לפתוח את הטופס. אפשר לנסות שוב.|The form could not be opened. You can try again.|تعذّر فتح النموذج. يمكن المحاولة مجددًا.|Не удалось открыть форму. Можно попробовать ещё раз.|Impossible d’ouvrir le formulaire. Vous pouvez réessayer.
בחירה|Choose|اختيار|Выберите|Choisir
אין אפשרויות|No options|لا توجد خيارات|Нет вариантов|Aucune option
בטופס הזה יש שדה ש-SuperSap עוד לא יודע להציג, ולכן אי אפשר להגיש אותו מכאן.|This form has a field that SuperSap cannot show yet, so it cannot be submitted from here.|في هذا النموذج حقل لا يستطيع SuperSap عرضه بعد، لذلك لا يمكن تقديمه من هنا.|В этой форме есть поле, которое SuperSap пока не умеет показывать, поэтому подать её отсюда нельзя.|Ce formulaire contient un champ que SuperSap ne sait pas encore afficher ; il ne peut pas être envoyé d’ici.
אחת הרשימות לא נטענה. אפשר לבחור שוב.|One of the lists did not load. Please choose again.|إحدى القوائم لم تُحمَّل. يمكن الاختيار من جديد.|Один из списков не загрузился. Выберите снова.|Une des listes n’a pas été chargée. Choisissez à nouveau.
חובה לצרף קובץ.|A file is required.|يجب إرفاق ملف.|Необходимо приложить файл.|Un fichier est obligatoire.
הקבצים יישלחו ל-SAP יחד עם הבקשה, אחרי האישור שלך.|The files will be sent to SAP with the request, after you confirm.|ستُرسل الملفات إلى SAP مع الطلب بعد تأكيدك.|Файлы уйдут в SAP вместе с заявлением после вашего подтверждения.|Les fichiers seront envoyés à SAP avec la demande, après votre confirmation.
לבקשה הזאת לא צריך לצרף מסמכים.|This request needs no documents.|لا حاجة لإرفاق مستندات بهذا الطلب.|К этому заявлению документы не нужны.|Aucun document n’est nécessaire pour cette demande.
הגשת הבקשה: {0}|Submit the request: {0}|تقديم الطلب: {0}|Подать заявление: {0}|Envoyer la demande : {0}
הגשת הבקשה|Submit the request|تقديم الطلب|Подать заявление|Envoyer la demande
הבקשה תישלח ל-SAP.|The request will be sent to SAP.|سيُرسل الطلب إلى SAP.|Заявление будет отправлено в SAP.|La demande sera envoyée à SAP.
הזמנת אורח חדש|Invite a new guest|دعوة ضيف جديد|Пригласить нового гостя|Inviter un nouveau visiteur
הזמנות שלא נשלחו|Invitations not sent|دعوات لم تُرسل|Неотправленные приглашения|Invitations non envoyées
אורח בלי שם|Guest without a name|ضيف بلا اسم|Гость без имени|Visiteur sans nom
חיפוש לפי שם אורח|Search by guest name|البحث باسم الضيف|Поиск по имени гостя|Chercher par nom de visiteur
חיפוש אורח|Search for a guest|البحث عن ضيف|Поиск гостя|Chercher un visiteur
רכב {0}|Car {0}|سيارة {0}|Машина {0}|Voiture {0}
עריכת ההזמנה של {0}|Edit the invitation of {0}|تعديل دعوة {0}|Изменить приглашение: {0}|Modifier l’invitation de {0}
עריכת הזמנה|Edit an invitation|تعديل دعوة|Изменение приглашения|Modifier une invitation
עריכה|Edit|تعديل|Изменить|Modifier
הזמנה חוזרת של {0}|Invite {0} again|دعوة {0} مجددًا|Пригласить снова: {0}|Réinviter {0}
הזמנה חוזרת|Invite again|دعوة مجددًا|Пригласить снова|Réinviter
לא נמצא אורח בשם הזה בחצי השנה האחרונה.|No guest with this name in the last six months.|لم يُعثر على ضيف بهذا الاسم في نصف السنة الأخير.|За последние полгода гостя с таким именем нет.|Aucun visiteur de ce nom ces six derniers mois.
הזמנה אחת|1 invitation|دعوة واحدة|1 приглашение|1 invitation
{0} הזמנות|{0} invitations|{0} دعوات|Приглашений: {0}|{0} invitations
ביקורים קרובים|Coming visits|زيارات قادمة|Предстоящие визиты|Visites à venir
ביקורים קודמים|Previous visits|زيارات سابقة|Прошлые визиты|Visites passées
בימים א-ה אורחים נכנסים בין 15:30 ל-24:00. בסופי שבוע ובחגים אין הגבלת שעה.|Sunday to Thursday guests enter between 15:30 and 24:00. On weekends and holidays there is no limit.|من الأحد إلى الخميس يدخل الضيوف بين 15:30 و-24:00. في نهايات الأسبوع والأعياد لا قيود.|С воскресенья по четверг гости въезжают с 15:30 до 24:00. В выходные и праздники ограничений нет.|Du dimanche au jeudi, les visiteurs entrent entre 15:30 et 24:00. Sans limite le week-end et les jours fériés.
אין הזמנות מחצי השנה האחרונה.|No invitations in the last six months.|لا توجد دعوات من نصف السنة الأخير.|За последние полгода приглашений нет.|Aucune invitation ces six derniers mois.
לא הצלחתי לקבל את ההזמנות מ-SAP.|The invitations could not be loaded from SAP.|تعذّر الحصول على الدعوات من SAP.|Не удалось получить приглашения из SAP.|Impossible de récupérer les invitations depuis SAP.
לכל ההזמנות|All invitations|كل الدعوات|Все приглашения|Toutes les invitations
מספר רכב|Car number|رقم السيارة|Номер машины|Numéro de voiture
אוטומטי|Automatic|تلقائي|Автоматически|Automatique
מחפש את הרכב במאגר הרישוי...|Looking up the car in the licence database...|يتم البحث عن السيارة في سجل الترخيص...|Ищу машину в реестре...|Recherche de la voiture dans le registre...
הרכב לא נמצא במאגר הרישוי. צריך למלא סוג וצבע ידנית.|The car is not in the licence database. Fill in the make and colour yourself.|لم تُوجد السيارة في سجل الترخيص. يجب ملء النوع واللون يدويًا.|Машина не найдена в реестре. Укажите марку и цвет вручную.|La voiture n’est pas dans le registre. Indiquez la marque et la couleur vous-même.
מאגר הרישוי לא ענה. צריך למלא סוג וצבע ידנית.|The licence database did not answer. Fill in the make and colour yourself.|لم يستجب سجل الترخيص. يجب ملء النوع واللون يدويًا.|Реестр не ответил. Укажите марку и цвет вручную.|Le registre n’a pas répondu. Indiquez la marque et la couleur vous-même.
מולא לפי מאגר הרישוי: {0}. כדאי לוודא שזה הרכב הנכון.|Filled in from the licence database: {0}. Check that this is the right car.|مُلئ حسب سجل الترخيص: {0}. يُستحسن التأكد من أنها السيارة الصحيحة.|Заполнено по реестру: {0}. Проверьте, что это та машина.|Rempli d’après le registre : {0}. Vérifiez que c’est la bonne voiture.
צבע הרכב|Car colour|لون السيارة|Цвет машины|Couleur de la voiture
סוג הרכב|Car make|نوع السيارة|Марка машины|Marque de la voiture
שם האורח|Guest name|اسم الضيف|Имя гостя|Nom du visiteur
טלפון בן 10 ספרות|a 10-digit phone number|هاتف من 10 أرقام|телефон из 10 цифр|un téléphone à 10 chiffres
טלפון|Phone|هاتف|Телефон|Téléphone
שדה חובה, מספר בן 10 ספרות.|Required, a 10-digit number.|حقل إلزامي، رقم من 10 أرقام.|Обязательное поле, номер из 10 цифр.|Obligatoire, un numéro à 10 chiffres.
תאריך הגעה|Arrival date|تاريخ الوصول|Дата приезда|Date d’arrivée
שדה חובה, מהיום והלאה.|Required, from today on.|حقل إلزامي، من اليوم فصاعدًا.|Обязательное поле, не раньше сегодняшнего дня.|Obligatoire, à partir d’aujourd’hui.
שעת הגעה|Arrival time|ساعة الوصول|Время приезда|Heure d’arrivée
מיקום, כדי ליצור פגישה|a location, to create a meeting|موقع، لإنشاء اجتماع|место, чтобы создать встречу|un lieu, pour créer un rendez-vous
מיקום|Location|الموقع|Место|Lieu
חובה כשיוצרים פגישה.|Required when creating a meeting.|إلزامي عند إنشاء اجتماع.|Обязательно при создании встречи.|Obligatoire pour créer un rendez-vous.
דוא"ל, כדי לשלוח אותו לאורח|an email address, to write to the guest|بريد إلكتروني، لإرساله إلى الضيف|почта, чтобы написать гостю|une adresse e-mail, pour écrire au visiteur
דוא"ל|Email|البريد الإلكتروني|Эл. почта|E-mail
חובה כששולחים לאורח דוא"ל.|Required when emailing the guest.|إلزامي عند إرسال بريد إلى الضيف.|Обязательно при отправке письма гостю.|Obligatoire pour envoyer un e-mail au visiteur.
הערות|Notes|ملاحظات|Примечания|Remarques
לשלוח לאורח דוא"ל|Email the guest|إرسال بريد إلى الضيف|Отправить гостю письмо|Envoyer un e-mail au visiteur
ליצור פגישה ב-Outlook|Create a meeting in Outlook|إنشاء اجتماع في Outlook|Создать встречу в Outlook|Créer un rendez-vous dans Outlook
שמירת השינויים|Save the changes|حفظ التغييرات|Сохранить изменения|Enregistrer les modifications
שליחת ההזמנה|Send the invitation|إرسال الدعوة|Отправить приглашение|Envoyer l’invitation
עדכון ההזמנה של {0}|Update the invitation of {0}|تحديث دعوة {0}|Обновить приглашение: {0}|Mettre à jour l’invitation de {0}
הגעה ב-{0} בשעה {1}, רכב {2}.|Arrival on {0} at {1}, car {2}.|الوصول في {0} الساعة {1}، سيارة {2}.|Приезд: {0} в {1}, машина {2}.|Arrivée le {0} à {1}, voiture {2}.
דוא"ל יישלח אל {0}.|An email will be sent to {0}.|سيُرسل بريد إلى {0}.|Письмо будет отправлено на {0}.|Un e-mail sera envoyé à {0}.
השינויים נשמרו.|The changes were saved.|حُفظت التغييرات.|Изменения сохранены.|Les modifications ont été enregistrées.
ההזמנה נשלחה.|The invitation was sent.|أُرسلت الدعوة.|Приглашение отправлено.|L’invitation a été envoyée.
הזזת {0}|Move {0}|نقل {0}|Переместить: {0}|Déplacer {0}
גרירה, או מקשי החיצים|Drag, or use the arrow keys|السحب أو مفاتيح الأسهم|Перетащите или используйте стрелки|Glisser, ou utiliser les flèches
הסרת {0} מסרגל הצד|Remove {0} from the side bar|إزالة {0} من الشريط الجانبي|Убрать с боковой панели: {0}|Retirer {0} de la barre latérale
הסרת {0} מהסרגל העליון|Remove {0} from the top bar|إزالة {0} من الشريط العلوي|Убрать с верхней панели: {0}|Retirer {0} de la barre du haut
הסרת {0} ממסך הקורסים|Remove {0} from the courses screen|إزالة {0} من شاشة المساقات|Убрать с экрана курсов: {0}|Retirer {0} de l’écran des cours
הסרת {0} מהסרגל למטה|Remove {0} from the bottom bar|إزالة {0} من الشريط السفلي|Убрать с нижней панели: {0}|Retirer {0} de la barre du bas
הסרת {0} ממסך הבית|Remove {0} from the home screen|إزالة {0} من الشاشة الرئيسية|Убрать с главного экрана: {0}|Retirer {0} de l’accueil
הסרה|Remove|إزالة|Убрать|Retirer
החלפת מקצועות|Substitute courses|استبدال مساقات|Замена курсов|Remplacer des cours
בקשה להחליף מקצוע בתואר במקצוע אחר|A request to replace a course in the degree with another|طلب لاستبدال مساق في اللقب بآخر|Заявление о замене курса в программе|Demande pour remplacer un cours du diplôme par un autre
הוספת קורסים לתואר|Add courses to the degree|إضافة مساقات إلى اللقب|Добавить курсы к степени|Ajouter des cours au diplôme
בקשה להוסיף קורסים לתואר|A request to add courses to the degree|طلب لإضافة مساقات إلى اللقب|Заявление о добавлении курсов к степени|Demande pour ajouter des cours au diplôme
בדיקת גמר תואר|Degree audit|فحص إنهاء اللقب|Проверка завершения степени|Bilan du diplôme
מה SAP דורש כדי לסיים את התואר|What SAP requires to finish the degree|ما يطلبه SAP لإنهاء اللقب|Что требует SAP для завершения степени|Ce que SAP exige pour terminer le diplôme
הפרטים שלי|My details|تفاصيلي|Мои данные|Mes coordonnées
כתובות, טלפון ופרטים אישיים|Addresses, phone and personal details|عناوين وهاتف وتفاصيل شخصية|Адреса, телефон и личные данные|Adresses, téléphone et informations personnelles
גמר לימודים|Graduation|إنهاء الدراسة|Окончание учёбы|Fin d’études
מצב תהליך סיום הלימודים|The status of the graduation process|حالة عملية إنهاء الدراسة|Состояние процесса окончания учёбы|L’état de la procédure de fin d’études
התזה שלי|My thesis|أطروحتي|Моя диссертация|Mon mémoire
תוכנית התזה והסטטוס שלה|The thesis plan and its status|خطة الأطروحة وحالتها|План диссертации и его статус|Le plan du mémoire et son statut
גיליון השעות שלי|My timesheet|سجل ساعاتي|Мой табель|Ma feuille d’heures
דיווח שעות, לסטודנטים שעובדים בטכניון|Reporting hours, for students who work at the Technion|تسجيل ساعات للطلاب العاملين في التخنيون|Учёт часов для студентов, работающих в Технионе|Déclaration d’heures, pour les étudiants employés au Technion
אישור גיליונות שעות|Approve timesheets|اعتماد سجلات الساعات|Утверждение табелей|Approuver les feuilles d’heures
למי שמאשר שעות של עובדים|For those who approve hours of employees|لمن يعتمد ساعات العاملين|Для тех, кто утверждает часы сотрудников|Pour ceux qui approuvent les heures des employés
מסך של SAP|An SAP screen|شاشة من SAP|Экран SAP|Un écran SAP
סיום|Done|إنهاء|Готово|Terminé
החזרת {0} לסרגל העליון|Return {0} to the top bar|إعادة {0} إلى الشريط العلوي|Вернуть на верхнюю панель: {0}|Remettre {0} dans la barre du haut
החזרת {0} למסך הבית|Return {0} to the home screen|إعادة {0} إلى الشاشة الرئيسية|Вернуть на главный экран: {0}|Remettre {0} à l’accueil
החזרה|Return|إعادة|Вернуть|Remettre
גוררים לפי הנקודות. הכול נשמר לבד במכשיר הזה. הסידור של מסך רחב נשמר בנפרד.|Drag by the dots. Everything is saved by itself on this device. A wide screen has its own arrangement.|اسحبوا من النقاط. كل شيء يُحفظ تلقائيًا على هذا الجهاز. ترتيب الشاشة العريضة يُحفظ على حدة.|Перетаскивайте за точки. Всё сохраняется само на этом устройстве. Порядок широкого экрана хранится отдельно.|Glissez par les points. Tout est enregistré sur cet appareil. La disposition d’un écran large est séparée.
גוררים לפי הנקודות. הכול נשמר לבד, ולא משנה את התצוגה במסך רחב.|Drag by the dots. Everything is saved by itself, and a wide screen does not change.|اسحبوا من النقاط. كل شيء يُحفظ تلقائيًا ولا يغيّر العرض على شاشة عريضة.|Перетаскивайте за точки. Всё сохраняется само и не меняет вид на широком экране.|Glissez par les points. Tout est enregistré, sans changer l’affichage sur écran large.
הסרגל למטה|The bottom bar|الشريط السفلي|Нижняя панель|La barre du bas
הסרגל נגלל לצדדים. מה שלמעלה ברשימה מופיע בו ראשון.|The bar scrolls sideways. What is higher in the list comes first in it.|يمكن تمرير الشريط جانبيًا. ما يظهر أعلى القائمة يأتي أولًا فيه.|Панель прокручивается вбок. Чем выше в списке, тем раньше на панели.|La barre défile sur le côté. Le haut de la liste y vient en premier.
סרגל למטה|the bottom bar|الشريط السفلي|нижняя панель|la barre du bas
החזרת {0} לסרגל למטה|Return {0} to the bottom bar|إعادة {0} إلى الشريط السفلي|Вернуть на нижнюю панель: {0}|Remettre {0} dans la barre du bas
חזור|Back|رجوع|Назад|Retour
הוספת {0} לסרגל למטה|Add {0} to the bottom bar|إضافة {0} إلى الشريط السفلي|Добавить на нижнюю панель: {0}|Ajouter {0} à la barre du bas
מסך הבית|The home screen|الشاشة الرئيسية|Главный экран|L’accueil
הוספה|Add|إضافة|Добавить|Ajouter
רשימת המסכים של SAP לא נטענה.|The list of SAP screens did not load.|لم تُحمَّل قائمة شاشات SAP.|Список экранов SAP не загрузился.|La liste des écrans SAP n’a pas été chargée.
מביא את רשימת המסכים מ-SAP...|Loading the list of screens from SAP...|يتم جلب قائمة الشاشات من SAP...|Загружаю список экранов из SAP...|Chargement de la liste des écrans SAP...
בחירת קיצור מתוך SAP|Choose a shortcut inside SAP|اختيار اختصار من داخل SAP|Выбрать ярлык внутри SAP|Choisir un raccourci dans SAP
ביטול האיפוס|Undo the reset|إلغاء الاستعادة|Отменить сброс|Annuler la réinitialisation
חזרה לברירת המחדל|Back to the default|العودة إلى الوضع الافتراضي|Вернуть по умолчанию|Revenir aux réglages par défaut
שמות הקיצורים|Names of the shortcuts|أسماء الاختصارات|Названия ярлыков|Noms des raccourcis
שם הקיצור {0}|Name of the shortcut {0}|اسم الاختصار {0}|Название ярлыка {0}|Nom du raccourci {0}
נפתח בתוך SuperSap|Opens inside SuperSap|يُفتح داخل SuperSap|Откроется внутри SuperSap|S’ouvre dans SuperSap
הכול חזר לברירת המחדל.|Everything is back to the default.|عاد كل شيء إلى الوضع الافتراضي.|Всё возвращено к значениям по умолчанию.|Tout est revenu aux réglages par défaut.
ההתאמה שלך חזרה.|Your arrangement is back.|عاد تخصيصك.|Ваша настройка возвращена.|Votre disposition est rétablie.
הוספת {0} לסרגל הצד|Add {0} to the side bar|إضافة {0} إلى الشريط الجانبي|Добавить на боковую панель: {0}|Ajouter {0} à la barre latérale
הוספת {0} לסרגל העליון|Add {0} to the top bar|إضافة {0} إلى الشريط العلوي|Добавить на верхнюю панель: {0}|Ajouter {0} à la barre du haut
הוספת {0} למסך הקורסים|Add {0} to the courses screen|إضافة {0} إلى شاشة المساقات|Добавить на экран курсов: {0}|Ajouter {0} à l’écran des cours
גוררים את הכפתורים בסרגל הצד ואת הסיווגים בסרגל העליון למקום שנוח לך. איקס מסיר, ומכאן אפשר להחזיר. הכול נשמר לבד, בדפדפן הזה בלבד.|Drag the buttons in the side bar and the categories in the top bar to where you like them. The X removes, and from here they can return. Everything is saved by itself, in this browser only.|اسحبوا الأزرار في الشريط الجانبي والتصنيفات في الشريط العلوي إلى المكان المريح. علامة X تزيل، ومن هنا يمكن الإعادة. كل شيء يُحفظ تلقائيًا في هذا المتصفح فقط.|Перетаскивайте кнопки боковой панели и категории верхней куда удобно. Крестик убирает, а отсюда можно вернуть. Всё сохраняется само, только в этом браузере.|Glissez les boutons de la barre latérale et les catégories de la barre du haut où vous voulez. La croix retire, et tout peut revenir d’ici. Tout est enregistré, dans ce navigateur uniquement.
חסר לך משהו מ-SAP?|Missing something from SAP?|ينقصك شيء من SAP؟|Чего-то не хватает из SAP?|Il manque quelque chose de SAP ?
SuperSap יזוז הצידה. ב-SAP מחזיקים Shift או Ctrl ולוחצים על מה שרוצים, והוא יתווסף לסרגל הצד בעיצוב של SuperSap.|SuperSap will step aside. In SAP, hold Shift or Ctrl and press what you want, and it is added to the side bar in SuperSap’s design.|سيتنحّى SuperSap جانبًا. في SAP اضغطوا مع الاستمرار على Shift أو Ctrl وانقروا ما تريدون، فيُضاف إلى الشريط الجانبي بتصميم SuperSap.|SuperSap отойдёт в сторону. В SAP удерживайте Shift или Ctrl и нажмите на нужное: оно появится на боковой панели в оформлении SuperSap.|SuperSap s’écarte. Dans SAP, maintenez Shift ou Ctrl et cliquez sur ce que vous voulez : c’est ajouté à la barre latérale, dans le style de SuperSap.
מחזיקים Shift או Ctrl, ולוחצים על מה שרוצים להוסיף|Hold Shift or Ctrl, and press what you want to add|اضغطوا مع الاستمرار على Shift أو Ctrl، ثم انقروا ما تريدون إضافته|Удерживайте Shift или Ctrl и нажмите на то, что хотите добавить|Maintenez Shift ou Ctrl et cliquez sur ce que vous voulez ajouter
לחיצה רגילה עובדת ב-SAP כמו תמיד, כך שאפשר להגיע לכל מסך. המסגרת מראה מה יתווסף.|An ordinary press works in SAP as always, so you can reach every screen. The frame shows what will be added.|النقر العادي يعمل في SAP كالمعتاد، فيمكن الوصول إلى كل شاشة. الإطار يبيّن ما ستتم إضافته.|Обычное нажатие работает в SAP как всегда, так что доступен любой экран. Рамка показывает, что будет добавлено.|Un clic ordinaire fonctionne dans SAP comme toujours, pour atteindre chaque écran. Le cadre montre ce qui sera ajouté.
חיפוש ב-SuperSap|Search in SuperSap|البحث في SuperSap|Поиск в SuperSap|Rechercher dans SuperSap
חיפוש|Search|بحث|Поиск|Rechercher
חיפוש: קורס, מבחן, בקשה, ציון או מסך|Search: a course, exam, request, grade or screen|بحث: مساق، امتحان، طلب، علامة أو شاشة|Поиск: курс, экзамен, заявление, оценка или экран|Rechercher : cours, examen, demande, note ou écran
הגשת בקשה|Submit a request|تقديم طلب|Подать заявление|Déposer une demande
לא נמצאו תוצאות. אפשר לנסות מילה אחרת, או מספר קורס.|Nothing was found. Try another word, or a course number.|لم يُعثر على نتائج. جرّبوا كلمة أخرى أو رقم مساق.|Ничего не найдено. Попробуйте другое слово или номер курса.|Aucun résultat. Essayez un autre mot, ou un numéro de cours.
עוד {0}|{0} more|{0} أخرى|Ещё {0}|{0} de plus
מראה בהיר או כהה|Light or dark appearance|مظهر فاتح أو داكن|Светлое или тёмное оформление|Apparence claire ou sombre
אפשר להוסיף לסרגל הצד|Can be added to the side bar|يمكن إضافتها إلى الشريط الجانبي|Можно добавить на боковую панель|À ajouter à la barre latérale
הכול כבר בסרגל הצד.|Everything is already in the side bar.|كل شيء موجود في الشريط الجانبي.|Всё уже на боковой панели.|Tout est déjà dans la barre latérale.
אפשר להחזיר לסרגל העליון|Can return to the top bar|يمكن إعادتها إلى الشريط العلوي|Можно вернуть на верхнюю панель|À remettre dans la barre du haut
מסך הקורסים|The courses screen|شاشة المساقات|Экран курсов|L’écran des cours
הקיצורים שלך, השיעור הבא והמבחן הבא|Your shortcuts, the next class and the next exam|اختصاراتك والدرس القادم والامتحان القادم|Ваши ярлыки, ближайшее занятие и экзамен|Vos raccourcis, le prochain cours et le prochain examen
הקורסים, הסטטוס והנק"ז|Courses, status and credits|المساقات والحالة والنقاط|Курсы, статус и зачётные единицы|Cours, statut et crédits
קורסים ששמרת לקראת הרישום|Courses you saved for registration|مساقات حفظتها للتسجيل|Курсы, сохранённые для записи|Cours gardés pour l’inscription
מתי ואיפה המבחנים שלך|When and where your exams are|متى وأين امتحاناتك|Когда и где ваши экзамены|Dates et salles de vos examens
בניית מערכת שעות|Build a timetable|بناء جدول دراسي|Составить расписание|Construire un emploi du temps
השיעורים לפי ימים ושעות|Classes by day and hour|الدروس حسب الأيام والساعات|Занятия по дням и часам|Les cours par jour et par heure
ניקוי החיפוש והסינון|Clear search and filters|مسح البحث والتصفية|Сбросить поиск и фильтры|Effacer la recherche et les filtres
הקיצורים|The shortcuts|الاختصارات|Ярлыки|Les raccourcis
עריכת הקיצורים|Edit shortcuts|تعديل الاختصارات|Изменить ярлыки|Modifier les raccourcis
הזזת {0} במסך הבית|Move {0} on the home screen|نقل {0} في الشاشة الرئيسية|Переместить на главном экране: {0}|Déplacer {0} sur l’accueil
הזזת {0} בקיצורים|Move {0} in the shortcuts|نقل {0} في الاختصارات|Переместить среди ярлыков: {0}|Déplacer {0} dans les raccourcis
הסרת {0} מהקיצורים|Remove {0} from the shortcuts|إزالة {0} من الاختصارات|Убрать из ярлыков: {0}|Retirer {0} des raccourcis
הוספת {0} לקיצורים|Add {0} to the shortcuts|إضافة {0} إلى الاختصارات|Добавить в ярлыки: {0}|Ajouter {0} aux raccourcis
+ {0}|+ {0}|+ {0}|+ {0}|+ {0}
קורסים|Courses|المساقات|Курсы|Cours
נעוצים|Pinned|المثبّتة|Закреплено|Épinglés
בקשות|Requests|الطلبات|Заявления|Demandes
קטלוג|Catalogue|الدليل|Каталог|Catalogue
מערכת|Timetable|الجدول|Расписание|Horaire
עוד|More|المزيد|Ещё|Plus
א|Su|أحد|Вс|di
ב|Mo|اثنين|Пн|lu
ג|Tu|ثلاثاء|Вт|ma
ד|We|أربعاء|Ср|me
ה|Th|خميس|Чт|je
ו|Fr|جمعة|Пт|ve
בחירת יום|Choose a day|اختيار يوم|Выбор дня|Choisir un jour
יום {0}, אין שיעורים|{0}, no classes|{0}، لا دروس|{0}, занятий нет|{0}, pas de cours
יום {0},|{0},|{0}،|{0},|{0},
יום {0}|{0}|{0}|{0}|{0}
כל השבוע|The whole week|كل الأسبوع|Вся неделя|Toute la semaine
שבוע|Week|أسبوع|Неделя|Semaine
מתי|When|متى|Когда|Quand
סוג|Kind|النوع|Тип|Type
איפה|Where|أين|Где|Où
סגל|Staff|الطاقم|Преподаватели|Enseignants
קבוצה|Group|المجموعة|Группа|Groupe
עכשיו|Now|الآن|Сейчас|Maintenant
בעוד {0} דקות|in {0} minutes|بعد {0} دقيقة|через {0} мин.|dans {0} minutes
השיעור הבא|The next class|الدرس القادم|Ближайшее занятие|Le prochain cours
המבחן הבא|The next exam|الامتحان القادم|Ближайший экзамен|Le prochain examen
רישום לקורסים|Course registration|التسجيل للمساقات|Запись на курсы|Inscription aux cours
קורס אחד ממתין|1 course is waiting|مساق واحد بالانتظار|1 курс ожидает|1 cours en attente
{0} קורסים ממתינים|{0} courses are waiting|{0} مساقات بالانتظار|Ожидают курсы: {0}|{0} cours en attente
הרשמה והחלפת קבוצה|Register and change group|التسجيل وتغيير المجموعة|Запись и смена группы|Inscription et changement de groupe
אישור כניסה לרכב|Entry permit for a car|تصريح دخول سيارة|Пропуск для машины|Autorisation d’entrée pour une voiture
בקשות ואישורים|Requests and certificates|طلبات وشهادات|Заявления и справки|Demandes et attestations
אישורים, תדפיסים וטפסים|Certificates, transcripts and forms|شهادات وكشوف ونماذج|Справки, выписки и формы|Attestations, relevés et formulaires
קבוצות, מקומות וממוצעים|Groups, places and averages|مجموعات وأماكن ومعدلات|Группы, места и средние баллы|Groupes, places et moyennes
מביא את השיעורים שלך מ-SAP...|Loading your classes from SAP...|يتم جلب دروسك من SAP...|Загружаю ваши занятия из SAP...|Chargement de vos cours depuis SAP...
אין שיעורים בשבוע הקרוב.|No classes in the coming week.|لا دروس في الأسبوع القادم.|На ближайшей неделе занятий нет.|Pas de cours la semaine prochaine.
יום|day|يوم|день|jour
אין מבחנים קרובים.|No coming exams.|لا توجد امتحانات قريبة.|Ближайших экзаменов нет.|Aucun examen à venir.
המבחנים לא נטענו מ-SAP.|The exams did not load from SAP.|لم تُحمَّل الامتحانات من SAP.|Экзамены не загрузились из SAP.|Les examens n’ont pas été chargés depuis SAP.
מביא את המבחנים...|Loading the exams...|يتم جلب الامتحانات...|Загружаю экзамены...|Chargement des examens...
הגדרות|Settings|الإعدادات|Настройки|Réglages
הקוד מהמכשיר השני|The code from the other device|الرمز من الجهاز الآخر|Код с другого устройства|Le code de l’autre appareil
מדביקים כאן את הקוד|Paste the code here|الصقوا الرمز هنا|Вставьте код сюда|Collez le code ici
הקוד הועתק. שולחים אותו לעצמך, ופותחים את המסך הזה במכשיר השני.|The code was copied. Send it to yourself, and open this screen on the other device.|نُسخ الرمز. أرسلوه لأنفسكم وافتحوا هذه الشاشة على الجهاز الآخر.|Код скопирован. Отправьте его себе и откройте этот экран на другом устройстве.|Le code est copié. Envoyez-le-vous et ouvrez cet écran sur l’autre appareil.
הקוד מופיע בתיבה. מעתיקים אותו משם.|The code is in the box. Copy it from there.|الرمز في المربع. انسخوه من هناك.|Код в поле. Скопируйте его оттуда.|Le code est dans la case. Copiez-le de là.
זה לא קוד שלם של SuperSap. מעתיקים אותו שוב במכשיר השני.|This is not a whole SuperSap code. Copy it again on the other device.|هذا ليس رمزًا كاملًا من SuperSap. انسخوه مجددًا من الجهاز الآخر.|Это неполный код SuperSap. Скопируйте его снова на другом устройстве.|Ce n’est pas un code SuperSap complet. Copiez-le à nouveau sur l’autre appareil.
הנתונים עודכנו לפי המכשיר השני.|The data was updated from the other device.|حُدّثت المعطيات حسب الجهاز الآخر.|Данные обновлены с другого устройства.|Les données ont été mises à jour depuis l’autre appareil.
אותם נתונים במחשב ובנייד|The same data on the computer and the phone|المعطيات نفسها على الحاسوب والهاتف|Одни данные на компьютере и телефоне|Les mêmes données sur l’ordinateur et le téléphone
מה שמגיע מ-SAP זהה בשניהם. סיווגים, תיקוני מספרים, בחירת הקטלוג והקורסים שבתכנון נשמרים בכל מכשיר לחוד, ומעבירים אותם בקוד. הקוד לא נשלח לשום שרת של SuperSap.|What comes from SAP is the same on both. Categories, corrected numbers, the chosen catalogue and planned courses are kept on each device, and move with a code. The code is not sent to any SuperSap server.|ما يأتي من SAP متطابق على الجهازين. التصنيفات وتصحيح الأرقام واختيار الدليل والمساقات المخططة تُحفظ على كل جهاز على حدة وتُنقل برمز. لا يُرسل الرمز إلى أي خادم لـSuperSap.|Данные SAP одинаковы везде. Категории, исправленные числа, выбранный каталог и планируемые курсы хранятся на каждом устройстве отдельно и переносятся кодом. Код не отправляется ни на какой сервер SuperSap.|Ce qui vient de SAP est identique. Les catégories, les chiffres corrigés, le catalogue choisi et les cours prévus sont gardés sur chaque appareil et transférés par un code. Le code n’est envoyé à aucun serveur SuperSap.
העתקת הקוד מכאן|Copy the code from here|نسخ الرمز من هنا|Скопировать код отсюда|Copier le code d’ici
העדכון מחליף את מה ששמור במכשיר הזה. סידור המסכים לא משתנה.|The update replaces what is kept on this device. The arrangement of the screens does not change.|يستبدل التحديث ما هو محفوظ على هذا الجهاز. ترتيب الشاشات لا يتغيّر.|Обновление заменит сохранённое на этом устройстве. Порядок экранов не изменится.|La mise à jour remplace ce qui est gardé sur cet appareil. La disposition des écrans ne change pas.
עדכון המכשיר הזה|Update this device|تحديث هذا الجهاز|Обновить это устройство|Mettre à jour cet appareil
נעיצת הקורסים מצ'יזפורק|Pin the courses from CheeseFork|تثبيت المساقات من CheeseFork|Закрепить курсы из CheeseFork|Épingler les cours de CheeseFork
נעיצת כולם|Pin all|تثبيت الكل|Закрепить все|Tout épingler
הקורסים יישמרו ברשימת הפריטים שנבחרו ב-SAP, ל{0}. נעיצה היא לא רישום.|The courses will be kept in the selected items in SAP, for {0}. Pinning is not registration.|ستُحفظ المساقات في قائمة العناصر المختارة في SAP، لـ{0}. التثبيت ليس تسجيلًا.|Курсы сохранятся в списке выбранного в SAP ({0}). Закрепление — это не запись.|Les cours seront gardés dans les éléments sélectionnés de SAP ({0}). Épingler n’est pas s’inscrire.
מעכשיו לנעוץ לבד כל קורס חדש מצ'יזפורק|From now on, pin every new course from CheeseFork by itself|من الآن تثبيت كل مساق جديد من CheeseFork تلقائيًا|Отныне автоматически закреплять новые курсы из CheeseFork|Désormais, épingler automatiquement chaque nouveau cours de CheeseFork
לא נמצאו ב-SAP בסמסטר הזה, ולכן לא יינעצו: {0}.|Not found in SAP in this semester, so they will not be pinned: {0}.|لم توجد في SAP في هذا الفصل ولذلك لن تُثبّت: {0}.|Нет в SAP в этом семестре, поэтому не будут закреплены: {0}.|Introuvables dans SAP ce semestre, donc non épinglés : {0}.
כל הקורסים כבר נעוצים.|All the courses are already pinned.|كل المساقات مثبّتة أصلًا.|Все курсы уже закреплены.|Tous les cours sont déjà épinglés.
ננעצו {0} מתוך {1}.|{0} of {1} were pinned.|ثُبّت {0} من {1}.|Закреплено {0} из {1}.|{0} épinglés sur {1}.
{0} ננעץ.|{0} was pinned.|ثُبّت {0}.|{0} закреплён.|{0} a été épinglé.
{0} מצ'יזפורק ננעצו.|{0} from CheeseFork were pinned.|ثُبّتت {0} من CheeseFork.|{0} из CheeseFork — закреплено.|{0} de CheeseFork épinglés.
נוספו לנעוצים מצ'יזפורק, ל{0}: {1}.|Pinned from CheeseFork, for {0}: {1}.|أُضيفت إلى المثبّتة من CheeseFork، لـ{0}: {1}.|Закреплено из CheeseFork ({0}): {1}.|Épinglés depuis CheeseFork ({0}) : {1}.
חלק מהקורסים מצ'יזפורק לא ננעצו. {0}|Some courses from CheeseFork were not pinned. {0}|بعض المساقات من CheeseFork لم تُثبّت. {0}|Часть курсов из CheeseFork не закреплена. {0}|Certains cours de CheeseFork n’ont pas été épinglés. {0}
{0} מצ'יזפורק עוד לא נעוץ|{0} from CheeseFork is not pinned yet|{0} من CheeseFork غير مثبّت بعد|{0} из CheeseFork ещё не закреплён|{0} de CheeseFork pas encore épinglé
{0} מצ'יזפורק עוד לא נעוצים|{0} from CheeseFork are not pinned yet|{0} من CheeseFork غير مثبّتة بعد|{0} из CheeseFork — ещё не закреплены|{0} de CheeseFork pas encore épinglés
מהמערכת שבנית ל{0}|From the timetable you built for {0}|من الجدول الذي بنيته لـ{0}|Из вашего расписания: {0}|De l’emploi du temps créé pour {0}
בקישור הזה אין מערכת לסמסטר הנוכחי או לסמסטר שאחריו. בודקים בצ'יזפורק שמחוברים לחשבון שלך, ומעתיקים שוב את הקישור.|This link has no timetable for this semester or the next. Check in CheeseFork that you are signed in, and copy the link again.|لا يوجد في هذا الرابط جدول للفصل الحالي أو التالي. تأكدوا في CheeseFork من تسجيل الدخول وانسخوا الرابط مجددًا.|По этой ссылке нет расписания на текущий или следующий семестр. Проверьте вход в CheeseFork и скопируйте ссылку снова.|Ce lien ne contient pas d’emploi du temps pour ce semestre ou le suivant. Vérifiez votre connexion à CheeseFork et recopiez le lien.
צ'יזפורק לא פתוח. פותחים אותו בדפדפן הזה, מוודאים שהמערכת שלך מופיעה בו, ולוחצים שוב על המשיכה.|CheeseFork is not open. Open it in this browser, check that your timetable is there, and press pull again.|CheeseFork غير مفتوح. افتحوه في هذا المتصفح، وتأكدوا من ظهور جدولكم، واضغطوا السحب مجددًا.|CheeseFork не открыт. Откройте его в этом браузере, убедитесь, что там ваше расписание, и нажмите снова.|CheeseFork n’est pas ouvert. Ouvrez-le dans ce navigateur, vérifiez que votre emploi du temps y est, puis recommencez.
בצ'יזפורק לא פתוחה המערכת שלך, אלא מערכת ששיתפו איתך או דף אחר. עוברים שם למערכת שלך ולוחצים שוב.|CheeseFork does not show your timetable, but one shared with you or another page. Go to yours there and press again.|لا يعرض CheeseFork جدولك بل جدولًا شاركوه معك أو صفحة أخرى. انتقلوا إلى جدولكم واضغطوا مجددًا.|В CheeseFork открыто не ваше расписание, а чужое или другая страница. Перейдите к своему и нажмите снова.|CheeseFork n’affiche pas votre emploi du temps, mais un partage ou une autre page. Allez au vôtre et recommencez.
צ'יזפורק פתוח, אבל הוא לא ענה. מרעננים את הלשונית שלו ולוחצים שוב.|CheeseFork is open but did not answer. Refresh its tab and press again.|CheeseFork مفتوح لكنه لم يستجب. حدّثوا علامته واضغطوا مجددًا.|CheeseFork открыт, но не ответил. Обновите его вкладку и нажмите снова.|CheeseFork est ouvert mais n’a pas répondu. Actualisez son onglet et recommencez.
המערכת שפתוחה בצ'יזפורק היא לסמסטר שהסתיים או שעוד לא פורסם ב-SAP. בוחרים שם סמסטר אחר ולוחצים שוב.|The timetable in CheeseFork is for a semester that ended or is not in SAP yet. Choose another semester there and press again.|الجدول المفتوح في CheeseFork لفصل انتهى أو لم يُنشر في SAP بعد. اختاروا فصلًا آخر واضغطوا مجددًا.|В CheeseFork открыт семестр, который закончился или ещё не опубликован в SAP. Выберите там другой и нажмите снова.|L’emploi du temps ouvert dans CheeseFork concerne un semestre terminé ou pas encore publié dans SAP. Choisissez-en un autre et recommencez.
אין קורסים במערכת ל{0}.|No courses in the timetable for {0}.|لا توجد مساقات في جدول {0}.|В расписании нет курсов: {0}.|Aucun cours dans l’emploi du temps : {0}.
ננעץ קורס אחד ל{0}: {1}.|1 course was pinned for {0}: {1}.|ثُبّت مساق واحد لـ{0}: {1}.|Закреплён 1 курс ({0}): {1}.|1 cours épinglé ({0}) : {1}.
ננעצו {0} קורסים ל{1}: {2}.|{0} courses were pinned for {1}: {2}.|ثُبّتت {0} مساقات لـ{1}: {2}.|Закреплено курсов: {0} ({1}): {2}.|{0} cours épinglés ({1}) : {2}.
כל הקורסים מהמערכת ל{0} כבר נעוצים או רשומים.|All the courses of the timetable for {0} are already pinned or registered.|كل مساقات جدول {0} مثبّتة أو مسجّلة أصلًا.|Все курсы расписания ({0}) уже закреплены или записаны.|Tous les cours de l’emploi du temps ({0}) sont déjà épinglés ou inscrits.
לא נמצאו ב-SAP ל{0}: {1}.|Not found in SAP for {0}: {1}.|لم توجد في SAP لـ{0}: {1}.|Нет в SAP ({0}): {1}.|Introuvables dans SAP ({0}) : {1}.
לא ננעצו: {0}|Not pinned: {0}|لم تُثبّت: {0}|Не закреплены: {0}|Non épinglés : {0}
המשיכה נכשלה. אפשר ללחוץ שוב.|The pull failed. You can press again.|فشل السحب. يمكن الضغط مجددًا.|Не удалось. Можно нажать ещё раз.|Échec. Vous pouvez recommencer.
המערכת שלך מצ'יזפורק|Your timetable from CheeseFork|جدولك من CheeseFork|Ваше расписание из CheeseFork|Votre emploi du temps CheeseFork
פותחים את צ'יזפורק מסרגל הצד או בלשונית נוספת, ולוחצים. כל הקורסים מהמערכת שלך יינעצו ב-SAP.|Open CheeseFork from the side bar or in another tab, and press. All the courses of your timetable will be pinned in SAP.|افتحوا CheeseFork من الشريط الجانبي أو في علامة أخرى واضغطوا. ستُثبّت كل مساقات جدولكم في SAP.|Откройте CheeseFork с боковой панели или в другой вкладке и нажмите. Все курсы расписания закрепятся в SAP.|Ouvrez CheeseFork depuis la barre latérale ou un autre onglet, puis cliquez. Tous les cours de votre emploi du temps seront épinglés dans SAP.
מושך ונועץ...|Pulling and pinning...|يتم السحب والتثبيت...|Загружаю и закрепляю...|Récupération et épinglage...
משיכה מ-cheesefork|Pull from cheesefork|سحب من cheesefork|Загрузить из cheesefork|Récupérer de cheesefork
פתיחת צ'יזפורק|Open CheeseFork|فتح CheeseFork|Открыть CheeseFork|Ouvrir CheeseFork
לנעוץ לבד כל קורס חדש שאוסיף בצ'יזפורק|Pin by itself every new course I add in CheeseFork|تثبيت كل مساق جديد أضيفه في CheeseFork تلقائيًا|Автоматически закреплять каждый новый курс из CheeseFork|Épingler automatiquement chaque cours que j’ajoute dans CheeseFork
בצ'יזפורק, כשמחוברים אליו, לוחצים "שיתוף מערכת" ואז "העתק קישור".|In CheeseFork, while signed in, press the share button and copy the link.|في CheeseFork، بعد تسجيل الدخول، اضغطوا زر المشاركة وانسخوا الرابط.|В CheeseFork, войдя в аккаунт, нажмите кнопку «поделиться» и скопируйте ссылку.|Dans CheeseFork, une fois connecté, cliquez sur le partage et copiez le lien.
מדביקים כאן את הקישור פעם אחת, ומאז לחיצה אחת מספיקה.|Paste the link here once, and from then on one press is enough.|الصقوا الرابط هنا مرة واحدة، وبعدها تكفي ضغطة واحدة.|Вставьте ссылку сюда один раз, дальше достаточно одного нажатия.|Collez le lien ici une fois ; ensuite, un clic suffit.
הלחיצה נועצת את הקורסים ב-SAP.|The press pins the courses in SAP.|الضغطة تثبّت المساقات في SAP.|Нажатие закрепляет курсы в SAP.|Le clic épingle les cours dans SAP.
הקישור שלך שמור במכשיר הזה. הלחיצה נועצת ב-SAP את כל הקורסים מהמערכת שלך.|Your link is kept on this device. The press pins all the courses of your timetable in SAP.|رابطك محفوظ على هذا الجهاز. الضغطة تثبّت كل مساقات جدولك في SAP.|Ваша ссылка сохранена на этом устройстве. Нажатие закрепляет в SAP все курсы расписания.|Votre lien est gardé sur cet appareil. Le clic épingle dans SAP tous les cours de votre emploi du temps.
קישור השיתוף מצ'יזפורק|The share link from CheeseFork|رابط المشاركة من CheeseFork|Ссылка из CheeseFork|Le lien de partage de CheeseFork
החלפת הקישור|Change the link|تغيير الرابط|Сменить ссылку|Changer le lien
לא הודבק קישור מצ'יזפורק. מעתיקים אותו שם, מדביקים אותו בתיבה, ולוחצים שוב.|No CheeseFork link was pasted. Copy it there, paste it in the box, and press again.|لم يُلصق رابط من CheeseFork. انسخوه من هناك والصقوه في المربع واضغطوا مجددًا.|Ссылка из CheeseFork не вставлена. Скопируйте её там, вставьте в поле и нажмите снова.|Aucun lien CheeseFork n’a été collé. Copiez-le là-bas, collez-le dans la case et recommencez.
זה לא קישור השיתוף מצ'יזפורק. הוא מתחיל ב-https://cheesefork.cf ויש בו uid.|This is not the CheeseFork share link. It begins with https://cheesefork.cf and has a uid.|هذا ليس رابط المشاركة من CheeseFork. يبدأ بـ https://cheesefork.cf ويحتوي على uid.|Это не ссылка CheeseFork. Она начинается с https://cheesefork.cf и содержит uid.|Ce n’est pas le lien de partage de CheeseFork. Il commence par https://cheesefork.cf et contient uid.
מסך מ-SAP|A screen from SAP|شاشة من SAP|Экран из SAP|Un écran de SAP
קיצור|Shortcut|اختصار|Ярлык|Raccourci
פותח את צ'יזפורק...|Opening CheeseFork...|يتم فتح CheeseFork...|Открываю CheeseFork...|Ouverture de CheeseFork...
כאן צ'יזפורק נפרד מהלשונית הרגילה שלו. בפעם הראשונה צריך להתחבר אליו גם כאן כדי לראות את המערכת שלך.|Here CheeseFork is separate from its regular tab. The first time, sign in to it here as well to see your timetable.|CheeseFork هنا منفصل عن علامته العادية. في المرة الأولى يجب تسجيل الدخول هنا أيضًا لرؤية جدولك.|Здесь CheeseFork отделён от обычной вкладки. В первый раз войдите в него и здесь, чтобы увидеть своё расписание.|Ici, CheeseFork est séparé de son onglet habituel. La première fois, connectez-vous aussi ici pour voir votre emploi du temps.
SAP דחה את הפעולה בלי הסבר.|SAP refused the action without an explanation.|رفض SAP العملية دون تفسير.|SAP отклонил действие без объяснения.|SAP a refusé l’action sans explication.
SAP לא אישר לשלוח פעולות כרגע. אפשר לרענן את הפורטל ולנסות שוב. לא נשלח דבר.|SAP does not accept actions right now. Refresh the portal and try again. Nothing was sent.|لم يسمح SAP بإرسال عمليات حاليًا. يمكن تحديث البوابة والمحاولة مجددًا. لم يُرسل شيء.|SAP сейчас не принимает действия. Обновите портал и попробуйте снова. Ничего не отправлено.|SAP n’accepte pas d’actions pour le moment. Actualisez le portail et réessayez. Rien n’a été envoyé.
לא התקבלה תשובה מ-SAP. ייתכן שהפעולה בוצעה, לכן כדאי לבדוק את המצב לפני ניסיון נוסף.|SAP did not answer. The action may have been done, so check the status before trying again.|لم يصل رد من SAP. ربما نُفذت العملية، لذلك يُستحسن فحص الحالة قبل محاولة أخرى.|SAP не ответил. Возможно, действие выполнено: проверьте состояние перед повтором.|SAP n’a pas répondu. L’action a peut-être été faite : vérifiez avant de réessayer.
חומת האש של הטכניון חסמה את הפעולה, והיא לא הגיעה ל-SAP. לא השתנה דבר.|The Technion’s firewall blocked the action, and it did not reach SAP. Nothing changed.|حجب جدار حماية التخنيون العملية ولم تصل إلى SAP. لم يتغيّر شيء.|Межсетевой экран Техниона заблокировал действие, до SAP оно не дошло. Ничего не изменилось.|Le pare-feu du Technion a bloqué l’action, qui n’est pas arrivée à SAP. Rien n’a changé.
התקבל דף במקום תשובה מ-SAP. ייתכן שהחיבור פג, לכן כדאי לרענן ולבדוק את המצב לפני ניסיון נוסף.|A page came instead of an answer from SAP. The session may have expired, so refresh and check the status before trying again.|وصلت صفحة بدل رد من SAP. ربما انتهى الاتصال، لذلك يُستحسن التحديث وفحص الحالة قبل محاولة أخرى.|Вместо ответа SAP пришла страница. Возможно, сеанс истёк: обновите и проверьте состояние перед повтором.|Une page est arrivée au lieu d’une réponse de SAP. La session a peut-être expiré : actualisez et vérifiez avant de réessayer.
חסר מזהה של הרישום ב-SAP. אפשר לרענן ולנסות שוב. לא נשלח דבר.|The registration’s id in SAP is missing. Refresh and try again. Nothing was sent.|معرّف التسجيل في SAP ناقص. يمكن التحديث والمحاولة مجددًا. لم يُرسل شيء.|Нет идентификатора записи в SAP. Обновите и попробуйте снова. Ничего не отправлено.|L’identifiant de l’inscription manque dans SAP. Actualisez et réessayez. Rien n’a été envoyé.
לפי SAP אין לך תוכנית לימודים פעילה בסמסטר הזה, ולכן אי אפשר להירשם. לא נשלח דבר.|By SAP you have no active study programme in this semester, so registration is not possible. Nothing was sent.|حسب SAP لا يوجد لك برنامج دراسة فعّال في هذا الفصل، لذلك لا يمكن التسجيل. لم يُرسل شيء.|По данным SAP у вас нет активной программы в этом семестре, поэтому записаться нельзя. Ничего не отправлено.|Selon SAP, vous n’avez pas de programme actif ce semestre ; l’inscription est impossible. Rien n’a été envoyé.
יש לך יותר מתוכנית לימודים אחת, והרישום דורש לבחור ביניהן. SuperSap עוד לא תומך בזה. לא נשלח דבר.|You have more than one study programme, and registration requires choosing between them. SuperSap does not support this yet. Nothing was sent.|لديك أكثر من برنامج دراسة والتسجيل يتطلب الاختيار بينها. SuperSap لا يدعم ذلك بعد. لم يُرسل شيء.|У вас несколько программ, и при записи нужно выбрать одну. SuperSap пока этого не умеет. Ничего не отправлено.|Vous avez plusieurs programmes et l’inscription exige d’en choisir un. SuperSap ne le permet pas encore. Rien n’a été envoyé.
SAP לא אישר את הפעולה. כדאי לבדוק את המצב לפני ניסיון נוסף.|SAP did not confirm the action. Check the status before trying again.|لم يؤكد SAP العملية. يُستحسن فحص الحالة قبل محاولة أخرى.|SAP не подтвердил действие. Проверьте состояние перед повтором.|SAP n’a pas confirmé l’action. Vérifiez avant de réessayer.
SAP קיבל את הבקשה, אבל הקורס עדיין נעוץ.|SAP accepted the request, but the course is still pinned.|قبل SAP الطلب لكن المساق ما زال مثبّتًا.|SAP принял запрос, но курс всё ещё закреплён.|SAP a accepté la demande, mais le cours est toujours épinglé.
SAP לא ענה כשפתחתי את הטופס. לא הוגש דבר, ואפשר לנסות שוב.|SAP did not answer when the form was opened. Nothing was submitted, and you can try again.|لم يستجب SAP عند فتح النموذج. لم يُقدَّم شيء ويمكن المحاولة مجددًا.|SAP не ответил при открытии формы. Ничего не подано, можно попробовать снова.|SAP n’a pas répondu à l’ouverture du formulaire. Rien n’a été envoyé, vous pouvez réessayer.
SAP לא מציע לך כרגע טופס לבקשה הזאת.|SAP does not offer you a form for this request right now.|لا يعرض عليك SAP حاليًا نموذجًا لهذا الطلب.|SAP сейчас не предлагает форму для этого заявления.|SAP ne vous propose pas de formulaire pour cette demande.
SAP לא קיבל את הקובץ.|SAP did not accept the file.|لم يقبل SAP الملف.|SAP не принял файл.|SAP n’a pas accepté le fichier.
תשפ"ז|2026-27|2026-27|2026-27|2026-27
תשפ"ו|2025-26|2025-26|2025-26|2025-26
תשפ"ה|2024-25|2024-25|2024-25|2024-25
תשפ"ד|2023-24|2023-24|2023-24|2023-24
תשפ"ג|2022-23|2022-23|2022-23|2022-23
תשפ"ב|2021-22|2021-22|2021-22|2021-22
תשפ"א|2020-21|2020-21|2020-21|2020-21
תש"ף|2019-20|2019-20|2019-20|2019-20
הנדסה אזרחית וסביבתית|Civil and Environmental Engineering|الهندسة المدنية والبيئية|Гражданское и экологическое строительство|Génie civil et environnemental
הנדסת מכונות|Mechanical Engineering|الهندسة الميكانيكية|Машиностроение|Génie mécanique
הנדסת חשמל ומחשבים|Electrical and Computer Engineering|هندسة الكهرباء والحاسوب|Электротехника и вычислительная техника|Génie électrique et informatique
הנדסה כימית|Chemical Engineering|الهندسة الكيميائية|Химическая технология|Génie chimique
הנדסת ביוטכנולוגיה ומזון|Biotechnology and Food Engineering|هندسة البيوتكنولوجيا والغذاء|Биотехнология и пищевая инженерия|Génie biotechnologique et alimentaire
הנדסת אווירונוטיקה וחלל|Aerospace Engineering|هندسة الطيران والفضاء|Авиация и космонавтика|Génie aérospatial
מדעי הנתונים וההחלטות|Data and Decision Sciences|علوم البيانات واتخاذ القرار|Науки о данных и решениях|Sciences des données et de la décision
מתמטיקה|Mathematics|الرياضيات|Математика|Mathématiques
פיזיקה|Physics|الفيزياء|Физика|Physique
כימיה|Chemistry|الكيمياء|Химия|Chimie
ביולוגיה|Biology|علم الأحياء|Биология|Biologie
ארכיטקטורה ובינוי ערים|Architecture and Town Planning|الهندسة المعمارية وتخطيط المدن|Архитектура и градостроительство|Architecture et urbanisme
חינוך למדע וטכנולוגיה|Education in Science and Technology|التربية للعلوم والتكنولوجيا|Преподавание науки и технологий|Enseignement des sciences et technologies
מדעי המחשב|Computer Science|علوم الحاسوب|Информатика|Informatique
רפואה|Medicine|الطب|Медицина|Médecine
מדע והנדסה של חומרים|Materials Science and Engineering|علم وهندسة المواد|Материаловедение|Science et génie des matériaux
הנדסה ביו-רפואית|Biomedical Engineering|الهندسة الطبية الحيوية|Биомедицинская инженерия|Génie biomédical
ראשון|Sunday|الأحد|воскресенье|dimanche
שני|Monday|الاثنين|понедельник|lundi
שלישי|Tuesday|الثلاثاء|вторник|mardi
רביעי|Wednesday|الأربعاء|среда|mercredi
חמישי|Thursday|الخميس|четверг|jeudi
שישי|Friday|الجمعة|пятница|vendredi
חורף {0}|Winter {0}|شتاء {0}|Зима {0}|Hiver {0}
אביב {0}|Spring {0}|ربيع {0}|Весна {0}|Printemps {0}
קיץ {0}|Summer {0}|صيف {0}|Лето {0}|Été {0}
סופי מועד א|final, first sitting|نهائي موعد أ|итог, срок A|final, session A
מבחן מועד א|Exam, first sitting|امتحان موعد أ|Экзамен, срок A|Examen, session A
מבחן מועד ב|Exam, second sitting|امتحان موعد ب|Экзамен, срок B|Examen, session B
מועד א|First sitting|موعد أ|Срок A|Session A
מועד ב|Second sitting|موعد ب|Срок B|Session B
בוחן אמצע {0}|Midterm {0}|امتحان منتصف الفصل {0}|Промежуточный экзамен {0}|Partiel {0}
בוחן|Quiz|اختبار|Контрольная|Test
הרצאה|Lecture|محاضرة|Лекция|Cours
תרגול|Tutorial|تمرين|Практика|TD
מעבדה|Lab|مختبر|Лаборатория|TP
סמינר|Seminar|ندوة|Семинар|Séminaire
פרויקט|Project|مشروع|Проект|Projet
רישום סופי|Registered|تسجيل نهائي|Запись подтверждена|Inscription définitive
הוגשה בקשה לרישום|Registration requested|قُدّم طلب تسجيل|Запрос на запись подан|Inscription demandée
התחברות לאתר הציונים|Sign in to the grades site|تسجيل الدخول إلى موقع العلامات|Войти на сайт оценок|Se connecter au site de notes
סריקת מבחן|Exam scan|مسح الامتحان|Скан экзамена|Copie scannée
הבנתי|Got it|فهمت|Понятно|Compris
פתיחת אתר הציונים|Open the grades site|فتح موقع العلامات|Открыть сайт оценок|Ouvrir le site de notes
מביא את הציונים...|Loading the grades...|يتم جلب العلامات...|Загружаю оценки...|Chargement des notes...
ציון {0}|Grade {0}|علامة {0}|Оценка {0}|Note {0}
עוד אין ציון סופי|No final grade yet|لا توجد علامة نهائية بعد|Итоговой оценки ещё нет|Pas encore de note finale
עוד לא פורסמו ציונים בקורס הזה.|No grades are published in this course yet.|لم تُنشر علامات في هذا المساق بعد.|В этом курсе оценки ещё не опубликованы.|Aucune note publiée dans ce cours.
הציונים של הקורס לא נטענו.|The grades of the course did not load.|لم تُحمَّل علامات المساق.|Оценки курса не загрузились.|Les notes du cours n’ont pas été chargées.
הציון הקובע|The grade that counts|العلامة المعتمدة|Действующая оценка|La note retenue
מסך מלא יותר|Larger view|عرض أكبر|Увеличить|Agrandir
חזרה לגודל הרגיל|Regular size|الحجم العادي|Обычный размер|Taille normale
שמירה|Save|حفظ|Сохранить|Enregistrer
השם שלי באנגלית|My name in English|اسمي بالإنجليزية|Моё имя по-английски|Mon nom en anglais
הוספת השם שלי באנגלית|Add my name in English|إضافة اسمي بالإنجليزية|Добавить моё имя по-английски|Ajouter mon nom en anglais
שינוי השם באנגלית|Change my name in English|تغيير اسمي بالإنجليزية|Изменить имя по-английски|Modifier mon nom en anglais
ציון סופי|Final grade|العلامة النهائية|Итоговая оценка|Note finale
עוד אין ציון|No grade yet|لا توجد علامة بعد|Оценки ещё нет|Pas encore de note
פורסם ב-{0}|Published on {0}|نُشر في {0}|Опубликовано {0}|Publié le {0}
עודכן ב-{0}|Updated {0}|حُدّث في {0}|Обновлено: {0}|Mis à jour : {0}
מתעדכן...|Updating...|جارٍ التحديث...|Обновляется...|Mise à jour...
חלק מהנתונים לא התעדכנו|Some data was not updated|بعض البيانات لم تُحدَّث|Часть данных не обновилась|Certaines données ne sont pas à jour
רענון הנתונים מ-SAP|Refresh the data from SAP|تحديث البيانات من SAP|Обновить данные из SAP|Actualiser les données de SAP
רענון|Refresh|تحديث|Обновить|Actualiser
פתיחה באתר הציונים|Open on the grades site|فتح في موقع العلامات|Открыть на сайте оценок|Ouvrir sur le site de notes
הציון בכל קורס, לפי סמסטר|The grade in every course, by semester|العلامة في كل مساق، حسب الفصل|Оценка по каждому курсу, по семестрам|La note de chaque cours, par semestre
חיובים ותשלומים|Charges and payments|الرسوم والمدفوعات|Начисления и платежи|Frais et paiements
סוג החיובים|Kind of charges|نوع الرسوم|Вид начислений|Type de frais
טכניון|Technion|التخنيون|Технион|Technion
שכר לימוד ואגרות|Tuition and fees|الأقساط والرسوم|Обучение и сборы|Scolarité et droits
מעונות|Dormitories|مساكن الطلبة|Общежитие|Résidences
שכר דירה, מים וחשמל|Rent, water and electricity|الإيجار والماء والكهرباء|Аренда, вода и электричество|Loyer, eau et électricité
הדפסות|Printing|الطباعة|Печать|Impression
אל|To|إلى|Кому|À
ההעתקה נחסמה. אפשר לסמן ולהעתיק.|Copying was blocked. You can select and copy it.|مُنع النسخ. يمكن التحديد والنسخ.|Копирование запрещено. Выделите и скопируйте.|La copie est bloquée. Sélectionnez et copiez.
קודם מצרפים קובץ.|First attach a file.|أرفقوا ملفًا أولًا.|Сначала приложите файл.|Joignez d’abord un fichier.
מספר תעודת הזהות הוא 9 ספרות, כולל ספרת הביקורת.|The ID number has 9 digits, with the check digit.|رقم الهوية 9 أرقام، مع رقم التدقيق.|В номере удостоверения 9 цифр, включая контрольную.|Le numéro d’identité a 9 chiffres, clé comprise.
הכתובת הועתקה. בוחרים את אפליקציית המייל, מדביקים בשדה "אל", מוודאים שבנושא כתוב רק מספר תעודת הזהות, ושולחים.|The address was copied. Choose the mail app, paste it in “To”, check that the subject is only the ID number, and send.|نُسخ العنوان. اختاروا تطبيق البريد، الصقوه في خانة "إلى"، تأكدوا أن الموضوع هو رقم الهوية فقط، وأرسلوا.|Адрес скопирован. Выберите почту, вставьте его в поле «Кому», проверьте, что в теме только номер удостоверения, и отправьте.|L’adresse est copiée. Choisissez l’appli de messagerie, collez-la dans « À », vérifiez que l’objet est seulement le numéro d’identité, et envoyez.
ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על המשך.|The check digit does not fit the number. If it is right, press continue again.|رقم التدقيق لا يطابق الرقم. إذا كان صحيحًا فاضغطوا على المتابعة مرة أخرى.|Контрольная цифра не подходит к номеру. Если он верен, нажмите «Продолжить» ещё раз.|La clé ne correspond pas au numéro. S’il est correct, appuyez encore sur Continuer.
ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על שליחה.|The check digit does not fit the number. If it is right, press send again.|رقم التدقيق لا يطابق الرقم. إذا كان صحيحًا فاضغطوا على الإرسال مرة أخرى.|Контрольная цифра не подходит к номеру. Если он верный, нажмите отправку ещё раз.|La clé ne correspond pas au numéro. S’il est juste, appuyez encore sur envoyer.
אם נפתח מייל, הכתובת והנושא כבר בו, ונשאר לצרף את הקבצים ולשלוח. אם לא נפתח, שולחים מהתיבה שלך אל הכתובת שלמעלה, ובנושא רק תעודת הזהות.|If an email opened, the address and the subject are in it: attach the files and send. If not, send from your mailbox to the address above, with only the ID number as the subject.|إذا فُتح بريد ففيه العنوان والموضوع، وبقي إرفاق الملفات والإرسال. وإن لم يُفتح فأرسلوا من صندوقكم إلى العنوان أعلاه، والموضوع رقم الهوية فقط.|Если письмо открылось, адрес и тема уже в нём: приложите файлы и отправьте. Если нет, отправьте из своего ящика на адрес выше, в теме только номер удостоверения.|Si un e-mail s’est ouvert, l’adresse et l’objet y sont : joignez les fichiers et envoyez. Sinon, écrivez depuis votre boîte à l’adresse ci-dessus, avec seulement le numéro d’identité en objet.
שליחה להדפסה|Send to print|إرسال للطباعة|Отправить на печать|Envoyer à l’impression
צירוף קבצים|Attach files|إرفاق ملفات|Приложить файлы|Joindre des fichiers
מספר תעודת זהות|ID number|رقم الهوية|Номер удостоверения личности|Numéro d’identité
המייל יוצא מהתיבה שלך, ובמדפסת מזהים אותו לפי תעודת הזהות שבנושא. SuperSap לא שומר אותה ולא את הקבצים.|The email goes out from your own mailbox, and the printer finds it by the ID number in the subject. SuperSap keeps neither it nor the files.|يخرج البريد من صندوقكم، والطابعة تتعرف عليه برقم الهوية في الموضوع. لا يحفظ SuperSap الرقم ولا الملفات.|Письмо уходит из вашего ящика, а принтер находит его по номеру в теме. SuperSap не хранит ни номер, ни файлы.|L’e-mail part de votre boîte, et l’imprimante le retrouve par le numéro en objet. SuperSap ne garde ni le numéro ni les fichiers.
במדפסת|At the printer|عند الطابعة|У принтера|À l’imprimante
בוחרים בשחרור להדפסה.|Choose to release a print.|اختاروا تحرير الطباعة.|Выберите выпуск печати.|Choisissez de libérer l’impression.
מקלידים את מספר תעודת הזהות, ובוחרים את הקובץ.|Type the ID number, and choose the file.|اكتبوا رقم الهوية واختاروا الملف.|Введите номер удостоверения и выберите файл.|Tapez le numéro d’identité et choisissez le fichier.
שליחה להדפסה, מחירים ומיקומי המדפסות|Sending to print, prices and where the printers are|الإرسال للطباعة والأسعار ومواقع الطابعات|Отправка на печать, цены и где стоят принтеры|Envoi à l’impression, prix et emplacement des imprimantes
תו חניה|Parking permit|تصريح وقوف|Парковка|Parking
הזמנת תו חניה לרכב שלך|Ordering a parking permit for your car|طلب تصريح وقوف لسيارتك|Заказ разрешения на парковку|Commander un permis pour votre voiture
{0} אגורות לדף|{0} agorot a sheet|{0} أغورة للورقة|{0} агорот за лист|{0} agorot la feuille
{0} ש"ח לדף|{0} NIS a sheet|{0} شيكل للورقة|{0} шек. за лист|{0} NIS la feuille
העתקת הכתובת|Copy the address|نسخ العنوان|Скопировать адрес|Copier l’adresse
הכתובת הועתקה.|The address was copied.|نُسخ العنوان.|Адрес скопирован.|L’adresse est copiée.
מדפסת אחת|One printer|طابعة واحدة|Один принтер|Une imprimante
{0} מדפסות|{0} printers|{0} طابعة|Принтеров: {0}|{0} imprimantes
סוג המדפסת|Kind of printer|نوع الطابعة|Вид принтера|Type d’imprimante
הכול|All|الكل|Все|Tout
צבע|Colour|ملوّن|Цвет|Couleur
סריקה וצילום|Scan and copy|مسح ونسخ|Скан и копия|Scan et copie
איך להדפיס|How to print|طريقة الطباعة|Как печатать|Comment imprimer
משלמים במדפסת, בכרטיס הסטודנט או בכרטיס אשראי.|Pay at the printer, with the student card or a credit card.|ادفعوا عند الطابعة ببطاقة الطالب أو بطاقة الائتمان.|Оплатите у принтера студенческой или кредитной картой.|Payez à l’imprimante, avec la carte d’étudiant ou une carte bancaire.
טעינת כרטיס הסטודנט|Top up the student card|شحن بطاقة الطالب|Пополнить студенческую карту|Recharger la carte d’étudiant
הדפסה מאפליקציית הטכניון|Printing from the Technion app|الطباعة من تطبيق التخنيون|Печать из приложения Техниона|Imprimer depuis l’appli du Technion
הדף של אס"ט|The students’ association page|صفحة اتحاد الطلبة|Страница студенческого союза|La page de l’association étudiante
איפה מדפיסים|Where to print|أين تُطبع|Где печатать|Où imprimer
חיפוש לפי בניין או פקולטה|Search by building or faculty|بحث حسب المبنى أو الكلية|Поиск по зданию или факультету|Chercher par bâtiment ou faculté
חיפוש מדפסת|Search for a printer|بحث عن طابعة|Поиск принтера|Chercher une imprimante
משהו לא עובד?|Something not working?|شيء لا يعمل؟|Что-то не работает?|Un problème ?
נגמר הנייר, חיוב שגוי או בעיה בטעינה: פונים לחברת מפעיל.|No paper, a wrong charge or a top-up problem: contact the Mafil company.|نفد الورق أو خصم خاطئ أو مشكلة في الشحن: توجهوا إلى شركة مفعيل.|Нет бумаги, неверное списание или сбой пополнения: обращайтесь в компанию «Мафиль».|Plus de papier, débit erroné ou recharge impossible : contactez la société Mafil.
הזמנת תו חניה|Ordering a parking permit|طلب تصريح وقوف|Заказ разрешения на парковку|Commander un permis de stationnement
ההזמנה נעשית באתר של יחידת הביטחון, ולא ב-SAP. שם מופיעים גם המחיר, המועדים והמסמכים שצריך לצרף.|It is ordered on the security unit’s site, not in SAP. The price, the dates and the documents to attach are there too.|يتم الطلب في موقع وحدة الأمن وليس في SAP. هناك أيضًا السعر والمواعيد والمستندات المطلوبة.|Заказ оформляется на сайте службы безопасности, а не в SAP. Там же цена, сроки и нужные документы.|La commande se fait sur le site de l’unité de sécurité, pas dans SAP. Le prix, les dates et les documents à joindre y sont aussi.
להזמנת תו חניה|Order a parking permit|لطلب تصريح وقوف|Заказать разрешение|Commander un permis
איזה תו|Which permit|أي تصريح|Какое разрешение|Quel permis
מה צריך להכין|What to prepare|ما يجب تحضيره|Что подготовить|Ce qu’il faut préparer
הפרטים שלך|Your details|بياناتك|Ваши данные|Vos informations
הרכב|The car|السيارة|Машина|La voiture
מסמכים והערות|Documents and notes|مستندات وملاحظات|Документы и примечания|Documents et remarques
התנאים של יחידת הביטחון|The security unit’s terms|شروط وحدة الأمن|Условия службы безопасности|Les conditions de l’unité de sécurité
היצרן והצבע מתמלאים לפי מספר הרכב, ממאגר הרישוי של משרד התחבורה.|The make and colour are filled in by the car number, from the Ministry of Transport’s registry.|تُملأ الشركة واللون حسب رقم السيارة، من سجل وزارة المواصلات.|Марка и цвет заполняются по номеру машины из реестра министерства транспорта.|La marque et la couleur sont remplies d’après le numéro, depuis le registre du ministère des Transports.
עוד לא נבחר קובץ|No file chosen yet|لم يُختر ملف بعد|Файл ещё не выбран|Aucun fichier choisi
הקובץ גדול מדי. אפשר עד {0} מגה-בייט.|The file is too large. Up to {0} MB.|الملف كبير جدًا. الحد {0} ميغابايت.|Файл слишком большой. Не более {0} МБ.|Le fichier est trop lourd. {0} Mo au plus.
הקבצים גדולים מדי יחד. אפשר עד {0} מגה-בייט.|The files are too large together. Up to {0} MB.|الملفات معًا كبيرة جدًا. الحد {0} ميغابايت.|Файлы вместе слишком большие. Не более {0} МБ.|Les fichiers sont trop lourds ensemble. {0} Mo au plus.
הקבצים גדולים מדי למייל אחד. אפשר עד {0} מגה-בייט.|The files are too large for one email. Up to {0} MB.|الملفات كبيرة جدًا لبريد واحد. الحد {0} ميغابايت.|Файлы слишком большие для одного письма. Не более {0} МБ.|Les fichiers sont trop lourds pour un e-mail. {0} Mo au plus.
צריך לצרף קובץ.|Attach a file.|يجب إرفاق ملف.|Нужно приложить файл.|Joignez un fichier.
צריך לסמן כדי להמשיך.|Tick this to continue.|يجب التأشير للمتابعة.|Отметьте, чтобы продолжить.|Cochez pour continuer.
צריך למלא.|This is needed.|يجب التعبئة.|Нужно заполнить.|À remplir.
צריך לתקן.|This has to be corrected.|يجب التصحيح.|Нужно исправить.|À corriger.
המספר לא שלם.|The number is not complete.|الرقم غير كامل.|Номер неполный.|Le numéro est incomplet.
הכתובת לא תקינה.|The address is not valid.|العنوان غير صحيح.|Адрес неверный.|L’adresse n’est pas valide.
המשך לאישור|Continue to approval|المتابعة للموافقة|Перейти к подтверждению|Continuer vers la validation
אישור ושליחה|Approve and send|موافقة وإرسال|Подтвердить и отправить|Valider et envoyer
חזרה לעריכה|Back to editing|العودة للتعديل|Вернуться к правке|Revenir à la saisie
לשלוח את הבקשה ליחידת הביטחון?|Send the request to the security unit?|إرسال الطلب إلى وحدة الأمن؟|Отправить заявку в службу безопасности?|Envoyer la demande à l’unité de sécurité ?
מספר רכב:|Car number:|رقم السيارة:|Номер машины:|Numéro de la voiture :
קובץ אחד|One file|ملف واحد|Один файл|Un fichier
{0} קבצים|{0} files|{0} ملفات|Файлов: {0}|{0} fichiers
הבקשה יוצאת בשמך, עם הפרטים וההתחייבויות שסימנת.|The request goes out in your name, with the details and commitments you ticked.|يخرج الطلب باسمك مع البيانات والتعهدات التي أشّرت عليها.|Заявка уходит от вашего имени, с указанными данными и обязательствами.|La demande part en votre nom, avec les informations et engagements que vous avez cochés.
פותח את הטופס של יחידת הביטחון...|Opening the security unit’s form...|يفتح نموذج وحدة الأمن...|Открываю форму службы безопасности...|Ouverture du formulaire de l’unité de sécurité...
שולח שלב {0} מתוך {1}...|Sending step {0} of {1}...|يرسل المرحلة {0} من {1}...|Отправляю шаг {0} из {1}...|Envoi de l’étape {0} sur {1}...
הבקשה נשלחה ליחידת הביטחון.|The request was sent to the security unit.|أُرسل الطلب إلى وحدة الأمن.|Заявка отправлена в службу безопасности.|La demande a été envoyée à l’unité de sécurité.
יחידת הביטחון לא קיבלה את הטופס, והבקשה לא נשלחה.|The security unit did not accept the form, and the request was not sent.|لم تقبل وحدة الأمن النموذج، ولم يُرسل الطلب.|Служба безопасности не приняла форму, заявка не отправлена.|L’unité de sécurité n’a pas accepté le formulaire, et la demande n’est pas partie.
הטופס של יחידת הביטחון השתנה בינתיים, ולא נשלח כלום. התשובות שלך נשארו, וכדאי לעבור עליהן שוב.|The security unit’s form has changed meanwhile, and nothing was sent. Your answers are kept; go over them again.|تغيّر نموذج وحدة الأمن في هذه الأثناء ولم يُرسل شيء. إجاباتك محفوظة ويُستحسن مراجعتها.|Форма службы безопасности тем временем изменилась, ничего не отправлено. Ответы сохранены, проверьте их ещё раз.|Le formulaire de l’unité de sécurité a changé entre-temps, et rien n’est parti. Vos réponses sont gardées ; relisez-les.
יחידת הביטחון לא ענתה אם הבקשה התקבלה. לפני ששולחים שוב, כדאי לבדוק אם הגיע מייל.|The security unit did not say whether the request arrived. Before sending again, check if an email came.|لم تُجب وحدة الأمن إن كان الطلب قد وصل. قبل الإرسال مجددًا تحققوا من وصول بريد.|Служба безопасности не ответила, принята ли заявка. Прежде чем отправлять снова, проверьте почту.|L’unité de sécurité n’a pas dit si la demande est arrivée. Avant de renvoyer, vérifiez vos e-mails.
אפשר לשאול במשרד אישורי הכניסה: {0}|You can ask the entry permits office: {0}|يمكن السؤال في مكتب تصاريح الدخول: {0}|Можно спросить в отделе пропусков: {0}|Vous pouvez demander au bureau des permis d’entrée : {0}
לא הצלחתי להשלים את הטופס מול יחידת הביטחון, והבקשה לא נשלחה. אפשר לנסות שוב.|The form could not be completed with the security unit, and the request was not sent. You can try again.|تعذّر إكمال النموذج لدى وحدة الأمن، ولم يُرسل الطلب. يمكن المحاولة مجددًا.|Не удалось заполнить форму службы безопасности, заявка не отправлена. Можно попробовать снова.|Le formulaire n’a pas pu être complété auprès de l’unité de sécurité, et la demande n’est pas partie. Vous pouvez réessayer.
להמשך באתר של יחידת הביטחון|Continue on the security unit’s site|المتابعة في موقع وحدة الأمن|Продолжить на сайте службы безопасности|Continuer sur le site de l’unité de sécurité
בטופס יש שאלה ש-SuperSap עוד לא יודע להציג, ולכן צריך למלא אותו באתר.|The form has a question SuperSap cannot show yet, so it has to be filled in on the site.|في النموذج سؤال لا يستطيع SuperSap عرضه بعد، لذلك يجب تعبئته في الموقع.|В форме есть вопрос, который SuperSap пока не умеет показывать, поэтому заполните её на сайте.|Le formulaire contient une question que SuperSap ne sait pas encore afficher ; il faut le remplir sur le site.
פתיחת הטופס|Open the form|فتح النموذج|Открыть форму|Ouvrir le formulaire
הטופס באתר|The form on the site|النموذج في الموقع|Форма на сайте|Le formulaire sur le site
מביא את הטופס מיחידת הביטחון...|Bringing the form from the security unit...|يجلب النموذج من وحدة الأمن...|Загружаю форму службы безопасности...|Chargement du formulaire de l’unité de sécurité...
האתר של יחידת הביטחון לא ענה.|The security unit’s site did not answer.|لم يُجب موقع وحدة الأمن.|Сайт службы безопасности не ответил.|Le site de l’unité de sécurité n’a pas répondu.
לא הצלחתי לקרוא את הטופס של יחידת הביטחון.|The security unit’s form could not be read.|تعذّرت قراءة نموذج وحدة الأمن.|Не удалось прочитать форму службы безопасности.|Le formulaire de l’unité de sécurité n’a pas pu être lu.
שליחה ממייל אחר|Send from another email|إرسال من بريد آخر|Отправить с другой почты|Envoyer d’une autre adresse
לשלוח את המייל להדפסה?|Send the email to print?|إرسال البريد للطباعة؟|Отправить письмо на печать?|Envoyer l’e-mail à l’impression ?
מ:|From:|من:|От:|De :
התיבה שלך ב-Outlook של הטכניון|Your Technion Outlook mailbox|صندوق بريدك في Outlook التخنيون|Ваш ящик Outlook Техниона|Votre boîte Outlook du Technion
אל:|To:|إلى:|Кому:|À :
נושא:|Subject:|الموضوع:|Тема:|Objet :
Outlook נפתח בחלון קטן. אם הוא מבקש להתחבר, מתחברים שם, והמייל ימשיך לבד.|Outlook opens in a small window. If it asks you to sign in, sign in there and the email goes on by itself.|يُفتح Outlook في نافذة صغيرة. إن طلب تسجيل الدخول فسجّلوا هناك ويتابع البريد وحده.|Outlook откроется в маленьком окне. Если он попросит войти, войдите там, и письмо продолжится само.|Outlook s’ouvre dans une petite fenêtre. S’il demande une connexion, connectez-vous et l’e-mail continue seul.
מצרף את הקבצים ב-Outlook...|Attaching the files in Outlook...|يُرفق الملفات في Outlook...|Прикладываю файлы в Outlook...|Ajout des fichiers dans Outlook...
המייל נשלח. עכשיו אפשר לשחרר את ההדפסה במדפסת.|The email was sent. Now you can release the print at the printer.|أُرسل البريد. يمكن الآن تحرير الطباعة عند الطابعة.|Письмо отправлено. Теперь печать можно выпустить у принтера.|L’e-mail est parti. Vous pouvez libérer l’impression à l’imprimante.
לא הצלחתי לשלוח לבד. המייל פתוח בחלון של Outlook: בודקים שם את הנמען, הנושא והקבצים, ולוחצים על "שלח".|It could not be sent by itself. The email is open in the Outlook window: check the recipient, subject and files there, and press “Send”.|تعذّر الإرسال تلقائيًا. البريد مفتوح في نافذة Outlook: تحققوا من المستلم والموضوع والملفات واضغطوا "إرسال".|Не удалось отправить само. Письмо открыто в окне Outlook: проверьте там адресата, тему и файлы и нажмите «Отправить».|L’envoi automatique a échoué. L’e-mail est ouvert dans la fenêtre Outlook : vérifiez le destinataire, l’objet et les fichiers, puis « Envoyer ».
החלון של Outlook נסגר לפני שהמייל יצא. אם לא שלחת אותו שם, הוא לא נשלח.|The Outlook window closed before the email went out. If you did not send it there, it was not sent.|أُغلقت نافذة Outlook قبل خروج البريد. إن لم ترسلوه هناك فلم يُرسل.|Окно Outlook закрылось до отправки. Если вы не отправили письмо там, оно не ушло.|La fenêtre Outlook s’est fermée avant l’envoi. Si vous ne l’avez pas envoyé là-bas, il n’est pas parti.
לא הצלחתי לפתוח את Outlook, ולא נשלח כלום.|Outlook could not be opened, and nothing was sent.|تعذّر فتح Outlook ولم يُرسل شيء.|Не удалось открыть Outlook, ничего не отправлено.|Outlook n’a pas pu s’ouvrir, et rien n’est parti.
איזה תו מגיע לי?|Which permit am I entitled to?|أي تصريح يحق لي؟|Какое разрешение мне положено?|À quel permis ai-je droit ?
לבדוק לפני שמזמינים|Check before ordering|للتحقق قبل الطلب|Проверьте перед заказом|À vérifier avant de commander
יצירת קשר|Contact|اتصال|Связаться|Contact
טלפון, דוא"ל ושעות קבלה|Phone, email and opening hours|هاتف وبريد وساعات الاستقبال|Телефон, почта и часы приёма|Téléphone, e-mail et horaires
פתיחה|Open|فتح|Открыть|Ouvrir
פתיחה: {0}|Open: {0}|فتح: {0}|Открыть: {0}|Ouvrir : {0}
תו חניה הוא לרכב שלך. לרכב של מי שבא לבקר, משתמשים ב"הזמנת אורח".|A parking permit is for your own car. For a visitor’s car, use “Invite a guest”.|تصريح الوقوف لسيارتكم. لسيارة زائر استخدموا "دعوة ضيف".|Разрешение — для вашей машины. Для машины гостя есть «Пригласить гостя».|Le permis est pour votre voiture. Pour celle d’un visiteur, utilisez « Inviter un ami ».
A4, שחור-לבן, צד אחד|A4, black and white, one side|A4، أبيض وأسود، وجه واحد|A4, чёрно-белая, односторонняя|A4, noir et blanc, recto
A4, שחור-לבן, דו-צדדי|A4, black and white, both sides|A4، أبيض وأسود، وجهان|A4, чёрно-белая, двусторонняя|A4, noir et blanc, recto verso
A4, צבעוני, צד אחד|A4, colour, one side|A4، ملوّن، وجه واحد|A4, цветная, односторонняя|A4, couleur, recto
A4, שחור-לבן, 2 שקופיות בדף, צד אחד|A4, black and white, 2 slides a page, one side|A4، أبيض وأسود، شريحتان في الصفحة، وجه واحد|A4, чёрно-белая, 2 слайда на странице, односторонняя|A4, noir et blanc, 2 diapos par page, recto
A4, שחור-לבן, 2 שקופיות בדף, דו-צדדי|A4, black and white, 2 slides a page, both sides|A4، أبيض وأسود، شريحتان في الصفحة، وجهان|A4, чёрно-белая, 2 слайда на странице, двусторонняя|A4, noir et blanc, 2 diapos par page, recto verso
A4, שחור-לבן, 4 שקופיות בדף, צד אחד|A4, black and white, 4 slides a page, one side|A4، أبيض وأسود، 4 شرائح في الصفحة، وجه واحد|A4, чёрно-белая, 4 слайда на странице, односторонняя|A4, noir et blanc, 4 diapos par page, recto
A4, שחור-לבן, 4 שקופיות בדף, דו-צדדי|A4, black and white, 4 slides a page, both sides|A4، أبيض وأسود، 4 شرائح في الصفحة، وجهان|A4, чёрно-белая, 4 слайда на странице, двусторонняя|A4, noir et blanc, 4 diapos par page, recto verso
A3, שחור-לבן, צד אחד|A3, black and white, one side|A3، أبيض وأسود، وجه واحد|A3, чёрно-белая, односторонняя|A3, noir et blanc, recto
A3, שחור-לבן, דו-צדדי|A3, black and white, both sides|A3، أبيض وأسود، وجهان|A3, чёрно-белая, двусторонняя|A3, noir et blanc, recto verso
A3, צבעוני, צד אחד|A3, colour, one side|A3، ملوّن، وجه واحد|A3, цветная, односторонняя|A3, couleur, recto
A4, שחור-לבן|A4, black and white|A4، أبيض وأسود|A4, чёрно-белая|A4, noir et blanc
A4, צבע|A4, colour|A4، ملوّن|A4, цвет|A4, couleur
A4, משולבת, שחור-לבן|A4, scans and copies, black and white|A4، متعددة الوظائف، أبيض وأسود|A4, МФУ, чёрно-белая|A4, multifonction, noir et blanc
A4, משולבת, צבע|A4, scans and copies, colour|A4، متعددة الوظائف، ملوّن|A4, МФУ, цвет|A4, multifonction, couleur
A3, משולבת, שחור-לבן|A3, scans and copies, black and white|A3، متعددة الوظائف، أبيض وأسود|A3, МФУ, чёрно-белая|A3, multifonction, noir et blanc
A3, משולבת, צבע|A3, scans and copies, colour|A3، متعددة الوظائف، ملوّن|A3, МФУ, цвет|A3, multifonction, couleur
שכר לימוד, זיכויים ומה נשאר לשלם|Tuition, credits and what is left to pay|القسط، الأرصدة وما تبقّى للدفع|Плата за учёбу, возвраты и остаток к оплате|Droits d’inscription, avoirs et reste à payer
קורס מספר {0}|course number {0}|مساق رقم {0}|курс номер {0}|cours numéro {0}
{0} וגם {1}|{0} and {1}|{0} وأيضًا {1}|{0} и {1}|{0} et {1}
• {0}|• {0}|• {0}|• {0}|• {0}
חסר לך קדם, {0}.|You are missing a prerequisite, {0}.|ينقصك متطلّب سابق، {0}.|Не хватает предварительного курса: {0}.|Il vous manque un prérequis, {0}.
חסר לך קדם. מספיקה אחת מהאפשרויות:|You are missing a prerequisite. One of these is enough:|ينقصك متطلّب سابق. يكفي أحد الخيارات:|Не хватает предварительного курса. Достаточно одного из вариантов:|Il vous manque un prérequis. Une de ces options suffit :
ועוד {0} אפשרויות.|And {0} more options.|وخيارات أخرى: {0}.|И ещё вариантов: {0}.|Et {0} autres options.
הקדמים של {0} לא נבדקו.|The prerequisites of {0} were not checked.|لم تُفحص المتطلّبات السابقة لـ{0}.|Предварительные курсы для {0} не проверены.|Les prérequis de {0} n’ont pas été vérifiés.
קורסים שלא הושלמו|Courses not completed|مساقات لم تكتمل|Незавершённые курсы|Cours non terminés
סיבה: {0}|Reason: {0}|السبب: {0}|Причина: {0}|Motif : {0}
נרשם ב-{0}|Registered on {0}|سُجّل في {0}|Запись от {0}|Inscrit le {0}
הושלם ללא הצלחה|Not passed|انتهى دون نجاح|Не сдан|Non validé
הושלם בהצלחה|Passed|أُنجز بنجاح|Сдан|Validé
נרשם|Registered|مسجَّل|Записан|Inscrit
בוטל ע"י הסטודנט|Cancelled by the student|ألغاه الطالب|Отменено студентом|Annulé par l’étudiant
רישום בוטל מסיבה מנהלית|Cancelled for an administrative reason|أُلغي التسجيل لسبب إداري|Отменено по административной причине|Annulé pour raison administrative
ביטול בקשת רישום|Registration request cancelled|إلغاء طلب التسجيل|Заявка на запись отменена|Demande d’inscription annulée
מרצים אחראים|Lecturers in charge|المحاضرون المسؤولون|Ответственные преподаватели|Enseignants responsables
מרצה אחראי|Lecturer in charge|المحاضر المسؤول|Ответственный преподаватель|Enseignant responsable
שפת ההוראה|Teaching language|لغة التدريس|Язык преподавания|Langue d’enseignement
סילבוס|Syllabus|المنهاج|Программа курса|Programme du cours
סגירת הסילבוס|Close the syllabus|إغلاق المنهاج|Закрыть программу|Fermer le programme
הערה לסמסטר|Note for the semester|ملاحظة للفصل|Примечание к семестру|Remarque pour le semestre
הערות לקורס|Notes on the course|ملاحظات على المساق|Примечания к курсу|Remarques sur le cours
פרטי הקורס לא נטענו.|The course details did not load.|لم تُحمّل تفاصيل المساق.|Сведения о курсе не загрузились.|Les détails du cours n’ont pas été chargés.
הרשמה ל{0}:|Sign-up for {0}:|التسجيل لـ{0}:|Запись на {0}:|Inscription à {0} :
מסכים נוספים|More screens|شاشات أخرى|Другие экраны|Autres écrans
בלי סמסטר|No semester|بدون فصل|Без семестра|Sans semestre
גם ציוני מטלות, מבחנים וסריקות|Assignment and exam grades, and scans|أيضًا علامات الوظائف والامتحانات والمسوح|Также оценки за задания, экзамены и сканы|Aussi les notes des devoirs, des examens et les copies
הם נמצאים באתר הציונים, שדורש התחברות משלו. ייפתח חלון קטן של האתר, והוא ייסגר לבד אחרי ההתחברות.|They are on the grades site, which needs its own sign-in. A small window of the site opens, and closes by itself after you sign in.|توجد في موقع العلامات الذي يتطلب تسجيل دخول خاصًا به. ستُفتح نافذة صغيرة للموقع وتُغلق وحدها بعد تسجيل الدخول.|Они на сайте оценок, где нужен отдельный вход. Откроется небольшое окно сайта и само закроется после входа.|Elles sont sur le site de notes, qui demande sa propre connexion. Une petite fenêtre du site s’ouvre et se ferme seule après la connexion.
לא הצלחתי להציג כאן את המסמך, אבל אפשר להוריד אותו.|The document could not be shown here, but it can be downloaded.|تعذّر عرض المستند هنا، لكن يمكن تنزيله.|Не удалось показать документ здесь, но его можно скачать.|Le document n’a pas pu être affiché ici, mais on peut le télécharger.
עמוד {0} מתוך {1}|Page {0} of {1}|صفحة {0} من {1}|Страница {0} из {1}|Page {0} sur {1}
אתר הציונים לא ענה, ולכן חסרים כאן ציוני המטלות והסריקות.|The grades site did not answer, so assignment grades and scans are missing here.|لم يستجب موقع العلامات، لذلك تنقص هنا علامات الوظائف والمسوح.|Сайт оценок не ответил, поэтому здесь нет оценок за задания и сканов.|Le site de notes n’a pas répondu : les notes des devoirs et les copies manquent ici.
לא הצלחתי לקבל את הציונים מ-SAP.|Could not get the grades from SAP.|تعذّر الحصول على العلامات من SAP.|Не удалось получить оценки из SAP.|Impossible d’obtenir les notes depuis SAP.
הציונים מגיעים מ-SAP, בלי התחברות נוספת. הם לא נשמרים ולא נשלחים לשום מקום.|The grades come from SAP, with no other sign-in. They are not stored and not sent anywhere.|العلامات تأتي من SAP دون تسجيل دخول إضافي. لا تُحفظ ولا تُرسل إلى أي مكان.|Оценки приходят из SAP без отдельного входа. Они не сохраняются и никуда не отправляются.|Les notes viennent de SAP, sans autre connexion. Elles ne sont ni conservées ni envoyées.
עוד אין ציונים ב-SAP.|There are no grades in SAP yet.|لا توجد علامات في SAP بعد.|В SAP пока нет оценок.|Il n’y a pas encore de notes dans SAP.
ציונים|Grades|العلامات|Оценки|Notes
תשלומים|Payments|المدفوعات|Платежи|Paiements
עבר|Pass|ناجح|Зачёт|Admis
נכשל|Fail|راسب|Незачёт|Échec
טיוטה|Draft|مسودّة|Черновик|Brouillon
ממתין לאישור|Awaiting approval|بانتظار الموافقة|Ждёт утверждения|En attente d’approbation
אושר|Approved|تمت الموافقة|Утверждено|Approuvé
נדחה|Rejected|مرفوض|Отклонено|Refusé
פתיחה ב-SAP|Open in SAP|فتح في SAP|Открыть в SAP|Ouvrir dans SAP
לא הצלחתי לקבל את המידע מ-SAP.|Could not get the information from SAP.|تعذّر الحصول على المعلومات من SAP.|Не удалось получить данные из SAP.|Impossible d’obtenir les informations depuis SAP.
נשאר לתשלום|Left to pay|المتبقّي للدفع|Осталось оплатить|Reste à payer
יתרה לזכותך|Balance in your favour|رصيد لصالحك|Остаток в вашу пользу|Solde en votre faveur
הכול שולם|All paid|دُفع كل شيء|Всё оплачено|Tout est payé
שולם חלקית|Partly paid|مدفوع جزئيًا|Оплачено частично|Payé en partie
לתשלום|To pay|للدفع|К оплате|À payer
זיכוי שעוד לא נוצל|Credit not used yet|رصيد لم يُستخدم بعد|Неиспользованный возврат|Avoir non utilisé
זיכוי|Credit|رصيد دائن|Возврат|Avoir
שולם|Paid|مدفوع|Оплачено|Payé
אין חיובים להצגה|No charges to show|لا توجد رسوم للعرض|Нет начислений|Aucun frais à afficher
חיובים שקשורים לרישום לסמסטר יופיעו כאן כשיפורסמו ב-SAP.|Charges for a semester’s registration will appear here when SAP publishes them.|ستظهر هنا رسوم التسجيل للفصل عند نشرها في SAP.|Начисления за запись на семестр появятся здесь, когда SAP их опубликует.|Les frais liés à l’inscription au semestre apparaîtront ici dès leur publication dans SAP.
אלה החיובים שצמודים לרישום שלך לכל סמסטר, כמו ש-SAP מציג אותם. ייתכן שיש חיובים שמנוהלים במקום אחר ולא מופיעים כאן. אי אפשר לשלם מכאן.|These are the charges attached to your registration for each semester, as SAP shows them. Charges managed elsewhere may not appear here. You cannot pay from here.|هذه هي الرسوم المرتبطة بتسجيلك لكل فصل كما يعرضها SAP. قد توجد رسوم تُدار في مكان آخر ولا تظهر هنا. لا يمكن الدفع من هنا.|Это начисления, связанные с вашей записью на каждый семестр, как их показывает SAP. Начисления, которые ведутся в другом месте, могут здесь не отображаться. Оплатить отсюда нельзя.|Voici les frais liés à votre inscription pour chaque semestre, tels que SAP les affiche. Des frais gérés ailleurs peuvent ne pas figurer ici. Le paiement n’est pas possible ici.
סך הכול, אחרי זיכויים|Total, after credits|المجموع بعد الأرصدة|Всего, с учётом возвратов|Total, après avoirs
פירוט: שורה אחת|Details: one line|التفصيل: سطر واحد|Подробно: одна строка|Détail : une ligne
פירוט: {0} שורות|Details: {0} lines|التفصيل: {0} أسطر|Подробно, строк: {0}|Détail : {0} lignes
לתשלום עד {0}|Due by {0}|للدفع حتى {0}|Оплатить до {0}|À payer avant le {0}
לא הצלחתי לקבל את החיובים מ-SAP.|Could not get the charges from SAP.|تعذّر الحصول على الرسوم من SAP.|Не удалось получить начисления из SAP.|Impossible d’obtenir les frais depuis SAP.
עדכון הפרטים ב-SAP|Update the details in SAP|تحديث التفاصيل في SAP|Изменить данные в SAP|Modifier dans SAP
שם|Name|الاسم|Имя|Nom
מספר סטודנט|Student number|رقم الطالب|Номер студента|Numéro d’étudiant
יועץ אקדמי|Academic adviser|المرشد الأكاديمي|Академический консультант|Conseiller académique
דוא"ל טכניוני|Technion email|بريد التخنيون|Почта Техниона|E-mail du Technion
דוא"ל פרטי|Private email|بريد خاص|Личная почта|E-mail personnel
טלפון נייד|Mobile phone|هاتف محمول|Мобильный телефон|Téléphone portable
כתובות|Addresses|العناوين|Адреса|Adresses
הכתובות לא נטענו.|The addresses did not load.|لم تُحمّل العناوين.|Адреса не загрузились.|Les adresses n’ont pas été chargées.
הכתובת לא מולאה|The address is empty|لم يُملأ العنوان|Адрес не указан|Adresse non renseignée
אין כתובות ב-SAP.|There are no addresses in SAP.|لا توجد عناوين في SAP.|В SAP нет адресов.|Il n’y a pas d’adresse dans SAP.
הפרטים מוצגים לך בלבד, ולא נשמרים בדפדפן.|The details are shown only to you, and are not stored in the browser.|تُعرض التفاصيل لك فقط ولا تُحفظ في المتصفح.|Данные видны только вам и не сохраняются в браузере.|Ces informations ne sont visibles que par vous et ne sont pas conservées dans le navigateur.
לא הצלחתי לקבל את הפרטים שלך מ-SAP.|Could not get your details from SAP.|تعذّر الحصول على تفاصيلك من SAP.|Не удалось получить ваши данные из SAP.|Impossible d’obtenir vos informations depuis SAP.
{0} מתוך {1} נק"ז|{0} of {1} credits|{0} من {1} نقطة|{0} из {1} зач. ед.|{0} crédits sur {1}
SAP עוד לא הריץ בדיקה לתוכנית הזאת, ולכן אין לו מה להציג. הרצה נעשית ב-SAP עצמו.|SAP has not run a check for this programme yet, so it has nothing to show. A check is run in SAP itself.|لم يُجرِ SAP فحصًا لهذا البرنامج بعد، لذلك لا شيء للعرض. يُجرى الفحص في SAP نفسه.|SAP ещё не проверял эту программу, поэтому показывать нечего. Проверка запускается в самом SAP.|SAP n’a pas encore lancé de vérification pour ce programme : rien à afficher. Elle se lance dans SAP.
אין תוכנית לבדיקה|No programme to check|لا يوجد برنامج للفحص|Нет программы для проверки|Aucun programme à vérifier
SAP לא מציג לך כרגע תוכנית לימודים לבדיקת גמר תואר.|SAP does not show you a programme to check at the moment.|لا يعرض SAP لك حاليًا برنامجًا لفحص إنهاء اللقب.|SAP сейчас не показывает программу для проверки окончания степени.|SAP ne vous montre actuellement aucun programme à vérifier.
הנק"ז שלי, לפי הקטלוג|My credits, by the catalogue|نقاطي حسب الدليل|Мои зачётные единицы по каталогу|Mes crédits, selon le catalogue
הרצת בדיקה ב-SAP|Run a check in SAP|إجراء فحص في SAP|Запустить проверку в SAP|Lancer une vérification dans SAP
לא הצלחתי לקבל את הבדיקה מ-SAP.|Could not get the check from SAP.|تعذّر الحصول على الفحص من SAP.|Не удалось получить проверку из SAP.|Impossible d’obtenir la vérification depuis SAP.
אישור הפרטים ב-SAP|Confirm the details in SAP|تأكيد التفاصيل في SAP|Подтвердить данные в SAP|Confirmer les informations dans SAP
עוד לא הושלם|Not completed yet|لم يكتمل بعد|Ещё не выполнено|Pas encore terminé
עוד לא התחיל תהליך סיום|No graduation process yet|لم تبدأ عملية التخرّج بعد|Процесс окончания ещё не начат|Aucune procédure de fin d’études
כשהטכניון יפתח לך תהליך של סיום לימודים, המצב שלו יופיע כאן.|When the Technion opens a graduation process for you, its status will appear here.|عندما يفتح التخنيون لك عملية إنهاء الدراسة، ستظهر حالتها هنا.|Когда Технион откроет для вас процесс окончания учёбы, его состояние появится здесь.|Quand le Technion ouvrira votre procédure de fin d’études, son état apparaîtra ici.
לא הצלחתי לקבל את תהליך הסיום מ-SAP.|Could not get the graduation process from SAP.|تعذّر الحصول على عملية التخرّج من SAP.|Не удалось получить процесс окончания из SAP.|Impossible d’obtenir la procédure de fin d’études depuis SAP.
כותרת|Title|العنوان|Название|Titre
כותרת באנגלית|Title in English|العنوان بالإنجليزية|Название на английском|Titre en anglais
סטטוס|Status|الحالة|Статус|Statut
להגשה עד|Submit by|التسليم حتى|Сдать до|À remettre avant le
תאריך ההגשה|Submitted on|تاريخ التسليم|Дата подачи|Date de remise
תזה|Thesis|الأطروحة|Диссертация|Mémoire
הצעת המחקר|Research proposal|مقترح البحث|План исследования|Projet de recherche
התזה|The thesis|الأطروحة|Диссертация|Le mémoire
הגשת מסמכים ב-SAP|Submit documents in SAP|تسليم مستندات في SAP|Подать документы в SAP|Déposer des documents dans SAP
אין תזה ב-SAP|No thesis in SAP|لا توجد أطروحة في SAP|В SAP нет диссертации|Aucun mémoire dans SAP
הצעת המחקר, התזה והסטטוס שלהן יופיעו כאן, למי שלומדים לתואר עם תזה.|The research proposal, the thesis and their status appear here, for students in a degree with a thesis.|يظهر هنا مقترح البحث والأطروحة وحالتهما لمن يدرسون لقبًا مع أطروحة.|План исследования, диссертация и их статус появятся здесь у тех, кто учится на степень с диссертацией.|Le projet de recherche, le mémoire et leur statut apparaissent ici pour les diplômes avec mémoire.
לא הצלחתי לקבל את התזה מ-SAP.|Could not get the thesis from SAP.|تعذّر الحصول على الأطروحة من SAP.|Не удалось получить диссертацию из SAP.|Impossible d’obtenir le mémoire depuis SAP.
דיווח שעות ב-SAP|Report hours in SAP|تسجيل الساعات في SAP|Внести часы в SAP|Déclarer des heures dans SAP
החודש הקודם|Previous month|الشهر السابق|Предыдущий месяц|Mois précédent
החודש הבא|Next month|الشهر التالي|Следующий месяц|Mois suivant
סך הכול החודש|Total this month|المجموع هذا الشهر|Всего за месяц|Total du mois
{0} שעות|{0} hours|{0} ساعات|{0} ч.|{0} heures
לא דווחו שעות בחודש הזה.|No hours were reported in this month.|لم تُسجَّل ساعات في هذا الشهر.|В этом месяце часов нет.|Aucune heure déclarée ce mois-ci.
אין לך גיליון שעות|You have no timesheet|ليس لديك كشف ساعات|У вас нет табеля|Vous n’avez pas de feuille d’heures
גיליון שעות יש רק לסטודנטים שעובדים בטכניון ומדווחים ב-SAP.|Only students who work at the Technion and report in SAP have a timesheet.|كشف الساعات موجود فقط للطلاب الذين يعملون في التخنيون ويسجّلون في SAP.|Табель есть только у студентов, которые работают в Технионе и отчитываются в SAP.|Seuls les étudiants qui travaillent au Technion et déclarent dans SAP ont une feuille d’heures.
לא הצלחתי לקבל את גיליון השעות מ-SAP.|Could not get the timesheet from SAP.|تعذّر الحصول على كشف الساعات من SAP.|Не удалось получить табель из SAP.|Impossible d’obtenir la feuille d’heures depuis SAP.
דיווח אחד ממתין|One entry is waiting|تسجيل واحد ينتظر|Ожидает одна запись|Une déclaration en attente
{0} דיווחים ממתינים|{0} entries are waiting|تسجيلات تنتظر: {0}|Ожидают записей: {0}|{0} déclarations en attente
בדיקה ואישור ב-SAP|Review and approve in SAP|المراجعة والموافقة في SAP|Проверить и утвердить в SAP|Vérifier et approuver dans SAP
אין גיליונות שממתינים לך|No timesheets are waiting for you|لا توجد كشوف تنتظرك|Нет табелей, ожидающих вас|Aucune feuille ne vous attend
דיווחי שעות שמחכים לאישור שלך יופיעו כאן.|Hours that wait for your approval will appear here.|ستظهر هنا الساعات التي تنتظر موافقتك.|Здесь появятся часы, ожидающие вашего утверждения.|Les heures en attente de votre approbation apparaîtront ici.
לא הצלחתי לקבל את הגיליונות מ-SAP.|Could not get the timesheets from SAP.|تعذّر الحصول على الكشوف من SAP.|Не удалось получить табели из SAP.|Impossible d’obtenir les feuilles depuis SAP.
בקשה להוספת קורסים|Request to add courses|طلب إضافة مساقات|Заявление на добавление курсов|Demande d’ajout de cours
בקשה שקורסים שלמדת ייספרו לתואר, גם אם SAP לא סופר אותם לבד.|A request that courses you took count towards the degree, even if SAP does not count them by itself.|طلب احتساب مساقات درستها ضمن اللقب، حتى لو لم يحتسبها SAP تلقائيًا.|Просьба засчитать пройденные курсы в степень, даже если SAP сам их не засчитывает.|Demande pour que des cours suivis comptent dans le diplôme, même si SAP ne les compte pas.
בקשה להחלפת מקצועות|Request to substitute courses|طلب استبدال مساقات|Заявление на замену курсов|Demande de substitution de cours
בקשה שקורס אחד ייחשב במקום קורס אחר שנדרש בתואר.|A request that one course count instead of another that the degree requires.|طلب احتساب مساق بدل مساق آخر مطلوب للقب.|Просьба засчитать один курс вместо другого, обязательного для степени.|Demande pour qu’un cours compte à la place d’un autre exigé par le diplôme.
המשך הבקשה שהתחלת|Continue the request you started|متابعة الطلب الذي بدأته|Продолжить начатое заявление|Continuer la demande commencée
במקום {0}|Instead of {0}|بدل {0}|Вместо: {0}|À la place de {0}
עוד לא הגשת בקשות|You have not submitted requests yet|لم تقدّم طلبات بعد|Вы ещё не подавали заявлений|Vous n’avez pas encore déposé de demande
בקשות שיוגשו יופיעו כאן עם הסטטוס שלהן.|Submitted requests will appear here with their status.|ستظهر هنا الطلبات المقدّمة مع حالتها.|Поданные заявления появятся здесь со статусом.|Les demandes déposées apparaîtront ici avec leur statut.
שם או מספר קורס|Course name or number|اسم المساق أو رقمه|Название или номер курса|Nom ou numéro du cours
הסרת {0}|Remove {0}|إزالة {0}|Убрать {0}|Retirer {0}
מחפש...|Searching...|جارٍ البحث...|Поиск...|Recherche...
החיפוש ב-SAP נכשל. אפשר לנסות שוב.|The search in SAP failed. You can try again.|فشل البحث في SAP. يمكن المحاولة مجددًا.|Поиск в SAP не удался. Попробуйте ещё раз.|La recherche dans SAP a échoué. Vous pouvez réessayer.
לא נמצא קורס כזה.|No such course was found.|لم يُعثر على مساق كهذا.|Такой курс не найден.|Aucun cours trouvé.
בחירת {0}|Choose {0}|اختيار {0}|Выбрать {0}|Choisir {0}
לכל הבקשות|All requests|كل الطلبات|Все заявления|Toutes les demandes
SAP לא מציג לך כרגע תוכנית לימודים, ולכן אי אפשר להגיש.|SAP does not show you a programme at the moment, so a request cannot be submitted.|لا يعرض SAP لك حاليًا برنامجًا دراسيًا، لذلك لا يمكن التقديم.|SAP сейчас не показывает вашу программу, поэтому подать нельзя.|SAP ne vous montre actuellement aucun programme : impossible de déposer une demande.
רשימת התוכניות לא נטענה.|The list of programmes did not load.|لم تُحمّل قائمة البرامج.|Список программ не загрузился.|La liste des programmes n’a pas été chargée.
הקורס הזה כבר נבחר.|This course was already chosen.|تم اختيار هذا المساق بالفعل.|Этот курс уже выбран.|Ce cours est déjà choisi.
אפשר להחליף קורס אחד בכמה, או כמה קורסים באחד, אבל לא כמה בכמה.|One course can be replaced by several, or several by one, but not several by several.|يمكن استبدال مساق واحد بعدة مساقات، أو عدة مساقات بواحد، لكن ليس عدة بعدة.|Один курс можно заменить несколькими или несколько одним, но не несколько несколькими.|Un cours peut être remplacé par plusieurs, ou plusieurs par un seul, mais pas plusieurs par plusieurs.
הקורסים להוספה|Courses to add|المساقات للإضافة|Курсы для добавления|Cours à ajouter
אפשר לבחור עד {0} קורסים.|You can choose up to {0} courses.|يمكن اختيار حتى {0} مساقات.|Можно выбрать курсов: до {0}.|Vous pouvez choisir jusqu’à {0} cours.
החלפה {0}|Substitution {0}|استبدال {0}|Замена {0}|Substitution {0}
הסרת החלפה {0}|Remove substitution {0}|إزالة الاستبدال {0}|Убрать замену {0}|Retirer la substitution {0}
הקורס שנדרש בתואר|The course the degree requires|المساق المطلوب للقب|Курс, обязательный для степени|Le cours exigé par le diplôme
הקורס שייחשב במקומו|The course to count instead|المساق الذي يُحتسب بدله|Курс, который зачесть вместо него|Le cours qui compterait à sa place
תוכנית הלימודים|Programme of study|برنامج الدراسة|Учебная программа|Programme d’études
החלפה נוספת באותה בקשה|Another substitution in the same request|استبدال آخر في الطلب نفسه|Ещё одна замена в том же заявлении|Une autre substitution dans la même demande
הסבר לבקשה|Explanation|شرح الطلب|Пояснение к заявлению|Explication de la demande
אישור של היועץ האקדמי|Approval of the academic adviser|موافقة المرشد الأكاديمي|Согласие академического консультанта|Accord du conseiller académique
התוכנית הזאת דורשת לצרף אישור.|This programme requires an approval to be attached.|هذا البرنامج يتطلب إرفاق موافقة.|Для этой программы нужно приложить согласие.|Ce programme exige de joindre un accord.
הגשה|Submit|تقديم|Подать|Déposer
הקובץ {0} יצורף.|The file {0} will be attached.|سيُرفق الملف {0}.|Будет приложен файл {0}.|Le fichier {0} sera joint.
הבקשה תישלח ל-SAP לטיפול הטכניון.|The request will be sent to SAP for the Technion to handle.|سيُرسل الطلب إلى SAP ليعالجه التخنيون.|Заявление будет отправлено в SAP на рассмотрение Техниона.|La demande sera envoyée à SAP pour traitement par le Technion.
מחיקת הטיוטה|Delete the draft|حذف المسودّة|Удалить черновик|Supprimer le brouillon
קורס אחד לפחות|At least one course|مساق واحد على الأقل|Хотя бы один курс|Au moins un cours
שפת הקורס|Course language|لغة المساق|Язык курса|Langue du cours
שפת הקורס: {0}|Course language: {0}|لغة المساق: {0}|Язык курса: {0}|Langue du cours : {0}
כל השפות|All languages|كل اللغات|Все языки|Toutes les langues
טוען שפות...|Loading languages...|جارٍ تحميل اللغات...|Загрузка языков...|Chargement des langues...
לא הצלחתי לקבל את שפות הקורסים מ-SAP.|Could not get the course languages from SAP.|تعذّر الحصول على لغات المساقات من SAP.|Не удалось получить языки курсов из SAP.|Impossible d’obtenir les langues des cours depuis SAP.
עברית|Hebrew|العبرية|Иврит|Hébreu
ערבית|Arabic|العربية|Арабский|Arabe
רוסית|Russian|الروسية|Русский|Russe
צרפתית|French|الفرنسية|Французский|Français
גרמנית|German|الألمانية|Немецкий|Allemand
עריכת הקיצורים במסך הפתיחה|Edit the shortcuts on the home screen|تعديل الاختصارات في الشاشة الرئيسية|Изменить ярлыки на главном экране|Modifier les raccourcis de l’accueil
הציון הסופי מגיע מ-SAP. אתר הציונים מוסיף את מה שאין שם: ציוני מטלות ומבחנים, תאריכי פרסום וסריקות. הם לא נשמרים ולא נשלחים לשום מקום.|The final grade comes from SAP. The grades site adds what is not there: assignment and exam grades, publication dates and scans. They are not stored or sent anywhere.|العلامة النهائية تأتي من SAP. موقع العلامات يضيف ما لا يوجد هناك: علامات الوظائف والامتحانات وتواريخ النشر والنسخ الممسوحة. لا تُحفظ ولا تُرسل إلى أي مكان.|Итоговая оценка берётся из SAP. Сайт оценок добавляет то, чего там нет: оценки за задания и экзамены, даты публикации и сканы. Они не сохраняются и никуда не отправляются.|La note finale vient de SAP. Le site de notes ajoute ce qui n’y est pas : notes des devoirs et des examens, dates de publication et copies numérisées. Rien n’est conservé ni envoyé.
מרחבי לימוד|Study spaces|أماكن الدراسة|Места для учёбы|Espaces d’étude
תיאום מקום ללמוד בפקולטות, באתר BookMe|Book a place to study in the faculties, on BookMe|حجز مكان للدراسة في الكليات عبر BookMe|Бронирование мест для учёбы на факультетах через BookMe|Réserver une place dans les facultés, sur BookMe
תיאום מקום ללמוד בפקולטות|Book a place to study in the faculties|حجز مكان للدراسة في الكليات|Бронирование мест для учёбы на факультетах|Réserver une place dans les facultés
האתר BookMe דורש את ההתחברות של הטכניון. הוא ייפתח בחלון קטן. אחרי שמתחברים סוגרים את החלון, ו-BookMe יופיע כאן.|BookMe needs the Technion sign-in. It opens in a small window. After signing in, close the window and BookMe will appear here.|يتطلب BookMe تسجيل الدخول الخاص بالتخنيون. سيُفتح في نافذة صغيرة. بعد تسجيل الدخول أغلق النافذة وسيظهر BookMe هنا.|Для BookMe нужен вход Техниона. Он откроется в небольшом окне. После входа закройте окно, и BookMe появится здесь.|BookMe demande la connexion du Technion. Il s’ouvre dans une petite fenêtre. Une fois connecté, fermez-la et BookMe s’affichera ici.
התחברות ל-BookMe|Sign in to BookMe|تسجيل الدخول إلى BookMe|Войти в BookMe|Se connecter à BookMe
פותח את BookMe...|Opening BookMe...|يتم فتح BookMe...|Открываю BookMe...|Ouverture de BookMe...
המסך ריק או חסום? צריך להתחבר שוב.|Is the screen empty or blocked? Sign in again.|هل الشاشة فارغة أو محجوبة؟ يجب تسجيل الدخول مجددًا.|Экран пуст или заблокирован? Войдите снова.|L’écran est vide ou bloqué ? Reconnectez-vous.
בודק אם BookMe זמין מהרשת שלך...|Checking whether BookMe is available from your network...|يتم التحقق مما إذا كان BookMe متاحًا من شبكتك...|Проверяю, доступен ли BookMe из вашей сети...|Vérification de l’accès à BookMe depuis votre réseau...
BookMe זמין רק מהרשת של הטכניון|BookMe is available only from the Technion network|BookMe متاح فقط من شبكة التخنيون|BookMe доступен только из сети Техниона|BookMe n’est accessible que depuis le réseau du Technion
מתחברים ל-Wi-Fi בקמפוס או ל-VPN של הטכניון, וחוזרים לכאן. המסך ימשיך לבד ברגע שיש חיבור.|Connect to the campus Wi-Fi or to the Technion VPN and come back here. The screen goes on by itself once you are connected.|اتصل بشبكة Wi-Fi في الحرم أو بـ VPN التخنيون ثم عد إلى هنا. ستتابع الشاشة تلقائيًا عند الاتصال.|Подключитесь к Wi-Fi кампуса или к VPN Техниона и вернитесь сюда. Экран продолжит сам, как только появится связь.|Connectez-vous au Wi-Fi du campus ou au VPN du Technion, puis revenez ici. L’écran continue de lui-même une fois la connexion établie.
איך מתחברים ל-VPN|How to connect to the VPN|كيفية الاتصال بـ VPN|Как подключиться к VPN|Comment se connecter au VPN
הספרייה המרכזית|Central Library|المكتبة المركزية|Центральная библиотека|Bibliothèque centrale
ספריית מדעי המחשב|Computer Science Library|مكتبة علوم الحاسوب|Библиотека информатики|Bibliothèque d’informatique
בית הסטודנט|Student House|بيت الطالب|Дом студента|Maison de l’étudiant
מרחב הלמידה גאוס, פישבך|Gauss study space, Fischbach|فضاء الدراسة غاوس، فيشباخ|Учебное пространство Гаусс, Фишбах|Espace d’étude Gauss, Fischbach
ספריית הנדסת מכונות|Mechanical Engineering Library|مكتبة الهندسة الميكانيكية|Библиотека машиностроения|Bibliothèque de génie mécanique
ספריית הנדסה כימית, ביוטכנולוגיה ומזון|Chemical, Biotechnology and Food Engineering Library|مكتبة الهندسة الكيميائية والبيوتكنولوجيا والغذاء|Библиотека химической инженерии, биотехнологии и пищевой инженерии|Bibliothèque de génie chimique, biotechnologie et agroalimentaire
ספריית כימיה וביולוגיה|Chemistry and Biology Library|مكتبة الكيمياء والبيولوجيا|Библиотека химии и биологии|Bibliothèque de chimie et biologie
ספריית הפקולטה לרפואה|Medicine Library|مكتبة كلية الطب|Библиотека медицинского факультета|Bibliothèque de médecine
מרכז הלמידה בהנדסה ביו-רפואית|Biomedical Engineering Learning Center|مركز التعلم في الهندسة الطبية الحيوية|Учебный центр биомедицинской инженерии|Centre d’apprentissage en génie biomédical
כיתות לימוד בכפר ההסמכה|Study rooms in the undergraduate village|غرف الدراسة في قرية طلاب اللقب الأول|Учебные комнаты в студенческой деревне|Salles d’étude du village étudiant
כל שעה|Any time|أي ساعة|Любое время|Toute heure
מלא|Full|ممتلئ|Занято|Complet
{0}, פנוי {1}-{2}|{0}, free {1}-{2}|{0}، شاغر {1}-{2}|{0}, свободно {1}-{2}|{0}, libre {1}-{2}
אין שעות פנויות|No free hours|لا توجد ساعات شاغرة|Свободных часов нет|Aucune heure libre
משעה|From|من الساعة|С|De
עד שעה|Until|حتى الساعة|До|À
הימים הבאים|Next days|الأيام التالية|Следующие дни|Jours suivants
חזרה להיום|Back to today|العودة إلى اليوم|К сегодняшнему дню|Retour à aujourd’hui
אין כאן חדרים להזמנה ביום הזה.|There are no rooms to book here on this day.|لا توجد هنا غرف للحجز في هذا اليوم.|В этот день здесь нет комнат для бронирования.|Aucune salle à réserver ici ce jour-là.
לא הצלחתי לקרוא את החדרים מ-BookMe.|Could not read the rooms from BookMe.|تعذّرت قراءة الغرف من BookMe.|Не удалось получить комнаты из BookMe.|Impossible de lire les salles depuis BookMe.
פנוי|Free|شاغر|Свободно|Libre
תפוס|Taken|محجوز|Занято|Occupé
לאתר הפקולטה|Faculty website|موقع الكلية|Сайт факультета|Site de la faculté
לאתר הפקולטה: {0}|Faculty website: {0}|موقع الكلية: {0}|Сайт факультета: {0}|Site de la faculté : {0}
שעות שעברו|Past hours|ساعات مضت|Прошедшие часы|Heures passées
מביא את החדרים מ-BookMe...|Getting the rooms from BookMe...|يتم جلب الغرف من BookMe...|Получаю комнаты из BookMe...|Récupération des salles depuis BookMe...
מתחברים פעם אחת ל-BookMe|Sign in to BookMe once|تسجيل الدخول إلى BookMe مرة واحدة|Один раз войдите в BookMe|Une seule connexion à BookMe
ייפתח חלון קטן של BookMe עם ההתחברות של הטכניון, והוא ייסגר לבד. אחר כך מחפשים, מזמינים ומבטלים כאן.|A small BookMe window opens with the Technion sign-in and closes by itself. After that you search, book and cancel here.|ستُفتح نافذة صغيرة لـ BookMe مع تسجيل دخول التخنيون وتُغلق وحدها. بعد ذلك تبحث وتحجز وتلغي هنا.|Откроется небольшое окно BookMe со входом Техниона и закроется само. После этого искать, бронировать и отменять можно здесь.|Une petite fenêtre BookMe s’ouvre avec la connexion du Technion et se ferme seule. Ensuite, on cherche, réserve et annule ici.
ההזמנות שלי|My bookings|حجوزاتي|Мои брони|Mes réservations
אין לך הזמנות קרובות.|You have no upcoming bookings.|لا توجد لديك حجوزات قريبة.|Ближайших броней нет.|Aucune réservation à venir.
איך לחפש|How to look|طريقة البحث|Способ поиска|Mode de recherche
חיפוש זמן פנוי|Find a free time|البحث عن وقت شاغر|Поиск свободного времени|Trouver un créneau
לוח לפי מקום|Schedule by place|الجدول حسب المكان|Расписание по местам|Planning par lieu
באיזו שעה|At what time|في أي ساعة|Во сколько|À quelle heure
לכמה זמן|For how long|لأي مدة|На сколько|Pour combien de temps
כמה אנשים|How many people|عدد الأشخاص|Сколько человек|Combien de personnes
לא משנה|Any|لا يهم|Неважно|Peu importe
שעה|1 hour|ساعة|1 час|1 heure
שעה וחצי|1.5 hours|ساعة ونصف|1,5 часа|1 h 30
שעתיים|2 hours|ساعتان|2 часа|2 heures
3 שעות|3 hours|3 ساعات|3 часа|3 heures
4 שעות|4 hours|4 ساعات|4 часа|4 heures
לא נמצא חדר פנוי. אפשר לנסות שעה אחרת, זמן קצר יותר או יום אחר.|No free room was found. Try another hour, a shorter time or another day.|لم تُعثر على غرفة شاغرة. جرّب ساعة أخرى أو مدة أقصر أو يومًا آخر.|Свободных комнат не найдено. Попробуйте другое время, меньшую длительность или другой день.|Aucune salle libre. Essayez une autre heure, une durée plus courte ou un autre jour.
אין כרגע חדרים שאפשר להזמין מהחשבון שלך.|There are no rooms your account can book right now.|لا توجد حاليًا غرف يمكن حجزها من حسابك.|Сейчас нет комнат, доступных для брони с вашей учётной записи.|Aucune salle n’est réservable avec votre compte pour le moment.
כותרת ההזמנה|Booking title|عنوان الحجز|Название брони|Titre de la réservation
אישור והזמנה|Confirm and book|تأكيد وحجز|Подтвердить и забронировать|Confirmer et réserver
שולח ל-BookMe...|Sending to BookMe...|يتم الإرسال إلى BookMe...|Отправляю в BookMe...|Envoi à BookMe...
החדר הוזמן.|The room is booked.|تم حجز الغرفة.|Комната забронирована.|La salle est réservée.
הבקשה נשלחה, וההזמנה מחכה לאישור.|The request was sent, and the booking awaits approval.|أُرسل الطلب، والحجز بانتظار الموافقة.|Запрос отправлен, бронь ожидает одобрения.|La demande est envoyée et la réservation attend une approbation.
BookMe לא אישר את ההזמנה:|BookMe did not accept the booking:|لم يقبل BookMe الحجز:|BookMe не принял бронь:|BookMe n’a pas accepté la réservation :
לא הצלחתי להכין את הבקשה מול BookMe, ולא נשלח כלום. אפשר לנסות שוב.|The request could not be prepared with BookMe, and nothing was sent. You can try again.|تعذّر تجهيز الطلب مع BookMe، ولم يُرسل شيء. يمكن المحاولة مجددًا.|Не удалось подготовить запрос в BookMe, ничего не отправлено. Можно попробовать снова.|La demande n’a pas pu être préparée avec BookMe et rien n’a été envoyé. Vous pouvez réessayer.
BookMe לא ענה אם הבקשה התקבלה. הרשימה "ההזמנות שלי" מראה מה באמת הוזמן.|BookMe did not say whether the request was accepted. The list "My bookings" shows what is really booked.|لم يُجب BookMe إن كان الطلب قد قُبل. قائمة "حجوزاتي" تُظهر ما حُجز فعلًا.|BookMe не ответил, принят ли запрос. Список «Мои брони» показывает, что действительно забронировано.|BookMe n’a pas dit si la demande est acceptée. La liste « Mes réservations » montre ce qui est vraiment réservé.
ביטול ההזמנה|Cancel the booking|إلغاء الحجز|Отменить бронь|Annuler la réservation
ביטול ההזמנה של {0}|Cancel the booking of {0}|إلغاء حجز {0}|Отменить бронь: {0}|Annuler la réservation de {0}
לבטל את ההזמנה?|Cancel this booking?|إلغاء هذا الحجز؟|Отменить эту бронь?|Annuler cette réservation ?
כן, לבטל|Yes, cancel it|نعم، إلغاء|Да, отменить|Oui, annuler
להשאיר|Keep it|الإبقاء عليه|Оставить|La garder
מבטל...|Cancelling...|يتم الإلغاء...|Отменяю...|Annulation...
ההזמנה בוטלה.|The booking was cancelled.|أُلغي الحجز.|Бронь отменена.|La réservation est annulée.
BookMe לא ביטל את ההזמנה:|BookMe did not cancel the booking:|لم يُلغِ BookMe الحجز:|BookMe не отменил бронь:|BookMe n’a pas annulé la réservation :
הגעתי לחדר|I am in the room|وصلت إلى الغرفة|Я в комнате|Je suis dans la salle
נרשם שהגעת לחדר.|Your arrival was recorded.|سُجّل وصولك إلى الغرفة.|Ваш приход отмечен.|Votre arrivée est enregistrée.
BookMe לא רשם את ההגעה:|BookMe did not record the arrival:|لم يسجّل BookMe الوصول:|BookMe не отметил приход:|BookMe n’a pas enregistré l’arrivée :
פתיחת BookMe|Open BookMe|فتح BookMe|Открыть BookMe|Ouvrir BookMe
`;
  const HEBREW = /[א-ת]/, order = ['he', 'en', 'ar', 'ru', 'fr'];
  let lang = 'he', exact = new Map(), shapes = [], kept = new Map();

  function use(next) {
    lang = LANGS[next] ? next : 'he';
    exact = new Map(); shapes = []; kept = new Map();
    const at = order.indexOf(lang);
    if (!at) return;
    for (const line of WORDS.trim().split('\n')) {
      const words = line.split('|'), he = words[0], to = words[at];
      if (!he.includes('{0}')) { exact.set(he, to); continue; }
      // A number of things is a number, so that a name such as "תדפיס קורסים" is left whole.
      const counted = /^\{0\} (?:קורסים|הזמנות|תוצאות|נק"ז|בלימודים|ממוצעים|מקומות|בקשות)|^(?:רכב|מספר|קבוצה|חורף|אביב|קיץ|מתוך|נדרש:) \{0\}$/.test(he);
      const parts = he.split(/\{\d\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      shapes.push({ size: parts.join('').length, to, re: new RegExp(`^${parts.reduce((all, x, i) => `${all}${counted && i === 1 ? '([+\\d][^א-ת]*?)' : '(.+?)'}${x}`)}$`, 's') });
    }
    shapes.sort((a, b) => b.size - a.size); // the most exact first
  }

  // A sentence that is not listed may be several that are: lines, sentences, or a list.
  const CUTS = [[/\n/, '\n'], ['\0', ' '], [/, /, ', '], [/ \+ /, ' + '], [/: /, ': ']];
  const piece = (x) => (x.length > 1 ? t(x) : x); // a letter is a day only when it stands alone
  function phrase(text) {
    if (exact.has(text)) return exact.get(text);
    // Where two lines fit, the one whose holes are all known wins over the one that is only longer.
    const fits = shapes.map(({ re, to }) => ({ m: re.exec(text), to })).filter((x) => x.m);
    const known = ({ m }) => m.slice(1).every((x) => !HEBREW.test(x) || exact.has(x));
    const best = fits.find(known) || fits[0];
    if (best) {
      const { m, to } = best;
      return to.replace(/\{(\d)\}/g, (_, i) => piece(m[Number(i) + 1]));
    }
    for (const [cut, glue] of CUTS) {
      const parts = (cut === '\0' ? text.replace(/([.?!]) /g, '$1\0') : text).split(cut); // \0: after a sentence
      if (parts.length < 2) continue;
      const now = parts.map(piece);
      if (now.some((x, i) => x !== parts[i])) return now.join(glue);
    }
    return text;
  }
  function t(text) {
    if (lang === 'he' || !HEBREW.test(text)) return text;
    if (!kept.has(text)) {
      const [, before, body, after] = /^(\s*)(.*?)(\s*)$/s.exec(text), now = phrase(body);
      kept.set(text, (/^[,،.]/.test(now) && !/^[,.]/.test(body) ? '' : before) + now + after);
    }
    return kept.get(text);
  }

  // Everything that enters the interface passes here before it is painted. The Hebrew is remembered
  // beside what is shown, so changing the language needs no redraw and loses nothing that was typed.
  const NAMES = ['aria-label', 'title', 'placeholder', 'label'], texts = new WeakMap(), names = new WeakMap();
  function text(node) {
    const was = texts.get(node), he = was && was.now === node.data ? was.he : node.data, now = t(he);
    if (now !== node.data || was) texts.set(node, { he, now });
    if (now !== node.data) node.data = now;
  }
  function name(el, key) {
    const value = el.getAttribute(key);
    if (value === null) return;
    const all = names.get(el) || {}, was = all[key], he = was && was.now === value ? was.he : value, now = t(he);
    if (now !== value || was) names.set(el, { ...all, [key]: { he, now } });
    if (now !== value) el.setAttribute(key, now);
  }
  function walk(node) {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1 && node.nodeType !== 11) return;
    if (node.localName === 'option' && node.lang) return; // a language is offered by its own name
    if (node.nodeType === 1) for (const key of NAMES) name(node, key);
    for (const child of node.childNodes) walk(child);
  }
  function watch(root) {
    walk(root);
    new MutationObserver((list) => {
      if (lang === 'he') return;
      for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') text(m.target);
        else name(m.target, m.attributeName);
      }
    }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NAMES });
  }

  return { LANGS, use, t, walk, watch, lang: () => lang, locale: () => LANGS[lang][1], dir: () => (lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr') };
})();

// Reads the portal's own page: sign-in state and the log-off control.
// Exposes globalThis.SuperSapScan.
(() => {
  const CLICKABLE = 'a, button, [role=tab], [role=menuitem], [role=link], [role=button], [onclick]';
  const LOGOFF = /^(log ?off|log ?out|sign ?out|התנתק(ות)?|יציאה( מהמערכת)?|ניתוק)$/i;

  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const visible = (el) => {
    if (!el.getClientRects().length) return false;
    const s = el.ownerDocument.defaultView.getComputedStyle(el);
    return s.visibility !== 'hidden' && s.opacity !== '0';
  };

  function documents(doc = document, out = []) {
    out.push(doc);
    for (const f of doc.querySelectorAll('iframe, frame')) {
      try {
        if (f.contentDocument?.body) documents(f.contentDocument, out);
      } catch { /* cross-origin frame */ }
    }
    return out;
  }

  function* texts(doc) {
    const walker = doc.createTreeWalker(doc.body || doc, 4 /* SHOW_TEXT */);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.data.trim() && !/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION)$/.test(n.parentElement?.tagName)) yield n;
    }
  }

  function scan() {
    let logoff = null;
    let login = false;
    let content = false;
    for (const doc of documents()) {
      if ([...doc.querySelectorAll('input[type=password]')].some(visible)) login = true;
      const check = (text, el) => {
        if (!logoff && text.length <= 40 && LOGOFF.test(text) && visible(el)) logoff = el.closest(CLICKABLE) || el;
      };
      for (const n of texts(doc)) { content = true; check(clean(n.data), n.parentElement); }
      for (const el of doc.querySelectorAll('[title], [aria-label], input[type=button], input[type=submit]')) {
        check(clean(el.getAttribute('aria-label') || el.title || el.value), el);
      }
    }
    return {
      logoff, login,
      // Signed in = no password field, plus a log-off control or the portal path.
      signedIn: !login && content && (!!logoff || location.pathname.startsWith('/irj/')),
      // SAP screens opened in their own tab get the button, not the full overlay.
      app: !login && /^\/(ovv|sap)\//.test(location.pathname),
    };
  }

  globalThis.SuperSapScan = { scan };
})();

// Reads from the SAP services behind the student's own screens, called from the
// portal's origin with the session the student is already signed in to.
// Everything here may be repeated and cached. Calls that change something in SAP
// belong in actions.js, including those that SAP exposes as a plain GET.
// Exposes globalThis.SuperSapApi.
(() => {
  const ODATA = '/sap/opu/odata/';
  const CATALOG = 'sap/Z_CM_EV_CDIR_DATA_SRV/';
  const BOOKING = 'sap/z_cm_mb_module_booking_srv/';
  const USER = 'nvias/cdir_user_srv/';
  const REQUESTS = 'sap/PIQ_REQUEST_SRV/';
  const LAUNCHPAD = '/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html?sap-client=700&sap-language=HE';
  const HEADERS = { 'Accept-Language': 'he', 'X-Requested-With': 'X', DataServiceVersion: '2.0', MaxDataServiceVersion: '2.0' };
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
  const LIVE = 60e3; // registrations and free places change: keep them for a minute only
  const cache = new Map();

  const query = (params) => Object.entries({ 'sap-client': '700', 'sap-language': 'HE', ...params })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

  async function plain(base, path) {
    const r = await fetch(ODATA + base + path, { headers: { ...HEADERS, Accept: 'application/json' } });
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    return r.json();
  }

  // SAP's own pages send their reads inside a $batch request.
  async function batch(base, path) {
    const id = 'batch_supersap';
    const body = [`--${id}`, 'Content-Type: application/http', 'Content-Transfer-Encoding: binary', '',
      `GET ${path} HTTP/1.1`, 'Accept: application/json', 'Accept-Language: he', 'DataServiceVersion: 2.0',
      'MaxDataServiceVersion: 2.0', '', '', `--${id}--`, ''].join('\r\n');
    const r = await fetch(`${ODATA}${base}$batch?sap-client=700`, {
      method: 'POST', body, headers: { ...HEADERS, Accept: 'multipart/mixed', 'Content-Type': `multipart/mixed;boundary=${id}` },
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const text = await r.text();
    return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  }

  // Right after sign-in the portal may not have a session with the SAP back end yet.
  // Loading the launchpad out of sight, as the portal's Campus tab does, creates it.
  // Once is usually enough. When it came too early, before the sign-in was complete, it is done again later.
  let waking, woke = 0;
  const wake = () => (waking && Date.now() - woke < 25e3 ? waking : ((woke = Date.now()), waking = new Promise((done) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;border:0';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.src = LAUNCHPAD;
    const finish = () => { frame.remove(); done(); };
    frame.addEventListener('load', () => setTimeout(finish, 2500));
    setTimeout(finish, 15e3);
    document.documentElement.append(frame);
  })));

  function get(path, base = CATALOG, ttl = Infinity) {
    const key = base + path;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < ttl) return hit.load;
    const load = plain(base, path).catch(() => batch(base, path))
      .catch(() => wake().then(() => plain(base, path)))
      .then((j) => {
        if (!Array.isArray(j?.d?.results)) throw new Error('unexpected answer');
        return j.d.results;
      });
    cache.set(key, { at: Date.now(), load });
    load.catch(() => { if (cache.get(key)?.load === load) cache.delete(key); }); // let the user retry
    return load;
  }

  // A single entity, always fresh. 403 and 404 are answers about the entity, not a missing session.
  const one = async (path, base) => (await plain(base, path).catch((e) => { if (e.status === 403 || e.status === 404) throw e; }).then((j) => j || wake().then(() => plain(base, path)))).d;
  const forget = () => { for (const key of cache.keys()) if (!key.startsWith(CATALOG)) cache.delete(key); };

  const date = (s) => new Date(Number(/\d+/.exec(s || '')?.[0] || 0));
  // SAP writes a moment as "20270321235959" in some answers and as /Date(..)/ in others. null when there is none.
  function moment(s) {
    const [, y, m, d, hh, mm] = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)\d\d(?:\.|$)/.exec(s || '') || [];
    if (y) return Number(y) ? new Date(y, m - 1, d, hh, mm) : null;
    const t = Number(/^\/Date\((\d+)/.exec(s || '')?.[1]), u = new Date(t);
    return t ? new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()) : null;
  }
  const points = (s) => Number.parseFloat(s) || 0;
  const list = (x) => x?.results || [];
  // SAP gives the same two courses for reserve duty, without saying so.
  const title = (s) => (s || '').replace(/\s+/g, ' ').trim().replace(/^פעילות חברתית [12]$/, '$& (או מילואים)');

  function semesterName(year, session) {
    const y = Number(year);
    return { 200: `חורף ${y}-${String(y + 1).slice(2)}`, 201: `אביב ${y + 1}`, 202: `קיץ ${y + 1}` }[session];
  }

  // Every semester SAP has published, oldest first.
  async function semesters() {
    const rows = await get(`SemesterSet?${query({ $select: 'PiqYear,PiqSession,Begda,Endda' })}`);
    const all = rows.map((r) => ({ year: String(Number(r.PiqYear)), session: String(Number(r.PiqSession)), begin: date(r.Begda), end: date(r.Endda) }))
      .filter((s) => semesterName(s.year, s.session))
      .map((s) => ({ ...s, id: `${s.year}-${s.session}`, name: semesterName(s.year, s.session) }))
      .sort((a, b) => a.id.localeCompare(b.id));
    if (!all.length) throw new Error('no semesters');
    const now = Date.now();
    let current = all.findIndex((s) => s.end.getTime() + 864e5 > now);
    if (current < 0) current = all.length - 1;
    return { list: all, current: all[current].id };
  }

  async function courses(sem) {
    const rows = await get(`SmObjectSet?${query({
      $skip: 0, $top: 10000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,Name,Points,OrgText',
    })}`);
    return rows.map((r) => ({
      id: r.Otjid.replace(/^SM/, ''), name: title(r.Name), points: points(r.Points), faculty: r.OrgText || '',
    }));
  }

  const people = (x) => list(x).map((p) => [(p.Title || '').trim() === '-' ? '' : p.Title, p.FirstName, p.LastName]
    .map((s) => (s || '').trim()).filter(Boolean).join(' ')).filter(Boolean);

  // "יום ראשון 14:30-16:30, יום שלישי 10:30-11:30" -> meetings
  function times(summary) {
    const text = (summary || '').replace(/[\u0591-\u05C7]/g, '').replace(/יוצא מן הכלל:.*/, '');
    return [...text.matchAll(/יום (\S+?) (\d\d:\d\d)\s*-\s*(\d\d:\d\d)/g)].map(([, d, from, to]) => ({
      day: DAYS.findIndex((name) => name === d || (d.length > 2 && name.startsWith(d))), from, to,
    })).filter((t) => t.day >= 0 && t.from < t.to);
  }

  async function groups(sem, id) {
    const rows = await get(`SmObjectSet(Otjid='SM${id}',Peryr='${sem.year}',Perid='${sem.session}',ZzCgOtjid='',ZzPoVersion='',ZzScOtjid='')/SeObjectSet?${query({
      $select: ['Otjid', 'ZzSeSeqnr', 'Name', ...['Otjid', 'CategoryText', 'Name', 'RoomText', 'ScheduleSummary',
        'Persons/Title', 'Persons/FirstName', 'Persons/LastName'].map((f) => `EObjectSet/${f}`)].join(),
      $expand: 'EObjectSet,EObjectSet/Persons',
    })}`, CATALOG, 10 * LIVE); // groups appear and change when a registration opens
    return rows.map((g) => ({
      group: String(Number(g.ZzSeSeqnr)), key: (g.Otjid || '').replace(/^SE/, ''),
      events: list(g.EObjectSet).map((e) => ({
        type: e.CategoryText || e.Name || '', room: e.RoomText || '', staff: people(e.Persons),
        times: times(e.ScheduleSummary), text: e.ScheduleSummary || '',
      })),
    })).sort((a, b) => a.group - b.group);
  }

  const examRows = async (sem, id) => list((await get(`SmObjectSet?${query({
      $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}' and Otjid eq 'SM${id}'`, $select: 'Otjid,Exams', $expand: 'Exams',
  })}`, CATALOG, 10 * LIVE))[0]?.Exams);
  const clock = (t) => { const [, h, m] = /PT(\d+)H(\d+)M/.exec(t || '') || []; return h ? `${h}:${m}` : ''; };
  const hours = (r) => { const from = clock(r.ExamBegTime), to = clock(r.ExamEndTime); return from && from !== to ? { from, to } : null; };
  // The exams of a course one by one, to compare with those of another. Hours only when SAP published them.
  async function examTimes(sem, id) {
    const rows = (await examRows(sem, id)).filter((r) => !r.ZzExamOfferParentGuid && Number(r.ExamDate?.match(/\d+/)?.[0]) && /^(FI|FB|M)/.test(r.CategoryCode));
    return rows.map((r) => ({ name: { FI: 'מועד א', FB: 'מועד ב' }[r.CategoryCode] || r.Category || 'בוחן', day: date(r.ExamDate).toISOString().slice(0, 10), time: hours(r) }))
      .filter((x, i, all) => all.findIndex((y) => y.name === x.name && y.day === x.day && y.time?.from === x.time?.from) === i);
  }
  async function exams(sem, id) {
    const rows = await examRows(sem, id);
    const day = (code) => [...new Set(rows.filter((e) => e.CategoryCode === code && e.ExamDate)
      .map((e) => date(e.ExamDate).toLocaleDateString('he-IL', { timeZone: 'UTC' })))].join(', ');
    const mid = new Map(rows.filter((e) => /^M/.test(e.CategoryCode)).map((e) => [e.CategoryCode, e.Category]));
    const own = rows.filter((e) => !e.ZzExamOfferParentGuid).map((e) => ({ name: { FI: 'מועד א', FB: 'מועד ב' }[e.CategoryCode] || e.Category, ...signup(e) })).filter((e) => e.to);
    return { a: day('FI'), b: day('FB'), mid: [...mid].sort().map(([code, name]) => ({ name, day: day(code) })), signup: own.filter((x, i) => own.findIndex((y) => y.name === x.name) === i) };
  }
  // The days in which SAP lets students sign up for an exam. null when it does not ask for that.
  function signup(r) {
    const from = r.ZzOnlineRegPossible && moment(r.RegisDateStart), to = r.ZzOnlineRegPossible && moment(r.RegisDateEnd);
    if (!from || !to) return null;
    to.setHours(23, 59);
    return { from, to };
  }

  // ---- what the catalogue tells about a course, besides its hours ----
  // SAP fills the name of the language only when its code is asked for too. A course without one is in Hebrew.
  const HEBREW = 'עברית';
  async function details(sem, id) {
    const [r] = await get(`SmObjectSet?${query({
      $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}' and Otjid eq 'SM${id}'`,
      $select: 'Otjid,StudyContentDescription,ZzSemesterNote,ModuleChoicesDescription,ZzSmLanguage,ZzSmLanguageText,SmPrereq,Responsible', $expand: 'SmPrereq,Responsible',
    })}`, CATALOG, 10 * LIVE);
    if (!r) throw new Error('no course');
    const text = (s) => (s || '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    return { syllabus: text(r.StudyContentDescription), semesterNote: text(r.ZzSemesterNote), note: text(r.ModuleChoicesDescription), language: text(r.ZzSmLanguageText) || HEBREW,
      staff: [...new Set(people(r.Responsible))], needs: prerequisites(list(r.SmPrereq)) };
  }

  // The language of every course of the semester, as a function of its number.
  async function languages(sem) {
    const rows = await get(`SmObjectSet?${query({ $skip: 0, $top: 10000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,ZzSmLanguage,ZzSmLanguageText' })}`);
    const all = new Map(rows.map((r) => [r.Otjid.replace(/^SM/, ''), title(r.ZzSmLanguageText)]));
    return (id) => all.get(id) || HEBREW;
  }

  // SAP writes the prerequisites as rows: a bracket, a course and an operator, each of which may be missing.
  // Returns the ways to meet them, each a list of courses. [] when nothing is required, null when it is not understood.
  function prerequisites(rows) {
    const tokens = [...rows].sort((a, b) => String(a.LineNumber).localeCompare(String(b.LineNumber))).flatMap((r) => {
      const brackets = [...(r.Bracket || '').trim()], op = (r.Operator || '').trim().toUpperCase();
      return [...brackets.filter((b) => b === '('), Number(r.ModuleId) ? { id: r.ModuleId, name: title(r.ModuleName) } : '', ...brackets.filter((b) => b === ')'), op].filter(Boolean);
    });
    if (!tokens.length) return [];
    let at = 0;
    const cross = (a, b) => { const all = a.flatMap((x) => b.map((y) => [...x, ...y.filter((c) => !x.some((d) => d.id === c.id))])); if (all.length > 200) throw new Error('too many'); return all; };
    const any = () => { let ways = all(); while (tokens[at] === 'OR') { at++; ways = [...ways, ...all()]; } return ways; };
    const all = () => { let ways = part(); while (tokens[at] === 'AND') { at++; ways = cross(ways, part()); } return ways; };
    const part = () => {
      const t = tokens[at++];
      if (t?.id) return [[t]];
      if (t !== '(') throw new Error('unexpected');
      const ways = any();
      if (tokens[at++] !== ')') throw new Error('unexpected');
      return ways;
    };
    try { const ways = any(); return at === tokens.length ? ways : null; } catch { return null; }
  }

  // Every course the student took or takes, in any programme, with the grade and how it ended.
  async function results() {
    const rows = await get(`CourseResultSet?${query({})}`, USER, LIVE);
    return rows.filter((r) => Number(r.CourseID)).map((r) => {
      const year = String(Number(r.AcadYearID) || ''), session = String(Number(r.SessionID) || ''), mark = (r.Results || '').trim();
      return { id: r.CourseID, name: title(r.CourseName), points: points(r.AttemptedCredits) || points(r.Credits), code: r.StatusCode, status: bare(r.Status),
        mark: { P: 'עבר', F: 'נכשל' }[mark] || mark, sem: `${year}-${session}`, semester: semesterName(year, session) || '' };
    });
  }

  // The prerequisites the student still misses, as the shortest ways to complete them. A course that is studied
  // now counts only for later semesters. [] when nothing is missing, or when SAP already accepted the course.
  // null when SAP's rows were not understood.
  async function missing(sem, id) {
    const [{ needs }, taken] = await Promise.all([details(sem, id), results()]);
    if (taken.some((c) => c.id === id && /^0[12]$/.test(c.code))) return [];
    if (!needs?.length) return needs;
    const have = new Set(taken.filter((c) => c.code === '02' || (c.code === '01' && c.sem < sem.id)).map((c) => c.id));
    const left = needs.map((way) => way.filter((c) => !have.has(c.id)));
    if (left.some((way) => !way.length)) return [];
    const inside = (a, b) => a.every((c) => b.some((d) => d.id === c.id));
    return left.filter((way, i) => !left.some((other, j) => i !== j && inside(other, way) && (other.length < way.length || j < i))).sort((a, b) => a.length - b.length);
  }

  // What students call the buildings. SAP's names are long, and some are cut in the middle.
  const BUILDINGS = {
    '001': 'בורוביץ', '003': 'הנדסת חומרים', '004': 'פישבך', '006': 'הנדסת מזון וביוטכנולוגיה', '007': 'הנדסה חקלאית', '008': 'הנדסה אווירונאוטית', '009': 'קופר',
    '010': "צ'רצ'יל", '014': 'אולמן', '015': 'שרמן (מרכז לחינוך)', '018': 'ליידי דייוס (אווירונאוטיקה)', '019': 'בלומפילד', '020': 'רבין', '021': 'שרמן', '022': 'אמדו', '023': 'מאייר',
    '024': 'אמדו', '027': 'רפפורט', '030': 'ליידי דייוס (מכונות)', '031': 'מידן', '032': 'טאוב (הומניסטים)', '033': 'הנדסה ביו-רפואית', '034': 'ביולוגיה', '036': 'סגו', '037': 'נאמן',
    '067': 'ננו-אלקטרוניקה', '069': 'טאוב', '070': 'קנדה', '073': 'אמרסון', '087': 'דן קאהן', '090': 'הנדסת קרקע', 101: 'קרסו', 102: 'אולמן (מרכז נגישות)',
  };
  // Every room with the name of its building: '014-0704' -> 'אולמן', room 704.
  async function rooms(sem) {
    const rows = await get(`GObjectSet?${query({ $top: 5000, $filter: `Peryr eq '${sem.year}' and Perid eq '${sem.session}'`, $select: 'Otjid,Short,Building' })}`);
    return new Map(rows.filter((r) => r.Building?.trim() && /^\d+-./.test(r.Short)).map((r) => [r.Short, {
      building: BUILDINGS[r.Short.split('-')[0]] || r.Building.replace(/\s+/g, ' ').trim().replace(/^בניי?ן (עש )?/, ''), room: r.Short.replace(/^\d+-0*(?=.)/, ''),
    }]));
  }

  // The student's coming exams, midterms included, with the room SAP assigned. An exam is a
  // row without a parent; its rooms are the rows under it, and only a row with a booking
  // status is this student's. Exams SAP has not put on the student's list yet are taken
  // from the catalogue, without a room.
  async function myExams(semesters) {
    const [rows, ...booked] = await Promise.all([get(`ZCM_MB_C_ST_EXAMDATA?${query({})}`, BOOKING, LIVE), ...semesters.map(async (s) => (await registered(s)).filter((c) => c.active).map((c) => ({ ...c, sem: s })))]);
    const mine = booked.flat();
    const known = new Set(rows.map((r) => r.Otjid));
    const extra = (await Promise.all(mine.map((c) => examRows(c.sem, c.id).then((x) => x.map((r) => ({ ...r, SMObjid: c.id })), () => [])))).flat().filter((r) => !known.has(r.Otjid));
    const at = (d, time) => new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), ...time.split(':').map(Number));
    return [...rows, ...extra].filter((r) => !r.ZzExamOfferParentGuid && Number(r.ExamDate?.match(/\d+/)?.[0])).map((r) => {
      const rooms = rows.filter((x) => r.ZzExamOfferGuid && x.ZzExamOfferParentGuid === r.ZzExamOfferGuid && x.RoomName && x.ExamBookingStatus);
      const time = (rooms[0] && hours(rooms[0])) || hours(r);
      const day = date(r.ExamDate);
      return {
        id: r.Otjid, course: r.SMObjid, name: mine.find((c) => c.id === r.SMObjid)?.name || title(r.ZzSmName || r.Name), kind: r.Category, time,
        day: at(day, '00:00'), end: at(day, time?.to || '23:59'), rooms: rooms.map((x) => ({ name: x.RoomName, extra: x.ZzExclusiveExtraTimeSt === 'X' })),
        signup: r.ExamBookingStatus !== 'D' ? signup(r) : null,
      };
    }).filter((x, i, all) => x.end > Date.now() && all.findIndex((y) => y.id === x.id) === i).sort((a, b) => a.day - b.day || (a.time?.from || '').localeCompare(b.time?.from || ''));
  }

  // Final-grade averages by semester, newest first.
  async function grades(id) {
    const { data, error } = await chrome.runtime.sendMessage({ type: 'supersap:grades', id });
    if (error) throw new Error('grades');
    const season = { '01': 200, '02': 201, '03': 202 };
    return Object.keys(data).filter((k) => /^\d{6}$/.test(k)).sort().reverse().flatMap((k) => {
      const kind = ['Finals', 'Final_A', 'Exam_A'].find((c) => Number.parseFloat(data[k][c]?.average));
      if (!kind) return [];
      return [{
        semester: semesterName(k.slice(0, 4), season[k.slice(4)]) || k, average: Number.parseFloat(data[k][kind].average),
        staff: (data[k].Staff || []).filter((p) => /מרצה/.test(p.title) && !/מתרגל/.test(p.title)).slice(0, 2).map((p) => p.name).join(' / '),
        kind: { Finals: '', Final_A: 'סופי מועד א', Exam_A: 'מבחן מועד א' }[kind],
      }];
    });
  }

  // ---- the student's own data ----
  const bare = (s) => (s || '').replace(/[\u0591-\u05C7]/g, '').trim();
  const inSemester = (sem, year = 'AcadYear', session = 'AcadSession') => `${year} eq '${sem.year}' and ${session} eq '${sem.session}'`;

  // "המקצועות שלי": every booking of the semester with its status and booked group.
  async function registered(sem) {
    const day = sem.begin.toISOString().slice(0, 10).replaceAll('-', '');
    const rows = await get(`ZCM_MB_C_RequestModuleStudent('${day}')/Set?${query({
      $filter: inSemester(sem), $expand: 'to_RequestEVPackStudent',
    })}`, BOOKING, LIVE);
    return rows.map((r) => {
      const packs = list(r.to_RequestEVPackStudent);
      const status = bare(r.StatusText);
      const pack = packs.find((p) => p.SEBookingStatus === '02') || packs[0];
      return {
        id: r.SMObjid, name: title(r.ModuleName), points: points(r.CreditOpt), status,
        active: !/בוטל|ביטול|נדחה|נמחק|הוסר|ללא הצלחה/.test(status),
        reason: bare(r.CancelReason) || bare(r.CancelReasonFreeText), at: moment(r.BookDate),
        key: pack?.SEObjid || '', request: r.RequestId, groupRequest: pack?.EventReqId || '',
      };
    });
  }

  // Free places per group, by the same capacity and count SAP's screen shows.
  async function places(sem, id) {
    const rows = await get(`ZCM_MB_C_EVPackOffered?${query({ $filter: `${inSemester(sem)} and SMObjid eq '${id}'` })}`, BOOKING, LIVE);
    return new Map(rows.map((r) => {
      const total = Number(r.EventPackageCapacity) || 0;
      return [r.SEObjid, { total, free: Math.max(0, total - (Number(r.TotalBookingsCount) || 0)), waiting: Number(r.TotalWaitlistBookingsCount) || 0 }];
    }));
  }

  // "פריטים שנבחרו": courses pinned in SAP's catalogue.
  async function pinned(sem) {
    const rows = await get(`MerklistSet?${query({})}`, USER, LIVE);
    const mine = rows.filter((r) => r.Peryr === sem.year && r.Perid === sem.session && /^\d{8}$/.test(r.SmObjid) && Number(r.SmObjid));
    // A course can be pinned more than once, for example with and without a group.
    const ref = (r) => /MerklistSet\(.*\)$/.exec(r.__metadata?.uri || '')?.[0];
    return [...new Map(mine.map((r) => [r.SmObjid, { id: r.SmObjid, name: title(r.SmTxt), points: points(r.Cpopt), refs: mine.filter((x) => x.SmObjid === r.SmObjid).map(ref).filter(Boolean) }])).values()];
  }

  async function windows() {
    const rows = await get(`ZCM_MB_C_BookingWindowST?${query({})}`, BOOKING, LIVE);
    return rows.map((r) => ({ sem: `${Number(r.Peryr)}-${Number(r.Perid)}`, name: r.BookingPeriodText, from: date(r.StartDateTime), to: date(r.EndDateTime) }))
      .sort((a, b) => a.from - b.from);
  }

  async function requests() {
    // Without this filter the service answers with an empty list.
    const rows = await get(`RequestSet?${query({ $filter: "AppId eq '1'" })}`, REQUESTS, LIVE);
    return rows.map((r) => ({
      id: r.FormSubmId, name: r.ContextDesc || r.Field06, status: bare(r.StatusDesc), code: r.Status, detail: [r.Field05, r.Field01].filter(Boolean).join(', '),
      at: new Date(r.Field03), context: r.ContextId, form: r.FormId, missing: Number(r.DocumentCount) || 0,
      ref: `RequestSet(AppId='${r.AppId}',ContextId='${r.ContextId}',DecisionId='${r.DecisionId}',FormSubmId='${r.FormSubmId}')`,
    })).sort((a, b) => b.at - a.at);
  }

  // One request with its documents and with what SAP lets the student do about it.
  async function request(row) {
    const d = await one(`${row.ref}?${query({ $expand: 'AllowedActionSet,GenDocSet,RequiredDocSet,GeneralSet' })}`, REQUESTS);
    const general = list(d.GeneralSet)[0] || d.GeneralSet || {};
    return {
      note: general.Note_Text || general.Reason || '',
      actions: list(d.AllowedActionSet).filter((a) => a.Allowed).map((a) => ({ code: a.Action, name: a.ActionDesc })),
      documents: list(d.GenDocSet).filter((x) => x.ContextId).map((x) => ({ name: x.DocumentName, url: sameOrigin(x.__metadata?.media_src) })).filter((x) => x.url),
      required: list(d.RequiredDocSet).filter((x) => x.ContextId).map((x) => ({
        id: x.QuestionId, name: x.QuestionText, file: x.FileName, number: x.FileNumber, type: x.DocType, fileType: x.FileType, version: x.DocVer, url: x.FileNumber ? sameOrigin(x.__metadata?.media_src) : '',
        status: x.Status, must: !!x.MandatoryInd, note: x.Note || x.StatusReason || '', decision: x.DecisionId,
      })),
    };
  }

  // Everything the student ever took in the current programme. SAP says how much was
  // earned, but not how much each section of the plan requires.
  async function credits() {
    const [rows, programmes] = await Promise.all([get(`CourseResultSet?${query({})}`, USER, LIVE), get(`ProgramOfStudySet?${query({})}`, USER, LIVE)]);
    const mine = rows.filter((r) => programmes.some((p) => p.ProgramOfStudyID === r.ProgramOfStudyID));
    const taken = (code, field) => mine.filter((r) => Number(r.CourseID) && r.StatusCode === code)
      .map((r) => ({ id: r.CourseID, name: title(r.CourseName), points: points(r[field]) })).filter((c) => c.points);
    // The code of the programme, as the Technion's catalogue prints it. With more than one
    // programme the credits are counted together, so no single requirement fits.
    const { list: all, current } = await semesters();
    const s = all.find((x) => x.id === current);
    const known = await Promise.all(programmes.map((p) => one(`ScObjectSet(Otjid='SC${p.ProgramOfStudyID}',Peryr='${s.year}',Perid='${s.session}')?${query({})}`, CATALOG).catch(() => null)));
    const own = programmes.length === 1 ? known[0] : null;
    return { done: taken('02', 'Credits'), now: taken('01', 'AttemptedCredits'), tracks: [...new Set(known.map((x) => (x?.Name || '').trim()).filter(Boolean))], programme: own ? { code: own.Short, name: own.Name, degree: own.ZzQualifications } : null,
      faculties: [...new Set(known.map((x) => globalThis.SuperSapApi.facultyOf(x?.Short)).filter(Boolean))] };
  }

  // ---- screens that the student may add (campus.js) ----
  // One entity from a service that the firewall may close to a plain request.
  async function single(path, base) {
    const j = await plain(base, path).catch(() => batch(base, path)).catch(() => wake().then(() => plain(base, path)));
    if (!j?.d) throw new Error('unexpected answer');
    return j.d;
  }
  const files = (x) => list(x).map((d) => ({ name: (d.FileName || d.DocTypeText || d.ComponentText || '').trim(), kind: (d.DocTypeText || '').trim(), status: bare(d.StatusT), url: d.FileName ? sameOrigin(d.__metadata?.media_src) : '' })).filter((d) => d.name);

  // What the student was charged, by semester. SAP keeps it under the yearly registration requests.
  async function fees() {
    const rows = await get(`RequestSet?${query({ $filter: "AppId eq '1'", $expand: 'FeeSet' })}`, REQUESTS, LIVE);
    const money = (s) => { const n = Number.parseFloat(String(s).replace(/^(.*)-$/, '-$1')) || 0; return Math.abs(n) < 0.005 ? 0 : n; };
    return rows.filter((r) => list(r.FeeSet).length && !/בוטל|נדח/.test(bare(r.StatusDesc))).map((r) => {
      const [, year, season] = /^(\d{4})-(\S+)$/.exec((r.Field01 || '').trim()) || [];
      const items = list(r.FeeSet).map((f) => {
        const [, from, to, rest] = /^\*?\s*(\d\d\.\d\d\.\d{4})-(\d\d\.\d\d\.\d{4})-(.+)$/.exec((f.FeeTypeText || '').trim()) || [];
        return { name: (rest || f.FeeTypeText || '').replace(/^\*/, '').trim(), range: from ? `${from}-${to}` : '', amount: money(f.Amount), pending: money(f.PendingAmt), currency: f.Currency || 'ILS', status: bare(f.StatusText), due: moment(f.DueDate) };
      });
      const sum = (key) => Math.round(items.reduce((n, x) => n + x[key], 0) * 100) / 100;
      return { id: r.FormSubmId, at: (Number(year) || 0) * 10 + ['חורף', 'אביב', 'קיץ'].indexOf(season), name: semesterName(year, { 'חורף': 200, 'אביב': 201, 'קיץ': 202 }[season]) || r.Field01 || r.ContextDesc, programme: r.Field05 || '',
        items: items.sort((a, b) => (b.due || 0) - (a.due || 0)), total: sum('amount'), pending: sum('pending'), currency: items[0].currency };
    }).sort((a, b) => b.at - a.at);
  }

  // "הפרטים שלי"
  const DETAILS = 'sap/PIQ_STUDENT_PERSONAL_DETAILS_SRV/';
  const validId = (x) => /^\d{9}$/.test(x) && [...x].reduce((n, d, i) => { const v = d * (i % 2 + 1); return n + (v > 9 ? v - 9 : v); }, 0) % 10 === 0; // the check digit
  async function personal() {
    const [me, home] = await Promise.all([single(`HeaderDetailsSet(StudentObjid='')?${query({})}`, DETAILS),
      single(`AddressListSet(guid'00000000-0000-0000-0000-000000000000')?${query({ $expand: 'AddressListSet' })}`, DETAILS).catch(() => null)]);
    // An identity number, if SAP sends one: by the name of the field, and by the check digit.
    const identity = Object.entries(me).filter(([key, x]) => !/student/i.test(key) && /ident|national|id_?num|id_?no|zehut|taz/i.test(key) && typeof x === 'string').map(([, x]) => x.trim()).find(validId) || '';
    const phone = (code, number) => [(code || '').trim(), (number || '').trim()].filter(Boolean).join(' ');
    return {
      identity, name: title(me.Name), number: (me.StudentNumber || '').replace(/^0+/, ''), faculty: title(me.Faculty), advisor: title(me.Advisor), mail: (me.UniversityEmail || '').trim(), ownMail: (me.PrimaryEmail || '').trim(),
      mobile: phone('', me.MobNumber), phone: phone('', me.TelNumber), addressesFailed: !home,
      addresses: list(home?.AddressListSet).map((a) => ({ kind: title(a.MappedTypeText || a.Addresstypetext), text: title(a.AddressDescription) || [[a.Street, a.HouseNo].filter(Boolean).join(' '), a.City, a.PostlCod1].map(title).filter(Boolean).join(', '),
        country: title(a.CountryName), phone: phone('', a.MobileNo || a.Telephone || a.TelNo) })),
    };
  }

  // "בדיקת גמר תואר": SAP's own check of the degree, one per programme.
  const AUDIT = 'sap/ZCM_PM_STUDENT_DEGREE_AUDIT_SRV/';
  async function audit() {
    const rows = await get(`StudySet?${query({})}`, AUDIT, LIVE);
    return Promise.all(rows.map(async (r) => ({
      name: title(r.ScName), degree: title(r.CqName), achieved: points(r.CpAchieved), needed: points(r.CpNeeded), average: points(r.Gpa), status: bare(r.RunstatusText),
      rules: (await get(`StudySet('${encodeURIComponent(r.CsObjid)}')/Requirements?${query({})}`, AUDIT, LIVE)).map((x) => ({ name: title(x.Title), about: title(x.Description), result: bare(x.ResultText) || bare(x.RcStext) })).filter((x) => x.name || x.about),
    })));
  }

  // "גמר לימודים"
  const GRADUATION = 'sap/Z_CM_GD_MY_GRAD_DEC_SRV/';
  const graduation = async () => (await get(`GraduationSet?${query({ $expand: 'GraduationRuleSet,GraduationDocumentSet' })}`, GRADUATION, LIVE)).map((r) => ({
    name: title(r.GraduationScText), status: bare(r.GraduationStatusText), at: moment(r.GraduationChangedAt) || moment(r.GraduationCreatedAt), confirm: [true, 'X', 'true'].includes(r.GraduationConfirmNeeded),
    rules: list(r.GraduationRuleSet).map((x) => ({ name: title(x.GraduationRuleLabel), value: title(String(x.GraduationRuleValue ?? '')), ok: [true, 'X', 'true'].includes(x.GraduationRuleIsValid) })).filter((x) => x.name),
    documents: files(r.GraduationDocumentSet),
  }));

  // "התזה שלי"
  const THESIS = 'sap/Z_CM_CI_STUDENT_THESIS_SRV/';
  const thesis = async () => (await get(`ThesisProcessSet?${query({ $expand: 'ProposalDocumentSet,ThesisDocumentSet' })}`, THESIS, LIVE)).map((r) => {
    const stage = (hebrew, english, kind, language, status, due, sent, documents) => ({ title: title(hebrew) || title(english), other: title(hebrew) && title(english), kind: title(kind), language: title(language), status: bare(status), due: moment(due), sent: moment(sent), documents: files(documents) });
    return { name: title(r.Shortname || r.Name), status: bare(r.SyStemStatusName),
      proposal: stage(r.ProposalTitleHebrew, r.ProposalTitleEnglish, r.ProposalType, r.ProposalLanguage, r.ProposalStatus, r.ProposalDueDate, r.ProposalSubmDate, r.ProposalDocumentSet),
      thesis: stage(r.ThesisTitleHebrew, r.ThesisTitleEnglish, r.ThesisType, r.ThesisLanguage, r.ThesisStatusText, r.ThesisDueDate, r.ThesisSubmissionDate, r.ThesisDocumentSet) };
  });

  // "גיליון השעות שלי": the hours of a month, in every job that has a sheet of its own.
  const HOURS = 'sap/HCMFAB_TIMESHEET_MAINT_SRV/', STAFF = 'sap/HCMFAB_COMMON_SRV/';
  const ENTRY = { 10: 'טיוטה', 20: 'ממתין לאישור', 30: 'אושר', 40: 'נדחה' }; // the codes of SAP's timesheet
  async function timesheet(year, month) {
    const day = (d) => `datetime'${d.toISOString().slice(0, 10)}T00:00:00'`, first = new Date(Date.UTC(year, month, 1)), last = new Date(Date.UTC(year, month + 1, 0));
    const jobs = await get(`ConcurrentEmploymentSet?${query({ $filter: "ApplicationId eq 'MYTIMESHEET'" })}`, STAFF, LIVE);
    const all = await Promise.all(jobs.map(async (job) => {
      const sheets = await get(`MultipleProfilesSet?${query({ $filter: `Pernr eq '${job.EmployeeId}'` })}`, HOURS, LIVE);
      return Promise.all(sheets.map(async (p) => {
        const days = await get(`WorkCalendarCollection?${query({ $expand: 'TimeEntries', $filter: `StartDate eq ${day(first)} and EndDate eq ${day(last)} and Pernr eq '${job.EmployeeId}' and ProfileId eq '${p.ProfileId}'` })}`, HOURS, LIVE);
        const time = (t) => { const [, hh, mm] = /^(\d\d):?(\d\d)/.exec(t || '') || []; return hh && Number(hh + mm) ? `${hh}:${mm}` : ''; };
        const entries = days.flatMap((d) => list(d.TimeEntries).map((e) => {
          const x = e.TimeEntryDataFields || {}, [, y, m, dd] = /^(\d{4})(\d\d)(\d\d)$/.exec(d.CaleDate || '') || [];
          return { at: y ? new Date(y, m - 1, dd) : null, hours: points(x.CATSHOURS), from: time(x.BEGUZ), to: time(x.ENDUZ), text: title(e.AssignmentName || x.LTXA1), status: ENTRY[Number(e.Status || x.STATUS)] || '', reason: title(e.RejReasondesc) };
        })).filter((e) => e.at && (e.hours || e.from)).sort((a, b) => a.at - b.at || a.from.localeCompare(b.from));
        return { name: title(p.ProfileDescription), entries, total: entries.filter((e) => e.status !== 'נדחה').reduce((n, e) => n + e.hours, 0) };
      }));
    }));
    return all.flat();
  }
  const approvals = async () => (await get(`ApprovalListSet?${query({})}`, 'sap/HCMFAB_APR_TIMESHEET_SRV/', LIVE)).map((r) => ({ name: title(r.EmployeeName), job: title(r.EmployeePosition), entries: Number(r.NoOfEntries) || 0 }));

  // Requests to change what counts for the degree: 'add' courses, or 'substitute' one for another.
  const DEGREE = { add: 'sap/Z_CM_SU_MODULE_ADD_SRV/', substitute: 'sap/Z_CM_SU_MODULE_SUB_SRV/' };
  async function degreeRequests(kind) {
    if (kind === 'add') {
      return (await get(`ConsiderationRequestSet?${query({ $expand: 'to_Modules,ConsiderationDocumentSet' })}`, DEGREE.add, LIVE)).map((r) => ({
        id: r.ConsReqId, name: title(r.ConsReqScText), status: bare(r.ConsReqStatusText), at: moment(String(r.ConsReqCreatedAt || '')), comment: (r.ConsReqComment || '').trim(), documents: files(r.ConsiderationDocumentSet),
        items: list(r.to_Modules).map((m) => ({ to: [title(m.ConsReqModuleText)], from: [], status: bare(m.ConsReqModuleStatusText), reason: bare(m.ConsReqModuleStatusReasont) || bare(m.ConsReqModuleRejectReason) })),
      })).sort((a, b) => (b.at || 0) - (a.at || 0));
    }
    return (await get(`SubstitutionRequestSet?${query({ $expand: 'to_Items/to_Substitutions,SubstitutionDocumentSet' })}`, DEGREE.substitute, LIVE)).map((r) => ({
      id: r.SubReqId, name: title(r.SubReqScText), status: bare(r.SubReqStatusText), at: moment(String(r.SubReqCreatedAt || '')), comment: (r.SubReqComment || '').trim(), documents: files(r.SubstitutionDocumentSet),
      items: list(r.to_Items).map((m) => ({ from: [...new Set(list(m.to_Substitutions).map((x) => title(x.SubReqModuleFromText)).filter(Boolean))], to: [...new Set(list(m.to_Substitutions).map((x) => title(x.SubReqModuleToText)).filter(Boolean))],
        status: bare(m.SubReqItemStatusText), reason: bare(m.SubReqItemStatusReasonT) || bare(m.SubReqItemReasonFreeText) })),
    })).sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  const degreeProgrammes = async (kind) => (await get(`SCSet?${query({ $expand: 'DocType' })}`, DEGREE[kind], LIVE)).map((r) => ({ key: r.ScObjid, name: title(r.ScText), file: list(r.DocType).some((d) => d.Doctype === 'Z9L' && d.Mandatory) }));
  const degreeCourses = async (kind, text) => (await get(`SMSet?${query({ $top: 12, $filter: `substringof('${text.toUpperCase().replaceAll("'", "''")}',SmSearch)` })}`, DEGREE[kind], LIVE)).map((r) => ({ key: r.SmOtjid, id: r.SmOtjid.replace(/^SM/, ''), name: title(r.SmName) }));

  // The student's first and last name, from the service every SAP home screen starts with.
  async function studentName(language = 'HE') {
    const r = await fetch(`/sap/bc/ui2/start_up?sap-client=700&sap-language=${language}`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const { firstName: first, lastName: last, fullName } = await r.json();
    return title(first && last ? `${first} ${last}` : fullName || first || '');
  }

  // SAP builds these links itself, sometimes with an internal host name.
  function sameOrigin(url) {
    const at = (url || '').indexOf(ODATA);
    return at < 0 ? '' : url.slice(at);
  }

  // "הלימודים שלי": the study plan as SAP arranges it. Returns, per course and plan
  // version, the sections it is listed in. A course outside the plan is simply absent.
  async function plan(sem) {
    const children = (parent) => get(`TreeOnUserDemandSet?${query({
      $filter: `${parent ? `ParentOtjid eq '${parent}' and ` : ''}Peryr eq '${sem.year}' and Perid eq '${sem.session}'`,
    })}`, USER);
    const out = {};
    // Several requests at a time: a plan has around fifty sections.
    let level = (await children('')).map((n) => ({ id: n.Otjid, open: n.HasChildren, version: n.Otjid, path: [] }));
    const seen = new Set();
    for (let depth = 0; level.length && depth < 7; depth++) {
      const next = [];
      const queue = level.filter((n) => n.open && !seen.has(n.version + n.id + n.path));
      queue.forEach((n) => seen.add(n.version + n.id + n.path));
      await Promise.all(Array.from({ length: 6 }, async () => {
        for (let n = queue.shift(); n; n = queue.shift()) {
          for (const c of await children(n.id)) {
            const name = c.Stext.replace(/\s+/g, ' ').trim();
            if (c.Otype === 'SM') {
              if (n.path.length) ((out[c.Objid] ||= {})[n.version] ||= []).push(n.path.join(' / '));
            } else next.push({ id: c.Otjid, open: c.HasChildren, version: n.version, path: [...n.path, name] });
          }
        }
      }));
      level = next;
    }
    return out;
  }

  // The sections of a course's entry in plan(), one per version. Empty when SAP does not list it.
  function kinds(entry = {}) {
    return [...new Set(Object.values(entry).map((sections) => {
      // Deeper names such as "בחירה בחובה" describe a specialisation, not the course.
      // The list of Hebrew courses says nothing about credits: the language is shown by itself.
      const heads = sections.map((s) => s.split(' / ').filter((x) => !/^(מבנה|בחירה כלל טכניונית)$/.test(x))[0] || s).filter((x) => !/^רשימת קורסי עברית$/.test(x));
      const known = [['חובה', /^(מקצועות|קורסי) חובה/], ['אנגלית', /אנגלית/], ['ספורט', /ספורט/], ['מל"ג', /מל["״]ג/], ['בחירה פקולטית', /בחירה ב|התמחות/]];
      return known.find(([, re]) => heads.some((h) => re.test(h)))?.[0] || heads[0];
    }))].filter(Boolean);
  }
  // Short name for the entry. '' when SAP does not list the course.
  function kind(entry) {
    const names = kinds(entry);
    // SAP lists every version of the plan without saying which one is the student's.
    return names.length > 1 ? 'תלוי בגרסת התוכנית' : names[0] || '';
  }

  // The tiles on the student's own SAP home screen: [{ name, url }]
  async function tiles() {
    const d = await one(`PageSets('%2FUI2%2FFiori2LaunchpadHome')?${query({ $expand: 'AssignedPages/PageChipInstances/Chip', $format: 'json' })}`, 'UI2/PAGE_BUILDER_PERS/');
    const parse = (s) => { try { return JSON.parse(s || '{}'); } catch { return {}; } };
    const found = list(d.AssignedPages).flatMap((p) => list(p.PageChipInstances)).map((c) => {
      const tile = { ...parse(parse(c.Chip?.configuration).tileConfiguration), ...parse(parse(c.configuration).tileConfiguration) };
      return { name: (tile.display_title_text || c.title || c.Chip?.title || '').trim(), url: (tile.navigation_target_url || '').replace(/^#/, `${LAUNCHPAD}#`) };
    });
    return found.filter((t) => t.name && t.url);
  }

  globalThis.SuperSapApi = { DAYS, LAUNCHPAD, tiles, semesters, courses, groups, exams, examTimes, myExams, rooms, grades, languages, registered, places, pinned, windows, requests, request, credits, details, prerequisites, results, missing, fees, personal, validId, audit, graduation, thesis, timesheet, approvals, degreeRequests, degreeProgrammes, degreeCourses, studentName, plan, kind, kinds,
    internal: { ODATA, BOOKING, USER, REQUESTS, DEGREE, HEADERS, query, get, one, wake, forget, list, date } };
})();

// How many credits each study programme requires, from the Technion's undergraduate
// catalogues (SOURCES). A student may finish by the catalogue of the year they started in or
// by any later one (regulation 1.1.9), so the newest is the default and the student may choose. SAP shows the same programme code but not the amounts.
// Only programmes whose sections are stated plainly and add up to the stated total are
// listed; in the others the student writes the numbers.
(() => {
  const NEW = 'תשפ"ז', OLD = 'תשפ"ו';
  const SOURCES = {
    [NEW]: 'https://ugportal.technion.ac.il/wp-content/uploads/2026/10/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%96-2026.2027.pdf',
    [OLD]: 'https://ugportal.technion.ac.il/wp-content/uploads/2025/11/catalog2025-26.pdf',
  };
  // code: [total, compulsory, faculty electives]. The rest are credits outside the faculty.
  const FOUR_YEARS = { 'מל"ג': 6, 'ספורט': 2, 'בחירה חופשית': 4 }; // 12
  const THREE_YEARS = { 'מל"ג': 6, 'ספורט': 2, 'בחירה חופשית': 2 }; // 10
  const four = {
    '001101-1-000': [156.5, 114.5, 30], '004004-1-000': [157.5, 106, 39.5], '004414-1-000': [162, 125, 25], '004114-1-000': [159.5, 106.5, 41],
    '004141-1-000': [178, 136, 30], '005005-1-000': [158, 116.5, 29.5], '009216-1-000': [155, 108, 35], '009009-1-000': [155, 103, 40],
    '009118-1-000': [155, 107.5, 35.5], '011142-1-000': [159, 126, 21], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5],
    '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30],
  };
  const three = {
    '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '010119-1-000': [124, 82, 32],
    '011087-1-000': [124, 98, 16], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17], '013043-1-000': [124, 94, 20], '013135-1-000': [124, 97, 17],
  };

  // What 2026-27 changed; all the rest is the same in both. null: its sections (121) do not add
  // up to its total (124) there, so 2025-26 is used.
  const changed = {
    '009216-1-000': [155, 108.5, 34.5], '009009-1-000': [155, 106, 37], '009118-1-000': [155, 106, 37], '023023-1-000': [155, 91.5, 51.5],
    '031131-1-000': [160, 124.5, 23.5], '031286-1-000': [179.5, 140, 27.5], '012124-1-000': [124, 98.5, 15.5], '013135-1-000': [124, 98.5, 15.5],
    '010089-1-000': null,
    '009217-1-000': [169, 127, 30], '010187-1-000': [169, 127, 30], '010019-1-000': [157, 118, 27], // new
  };

  // Before 2025-26. A programme is missing from a year when its numbers are a range there, do not
  // add up, or could not be matched to the code with certainty. Until 2020-21 sport (2 credits)
  // was counted inside the compulsory ones. Here it is taken out, as in the later years.
  // Electrical engineering with physics (004141) states a range: a student with the shorter fields
  // course takes 1.5 more electives in physics. The numbers here are those of the longer course.
  const older = {
    'תשפ"ה': { '004141-1-000': [178, 136, 30], '004004-1-000': [157.5, 104, 41.5], '004114-1-000': [159.5, 106.5, 41], '005005-1-000': [158, 116.5, 29.5], '009009-1-000': [155, 102.5, 40.5], '009118-1-000': [155, 111, 32], '009216-1-000': [155, 108.5, 34.5],
      '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '010119-1-000': [124, 82, 32], '011087-1-000': [124, 98, 16], '011142-1-000': [159, 126, 21], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17],
      '013043-1-000': [124, 96, 18], '013135-1-000': [124, 97, 17], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30] },
    'תשפ"ד': { '004141-1-000': [178, 133.5, 32.5], '004004-1-000': [157.5, 104, 41.5], '004114-1-000': [159.5, 106.5, 41], '005005-1-000': [158, 116.5, 29.5], '009009-1-000': [155, 102.5, 40.5], '009118-1-000': [155, 111, 32], '009216-1-000': [155, 108.5, 34.5],
      '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '010119-1-000': [124, 82, 32], '011087-1-000': [124, 98, 16], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17],
      '013043-1-000': [124, 96, 18], '013135-1-000': [124, 97, 17], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30] },
    'תשפ"ג': { '004141-1-000': [180, 137, 31], '004004-1-000': [159.5, 107.5, 40], '004114-1-000': [159.5, 106, 41.5], '005005-1-000': [156, 114.5, 29.5], '009009-1-000': [155, 102, 41], '009118-1-000': [155, 110.5, 32.5], '009216-1-000': [155, 108.5, 34.5],
      '010040-1-000': [120.5, 73.5, 37], '010088-1-000': [124, 98, 16], '010089-1-000': [124, 94, 20], '011087-1-000': [124, 98, 16], '012042-1-000': [124, 94.5, 19.5], '012124-1-000': [124, 97, 17],
      '013043-1-000': [124, 93, 21], '013135-1-000': [124, 97, 17], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 124, 24], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 118, 30] },
    'תשפ"ב': { '004141-1-000': [179.5, 136.5, 31], '004004-1-000': [159, 107, 40], '004114-1-000': [159, 105.5, 41.5], '005005-1-000': [156, 114.5, 29.5], '009009-1-000': [155, 99, 44], '009118-1-000': [155, 110.5, 32.5], '009216-1-000': [155, 114, 29],
      '010040-1-000': [120.5, 73.5, 37], '010089-1-000': [124, 92.5, 21.5], '012042-1-000': [124, 94, 20], '012124-1-000': [124, 97, 17], '013043-1-000': [124, 93, 21], '013135-1-000': [124, 97, 17],
      '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 129, 19], '031286-1-000': [179.5, 141, 26.5], '033033-1-000': [160, 121, 27] },
    'תשפ"א': { '004141-1-000': [179.5, 136.5, 31], '004004-1-000': [159, 107, 40], '004114-1-000': [159, 105.5, 41.5], '005005-1-000': [156, 114.5, 29.5], '009009-1-000': [155, 99, 44], '009118-1-000': [155, 110.5, 32.5], '009216-1-000': [155, 114, 29],
      '010040-1-000': [120.5, 73.5, 37], '010089-1-000': [124, 92.5, 21.5], '012042-1-000': [124, 94, 20], '012124-1-000': [124, 97, 17], '013043-1-000': [124, 93, 21], '013135-1-000': [124, 97, 17],
      '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5], '031131-1-000': [160, 129, 19], '031286-1-000': [179.5, 141, 26.5] },
    'תש"ף': { '010040-1-000': [120.5, 73.5, 37], '010089-1-000': [124, 92.5, 21.5], '013043-1-000': [124, 93, 21], '023023-1-000': [155, 87, 56], '023115-1-000': [159.5, 109, 38.5] },
  };
  const OLD_SITE = 'https://ugportal.net.technion.ac.il/files/';
  Object.assign(SOURCES, {
    'תשפ"ה': 'https://meeng.technion.ac.il/wp-content/uploads/2025/04/mechanichal-engineering-2024-2025-full.pdf',
    'תשפ"ד': 'https://ugportal.technion.ac.il/wp-content/uploads/2024/02/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%93-%D7%99%D7%A0%D7%95%D7%90%D7%A8-28-2023.2024.pdf', // opens from Israel only
    'תשפ"ג': `${OLD_SITE}2022/11/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%B4%D7%92.pdf`,
    'תשפ"ב': `${OLD_SITE}2021/12/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%91-%D7%9E%D7%A2%D7%95%D7%93%D7%9B%D7%9F-18.11.2021-1.pdf`,
    'תשפ"א': 'https://architecture.technion.ac.il/wp-content/uploads/sites/41/2020/12/%D7%A7%D7%98%D7%9C%D7%95%D7%92-%D7%9C%D7%99%D7%9E%D7%95%D7%93%D7%99%D7%9D-%D7%AA%D7%A9%D7%A4%D7%90-2021.pdf',
    'תש"ף': { '010': `${OLD_SITE}2019/11/10-Mathematics-2020.pdf`, '013': `${OLD_SITE}2019/10/13-Biology-2020.pdf`, '023': 'https://www.cs.technion.ac.il/he/undergraduate/programs/catalogs/cs_catalog_2019_2020.pdf' }, // by faculty
  });

  // year: the catalogue the student chose. years: all those that state this programme, newest first.
  SuperSapApi.required = ({ code, name, degree } = {}, year) => {
    // Two programmes share this code. Only the double degree also names physics.
    const old = code === '004141-1-000' && !/פי[זס]יקה/.test(degree || '') ? [162, 124.5, 25.5] : four[code] || three[code];
    const rows = { [NEW]: code in changed ? changed[code] : old, [OLD]: old };
    // Materials with chemistry and materials with physics look alike: SAP has to name it.
    const unsure = (code === '031286-1-000' && !/כימי/.test(`${name} ${degree}`)) || (code === '004141-1-000' && old !== four[code]);
    if (!unsure) for (const [y, list] of Object.entries(older)) rows[y] = list[code];
    const years = Object.keys(rows).filter((y) => rows[y]);
    if (!years.length) return null;
    if (!years.includes(year)) year = years[0];
    const [total, must, electives] = rows[year], source = SOURCES[year];
    return { year, years, source: typeof source === 'string' ? source : source[code.slice(0, 3)], needs: { total, 'חובה': must, 'בחירה פקולטית': electives, ...(three[code] ? THREE_YEARS : FOUR_YEARS) } };
  };

  // The number of the faculty, as the catalogue numbers its chapters, opens the programme's code.
  const FACULTIES = { '001': 'הנדסה אזרחית וסביבתית', '003': 'הנדסת מכונות', '004': 'הנדסת חשמל ומחשבים', '005': 'הנדסה כימית', '006': 'הנדסת ביוטכנולוגיה ומזון', '008': 'הנדסת אווירונוטיקה וחלל', '009': 'מדעי הנתונים וההחלטות',
    '010': 'מתמטיקה', '011': 'פיזיקה', '012': 'כימיה', '013': 'ביולוגיה', '020': 'ארכיטקטורה ובינוי ערים', '021': 'חינוך למדע וטכנולוגיה', '023': 'מדעי המחשב', '027': 'רפואה', '031': 'מדע והנדסה של חומרים', '033': 'הנדסה ביו-רפואית' };
  SuperSapApi.facultyOf = (code) => FACULTIES[/^(\d{3})\d{3}-/.exec(code || '')?.[1]] || '';
  // The site of each faculty, from the Technion's own list (www.technion.ac.il/en/all-faculties, December 2026), and
  // after a space where its Hebrew first page is, on the sites that open in English.
  const SITES = { '001': 'cee', '003': 'meeng', '004': 'ece ?lang=he', '005': 'chemeng', '006': 'biotech', '008': 'aerospace he/', '009': 'dds he/', '010': 'math', '011': 'phys he/', '012': 'chemistry', '013': 'biology',
    '020': 'architecture he/', '021': 'edu', '023': 'www.cs he/', '027': 'md %D7%91%D7%99%D7%AA/', '031': 'materials he/', '033': 'bme' };
  SuperSapApi.facultySite = (name) => { const [number] = Object.entries(FACULTIES).find(([, x]) => x === name) || []; if (!number) return ''; const [site, hebrew = ''] = SITES[number].split(' '); return `https://${site}.technion.ac.il/${hebrew}`; };
})();

// The calls that change something in SAP, taken from the source of SAP's own screens.
// Rules for this file:
//  - each function is called only after the student confirmed that exact action;
//  - nothing is retried, because a lost answer does not mean the action failed;
//  - SAP's own refusal is passed on word for word.
// Adds to globalThis.SuperSapApi: register, cancel, switchGroup, pin, unpin,
// requestTypes, openForm, options, submitForm, upload, uploadMissing, sendMissing,
// decide, guests, carTypes, invite, fileDegree.
(() => {
  const { ODATA, BOOKING, USER, REQUESTS, DEGREE, HEADERS, query, get, one, forget, list, date } = SuperSapApi.internal;
  const FORMS = 'sap/GFD_CONFIG_SRV/';
  const GUESTS = 'sap/ZPM_CAR_VISITORS_SRV/';

  // `sap` marks a refusal by SAP; without it we do not know whether the action went through.
  const refusal = (text) => Object.assign(new Error(text || 'SAP דחה את הפעולה בלי הסבר.'), { sap: true });
  // Header text arrives as single bytes when SAP does not escape its Hebrew.
  const header = (text) => (/[\x80-\xff]/.test(text) && !/[^\0-\xff]/.test(text) ? new TextDecoder().decode(Uint8Array.from(text, (c) => c.charCodeAt(0))) : text);
  const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };

  async function token(base) {
    const r = await fetch(`${ODATA}${base}?sap-client=700`, { headers: { ...HEADERS, Accept: 'application/json', 'X-CSRF-Token': 'Fetch' } });
    const value = r.headers.get('x-csrf-token');
    if (!r.ok || !value) throw refusal('SAP לא אישר לשלוח פעולות כרגע. אפשר לרענן את הפורטל ולנסות שוב. לא נשלח דבר.');
    return value;
  }

  async function send(method, base, path, { body, headers = {}, csrf = method !== 'GET' } = {}) {
    if (csrf) headers = { ...headers, 'X-CSRF-Token': await token(base) };
    if (body && !(body instanceof Blob)) { body = JSON.stringify(body); headers = { 'Content-Type': 'application/json', ...headers }; }
    let r, text;
    try {
      r = await fetch(ODATA + base + path, { method, body, cache: 'no-store', headers: { ...HEADERS, Accept: 'application/json', ...headers } });
      text = await r.text();
    } catch {
      throw new Error('לא התקבלה תשובה מ-SAP. ייתכן שהפעולה בוצעה, לכן כדאי לבדוק את המצב לפני ניסיון נוסף.');
    } finally { forget(); }
    // The Technion's firewall answers with a page of its own, marked as a success.
    if (/Request Rejected/i.test(text)) throw refusal('חומת האש של הטכניון חסמה את הפעולה, והיא לא הגיעה ל-SAP. לא השתנה דבר.');
    const json = parse(text);
    if (!r.ok) throw refusal(json?.error?.message?.value);
    if (/text\/html/.test(r.headers.get('content-type'))) throw new Error('התקבל דף במקום תשובה מ-SAP. ייתכן שהחיבור פג, לכן כדאי לרענן ולבדוק את המצב לפני ניסיון נוסף.');
    // SAP reports refusals of bookings in a header of a successful answer.
    const message = parse(header(r.headers.get('sap-message') || ''));
    const all = message ? [message, ...(message.details || [])] : [];
    const failed = all.filter((m) => m.severity === 'error').map((m) => m.message);
    if (failed.length) throw refusal([...new Set(failed)].join('\n'));
    const d = json?.d || {};
    if (d.ErrorType === 'E') throw refusal(d.ErrorMsg || d.ErrorMessage);
    return { d, text, warning: [...new Set(all.filter((m) => m.severity === 'warning').map((m) => m.message))].join('\n') };
  }

  const quoted = (o) => query(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : v.raw])));
  const raw = (text) => ({ raw: text });
  const guid = (id) => {
    if (!/^[0-9a-f-]{32,36}$/i.test(id || '')) throw refusal('חסר מזהה של הרישום ב-SAP. אפשר לרענן ולנסות שוב. לא נשלח דבר.');
    return `guid'${id}'`;
  };

  // ---- course registration ----
  async function student(sem) {
    const rows = await get(`ZCM_MB_C_STUDENT_REGISTRATION?${query({ $filter: `AcadYear eq '${sem.year}' and AcadSession eq '${sem.session}'` })}`, BOOKING, 0);
    // SAP's screen asks which programme to register in. Never guess it.
    const programmes = [...new Map(rows.map((r) => [r.SCObjid, r])).values()];
    if (!programmes.length) throw refusal('לפי SAP אין לך תוכנית לימודים פעילה בסמסטר הזה, ולכן אי אפשר להירשם. לא נשלח דבר.');
    if (programmes.length > 1) throw refusal('יש לך יותר מתוכנית לימודים אחת, והרישום דורש לבחור ביניהן. SuperSap עוד לא תומך בזה. לא נשלח דבר.');
    return { st_id: programmes[0].STObjid, sc_id: programmes[0].SCObjid.trim().replace(/^SC/, '') };
  }

  // The same rule check SAP runs before a registration. Returns a warning to confirm, or ''.
  async function checkRegister(sem, id) {
    const who = await student(sem);
    const { d } = await send('GET', BOOKING, `CheckRequestWarningRules?${quoted({ sm_id: id, peryr: sem.year, perid: sem.session, ...who })}`);
    const rule = d.CheckRequestWarningRules || d.results?.[0] || d;
    if (rule.Rule_Result === 'E') throw refusal(rule.Messages);
    return rule.Rule_Result === 'W' ? rule.Messages : '';
  }

  async function register(sem, id, key) {
    const who = await student(sem);
    const now = raw(`datetime'${new Date().toISOString().slice(0, 19)}'`);
    const { warning } = await send('GET', BOOKING, `CreateBookingRequest?${quoted({
      ...who, sm_id: id, se_id: key, peryr: sem.year, perid: sem.session, reason_id: '', start_date: now, end_date: now,
      hospital_code: '', department_code: '', sel_as_el: raw('false'), non_aff_hospital: '', duration: '', clinical_round: '',
    })}`);
    return warning;
  }

  const cancel = async (request) => (await send('GET', BOOKING, `CancelModuleBookingStudent?${quoted({ request_id: raw(guid(request)) })}`)).warning;

  async function switchGroup(groupRequest, key) {
    const path = `ZCM_MB_C_EVENT_T(${guid(groupRequest)})`;
    const now = await one(`${path}?${query({})}`, BOOKING);
    const etag = now.__metadata?.etag;
    return (await send('POST', BOOKING, `${path}?sap-client=700`, { body: { smoffer_otjid: `SE${key}` }, headers: { 'X-HTTP-Method': 'MERGE', ...(etag ? { 'If-Match': etag } : {}) } })).warning;
  }

  // ---- "פריטים שנבחרו" ----
  const pin = (sem, id) => send('POST', USER, 'MerklistSet?sap-client=700', { body: { Peryr: sem.year, Perid: sem.session, SmOtjid: `SM${id}`, EOtjid: '0', CeOtjid: '0', CeOfferno: '' } });
  // The Technion's firewall blocks DELETE requests. SAP's own page wraps them in a $batch, and so do we.
  async function remove(base, refs) {
    const part = (ref) => ['--change', 'Content-Type: application/http', 'Content-Transfer-Encoding: binary', '', `DELETE ${ref}?sap-client=700 HTTP/1.1`, 'Accept: application/json', 'Accept-Language: he', '', ''];
    const body = ['--batch', 'Content-Type: multipart/mixed; boundary=change', '', ...refs.flatMap(part), '--change--', '', '--batch--', ''].join('\r\n');
    const { text } = await send('POST', base, '$batch?sap-client=700', { body: new Blob([body]), headers: { Accept: 'multipart/mixed', 'Content-Type': 'multipart/mixed; boundary=batch' } });
    const answers = [...text.matchAll(/HTTP\/1\.1 (\d{3})/g)].map((m) => Number(m[1]));
    if (answers.some((status) => status >= 400)) throw refusal(parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))?.error?.message?.value);
    if (!answers.length) throw new Error('SAP לא אישר את הפעולה. כדאי לבדוק את המצב לפני ניסיון נוסף.');
  }
  async function unpin(sem, id) {
    const find = async () => { forget(); return (await SuperSapApi.pinned(sem)).find((p) => p.id === id)?.refs || []; };
    const refs = await find();
    if (refs.length) await remove(USER, refs);
    if ((await find()).length) throw refusal('SAP קיבל את הבקשה, אבל הקורס עדיין נעוץ.');
  }

  // ---- requests: SAP describes each form as data, so it can be drawn here ----
  async function requestTypes() {
    const rows = await get(`ReqConfigSet?${query({ $filter: "AppId eq '01'" })}`, REQUESTS);
    return rows.filter((r) => r.CreateOptionInd === 'X').map((r) => ({ context: r.ContextId, name: r.ContextDesc.trim(), files: r.AttachmentRequired === 'X', period: r.IntermedPageRequired === 'X' }))
      .sort((a, b) => a.name.localeCompare(b.name, 'he'));
  }
  const periods = async (context) => (await get(`AcademicPeriodSet?${query({ $filter: `ContextId eq '${context}'` })}`, REQUESTS))
    .map((p) => ({ key: p.YearSession, name: p.YearSessionText.replaceAll('|', ' ').replace(/\s+/g, ' ') }));

  // Reading a form is a POST in SAP, but nothing is filed by it, so a lost answer is harmless.
  const reading = (load) => load.catch((e) => { throw e.sap ? e : refusal('SAP לא ענה כשפתחתי את הטופס. לא הוגש דבר, ואפשר לנסות שוב.'); });
  const submission = (body) => send('POST', FORMS, 'GFD_FormSubmissionCollection?sap-client=700&sap-language=HE', { body });

  // Opening a form asks SAP which form applies to the student, as its own screen does.
  // Nothing is filed until submitForm.
  async function openForm(type, period) {
    const context = type.context;
    const { d } = await reading(submission({ ContextId: context, Action: 'REDIR', FormSubmId: 'NEW',
      ...(period ? { ExtendedId: '', Content: JSON.stringify([{ CONFIG_MAPPING: '', PARAM: 'YearSession', PARAMVALUE: period, PARAMTYPE: 'DD' }]) } : {}) }));
    const id = (d.RedirectUrl || '').split('#')[1]?.split('/').pop();
    if (!id) throw refusal(d.ErrorMsg || 'SAP לא מציע לך כרגע טופס לבקשה הזאת.');
    const [form, start] = await Promise.all([
      one(`GFD_ApplicantFormSet(FormId='${id}',ExtendedId='NEW',ContextId='${context}',Objectid='${id}',UserRole='AP',VersionNum='')?${query({})}`, FORMS),
      one(`GFD_FormSubmissionCollection(ContextId='${context}',ExtendedId='',FormSubmId='NEW')?${query({})}`, FORMS)]);
    if (start.ErrorType === 'E') throw refusal(start.ErrorMsg);
    const content = parse(form.FormContent) || {};
    const sections = (content.HE || content.EN || Object.values(content)[0])?.section || [];
    const groups = sections.flatMap((s) => s.groups || []).map((g) => ({ title: g.title || '', questions: g.question || [] }));
    const questions = groups.flatMap((g) => g.questions);
    for (const [field, values] of [['fieldName', parse(start.Content)], ['id', parse(start.CustomContent)]]) {
      for (const v of values || []) {
        const q = questions.find((x) => x[field] === v.PARAM && (field === 'id' || x.ConfigMapping === v.CONFIG_MAPPING));
        if (q && v.PARAMVALUE) q.value = String(v.PARAMVALUE).trim();
      }
    }
    const files = type.files ? parse((await reading(submission({ ContextId: context, FormId: id, ExtendedId: ' ', FormSubmId: 'NEW', Action: '07' }))).d.DocQuestion) || [] : [];
    return { context, id, name: type.name, groups, questions, files: files.map((f) => ({ id: f.DOC_TYPE, text: f.TEXT, must: f.MANDATORY === 'X', number: f.DOC_ID || '', name: f.FILE_NAME || '', version: f.DOC_VERSION || '' })) };
  }

  // Values of a list. Some lists depend on what was chosen in another one.
  async function options(form, q, parent) {
    if (q.F4availabl !== 'X') return (q.domain || []).map((x) => ({ key: x.key ?? x.id, name: x.value || x.key }));
    const on = parent ? ` and DependentField eq '${parent.FieldName}' and DependFieldValue eq '${String(parent.value).replaceAll("'", "''")}'` : '';
    const rows = await get(`GFD_DomainCollection?${query({ $filter: `TabName eq '${q.TabName}' and FieldName eq '${q.FieldName}' and ContextId eq '${form.context}'${on} and FormId eq '${form.id}'` })}`, FORMS, 0);
    return rows.map((r) => ({ key: r.Key, name: r.Value || r.Key })).filter((o) => o.key);
  }

  const seen = (q) => q.visible === true;
  function submitForm(form) {
    const content = [], custom = [];
    for (const q of form.questions.filter(seen)) {
      if (!q.brandNewQuestion) content.push({ CONFIG_MAPPING: q.ConfigMapping, PARAM: q.fieldName, PARAMVALUE: q.value, PARAMTYPE: q.type });
      else if (/^(TB|TA|DF|DD)$/.test(q.type)) custom.push({ PARAM: q.id, PARAMVALUE: q.value, PARAMTYPE: q.type });
      else if (/^RB2?$/.test(q.type)) for (const o of q.domain || []) if ((o.key ?? o.id) === q.value) custom.push({ PARAM: q.id, PARAMVALUE: o.id, PARAMTYPE: q.type });
    }
    return submission({
      ProcedureId: '', CourseOffering: '', ObjectIds: '', PrevDecisionid: '', ContextId: form.context, FormId: form.id, ExtendedId: '', FormSubmId: 'NEW', Action: 'IADH2',
      CustomContent: JSON.stringify(custom), Content: JSON.stringify(content), ReuseContent: '[]',
      DocContent: JSON.stringify(form.files.map((f) => ({ QUESTION: f.id, DOC_TYPE: f.id, DOC_ID: f.number, DOC_VERSION: f.version, TEXT: f.text, FILE_NAME: f.name }))),
    });
  }

  const slug = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join('||');
  async function store(base, set, file, about) {
    const { d } = await send('POST', base, `${set}?sap-client=700`, { body: file, headers: { 'Content-Type': file.type || 'application/octet-stream', slug: slug({ FileName: encodeURIComponent(file.name), ...about }) } });
    if (!d.FileNumber) throw refusal(d.ErrorMessage || 'SAP לא קיבל את הקובץ.');
    return { number: d.FileNumber, name: d.FileName || file.name, version: d.DocVer || '' };
  }
  const upload = async (form, f, file) => Object.assign(f, await store(FORMS, 'GFD_FileSet', file,
    { FormSubmId: '', ContextId: form.context, QuestionId: f.id, DocType: f.id, FileNumber: f.number, DocVer: f.version, Scenario: 'Upload' }));

  // Documents SAP still waits for in a request that was already filed.
  const uploadMissing = async (row, f, file) => Object.assign(f, await store(REQUESTS, 'RequiredDocSet', file,
    { FormSubmId: row.id, ContextId: row.context, QuestionId: f.fileType, DocType: f.fileType, FileNumber: f.number, DocVer: f.version, Scenario: f.fileType ? 'R' : 'Upload' }), { status: '03', file: file.name });
  const sendMissing = (row, files) => submission({ ContextId: row.context, FormId: row.form, FormSubmId: row.id, ExtendedId: '', Action: row.code, CustomContent: '', Content: '',
    DocContent: JSON.stringify(files.filter((f) => f.number && f.status !== '02').map((f) => ({ QUESTION: f.id, DOC_TYPE: f.fileType, DOC_ID: f.number, DOC_ID2: f.decision, DOC_VERSION: f.version, DOC_PART: '', TEXT: f.name, FILE_NAME: f.file }))) });

  // IADHB withdraws a request, IADHA accepts SAP's decision.
  const decide = (row, action) => send('PUT', FORMS, `GFD_FormSubmissionCollection(ContextId='${row.context}',ExtendedId='',FormSubmId='${row.id}')?sap-client=700`,
    { body: { ContextId: row.context, FormSubmId: row.id, FormId: row.form, ExtendedId: '', Action: action } });

  // ---- requests to add or substitute courses in the degree ----
  // As in SAP's own screens: with a file the request travels in its "slug" header, and without one in CreateRequest.
  // Each item is { from: [courses to be replaced], to: [courses] }; only 'substitute' has a "from".
  function fileDegree(kind, { programme, comment, items, file }) {
    const keys = (all) => all.map((c) => c.key), add = kind === 'add';
    const about = JSON.stringify({ decisionId: '', fileName: file?.name || '', scObjid: programme, comment, ...(add ? { modules: items.flatMap((i) => keys(i.to)) }
      : { items: items.map((i) => ({ substitutionRelationType: i.from.length > 1 ? 'N1' : i.to.length > 1 ? '1N' : '11', modulesFrom: keys(i.from), modulesTo: keys(i.to) })) }) });
    if (!file) return send('POST', DEGREE[kind], `CreateRequest?${quoted({ [add ? 'Additions' : 'Substitutions']: about })}`);
    return send('POST', DEGREE[kind], `${add ? 'Consideration' : 'Substitution'}DocumentSet?sap-client=700`, { body: file, headers: { 'Content-Type': file.type || 'application/octet-stream', slug: encodeURI(about) } });
  }

  // ---- guests ----
  async function guests() {
    const day = (offset) => `${new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10)}T02:00:00`;
    const [host, rows] = await Promise.all([get(`CarStartEntitySet?${query({})}`, GUESTS, 0),
      get(`CarShowVisitorEntitySet?${query({ $filter: `FromDate eq datetime'${day(-180)}' and ToDate eq datetime'${day(90)}'` })}`, GUESTS, 0)]);
    const time = (t) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?/.exec(t || ''); return m ? `${(m[1] || '0').padStart(2, '0')}:${(m[2] || '0').padStart(2, '0')}` : ''; };
    return {
      blocked: (host[0]?.Message || '').trim(), kind: host[0]?.EmpType || '', hours: host[0]?.EmpType === 'S' && /UG|DM/.test(host[0]?.PopType) && host[0]?.HostOrgCode !== '00000027',
      list: rows.map((r) => ({ number: r.NotifNumber, name: r.VisitorName || r.VisitName, phone: r.VisitorPhone, mail: r.VisitorMail, car: r.CarNumber, type: r.CarType, color: r.CarColor,
        note: r.Note, place: r.Location, at: date(r.ArrivalDate), time: time(r.ArrivalTime), status: r.Status || '', parking: r.ParkingCode || '', medical: r.Qmart === 'YM' })).sort((a, b) => b.at - a.at),
    };
  }
  const carTypes = async () => (await get(`CarTypeListEntitySet?${query({ $filter: "Spras eq 'B'" })}`, GUESTS)).map((r) => r.TypeName);

  // The registry adds the country and spells some makes differently from SAP's list.
  const MAKES = { 'אאודי': 'אודי', 'מזדה': 'מאזדה', 'וולבו': 'וולוו', 'קיה': 'קאיה', 'ניסאן': 'ניסן', 'ב מ וו': 'ב.מ.וו', 'קאדילאק': 'קאדילק', 'סאנגיונג': 'סאניונג', 'אלפא רומיאו': 'אלפא רומאו', "ג'ילי": 'גיילי' };
  function make(text, known) {
    const name = (text || '').trim();
    const alias = Object.keys(MAKES).find((k) => name.startsWith(k));
    if (alias) return MAKES[alias];
    const listed = known.filter((k) => k && name.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    return (listed || name.split(' ').slice(0, -1).join(' ') || name).slice(0, 20);
  }
  // Resolves to null when the car is not in the registry.
  async function car(number, known) {
    const { data, error } = await chrome.runtime.sendMessage({ type: 'supersap:car', number });
    if (error) throw new Error('car');
    if (!data) return null;
    const colour = /לא ידוע/.test(data.tzeva_rechev || '') ? '' : (data.tzeva_rechev || '').trim();
    return { type: make(data.tozeret_nm, known), model: (data.kinuy_mishari || '').trim(), color: colour.length > 10 ? colour.slice(0, 11).replace(/\s+\S*$/, '').slice(0, 10) : colour };
  }

  async function invite(g) {
    const [y, m, d] = g.day.split('-').map(Number);
    const [hour, minute] = g.time.split(':');
    const body = { CarNumber: g.car, VisitorName: g.name, CarType: g.type, CarColor: g.color, VisitorPhone: g.phone, VisitorMail: g.mail, Note: g.note, Location: g.place,
      SendMail: g.sendMail, SendAppointment: g.sendAppointment, ArrivalDate: `/Date(${new Date(y, m - 1, d, 18).getTime()})/`, ArrivalTime: `PT${hour}H${minute}M00S`, ParkingCode: g.number && g.medical ? g.parking : '' };
    const { d: answer } = await (g.number
      ? send('POST', GUESTS, 'CarUpdateVisitorEntitySet?sap-client=700', { body: { ...body, NotifNumber: g.number } })
      : send('POST', GUESTS, 'CarAddNewVisitorEntitySet?sap-client=700', { body: { ...body, SelectionType: 'T', DaysRange: 1 } }));
    if (answer.Message) throw refusal(answer.Message);
  }

  Object.assign(SuperSapApi, { checkRegister, register, cancel, switchGroup, pin, unpin, requestTypes, periods, openForm, options, submitForm, upload, uploadMissing, sendMissing, decide, guests, carTypes, car, invite, fileDegree });
})();

// The requests and guest screens. Nothing typed here is stored: a form lives in memory
// until it is sent, deleted or the page is closed. Moving between screens keeps it.
globalThis.SuperSapScreens = ({ h, ltr, head, act, peek, go, render, turn, arrive, stamp }) => {
  const api = SuperSapApi;
  const CERTIFICATES = 'PIQ_DUPLICATE'; // SAP's one form for every certificate and transcript
  let rows = null, sheets = null, types = null, visit = null;
  let guest = null, cars = [], sought = '';
  let draft = null; // { type, period, periods, form, lists, error }

  const day = (d) => (Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(SuperSapWords.locale(), { day: 'numeric', month: 'long', year: 'numeric' }));
  const button = (name, onclick, className = 'pill soft-fill', more = {}) => h('button', { className, onclick, ...more }, name);
  const problem = (text, retry) => h('p', { className: 'notice' }, `${text} `, retry ? h('button', { className: 'pill', onclick: retry }, 'ניסיון נוסף') : '');
  const soft = (text) => h('p', { className: 'soft' }, text);

  // Shows what is already known at once, and again when SAP answers.
  function live(load, draw, failed, known, key) {
    const box = h('div', { 'aria-live': 'polite' }, ...(known ? draw(known) : [soft('מביא מ-SAP...')]));
    const mine = turn(), same = (x) => known && JSON.stringify(x) === JSON.stringify(known); // drawing it again would only close what was opened meanwhile
    load().then((x) => { if (mine !== turn()) return; if (!same(x)) box.replaceChildren(...draw(x)); if (!known) arrive(box, mine); if (key) stamp(key, true); },
      (e) => { if (key && mine === turn()) stamp(key, false); if (mine === turn() && !known) box.replaceChildren(problem(e.sap ? e.message : failed, render)); });
    return box;
  }

  // The details that must be filled. When one is missing the screen goes to the first of them, and
  // each is marked until it is filled. By touch the field is only shown: focus would open a list.
  function required(between) {
    const list = [], warn = h('div', { role: 'alert' });
    const mark = (x, bad) => {
      if (bad === !!x.note) return;
      x.el.classList.toggle('bad', bad);
      const control = x.el.querySelector('input:not([hidden]),select,textarea,button');
      if (bad) { control.setAttribute('aria-invalid', 'true'); x.el.append(x.note = h('small', { className: 'why' }, x.why)); } else { control.removeAttribute('aria-invalid'); x.note.remove(); x.note = null; }
    };
    const missing = () => list.filter((x) => x.note).sort((a, b) => (a.el.isConnected && a.el.compareDocumentPosition(b.el) & 2 ? 1 : a.el.isConnected ? -1 : 0)); // from the top down
    const say = () => { const bad = missing(); warn.replaceChildren(...(bad.length ? [h('p', { className: 'notice' }, `חסר: ${bad.map((x) => x.name).join(between)}.`)] : [])); };
    const refresh = () => { for (const x of list) if (x.ok()) mark(x, false); say(); };
    return {
      warn, refresh,
      add(el, name, ok, why = 'שדה חובה, וצריך למלא אותו.') {
        list.push({ el, name, ok, why });
        for (const t of ['input', 'change']) el.addEventListener(t, refresh);
        return el;
      },
      check(jump = true) {
        for (const x of list) mark(x, !x.ok());
        say();
        const [first] = missing();
        if (first && jump) {
          first.el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          if (!matchMedia('(pointer:coarse)').matches) first.el.querySelector('[aria-invalid]').focus({ preventScroll: true });
        }
        return !first;
      },
    };
  }

  // Forms that were started and not sent: offered again on their own screen.
  const begun = new Set(), invites = new Set();
  const unsent = (title, all, name, resume) => (all.length ? h('section', {}, h('h3', { className: 'section' }, title), h('ul', { className: 'asks unsent' }, ...all.map((x) => {
    const row = h('li', {}, h('span', { className: 'name' }, name(x), h('small', {}, 'המילוי התחיל, ועוד לא נשלח')), button('המשך', () => resume(x), 'pill primary', { 'aria-label': `המשך: ${name(x)}` }),
      button('מחיקה', () => { begun.delete(x); invites.delete(x); if (draft === x) draft = null; if (guest === x) guest = null; if (row.parentElement.children.length > 1) row.remove(); else row.closest('section').remove(); }, undefined, { 'aria-label': `מחיקה: ${name(x)}` }));
    return row;
  }))) : '');

  // ---- requests ----
  const closed = (r) => /אושר|בוטל|נדח|הסתיי|נסגר/.test(r.status);

  function requests() {
    head('הבקשות שלי', false, button('בקשה אחרת', () => { draft = null; go('newRequest'); }));
    return [unsent('בקשות שלא הוגשו', [...begun], (at) => at.type.name, (at) => { draft = at; go('newRequest'); }), live(() => api.requests().then((x) => (rows = x)), drawRequests, 'לא הצלחתי לקבל את הבקשות מ-SAP.', rows, 'requests')];
  }

  function drawRequests(all) {
    const open = all.filter((r) => !closed(r) || r.code === 'IADH4');
    const kinds = new Map();
    for (const r of all.filter((x) => !open.includes(x))) kinds.set(r.name, [...(kinds.get(r.name) || []), r]);
    return [
      shelf(all.find((r) => r.context === CERTIFICATES && r.form)),
      ready(all),
      ...(open.length ? [h('h3', { className: 'section' }, 'בטיפול'), h('div', { className: 'list open' }, ...open.map((r) => requestRow(r, r.name)))] : []),
      ...(kinds.size ? [h('h3', { className: 'section' }, 'הסתיימו'), h('div', { className: 'list' }, ...[...kinds].map(([name, list]) => (list.length === 1 ? requestRow(list[0], name) : kindRow(name, list))))] : []),
      all.length ? '' : soft('עוד לא הגשת בקשות.'),
    ].filter(Boolean);
  }

  // Documents of approved requests, brought here without opening each request.
  const details = new Map();
  const detail = (r) => {
    if (!details.has(r.id + r.code)) details.set(r.id + r.code, api.request(r).then((x) => {
      if (!x.documents.length) details.delete(r.id + r.code); // they may still arrive
      return x;
    }, (e) => { details.delete(r.id + r.code); throw e; }));
    return details.get(r.id + r.code);
  };
  const LATEST = 9, FEW = 4;
  function ready(all) {
    const approved = all.filter((r) => /אושר/.test(r.status)).slice(0, LATEST);
    if (!approved.length) return null;
    const mine = turn();
    const box = h('div', { 'aria-live': 'polite' }, soft('מביא את המסמכים מ-SAP...'));
    const found = new Map();
    const queue = [...approved];
    let failed = 0;
    Promise.all(Array.from({ length: 3 }, async () => {
      for (let r = queue.shift(); r && mine === turn(); r = queue.shift()) {
        try { found.set(r, (await detail(r)).documents); } catch (e) { if (e.status !== 403) failed++; }
      }
    })).then(() => {
      if (mine !== turn()) return;
      const rows = approved.flatMap((r) => (found.get(r) || []).map((d) => h('li', {}, h('span', { className: 'name' }, d.name, h('small', {}, `${r.name}, ${day(r.at)}`)),
        button('צפייה', () => peek(d.name, d.url), undefined, { 'aria-label': `צפייה ב${d.name}` }))));
      const show = (n) => box.replaceChildren(rows.length ? h('ul', { className: 'asks files' }, ...rows.slice(0, n)) : soft('לבקשות האחרונות שאושרו עוד לא צורפו מסמכים.'),
        rows.length > n ? button(`הצגת כל ${rows.length} המסמכים`, () => turnTo(rows.length)) : n > FEW && rows.length > FEW ? button('הצגת פחות מסמכים', () => turnTo(FEW)) : '', failed ? soft('חלק מהמסמכים לא נטענו.') : '');
      const turnTo = (n) => { show(n); box.querySelector(':scope > button')?.focus(); };
      show(FEW);
    });
    return h('section', {}, h('h3', { className: 'section' }, 'מסמכים שאושרו'), box);
  }

  // Certificates are what students file again and again: each is a sheet, one press away.
  function shelf(last) {
    if (!last) return null;
    const form = { context: CERTIFICATES, id: last.form };
    const box = h('div', { className: 'shelf', role: 'group', 'aria-label': 'אישורים ותדפיסים' });
    const show = (list) => box.replaceChildren(...list.map((d) => {
      const [, name, language] = /^(.*?)\s*\((ב[^)]*)\)$/.exec(d.name) || [null, d.name, ''];
      return h('button', { className: 'paper', onclick: () => order(d), 'aria-label': `הזמנת ${d.name}` }, h('b', {}, name), h('span', {}, language));
    }));
    if (sheets) show(sheets);
    else {
      box.append(soft('מביא את רשימת האישורים...'));
      const field = (FieldName) => ({ F4availabl: 'X', TabName: 'ZCM_SA_ST_DOC_REQ_GENERAL', FieldName });
      api.options(form, field('PROGRAM_OBJID_SOURCE')).then(async (programmes) => {
        const lists = await Promise.all(programmes.map((p) => api.options(form, field('DOC_TYPE'), { FieldName: 'PROGRAM_OBJID_SOURCE', value: p.key })));
        sheets = [...new Map(lists.flat().map((d) => [d.key, d])).values()];
        if (sheets.length) show(sheets); else box.replaceChildren(soft('SAP לא מציע כרגע אישורים להזמנה.'));
      }).catch(() => box.replaceChildren(soft('רשימת האישורים לא נטענה. אפשר להגיש דרך "בקשה אחרת".')));
    }
    return h('section', {}, h('h3', { className: 'lead' }, 'איזה אישור צריך?'), box);
  }

  // Fills the certificate form alone. If SAP needs one more answer, the form opens.
  function order(d) {
    const type = { context: CERTIFICATES, name: d.name, files: false };
    let mine = null; // the form of this window alone: an earlier one may still be on its way from SAP
    act({
      title: `הזמנת ${d.name}`, button: 'הזמנה', text: ['הבקשה תוגש ל-SAP. כשהיא תאושר, המסמך יופיע כאן תחת "מסמכים שאושרו".'],
      prepare: async () => {
        const next = { type, form: await api.openForm(type), lists: new Map() };
        await fillLists(next);
        const programme = next.form.questions.find((q) => q.FieldName === 'PROGRAM_OBJID_SOURCE');
        const kind = next.form.questions.find((q) => q.FieldName === 'DOC_TYPE');
        const only = programme && next.lists.get(programme.id);
        if (programme && only?.length === 1) await answer(next, programme, only[0].key);
        if (kind && next.lists.get(kind.id)?.some((o) => o.key === d.key)) await answer(next, kind, d.key);
        const asks = next.form.questions.some((q) => q.visible === true && !locked(q) && !q.value && q.type !== 'FT' && (q.mandatory || next.lists.get(q.id)?.length));
        mine = next;
        return asks ? () => { draft = next; go('newRequest'); } : '';
      },
      run: async () => { const { d: a } = await api.submitForm(mine.form); rows = null; return a.FormSubmId && a.FormSubmId !== 'NEW' ? `מספר הבקשה: ${a.FormSubmId}.` : ''; },
      done: 'הבקשה הוגשה.',
    });
  }

  function kindRow(name, list) {
    const body = h('div', { className: 'body nested' });
    const show = (n) => body.replaceChildren(...list.slice(0, n).map((r) => requestRow(r, day(r.at))),
      list.length > n ? button(`הצגת כל ${list.length} הבקשות`, () => show(list.length)) : '');
    const row = h('details', { className: 'course', ontoggle: () => { if (row.open && !body.firstChild) show(6); } },
      h('summary', {}, h('span', { className: 'name' }, name, h('small', {}, `${list.length} בקשות, האחרונה ב-${day(list[0].at)}`))), body);
    return row;
  }

  function requestRow(r, title) {
    const body = h('div', { className: 'body' });
    const load = () => {
      body.replaceChildren(soft('מביא מ-SAP...'));
      detail(r).then((x) => body.replaceChildren(...drawRequest(r, x)), (e) => body.replaceChildren(e.status === 403 ? soft('SAP לא מאפשר לצפות בפרטי הבקשה הזאת.') : problem('לא הצלחתי לקבל את פרטי הבקשה מ-SAP.', load)));
    };
    const row = h('details', { className: 'course', ontoggle: () => { if (row.open && !body.firstChild) load(); } },
      h('summary', {}, h('span', { className: 'name' }, title, h('small', {}, [r.detail, title === day(r.at) ? '' : day(r.at)].filter(Boolean).join(', ') || `מספר ${r.id}`)),
        h('span', { className: /נדח|בוטל/.test(r.status) ? 'state off' : 'state' }, r.status)), body);
    return row;
  }

  function drawRequest(r, x) {
    const waiting = r.code === 'IADH4';
    const files = x.required.map((f) => {
      const state = h('small', {}, f.file || 'עוד לא צורף קובץ');
      const pick = h('input', { type: 'file', hidden: true, onchange: () => {
        const file = pick.files[0];
        if (file) act({ title: `צירוף קובץ: ${f.name}`, button: 'צירוף הקובץ', text: [`${file.name} יישלח ל-SAP.`], run: () => api.uploadMissing(r, f, file).then(() => ''), done: 'הקובץ צורף. אחרי שכל הקבצים צורפו, צריך לשלוח את ההשלמה.' });
      } });
      return h('li', {}, h('span', { className: 'name' }, f.name, state, f.note ? h('small', {}, f.note) : ''), pick, f.url ? button('צפייה', () => peek(f.file || f.name, f.url), undefined, { 'aria-label': `צפייה ב${f.name}` }) : '', waiting ? button(f.file ? 'החלפת הקובץ' : 'בחירת קובץ', () => pick.click()) : '');
    });
    const actions = x.actions.map((a) => {
      if (a.code === 'IADHB') return button('ביטול הבקשה', () => act({ title: `ביטול הבקשה: ${r.name}`, button: 'ביטול הבקשה', danger: true, text: [`בקשה מספר ${r.id} תבוטל ב-SAP.`], run: () => api.decide(r, a.code).then(() => { rows = null; return ''; }), done: 'הבקשה בוטלה.' }), 'pill soft-fill danger-text');
      if (a.code === 'IADHA') return button(a.name || 'אישור ההחלטה', () => act({ title: a.name || 'אישור ההחלטה', button: 'אישור', text: [`האישור של בקשה מספר ${r.id} יישלח ל-SAP.`], run: () => api.decide(r, a.code).then(() => { rows = null; return ''; }), done: 'האישור נשלח.' }), 'pill primary');
      if (a.code === 'IADH4') return button('שליחת ההשלמה', () => act({ title: 'שליחת ההשלמה', button: 'שליחת ההשלמה', text: [`הקבצים שצורפו לבקשה מספר ${r.id} יישלחו לבדיקה.`], run: () => api.sendMissing(r, x.required).then(() => { rows = null; return ''; }), done: 'ההשלמה נשלחה.' }), 'pill primary');
      return ''; // an action SuperSap does not know is not offered
    });
    return [
      x.note ? h('p', {}, x.note) : '',
      x.documents.length ? h('ul', { className: 'asks files' }, ...x.documents.map((f) => h('li', {}, h('span', { className: 'name' }, f.name), button('צפייה', () => peek(f.name, f.url), undefined, { 'aria-label': `צפייה ב${f.name}` })))) : /אושר/.test(r.status) ? soft('SAP לא צירף מסמכים לבקשה הזאת.') : '',
      files.length ? h('h4', {}, 'מסמכים נדרשים') : '',
      files.length ? h('ul', { className: 'asks' }, ...files) : '',
      actions.some(Boolean) ? h('div', { className: 'actions' }, ...actions) : '',
      soft(`מספר הבקשה ${r.id}`),
    ].filter(Boolean);
  }

  // ---- a new request: SAP's own form, drawn from its description ----
  const locked = (q) => q.DisableInd === true || q.DisableInd === 'X';
  const listed = (q) => /^(DD|RB2?)$/.test(q.type);
  const parentOf = (form, q) => q.DependentField && form.questions.find((p) => p.FieldName === q.DependentField && p.TabName === q.TabName);

  async function fillLists(at, only) {
    await Promise.all(at.form.questions.filter((q) => listed(q) && (!only || only.includes(q))).map(async (q) => {
      const parent = parentOf(at.form, q);
      if (parent && !parent.value) { at.lists.set(q.id, []); return; }
      at.lists.set(q.id, await api.options(at.form, q, parent));
    }));
    for (const q of at.form.questions) if (listed(q)) reveal(at.form, q);
  }
  const hide = (form, id) => form.questions.filter((c) => c.parentQid === id).forEach((c) => { c.visible = false; hide(form, c.id); });
  // Some answers open further questions.
  function reveal(form, q) {
    const own = form.questions.filter((c) => c.parentQid === q.id);
    if (!own.length || !(q.domain || []).some((o) => o.hasChildQuestion)) return;
    hide(form, q.id);
    if (q.visible !== true) return;
    const chosen = q.domain.find((o) => (o.key ?? o.id) === q.value);
    for (const c of chosen?.childObj || []) {
      const child = own.find((x) => x.id === c.childQid);
      if (child) { child.visible = true; if (listed(child)) reveal(form, child); }
    }
  }
  async function answer(at, q, value) {
    q.value = value;
    reveal(at.form, q);
    const below = at.form.questions.filter((c) => c !== q && parentOf(at.form, c) === q);
    for (const c of below) c.value = '';
    if (below.length) await fillLists(at, below);
  }

  // From a form back to the kinds of requests: a step inside the same screen.
  const up = () => { if (!draft) return false; draft = null; render(); return true; };
  const begin = async (kind) => { const list = types || (types = await api.requestTypes()); draft = null; go('newRequest'); const t = list.find((x) => x.name === kind.name); if (t) start(t); };
  function newRequest() {
    head(draft?.type?.name || 'בקשה חדשה', false, button(draft ? 'לכל סוגי הבקשות' : 'לבקשות שלי', () => { if (!up()) go('requests'); }, 'pill soft-fill upward'));
    if (!draft) {
      return [live(() => api.requestTypes().then((x) => (types = x)), (list) => (list.length ? [h('div', { className: 'faculties' }, ...list.map((t) => h('button', { onclick: () => start(t) }, h('span', {}, t.name))))]
        : [soft('SAP לא מציע כרגע בקשות להגשה.')]), 'לא הצלחתי לקבל את סוגי הבקשות מ-SAP.', types)];
    }
    if (draft.error) return [problem(draft.error)];
    if (draft.periods && !draft.form && !draft.loading) {
      return [soft('לאיזו תקופה הבקשה?'), h('div', { className: 'faculties' }, ...draft.periods.map((p) => h('button', { onclick: () => load(draft, p.key) }, h('span', {}, p.name))))];
    }
    if (!draft.form) return [soft('פותח את הטופס...')];
    return drawForm(draft);
  }

  async function start(type) {
    const mine = draft = { type, lists: new Map() };
    render();
    if (!type.period) return load(mine);
    try {
      mine.periods = await api.periods(type.context);
      if (!mine.periods.length) mine.error = 'SAP לא פתח כרגע תקופה להגשת הבקשה הזאת.';
    } catch { mine.error = 'לא הצלחתי לקבל את התקופות מ-SAP.'; }
    if (draft === mine) render();
  }
  async function load(mine, period) {
    mine.loading = true;
    render();
    try {
      const form = await api.openForm(mine.type, period);
      mine.form = form;
      await fillLists(mine);
    } catch (e) { mine.error = e.sap ? e.message : 'לא הצלחתי לפתוח את הטופס. אפשר לנסות שוב.'; }
    if (draft === mine) render();
  }

  // SAP's explanations are HTML. Only their text and web links are kept.
  function plainHtml(html) {
    const out = h('p', { className: 'explain' });
    const walk = (node) => {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) out.append(n.data.replace(/\s+/g, ' '));
        else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName)) {
          const href = n.tagName === 'A' ? n.getAttribute('href') || '' : '';
          if (/^https?:\/\//i.test(href)) out.append(h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, n.textContent.trim() || href));
          else walk(n);
          if (/^(P|DIV|LI|BR|TR)$/.test(n.tagName) && out.lastChild && out.lastChild.nodeName !== 'BR') out.append(h('br'));
        }
      }
    };
    walk(new DOMParser().parseFromString(html || '', 'text/html').body);
    while (out.lastChild?.nodeName === 'BR' || (out.lastChild?.nodeType === 3 && !out.lastChild.data.trim())) out.lastChild.remove();
    return out.textContent.trim() ? out : '';
  }

  const field = (name, control, { must, wide } = {}) => h('label', { className: wide ? 'field wide' : 'field' }, h('span', {}, name, must ? h('i', {}, ' חובה') : ''), control);
  const select = (list, value, onchange, more = {}) => {
    const el = h('select', { onchange: () => onchange(el.value), ...more }, h('option', { value: '' }, list.length ? 'בחירה' : 'אין אפשרויות'), ...list.map((o) => h('option', { value: o.key }, o.name)));
    el.value = value || '';
    return el;
  };

  function drawForm(at) {
    const { form } = at, must = required(', ');
    const strange = form.questions.some((q) => q.visible === true && (q.fieldType === 'table' || !/^(FT|DD|RB2?|TB|TA|DF)$/.test(q.type)));
    if (strange) return [h('p', { className: 'notice' }, 'בטופס הזה יש שדה ש-SuperSap עוד לא יודע להציג, ולכן אי אפשר להגיש אותו מכאן.')];
    const draw = (q) => {
      if (q.visible !== true) return '';
      if (q.type === 'FT') return plainHtml(q.questionText);
      const name = new DOMParser().parseFromString(q.questionText || '', 'text/html').body.textContent.trim();
      const off = { disabled: locked(q) }, touched = () => begun.add(at);
      let control;
      if (listed(q)) control = select(at.lists.get(q.id) || [], q.value, async (v) => {
        // Redraw only when other questions change, so the keyboard focus stays in place.
        const linked = form.questions.some((c) => c.parentQid === q.id || parentOf(form, c) === q);
        let failed = false;
        touched();
        try { await answer(at, q, v); } catch { failed = true; at.warn = 'אחת הרשימות לא נטענה. אפשר לבחור שוב.'; }
        if (draft === at && (linked || failed)) render();
      }, off);
      else if (q.type === 'DF') control = h('input', { type: 'date', value: (q.value || '').replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3'), onchange: (e) => { touched(); q.value = e.target.value.replaceAll('-', ''); }, ...off });
      else {
        control = h(q.type === 'TA' ? 'textarea' : 'input', { value: q.value || '', oninput: (e) => { touched(); q.value = e.target.value; }, ...off });
        if (Number(q.Length)) control.maxLength = Number(q.Length);
        if (/^(NUMC|INT\d|DEC|CURR)$/.test(q.Datatype)) control.inputMode = 'numeric';
      }
      const whole = field(name, control, { must: q.mandatory, wide: q.type === 'TA' });
      return q.mandatory ? must.add(whole, name, () => !!q.value) : whole;
    };
    const files = form.files.map((f) => {
      const pick = h('input', { type: 'file', onchange: () => { begun.add(at); f.file = pick.files[0] || null; f.name = f.file?.name || ''; f.number = ''; render(); }, hidden: true });
      const row = h('li', {}, h('span', { className: 'name' }, f.text, f.must ? h('i', {}, ' חובה') : '', h('small', {}, f.name || 'עוד לא צורף קובץ')), pick, button(f.name ? 'החלפת הקובץ' : 'בחירת קובץ', () => pick.click(), undefined, { 'aria-label': `בחירת קובץ: ${f.text}` }));
      return f.must ? must.add(row, f.text, () => !!f.name, 'חובה לצרף קובץ.') : row;
    });
    if (at.tried) must.check(false);
    return [
      must.warn,
      at.warn ? h('p', { className: 'notice', role: 'alert' }, at.warn) : '',
      ...form.groups.map((g) => {
        const fields = g.questions.map(draw).filter(Boolean);
        return fields.length ? h('section', { className: 'form' }, g.title ? h('h3', {}, g.title) : '', ...fields) : '';
      }),
      h('h3', { className: 'section' }, 'מסמכים נדרשים'),
      files.length ? soft('הקבצים יישלחו ל-SAP יחד עם הבקשה, אחרי האישור שלך.') : soft('לבקשה הזאת לא צריך לצרף מסמכים.'),
      files.length ? h('ul', { className: 'asks' }, ...files) : '',
      h('div', { className: 'actions' }, button('הגשת הבקשה', () => { at.tried = true; if (must.check()) submit(at); }, 'pill primary')),
    ];
  }

  function submit(at) {
    const { form } = at;
    const text = (q) => new DOMParser().parseFromString(q.questionText || '', 'text/html').body.textContent.trim();
    const asked = form.questions.filter((q) => q.visible === true && q.type !== 'FT');
    at.warn = '';
    const said = (q) => (listed(q) ? at.lists.get(q.id)?.find((o) => o.key === q.value)?.name : '') || q.value;
    act({
      title: `הגשת הבקשה: ${at.type.name}`, button: 'הגשת הבקשה',
      text: [h('ul', { className: 'plain' }, ...asked.filter((q) => q.value).map((q) => h('li', {}, `${text(q)}: `, h('b', {}, h('bdi', {}, said(q))))), ...form.files.filter((f) => f.name).map((f) => h('li', {}, `${f.text}: `, h('b', {}, h('bdi', {}, f.name))))), 'הבקשה תישלח ל-SAP.'],
      run: async () => {
        for (const f of form.files) if (f.file && !f.number) await api.upload(form, f, f.file);
        const { d } = await api.submitForm(form);
        begun.delete(at); draft = null; rows = null;
        go('requests');
        return d.FormSubmId && d.FormSubmId !== 'NEW' ? `מספר הבקשה: ${d.FormSubmId}.` : '';
      },
      done: 'הבקשה הוגשה.',
    });
  }

  // ---- guests ----
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const blank = () => ({ name: '', phone: '', car: '', type: '', color: '', day: '', time: '', place: '', note: '', mail: '', sendMail: false, sendAppointment: false });

  function guests() {
    const open = (g) => { guest = g; go('guest'); };
    head('הזמנת אורח', false, !visit?.blocked ? button('הזמנת אורח חדש', () => open(blank()), 'pill primary') : '');
    const waiting = visit?.blocked ? '' : unsent('הזמנות שלא נשלחו', [...invites], (g) => g.name || 'אורח בלי שם', open);
    const today = iso(new Date());
    // The field stays outside the list, so typing goes on while SAP answers.
    let filter = () => {};
    const search = h('input', { type: 'search', value: sought, placeholder: 'חיפוש לפי שם אורח', 'aria-label': 'חיפוש אורח', oninput: () => { sought = search.value; filter(); } });
    const plain = (s) => s.toLowerCase().replace(/["'`׳״’-]/g, ' ').split(/\s+/).filter(Boolean);
    return [waiting, visit?.blocked ? '' : h('div', { className: 'seek' }, search), live(() => api.guests().then((x) => (visit = x)), (x) => {
      search.parentElement?.toggleAttribute('hidden', !!x.blocked || !x.list.length);
      if (x.blocked) return [problem(x.blocked)];
      const row = (g) => h('li', {}, h('span', { className: 'name' }, g.name, h('small', {}, [[g.type, g.color].filter(Boolean).join(' '), g.car && `רכב ${g.car}`].filter(Boolean).join(', '))),
        h('span', {}, `${g.at.toLocaleDateString(SuperSapWords.locale(), { weekday: 'long', day: 'numeric', month: 'numeric' })} `, g.time ? ltr(g.time) : ''),
        iso(g.at) >= today ? button('עריכה', () => open({ ...blank(), ...g, day: iso(g.at) }), undefined, { 'aria-label': `עריכת ההזמנה של ${g.name}` })
          : button('הזמנה חוזרת', () => open({ ...blank(), ...g, number: '', day: '', time: '' }), undefined, { 'aria-label': `הזמנה חוזרת של ${g.name}` }));
      const lists = h('div');
      filter = () => {
        const words = plain(sought), hits = x.list.filter((g) => { const name = plain(g.name).join(' '); return words.every((w) => name.includes(w)); });
        const next = hits.filter((g) => iso(g.at) >= today).reverse(), before = hits.filter((g) => iso(g.at) < today);
        lists.replaceChildren(
          ...(words.length ? [soft(!hits.length ? 'לא נמצא אורח בשם הזה בחצי השנה האחרונה.' : hits.length === 1 ? 'הזמנה אחת' : `${hits.length} הזמנות`)] : []),
          ...(next.length ? [h('h3', { className: 'section' }, 'ביקורים קרובים'), h('ul', { className: 'asks visits' }, ...next.map(row))] : []),
          ...(before.length ? [h('h3', { className: 'section' }, 'ביקורים קודמים'), h('ul', { className: 'asks visits' }, ...before.map(row))] : []));
      };
      filter();
      return [
        x.hours ? h('p', { className: 'notice' }, 'בימים א-ה אורחים נכנסים בין 15:30 ל-24:00. בסופי שבוע ובחגים אין הגבלת שעה.') : '',
        x.list.length ? lists : soft('אין הזמנות מחצי השנה האחרונה.'),
      ].filter(Boolean);
    }, 'לא הצלחתי לקבל את ההזמנות מ-SAP.', visit, 'guests')];
  }

  function guestForm() {
    const g = guest ||= blank(), must = required('; ');
    head(g.number ? 'עריכת הזמנה' : 'הזמנת אורח חדש', false, button('לכל ההזמנות', () => { guest = null; go('guests'); }, 'pill soft-fill upward'));
    if (!cars.length) api.carTypes().then((x) => { cars = x; models.replaceChildren(...x.map((value) => h('option', { value }))); }, () => {});
    const models = h('datalist', { id: 'cars' }, ...cars.map((value) => h('option', { value })));
    const input = (name, key, more = {}, options = {}) => field(name, h('input', { value: g[key] || '', oninput: (e) => { invites.add(g); g[key] = e.target.value.trim(); }, ...more }), options);
    const tick = (name, key) => h('label', { className: 'tick' }, h('input', { type: 'checkbox', checked: g[key], onchange: (e) => { invites.add(g); g[key] = e.target.checked; must.refresh(); } }), name);
    const found = h('p', { className: 'soft wide', role: 'status' });
    const plate = input('מספר רכב', 'car', { inputMode: 'numeric', maxLength: 15 }, { must: true });
    let looking;
    // The registry knows the make and colour by the number. Both stay editable.
    plate.querySelector('input').addEventListener('input', () => {
      clearTimeout(looking);
      const number = g.car.replace(/\D/g, '');
      found.textContent = '';
      hint('אוטומטי');
      if (number.length < 7 || number.length > 8) return;
      looking = setTimeout(async () => {
        found.textContent = 'מחפש את הרכב במאגר הרישוי...';
        const x = await api.car(number, cars).catch(() => undefined);
        if (g.car.replace(/\D/g, '') !== number) return;
        if (!x) { hint(''); found.textContent = x === null ? 'הרכב לא נמצא במאגר הרישוי. צריך למלא סוג וצבע ידנית.' : 'מאגר הרישוי לא ענה. צריך למלא סוג וצבע ידנית.'; return; }
        Object.assign(g, { type: x.type, color: x.color });
        car.querySelector('input').value = x.type;
        colour.querySelector('input').value = x.color;
        must.refresh();
        found.textContent = `מולא לפי מאגר הרישוי: ${[x.type, x.model, x.color].filter(Boolean).join(', ')}. כדאי לוודא שזה הרכב הנכון.`;
      }, 400);
    });
    const colour = input('צבע הרכב', 'color', { maxLength: 10 }, { must: true });
    const car = input('סוג הרכב', 'type', { maxLength: 20 }, { must: true });
    // Empty until the number is known, and says that nothing has to be typed.
    const hint = (text) => { for (const f of [car, colour]) { const box = f.querySelector('input'); box.className = 'auto'; box.placeholder = text; } };
    hint('אוטומטי');
    car.querySelector('input').setAttribute('list', 'cars');
    const today = iso(new Date());
    const digits = () => (g.phone || '').replace(/\D/g, '');
    must.add(plate, 'מספר רכב', () => !!g.car); must.add(car, 'סוג הרכב', () => !!g.type); must.add(colour, 'צבע הרכב', () => !!g.color);
    return [must.warn, h('section', { className: 'form' },
      must.add(input('שם האורח', 'name', { maxLength: 35 }, { must: true }), 'שם האורח', () => !!g.name),
      must.add(input('טלפון', 'phone', { type: 'tel', placeholder: '050-1234567', dir: 'ltr', maxLength: 16 }, { must: true }), 'טלפון בן 10 ספרות', () => digits().length === 10, 'שדה חובה, מספר בן 10 ספרות.'),
      must.add(input('תאריך הגעה', 'day', { type: 'date', min: today }, { must: true }), 'תאריך הגעה', () => !!g.day && g.day >= today, 'שדה חובה, מהיום והלאה.'),
      must.add(input('שעת הגעה', 'time', { type: 'time', step: 300 }, { must: true }), 'שעת הגעה', () => !!g.time),
      plate, car, models, colour,
      must.add(input('מיקום', 'place', { maxLength: 30 }), 'מיקום, כדי ליצור פגישה', () => !g.sendAppointment || !!g.place, 'חובה כשיוצרים פגישה.'), found,
      must.add(input('דוא"ל', 'mail', { type: 'email', maxLength: 60, dir: 'ltr' }), 'דוא"ל, כדי לשלוח אותו לאורח', () => !g.sendMail || !!g.mail, 'חובה כששולחים לאורח דוא"ל.'), input('הערות', 'note', { maxLength: 60 }),
      tick('לשלוח לאורח דוא"ל', 'sendMail'), tick('ליצור פגישה ב-Outlook', 'sendAppointment')),
    h('div', { className: 'actions' }, button(g.number ? 'שמירת השינויים' : 'שליחת ההזמנה', () => {
      if (!must.check()) return;
      act({
        title: g.number ? `עדכון ההזמנה של ${g.name}` : `הזמנת ${g.name}`, button: g.number ? 'שמירת השינויים' : 'שליחת ההזמנה',
        text: [`הגעה ב-${new Date(`${g.day}T12:00`).toLocaleDateString(SuperSapWords.locale(), { weekday: 'long', day: 'numeric', month: 'long' })} בשעה ${g.time}, רכב ${g.car}.`, g.sendMail ? `דוא"ל יישלח אל ${g.mail}.` : ''].filter(Boolean),
        run: async () => { await api.invite({ ...g, phone: `${digits().slice(0, 3)}-${digits().slice(3)}` }); invites.delete(g); guest = null; sought = ''; go('guests'); return ''; },
        done: g.number ? 'השינויים נשמרו.' : 'ההזמנה נשלחה.',
      });
    }, 'pill primary'))];
  }

  // Read in advance, so that the screens open with what is already known.
  const ahead = [() => api.requests().then((x) => { rows ||= x; }), () => api.requestTypes().then((x) => { types ||= x; }), () => api.guests().then((x) => { visit ||= x; })];
  const tools = { live, button, soft, field, select, required }; // for campus.js
  return { ahead, tools, up, begin, requests, newRequest, guests, guest: guestForm };
};

// Screens that the student may add in "התאמה אישית": what SAP offers in screens of its own, drawn here.
// They read through sap.js, and only the form of a degree request sends something, after a confirmation.
// Nothing here is stored: it stays in the memory of the page.
globalThis.SuperSapCampus = ({ h, ltr, icon, num, head, act, peek, go, render, tools }) => {
  const api = SuperSapApi, { live, button, soft, field, select, required } = tools;
  const known = new Map(); // screen: what SAP answered last, shown until the new answer arrives
  const day = (d, more = {}) => (d ? d.toLocaleDateString(SuperSapWords.locale(), { day: 'numeric', month: 'long', year: 'numeric', ...more }) : '');
  const money = (n, currency = 'ILS') => ltr(new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n || 0));
  const inSap = (hash, name = 'פתיחה ב-SAP', className = 'pill soft-fill') => h('a', { className, href: `${api.LAUNCHPAD}#${hash}`, target: '_blank', rel: 'noopener noreferrer' }, name);
  const empty = (title, text, ...more) => h('div', { className: 'empty' }, h('h3', {}, title), h('p', {}, text), ...more);
  const facts = (...rows) => h('dl', { className: 'sheetlike' }, ...rows.filter(([, value]) => value).flatMap(([name, value]) => [h('dt', {}, name), h('dd', {}, value)]));
  const section = (title) => h('h3', { className: 'section' }, title);
  const screen = (key, load, draw, failed = 'לא הצלחתי לקבל את המידע מ-SAP.') => live(() => load().then((x) => { known.set(key, x); return x; }), draw, failed, known.get(key), key);
  const documents = (all) => (all.length ? h('ul', { className: 'asks files' }, ...all.map((d) => h('li', {}, h('span', { className: 'name' }, d.name, d.kind && d.kind !== d.name || d.status ? h('small', {}, [d.kind !== d.name && d.kind, d.status].filter(Boolean).join(', ')) : ''),
    d.url ? button('צפייה', () => peek(d.name, d.url), undefined, { 'aria-label': `צפייה ב${d.name}` }) : ''))) : '');

  // ---- charges and payments ----
  // What is charged is red with a minus, and what comes back to the student is green with a plus.
  const charged = (n, currency, className = '') => h('b', { className: `${className}${n > 0 ? ' charge' : n < 0 ? ' credit' : ''}`.trim() }, n < 0 ? h('bdi', { dir: 'ltr' }, '+', money(-n, currency)) : money(-n, currency));
  const balance = (n, currency) => (n > 0 ? [h('small', {}, 'נשאר לתשלום'), charged(n, currency, 'big')] : n < 0 ? [h('small', {}, 'יתרה לזכותך'), charged(n, currency, 'big')] : [h('b', { className: 'big' }, 'הכול שולם')]);
  const state = (x) => (x.pending > 0 ? x.pending < x.amount ? 'שולם חלקית' : 'לתשלום' : x.amount < 0 ? x.pending < 0 ? 'זיכוי שעוד לא נוצל' : 'זיכוי' : 'שולם');
  // SAP lists all the charges together. What belongs to the dormitories is known by the name of the charge only;
  // "electrical engineering" is not an electricity bill, and ח.כ.הסמכה (also with הפח. or הוס. before it) belongs to them too.
  const DORMS = /ח\.?\s*כ\.?\s*הסמכה|מעונ|מעון|שכירות|שכר[ -]?דירה|שכ["״]ד|דירה|דיור|ארנונה|חשמל|(^|[^א-ת])ה?ו?מים(?![א-ת])|(^|[^א-ת])גז(?![א-ת])|dorm|\brent\b|electricity|\bwater\b/i;
  const isDorms = (name) => DORMS.test(name.replace(/הנדסת חשמל|electrical/gi, ''));
  const of = (all, dorms) => all.map((s) => { const items = s.items.filter((x) => isDorms(x.name) === dorms), sum = (key) => Math.round(items.reduce((n, x) => n + x[key], 0) * 100) / 100; return { ...s, items, total: sum('amount'), pending: sum('pending') }; }).filter((s) => s.items.length);
  let dorms = false; // which of the two is open
  function payments() {
    head('חיובים ותשלומים', false);
    return [screen('payments', api.fees, (all) => {
      if (!all.length) return [empty('אין חיובים להצגה', 'חיובים שקשורים לרישום לסמסטר יופיעו כאן כשיפורסמו ב-SAP.')];
      const both = [of(all, false), of(all, true)], split = both.every((x) => x.length);
      if (!split) dorms = !both[0].length;
      const side = (name, about, mine, which) => { const sum = (list) => Math.round(list.reduce((n, s) => n + s.pending, 0) * 100) / 100, owed = mine.filter((s) => s.pending > 0), left = sum(owed.length ? owed : mine); /* a credit in one semester does not hide a debt in another */ return h('button', { className: 'side-of', 'aria-pressed': String(dorms === which), onclick: () => { dorms = which; render(); } }, h('b', {}, name), h('small', {}, about), ...balance(left, mine[0].currency)); };
      return [
        split ? h('div', { className: 'sides', role: 'group', 'aria-label': 'סוג החיובים' }, side('טכניון', 'שכר לימוד ואגרות', both[0], false), side('מעונות', 'שכר דירה, מים וחשמל', both[1], true)) : '',
        soft('אלה החיובים שצמודים לרישום שלך לכל סמסטר, כמו ש-SAP מציג אותם. ייתכן שיש חיובים שמנוהלים במקום אחר ולא מופיעים כאן. אי אפשר לשלם מכאן.'),
        ...both[Number(dorms)].map((s, i) => h('section', {}, section(s.name),
          h('div', { className: 'window money' }, h('div', {}, ...balance(s.pending, s.currency)), h('div', {}, h('small', {}, 'סך הכול, אחרי זיכויים'), charged(s.total, s.currency))),
          h('details', { className: 'more', open: !i }, h('summary', {}, h('span', { className: 'name' }, s.items.length === 1 ? 'פירוט: שורה אחת' : `פירוט: ${s.items.length} שורות`), icon('M6 9l6 6 6-6')),
            h('ul', { className: 'asks charges' }, ...s.items.map((x) => h('li', {}, h('span', { className: 'name' }, h('bdi', {}, x.name), h('small', {}, x.range ? ltr(x.range) : '', x.range && x.due ? ', ' : '', x.due ? `לתשלום עד ${day(x.due)}` : '')),
              h('span', { className: x.pending > 0 ? 'state owed' : x.amount < 0 ? 'state credit' : 'state' }, state(x)), charged(x.amount, x.currency, 'sum'))))))),
      ];
    }, 'לא הצלחתי לקבל את החיובים מ-SAP.')];
  }

  // ---- the student's own details ----
  function personal() {
    head('הפרטים שלי', false, inSap('Student-manage', 'עדכון הפרטים ב-SAP'));
    return [screen('personal', api.personal, (x) => [
      facts(['שם', x.name], ['מספר סטודנט', x.number && ltr(x.number)], ['פקולטה', x.faculty], ['יועץ אקדמי', x.advisor], ['דוא"ל טכניוני', x.mail && ltr(x.mail)], ['דוא"ל פרטי', x.ownMail && ltr(x.ownMail)], ['טלפון נייד', x.mobile && ltr(x.mobile)], ['טלפון', x.phone && ltr(x.phone)]),
      section('כתובות'),
      x.addressesFailed ? h('p', { className: 'notice' }, 'הכתובות לא נטענו.') : x.addresses.length ? h('ul', { className: 'asks' }, ...x.addresses.map((a) => h('li', {}, h('span', { className: 'name' }, a.text || 'הכתובת לא מולאה', h('small', {}, [a.kind, a.country].filter(Boolean).join(', '))), a.phone ? ltr(a.phone) : ''))) : soft('אין כתובות ב-SAP.'),
      soft('הפרטים מוצגים לך בלבד, ולא נשמרים בדפדפן.'),
    ], 'לא הצלחתי לקבל את הפרטים שלך מ-SAP.')];
  }

  // ---- the end of the degree ----
  function audit() {
    head('בדיקת גמר תואר', false);
    return [screen('audit', api.audit, (all) => (all.length ? all.map((p) => h('section', {}, section(p.name), soft(p.degree),
      p.needed || p.achieved ? h('div', { className: 'window' }, h('div', {}, h('b', {}, `${num(p.achieved)} מתוך ${num(p.needed)} נק"ז`), p.status ? h('small', {}, p.status) : ''), p.average ? h('div', {}, h('small', {}, 'ממוצע'), h('b', {}, num(p.average))) : '') : '',
      p.rules.length ? h('ul', { className: 'asks' }, ...p.rules.map((r) => h('li', {}, h('span', { className: 'name' }, r.name || r.about, r.name && r.about ? h('small', {}, r.about) : ''), r.result ? h('span', { className: 'state' }, r.result) : '')))
        : h('p', { className: 'notice' }, 'SAP עוד לא הריץ בדיקה לתוכנית הזאת, ולכן אין לו מה להציג. הרצה נעשית ב-SAP עצמו.')))
      : [empty('אין תוכנית לבדיקה', 'SAP לא מציג לך כרגע תוכנית לימודים לבדיקת גמר תואר.')]).concat(
      h('div', { className: 'actions' }, button('הנק"ז שלי, לפי הקטלוג', () => go('degree'), 'pill primary'), inSap('DegreeAudit-display', 'הרצת בדיקה ב-SAP'))), 'לא הצלחתי לקבל את הבדיקה מ-SAP.')];
  }
  function graduation() {
    head('גמר לימודים', false);
    return [screen('graduation', api.graduation, (all) => (all.length ? all.map((g) => h('section', {}, section(g.name),
      h('div', { className: 'window' }, h('div', {}, h('b', {}, g.status || 'בטיפול'), g.at ? h('small', {}, `עודכן ב-${day(g.at)}`) : ''), g.confirm ? inSap('Graduation-display', 'אישור הפרטים ב-SAP', 'pill primary') : ''),
      g.rules.length ? h('ul', { className: 'asks' }, ...g.rules.map((r) => h('li', {}, h('span', { className: 'name' }, r.name, r.value ? h('small', {}, r.value) : ''), h('span', { className: r.ok ? 'state' : 'state owed' }, r.ok ? 'הושלם' : 'עוד לא הושלם')))) : '',
      documents(g.documents))) : [empty('עוד לא התחיל תהליך סיום', 'כשהטכניון יפתח לך תהליך של סיום לימודים, המצב שלו יופיע כאן.', button('הנק"ז שלי', () => go('degree')))]), 'לא הצלחתי לקבל את תהליך הסיום מ-SAP.')];
  }
  function thesis() {
    head('התזה שלי', false);
    const stage = (title, x) => (x.title || x.status || x.documents.length ? [h('h4', {}, title), facts(['כותרת', x.title && h('bdi', {}, x.title)], ['כותרת באנגלית', x.other && h('bdi', {}, x.other)], ['סוג', x.kind], ['שפה', x.language], ['סטטוס', x.status], ['להגשה עד', day(x.due)], ['תאריך ההגשה', day(x.sent)]), documents(x.documents)] : []);
    return [screen('thesis', api.thesis, (all) => (all.length ? [...all.map((t) => h('section', {}, section(t.name || 'תזה'), t.status ? soft(t.status) : '', ...stage('הצעת המחקר', t.proposal), ...stage('התזה', t.thesis))),
      h('div', { className: 'actions' }, inSap('Thesis-display', 'הגשת מסמכים ב-SAP'))] : [empty('אין תזה ב-SAP', 'הצעת המחקר, התזה והסטטוס שלהן יופיעו כאן, למי שלומדים לתואר עם תזה.')]), 'לא הצלחתי לקבל את התזה מ-SAP.')];
  }

  // ---- working hours ----
  let month = null;
  function hours() {
    month ||= new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const shown = month, move = (n) => { month = new Date(shown.getFullYear(), shown.getMonth() + n, 1); render(); };
    head('גיליון השעות שלי', false, inSap('TimeEntry-manageTimesheet', 'דיווח שעות ב-SAP'));
    const key = `hours ${shown.getFullYear()}-${shown.getMonth()}`;
    return [h('div', { className: 'actions month' }, button('החודש הקודם', () => move(-1)), h('b', {}, shown.toLocaleDateString(SuperSapWords.locale(), { month: 'long', year: 'numeric' })), button('החודש הבא', () => move(1))),
      live(() => api.timesheet(shown.getFullYear(), shown.getMonth()).then((x) => { known.set(key, x); return x; }), (all) => (all.length ? all.map((job) => h('section', {}, section(job.name), job.entries.length ? h('div', { className: 'window' }, h('div', {}, h('small', {}, 'סך הכול החודש'), h('b', { className: 'big' }, `${num(job.total)} שעות`))) : soft('לא דווחו שעות בחודש הזה.'),
        job.entries.length ? h('ul', { className: 'asks' }, ...job.entries.map((e) => h('li', {}, h('span', { className: 'name' }, day(e.at, { weekday: 'long', month: 'numeric', year: undefined }), h('small', {}, e.from ? ltr(`${e.from}-${e.to}`) : '', e.from && e.text ? ', ' : '', e.text ? h('bdi', {}, e.text) : '', e.reason ? h('bdi', {}, ` (${e.reason})`) : '')),
          e.status ? h('span', { className: e.status === 'נדחה' ? 'state owed' : 'state' }, e.status) : '', h('b', {}, `${num(e.hours)} שעות`)))) : ''))
        : [empty('אין לך גיליון שעות', 'גיליון שעות יש רק לסטודנטים שעובדים בטכניון ומדווחים ב-SAP.')]), 'לא הצלחתי לקבל את גיליון השעות מ-SAP.', known.get(key), 'hours')];
  }
  function approvals() {
    head('אישור גיליונות שעות', false);
    return [screen('approvals', api.approvals, (all) => (all.length ? [h('ul', { className: 'asks' }, ...all.map((x) => h('li', {}, h('span', { className: 'name' }, x.name, x.job ? h('small', {}, x.job) : ''), h('span', { className: 'state' }, x.entries === 1 ? 'דיווח אחד ממתין' : `${x.entries} דיווחים ממתינים`)))),
      h('div', { className: 'actions' }, inSap('TimeEntry-approveTimesheet', 'בדיקה ואישור ב-SAP', 'pill primary'))] : [empty('אין גיליונות שממתינים לך', 'דיווחי שעות שמחכים לאישור שלך יופיעו כאן.')]), 'לא הצלחתי לקבל את הגיליונות מ-SAP.')];
  }

  // ---- requests to add courses to the degree, or to substitute them ----
  const KINDS = {
    add: { view: 'additions', title: 'הוספת קורסים לתואר', one: 'בקשה להוספת קורסים', about: 'בקשה שקורסים שלמדת ייספרו לתואר, גם אם SAP לא סופר אותם לבד.' },
    substitute: { view: 'substitutions', title: 'החלפת מקצועות', one: 'בקשה להחלפת מקצועות', about: 'בקשה שקורס אחד ייחשב במקום קורס אחר שנדרש בתואר.' },
  };
  const MOST = 10; // SAP's own limit
  const drafts = {}; // kept while the page is open, like the other forms
  const blank = () => ({ programme: '', comment: '', file: null, items: [{ from: [], to: [] }] });
  let filing = 'add';
  function degreeList(kind) {
    const { view, title, one, about } = KINDS[kind];
    head(title, false, button(drafts[kind] ? 'המשך הבקשה שהתחלת' : 'בקשה חדשה', () => { filing = kind; drafts[kind] ||= blank(); go('degreeForm'); }, 'pill primary'));
    return [soft(about), screen(view, () => api.degreeRequests(kind), (all) => (all.length ? [h('div', { className: 'list' }, ...all.map((r) => h('details', { className: 'course' },
      h('summary', {}, h('span', { className: 'name' }, r.name || one, h('small', {}, [day(r.at), r.id && `מספר ${r.id.replace(/^0+/, '')}`].filter(Boolean).join(', '))), r.status ? h('span', { className: 'state' }, r.status) : '', icon('M6 9l6 6 6-6')),
      h('div', { className: 'body' }, r.comment ? h('p', { className: 'soft lines' }, r.comment) : '',
        h('ul', { className: 'asks' }, ...r.items.map((i) => h('li', {}, h('span', { className: 'name' }, i.to.join(', '), i.from.length ? h('small', {}, `במקום ${i.from.join(', ')}`) : ''), h('span', { className: 'state' }, [i.status, i.reason].filter(Boolean).join(': '))))),
        documents(r.documents)))))] : [empty('עוד לא הגשת בקשות', 'בקשות שיוגשו יופיעו כאן עם הסטטוס שלהן.')]), 'לא הצלחתי לקבל את הבקשות מ-SAP.')];
  }

  // Choosing courses from SAP's list, by name or number.
  let boxes = 0;
  function picker(kind, name, chosen, refuse, changed) {
    const list = h('div', { className: 'chips' }), hits = h('div', { className: 'chips hits' }), status = h('small', { role: 'status' }), id = `pick${++boxes}`;
    const input = h('input', { type: 'search', id, placeholder: 'שם או מספר קורס', autocomplete: 'off', oninput: () => { clearTimeout(timer); timer = setTimeout(look, 300); } });
    let timer, asked = 0;
    const draw = () => list.replaceChildren(...chosen.map((c) => button(`${c.id} ${c.name}`, () => { chosen.splice(chosen.indexOf(c), 1); draw(); changed(); input.focus(); }, 'pill chosen', { 'aria-label': `הסרת ${c.name}`, title: 'הסרה' })));
    async function look() {
      const text = input.value.trim(), mine = ++asked;
      hits.replaceChildren(); status.textContent = '';
      if (text.length < 2) return;
      status.textContent = 'מחפש...';
      const found = await api.degreeCourses(kind, text).catch(() => null);
      if (mine !== asked) return;
      status.textContent = !found ? 'החיפוש ב-SAP נכשל. אפשר לנסות שוב.' : found.length ? '' : 'לא נמצא קורס כזה.';
      hits.replaceChildren(...(found || []).map((c) => button(`${c.id} ${c.name}`, () => {
        const no = refuse(c);
        if (no) { status.textContent = no; return; }
        chosen.push(c); input.value = ''; hits.replaceChildren(); status.textContent = ''; draw(); changed(); input.focus();
      }, undefined, { 'aria-label': `בחירת ${c.name}` })));
    }
    draw();
    return h('div', { className: 'field wide' }, h('label', { htmlFor: id }, name, h('i', {}, ' חובה')), list, input, status, hits);
  }

  function degreeForm() {
    const kind = filing, { view, title, one } = KINDS[kind], at = drafts[kind] ||= blank(), must = required(', ');
    head(one, false, button('לכל הבקשות', () => go(view)));
    const programmes = h('span', {}, soft('מביא מ-SAP...')), needs = h('i');
    let list = [];
    const mandatory = () => !!list.find((p) => p.key === at.programme)?.file;
    const say = () => { needs.textContent = mandatory() ? ' חובה' : ''; };
    api.degreeProgrammes(kind).then((x) => {
      list = x;
      if (x.length === 1) at.programme = x[0].key;
      programmes.replaceChildren(x.length ? select(x, at.programme, (value) => { at.programme = value; say(); must.refresh(); }) : soft('SAP לא מציג לך כרגע תוכנית לימודים, ולכן אי אפשר להגיש.'));
      say(); must.refresh();
    }, () => programmes.replaceChildren(h('p', { className: 'notice' }, 'רשימת התוכניות לא נטענה. ', button('ניסיון נוסף', render, 'pill'))));
    const all = () => at.items.flatMap((i) => [...i.from, ...i.to]);
    const twice = (c) => (all().some((x) => x.key === c.key) ? 'הקורס הזה כבר נבחר.' : '');
    const several = (mine, others) => (mine.length && others.length > 1 ? 'אפשר להחליף קורס אחד בכמה, או כמה קורסים באחד, אבל לא כמה בכמה.' : '');
    const items = at.items.map((i, n) => (kind === 'add'
      ? must.add(picker(kind, 'הקורסים להוספה', i.to, (c) => twice(c) || (i.to.length >= MOST ? `אפשר לבחור עד ${MOST} קורסים.` : ''), must.refresh), 'קורס אחד לפחות', () => i.to.length)
      : h('section', { className: 'form swap' }, at.items.length > 1 ? h('div', { className: 'row' }, h('h3', {}, `החלפה ${n + 1}`), button('הסרה', () => { at.items.splice(n, 1); render(); }, undefined, { 'aria-label': `הסרת החלפה ${n + 1}` })) : '',
        must.add(picker(kind, 'הקורס שנדרש בתואר', i.from, (c) => twice(c) || several(i.from, i.to), must.refresh), 'הקורס שנדרש בתואר', () => i.from.length),
        must.add(picker(kind, 'הקורס שייחשב במקומו', i.to, (c) => twice(c) || several(i.to, i.from), must.refresh), 'הקורס שייחשב במקומו', () => i.to.length))));
    const comment = h('textarea', { rows: 3, maxLength: 255, value: at.comment, oninput: () => { at.comment = comment.value; } });
    const picked = h('small', {}, at.file ? at.file.name : '');
    const file = h('input', { type: 'file', hidden: true, onchange: () => { if (file.files[0]) { at.file = file.files[0]; picked.textContent = at.file.name; } must.refresh(); } });
    return [must.warn, h('section', { className: 'form' }, must.add(h('label', { className: 'field wide' }, h('span', {}, 'תוכנית הלימודים', h('i', {}, ' חובה')), programmes), 'תוכנית הלימודים', () => !!at.programme)),
      ...(kind === 'add' ? [h('section', { className: 'form' }, ...items)] : items),
      kind === 'substitute' && at.items.length < MOST ? h('div', { className: 'actions' }, button('החלפה נוספת באותה בקשה', () => { at.items.push({ from: [], to: [] }); render(); })) : '',
      h('section', { className: 'form' }, field('הסבר לבקשה', comment, { wide: true }),
        must.add(h('div', { className: 'field wide' }, h('span', {}, 'אישור של היועץ האקדמי', needs), file, h('div', { className: 'chips' }, button('בחירת קובץ', () => file.click()), picked)), 'אישור של היועץ האקדמי', () => !!at.file || !mandatory(), 'התוכנית הזאת דורשת לצרף אישור.')),
      h('div', { className: 'actions' }, button('הגשת הבקשה', () => {
        if (!must.check()) return;
        const names = (x) => x.map((c) => `${c.id} ${c.name}`).join(', ');
        act({
          title: one, button: 'הגשה',
          text: [h('ul', { className: 'plain' }, ...at.items.map((i) => h('li', {}, h('b', {}, names(i.to)), i.from.length ? `, במקום ${names(i.from)}` : ''))), list.find((p) => p.key === at.programme)?.name || '', at.file ? `הקובץ ${at.file.name} יצורף.` : '', 'הבקשה תישלח ל-SAP לטיפול הטכניון.'].filter(Boolean),
          run: async () => { await api.fileDegree(kind, at); delete drafts[kind]; known.delete(view); api.internal.forget(); go(view); return ''; },
          done: 'הבקשה הוגשה.',
        });
      }, 'pill primary'), button('מחיקת הטיוטה', () => { delete drafts[kind]; go(view); }))];
  }

  // Read in advance, one after another, so that each opens with what is already known. A screen that SAP does not offer
  // this student is not asked for.
  const keep = (view, key, load) => ({ view, read: () => load().then((x) => { if (!known.has(key)) known.set(key, x); }) });
  const now = new Date(), early = [keep('payments', 'payments', api.fees), keep('personal', 'personal', api.personal), keep('audit', 'audit', api.audit), keep('graduation', 'graduation', api.graduation), keep('thesis', 'thesis', api.thesis),
    keep('hours', `hours ${now.getFullYear()}-${now.getMonth()}`, () => api.timesheet(now.getFullYear(), now.getMonth())), keep('approvals', 'approvals', api.approvals),
    keep('additions', 'additions', () => api.degreeRequests('add')), keep('substitutions', 'substitutions', () => api.degreeRequests('substitute'))];
  return { early, payments, personal, audit, graduation, thesis, hours, approvals, additions: () => degreeList('add'), substitutions: () => degreeList('substitute'), degreeForm };
};

// Life on campus, outside SAP: printing and the parking permit. The facts about printing are from the students'
// association (asat.org.il), and the printers are from its list, read in December 2026. Nothing here is
// stored: a file goes to the printers from the student's own mail. In the extension that is an email in the student's
// Outlook, which outlook.js fills and sends after an approval here. Anywhere else it is the system's share window.
// The permit is ordered in permit.js, and the web version only leads to the security unit.
globalThis.SuperSapLife = ({ h, ltr, head, web, here, tools }) => {
  const { button, soft, field } = tools;
  const section = (title) => h('h3', { className: 'section' }, title);
  const link = (href, name, className = 'pill soft-fill') => h('a', { className, href, target: '_blank', rel: 'noopener noreferrer' }, name);

  // ---- printing ----
  const PRINT = 'https://www.asat.org.il/academic/contents/print/%D7%A6%D7%99%D7%9C%D7%95%D7%9D_%D7%95%D7%94%D7%93%D7%A4%D7%A1%D7%94';
  const DRIVE = 'https://technionmail-my.sharepoint.com/';
  // The address a file is sent to decides how it is printed: [address, how, agorot for a sheet]
  const WAYS = [['bws', 'A4, שחור-לבן, צד אחד', 14], ['bwd', 'A4, שחור-לבן, דו-צדדי', 14], ['color', 'A4, צבעוני, צד אחד', 120],
    ['2pbws', 'A4, שחור-לבן, 2 שקופיות בדף, צד אחד', 14], ['2pbwd', 'A4, שחור-לבן, 2 שקופיות בדף, דו-צדדי', 14], ['4pbws', 'A4, שחור-לבן, 4 שקופיות בדף, צד אחד', 14], ['4pbwd', 'A4, שחור-לבן, 4 שקופיות בדף, דו-צדדי', 14],
    ['A3bws', 'A3, שחור-לבן, צד אחד', 28], ['A3bwd', 'A3, שחור-לבן, דו-צדדי', 28], ['A3color', 'A3, צבעוני, צד אחד', 240]];
  // Place|name, by kind. The places are written as in the list, with its typing slips corrected; the names are exact.
  const PRINTERS = [['A4, שחור-לבן', '', `אווירונאוטיקה|HP9_M7S042
ארכיטקטורה, ספריה, קומה 2|HP16_M7S01Z
ארכיטקטורה, ספריה, קומה 3|HP15_M7S16C
ביו רפואה, חווה|HP26_M7S044
ביולוגיה, חווה|HP31_M7S16T
בית הסטודנט, קומה 1|HP01_M7S013
בית הסטודנט, קומה 4|HP03_M7S16F
בניין אולמן, חוות המחשבים|HP23_M7S171
בניין אולמן, נגישות|HP21_M7R1B7
בניין אולמן, פרוזדור|HP22_M7S172
בניין פיסיקה, ספריה|HP27_M7S16R
הנדסה אזרחית, בורוביץ, קומה 2|HP32_M7S139
הנדסה אזרחית, בניין רבין, ספריה, קומה 3|HP41_M7S02P
הנדסה אזרחית, בניין רבין, ספריה, קומה 3|HP33_M7S136
הנדסה כימית, חוות מחשבים|HP40_M950DC
הנדסת חשמל, בניין פישבך, קומה 4|HP13_M7S04F
הנדסת מזון, קומה 4|HP29_M7S047
הנדסה אזרחית, בניין בורוביץ, קומה 4|HP04_M7S04J
מדעי המחשב, חווה, קומה 0|HP25_M7S03N
מדעי המחשב, חווה, קומה 0|HP35_M950DK
מדעי המחשב, ספריה|HP08_M7S03B
מדעי המחשב, ספריה|HP05_M7S03X
מכונות|HP19_M7S03R
מכונות|Ricoh04_503006
מכונות, ליידי דייויס, קומה 2, חוות מחשבים|HP02_M7S03Z
ספריה ראשית, חדר צילום|HP07_M7S13P
ספריית כימיה|HP14_M7S16N
רפופורט, ספריה|HP38_M950F3
רפופורט, ספריה|HP39_M950DZ
רפופורט, פרוזדור, קומה מינוס 1|HP37_M950D4
תעשיה וניהול|HP17_M7S03G
הנדסת חשמל, ספריה|HP-12 - M7S174
הנדסת חשמל, ספריה|HP-11 - M7S173
הנדסת חשמל, מרחב לימוד|HP-30-M7S049
תעשיה וניהול, ספריה|HP18 - M7S03H
מעונות הלר|HP-36-M950DJ
מעונות מקק|HP-34-M950DT
הנדסה כימית, ספריה|HP-20-M7S16P
הנדסה כימית, ספריה|HP-28-M7S16L`],
  ['A4, צבע', 'c', 'אווירונאוטיקה|Ricoh28_A00301'],
  ['A4, משולבת, שחור-לבן', 's', `בית הסטודנט, קומה 4|RICOH02_600379
בניין אולמן, מרכז תמיכה לנגישות לימודית|RICOH05_606686
בניין אולמן, קומה 3, פרוזדור|RICOH06_605517
בניין הנדסה כימית, פרוזדור מול הספריה|RICOH11_502900
בניין פיסיקה, פרוזדור, קומה 3|RICOH09_502846
הוראת מדעים|RICOH14_605504
הנדסה אזרחית, בורוביץ, קומה 2|Ricoh33_605435
הנדסה אזרחית, בורוביץ, קומה 4|RICOH18_600402
הנדסה אזרחית, בניין רבין, ספריה, קומה 3|Ricoh20_600378
הנדסה כימית, ספריה|RICOH12_605557
חומרים|RICOH16_605898
מדעי המחשב, מול הספריה|Ricoh22_605563
מכונות, בניין קאן, קומה א, חדר ממ"ד מול הספריה|RICHO10_502996
מכונות, ליידי דייויס, קומה 4|RICOH21_605516
מעונות הלר|RICOH27_502897
מרכז גסטר|RICOH29_606077
ספריה ראשית, חדר צילום|Ricoh01_400040
ספריית כימיה|Ricoh24_606745
קדם אקדמי|RICOH15_502997
רפופורט, ספריה|RICOH25_502941
הנדסת חשמל, ספריה|RICOH-07-502946
ביו רפואה, מסדרון|RICOH 31-503004`],
  ['A4, משולבת, צבע', 'sc', `רפופורט, חוות מחשבים|RICOH23_A00243
תעשיה וניהול|RICOH 19 -A00302`],
  ['A3, משולבת, שחור-לבן', 's3', `מכונות, בניין ליידי דייויס, חוות מחשבים|TOSHIBA3_J53809
רפופורט, לובי, ליד האולם הכחול|TOSHIBA7_D18971
ארכיטקטורה, בניין אמדו, קומה 1|TOSHIBA6_J49549`],
  ['A3, משולבת, צבע', 'sc3', `הדריון|Toshiba
מכונות, ליידי דייויס, קומה 2, חוות מחשבים|TOSHIBA2_J50350
הנדסה אזרחית, בניין בורוביץ, קומה 4|TOSHIBA4_J50315
ספריה ראשית, חדר צילום|TOSHIBA1_J50320
ארכיטקטורה, חוות מחשבים|TOSHIBA5_J50308`]]
    .flatMap(([kind, can, list]) => list.split('\n').map((line) => { const [place, name] = line.split('|'); return { kind, can, place, name }; }))
    .sort((a, b) => a.place.localeCompare(b.place, 'he'));
  const CAN = [['', 'הכול'], ['c', 'צבע'], ['s', 'סריקה וצילום'], ['3', 'A3']];
  let way = WAYS[0][0], id = '', sought = '', can = '', files = [], asked = false, sure = '', field9 = null; // in the memory of the page only
  let approving = false, mail = null, redraw = () => {}; // mail: { to, subject, files, state }, the last one that was approved
  const MOST = 20; // megabytes. Above this Outlook turns attachments into links
  const NOW = {
    open: 'Outlook נפתח בחלון קטן. אם הוא מבקש להתחבר, מתחברים שם, והמייל ימשיך לבד.', filling: 'מצרף את הקבצים ב-Outlook...', pressed: 'שולח...',
    sent: 'המייל נשלח. עכשיו אפשר לשחרר את ההדפסה במדפסת.', stuck: 'לא הצלחתי לשלוח לבד. המייל פתוח בחלון של Outlook: בודקים שם את הנמען, הנושא והקבצים, ולוחצים על "שלח".',
    closed: 'החלון של Outlook נסגר לפני שהמייל יצא. אם לא שלחת אותו שם, הוא לא נשלח.', failed: 'לא הצלחתי לפתוח את Outlook, ולא נשלח כלום.',
  };
  const packed = (f) => new Promise((done, failed) => { const r = new FileReader(); r.onload = () => done({ name: f.name, type: f.type, data: r.result.slice(r.result.indexOf(',') + 1) }); r.onerror = () => failed(r.error); r.readAsDataURL(f); });
  if (!web) chrome.runtime.onMessage.addListener((m, sender, reply) => {
    if (m.type === 'supersap:mail-now' && mail) { mail.state = m.state; if (m.state === 'sent') { files = []; mail.files = []; } if (here()) redraw(); }
    if (m.type !== 'supersap:mail-files' || !mail) return;
    Promise.all(mail.files.map(packed)).then((all) => reply({ to: mail.to, subject: mail.subject, files: all }), () => reply(null));
    return true;
  });
  const same = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

  function print() {
    head('הדפסות', false);
    const about = h('div', { className: 'window' }), list = h('div'), chosen = h('div'), said = h('p', { role: 'status', className: 'soft' });
    const address = () => `print.${way}@campus.technion.ac.il`;
    const copy = async (text, done, still = () => true) => { let note = done; try { await navigator.clipboard.writeText(text); } catch { note = 'ההעתקה נחסמה. אפשר לסמן ולהעתיק.'; } if (still()) said.textContent = note; };
    // The share window of the phone or the computer opens the mail with the files in it. It cannot be told the address,
    // so that is copied. Without such a window the mail opens with the address and the subject, and the files are attached there.
    const ready = () => {
      if (!files.length) { said.textContent = 'קודם מצרפים קובץ.'; pick.focus(); return false; }
      if (!/^\d{9}$/.test(id)) { said.textContent = 'מספר תעודת הזהות הוא 9 ספרות, כולל ספרת הביקורת.'; number.focus(); return false; }
      // A number that the Technion gave in place of an ID may fail the check, so it only warns, once.
      if (!SuperSapApi.validId(id) && sure !== id) { sure = id; said.textContent = 'ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על שליחה.'; number.focus(); return false; }
      return true;
    };
    const share = () => {
      if (!ready()) return;
      const what = { files, title: id };
      const byMail = () => { location.href = `mailto:${address()}?subject=${id}`; said.textContent = 'אם נפתח מייל, הכתובת והנושא כבר בו, ונשאר לצרף את הקבצים ולשלוח. אם לא נפתח, שולחים מהתיבה שלך אל הכתובת שלמעלה, ובנושא רק תעודת הזהות.'; };
      if (!navigator.canShare?.(what)) { byMail(); return; }
      let refused = false;
      copy(address(), 'הכתובת הועתקה. בוחרים את אפליקציית המייל, מדביקים בשדה "אל", מוודאים שבנושא כתוב רק מספר תעודת הזהות, ושולחים.', () => !refused);
      navigator.share(what).catch((e) => { if (e.name !== 'AbortError') { refused = true; byMail(); } });
    };
    const send = () => {
      if (!ready()) return;
      if (files.reduce((n, f) => n + f.size, 0) > MOST * 2 ** 20) { said.textContent = `הקבצים גדולים מדי למייל אחד. אפשר עד ${MOST} מגה-בייט.`; return; }
      approving = true; mail = null; show(); about.querySelector('button').focus();
    };
    const approve = async () => {
      approving = false; mail = { to: address(), subject: id, files: [...files], state: 'open' }; show();
      const answer = await chrome.runtime.sendMessage({ type: 'supersap:mail-open', to: mail.to }).catch(() => null);
      if (!answer || answer.error) { mail.state = 'failed'; show(); }
    };
    const back = () => { if (approving) { approving = false; show(); } };
    const show = redraw = () => {
      if (mail) said.textContent = NOW[mail.state];
      const price = WAYS.find(([x]) => x === way)[2];
      if (approving) about.replaceChildren(h('div', {}, h('b', {}, 'לשלוח את המייל להדפסה?'), h('small', {}, 'מ: ', 'התיבה שלך ב-Outlook של הטכניון'), h('small', {}, 'אל: ', ltr(address())), h('small', {}, 'נושא: ', ltr(id)), h('small', {}, files.length === 1 ? 'קובץ אחד' : `${files.length} קבצים`)),
        h('div', { className: 'actions' }, button('אישור ושליחה', approve, 'pill primary'), button('חזרה לעריכה', back)));
      else about.replaceChildren(h('div', {}, h('small', {}, 'אל'), h('b', {}, ltr(address())), h('small', {}, price < 100 ? `${price} אגורות לדף` : `${(price / 100).toFixed(2)} ש"ח לדף`)),
        h('div', { className: 'actions' }, button('שליחה להדפסה', web ? share : send, 'pill primary'), web ? '' : button('שליחה ממייל אחר', share), button('העתקת הכתובת', () => copy(address(), 'הכתובת הועתקה.'))));
      chosen.replaceChildren(files.length ? h('ul', { className: 'asks attached' }, ...files.map((f) => h('li', {}, h('span', { className: 'name' }, h('bdi', {}, f.name)), button('הסרה', () => { files = files.filter((x) => x !== f); approving = false; mail = null; said.textContent = ''; show(); pick.focus(); }, undefined, { 'aria-label': `הסרת ${f.name}` })))) : '');
    };
    const input = h('input', { type: 'file', multiple: true, hidden: true, onchange: () => { files = [...files, ...[...input.files].filter((f) => !files.some((x) => same(x, f)))]; input.value = ''; said.textContent = ''; approving = false; mail = null; show(); } });
    const pick = button('צירוף קבצים', () => input.click());
    const number = h('input', { type: 'text', inputMode: 'numeric', maxLength: 12, autocomplete: 'off', dir: 'ltr', value: id, 'aria-label': 'מספר תעודת זהות', oninput: () => { id = number.value.replace(/\D/g, ''); said.textContent = ''; mail = null; back(); } });
    field9 = number; // the one that is on the screen when SAP answers
    // SAP may have it among the student's details. If not, it is typed.
    if (!id && !asked) { asked = true; SuperSapApi.personal().then((me) => { if (!id && me.identity) { id = me.identity; field9.value = id; } }, () => { asked = false; }); }
    const draw = () => {
      const words = sought.trim().toLowerCase().split(/\s+/).filter(Boolean), found = PRINTERS.filter((p) => p.can.includes(can) && words.every((w) => `${p.place} ${p.name}`.toLowerCase().includes(w)));
      list.replaceChildren(h('p', { className: 'soft', role: 'status' }, found.length === 1 ? 'מדפסת אחת' : `${found.length} מדפסות`),
        found.length ? h('ul', { className: 'asks' }, ...found.map((p) => h('li', {}, h('span', { className: 'name' }, h('bdi', {}, p.place), h('small', {}, ltr(p.name))), h('span', { className: 'state' }, p.kind)))) : '');
    };
    const kinds = h('div', { className: 'chips sift', role: 'group', 'aria-label': 'סוג המדפסת' }, ...CAN.map(([key, name]) => h('button', { className: 'chip', 'aria-pressed': String(key === can), onclick: (e) => {
      can = key; for (const b of kinds.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); draw(); } }, h('b', {}, name))));
    const choice = h('select', { 'aria-label': 'איך להדפיס', onchange: () => { way = choice.value; approving = false; mail = null; said.textContent = ''; show(); } }, ...WAYS.map(([key, name]) => h('option', { value: key }, name)));
    choice.value = way;
    show(); draw();
    return [
      h('div', { className: 'form' }, field('איך להדפיס', choice),
        field('מספר תעודת זהות', number)),
      h('div', { className: 'actions' }, pick, input), chosen,
      about, said,
      soft('המייל יוצא מהתיבה שלך, ובמדפסת מזהים אותו לפי תעודת הזהות שבנושא. SuperSap לא שומר אותה ולא את הקבצים.'),
      section('במדפסת'),
      h('ol', { className: 'howto' }, h('li', {}, 'בוחרים בשחרור להדפסה.'), h('li', {}, 'מקלידים את מספר תעודת הזהות, ובוחרים את הקובץ.'), h('li', {}, 'משלמים במדפסת, בכרטיס הסטודנט או בכרטיס אשראי.')),
      h('div', { className: 'actions' }, link('https://campus-print.cc.technion.ac.il:7181', 'טעינת כרטיס הסטודנט'), link(`${DRIVE}:b:/g/personal/campus_asat_technion_ac_il/EYTte5k73mVCuyfdo9hUncYBO0Qz8WsPwjCFndVg_3ENxA?e=V4zVXp`, 'הדפסה מאפליקציית הטכניון'), link(PRINT, 'הדף של אס"ט')),
      section('איפה מדפיסים'),
      h('div', { className: 'seek' }, h('input', { type: 'search', placeholder: 'חיפוש לפי בניין או פקולטה', 'aria-label': 'חיפוש מדפסת', value: sought, oninput: (e) => { sought = e.target.value; draw(); } })),
      kinds, list,
      section('משהו לא עובד?'),
      soft('נגמר הנייר, חיוב שגוי או בעיה בטעינה: פונים לחברת מפעיל.'),
      h('div', { className: 'actions' }, h('a', { className: 'pill soft-fill', href: 'tel:039183355' }, ltr('03-9183355')), h('a', { className: 'pill soft-fill', href: 'mailto:info@mafil.co.il' }, ltr('info@mafil.co.il'))),
    ];
  }

  // ---- the parking permit ----
  // For the web version, which cannot send the form of the security unit: only the way to it.
  const SECURITY = 'https://bitahon.technion.ac.il/', SERVICES = `${SECURITY}%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D/`;
  const links = () => h('ul', { className: 'asks' },
    ...[['איזה תו מגיע לי?', 'לבדוק לפני שמזמינים', `${SERVICES}%D7%90%D7%99%D7%96%D7%94-%D7%AA%D7%95-%D7%9E%D7%92%D7%99%D7%A2-%D7%9C%D7%99/`],
      ['יצירת קשר', 'טלפון, דוא"ל ושעות קבלה', `${SECURITY}%D7%A6%D7%95%D7%A8-%D7%A7%D7%A9%D7%A8/`]]
      .map(([name, about, href]) => h('li', {}, h('span', { className: 'name' }, name, h('small', {}, about)), h('a', { className: 'pill soft-fill', href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `פתיחה: ${name}` }, 'פתיחה'))));
  function parking() {
    head('תו חניה', false);
    return [
      h('div', { className: 'window' }, h('div', {}, h('b', {}, 'הזמנת תו חניה'), h('small', {}, 'ההזמנה נעשית באתר של יחידת הביטחון, ולא ב-SAP. שם מופיעים גם המחיר, המועדים והמסמכים שצריך לצרף.')),
        h('div', { className: 'actions' }, link('https://bitachon.web.technion.ac.il/', 'להזמנת תו חניה', 'pill primary'))),
      links(),
      soft('תו חניה הוא לרכב שלך. לרכב של מי שבא לבקר, משתמשים ב"הזמנת אורח".'),
    ];
  }
  return { print, parking, links };
};

// The parking permit, ordered from SuperSap. The security unit has a form of its own (bitachon.web.technion.ac.il, made
// with Gravity Forms): six pages, and what each of them asks depends on the answers before it. Nothing of it is copied
// here. The form is read every time, with its questions, its rules and its terms, and shown as one form of SuperSap.
// Once the student approves, it is sent the way the site itself sends it: page after page, where the site may
// refuse each one and says why. Only the last page is the order. The web version cannot read another site, so it
// shows the links to the security unit instead (parking() in life.js).
globalThis.SuperSapPermit = ({ h, ltr, head, here, links, tools }) => {
  const { button, soft, field } = tools;
  const SITE = 'https://bitachon.web.technion.ac.il/', OFFICE = 'securitytav@technion.ac.il';
  const clean = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const parsed = (page) => new DOMParser().parseFromString(page, 'text/html'); // inert: nothing in it runs

  // ---- reading the form ----
  // The rules are in a script of the page, as an object whose names have no quotes. It is read as text and never run.
  function objectAt(text, from) {
    let out = '', depth = 0, quoted = false;
    for (let i = text.indexOf('{', from); i < text.length; i++) {
      const c = text[i];
      if (quoted) { out += c; if (c === '\\') out += text[++i]; else if (c === '"') quoted = false; continue; }
      const name = /[{,]\s*$/.test(out.slice(-3)) && /^\w+(?=\s*:)/.exec(text.slice(i, i + 40));
      if (name) { out += `"${name[0]}"`; i += name[0].length - 1; continue; }
      out += c;
      if (c === '"') quoted = true; else if (c === '{') depth++; else if (c === '}' && !--depth) return JSON.parse(out);
    }
    throw new Error('the rules of the form');
  }
  const formIn = (doc) => [...doc.querySelectorAll('form[id^="gform_"]')].find((f) => f.querySelector('.gform_page'));
  const kindOf = (el) => /gfield--input-type-(\w+)/.exec(el.className)?.[1] || '';
  const number = (el) => el.id.split('_').pop();
  function read(page) {
    const doc = parsed(page), form = formIn(doc), id = form.dataset.formid || form.id.split('_').pop();
    const from = page.indexOf(`gf_form_conditional_logic'][${id}]`), rules = objectAt(page, page.indexOf('logic:', from)), parts = objectAt(page, page.indexOf('dependents:', from));
    if (from < 0) throw new Error('the rules of the form');
    const masks = Object.fromEntries([...page.matchAll(/#input_\d+_(\d+)'\)\.mask\('([9?]+)'\)/g)].map(([, field, mask]) => [field, { min: mask.split('?')[0].length, max: mask.replace('?', '').length }]));
    const inside = new Map(); // a field: the section it is in, which hides it too
    for (const [section, all] of Object.entries(parts)) for (const x of all) if (String(x) !== section) inside.set(String(x), section);
    const fields = [...form.querySelectorAll('.gform_page')].flatMap((p, at) => [...p.querySelectorAll('.gfield')].map((el) => {
      const kind = kindOf(el), f = { id: number(el), page: at + 1, kind, hidden: /gfield_visibility_(hidden|administrative)|field_admin_only/.test(el.className), must: el.classList.contains('gfield_contains_required') };
      const label = el.querySelector('.gfield_label,.gsection_title')?.cloneNode(true);
      label?.querySelectorAll('.gfield_required').forEach((x) => x.remove());
      f.name = clean(label);
      if (kind === 'radio' || kind === 'checkbox') f.choices = [...el.querySelectorAll(`input[type=${kind}]`)].map((x) => ({ key: x.name, value: x.value, name: clean(el.querySelector(`label[for="${x.id}"]`)) || x.value }));
      const select = el.querySelector('select'), control = el.querySelector('input:not([name="MAX_FILE_SIZE"]),select,textarea');
      f.key = control?.name || '';
      if (select) f.choices = [...select.options].filter((o) => o.value && !o.classList.contains('gf_placeholder')).map((o) => ({ value: o.value, name: clean(o) }));
      f.initial = kind === 'radio' || kind === 'checkbox' || kind === 'consent' ? '' : control?.value || ''; // as the site counts a question that is not asked
      if (kind === 'date') f.order = /\b(dmy|mdy)/.exec(control.className)?.[1] || 'ymd';
      if (kind === 'consent') f.text = [el.querySelector('.gfield_consent_label'), el.querySelector('.gfield_consent_description')].filter((x) => x && (x.querySelectorAll('.gfield_required').forEach((r) => r.remove()), clean(x)));
      if (kind === 'html') f.text = [el];
      if (masks[f.id]) Object.assign(f, masks[f.id]);
      return f;
    }));
    const about = [...doc.querySelectorAll('.fl-rich-text li')].filter((x) => !form.contains(x)).map((x) => x);
    if (!fields.some((f) => f.kind === 'radio' && !f.hidden)) throw new Error('an empty form');
    return { id, doc, form, fields, byId: new Map(fields.map((f) => [f.id, f])), rules, inside, about, print: JSON.stringify(fields.map((f) => [f.id, f.page, f.kind, f.hidden, f.must, f.choices?.map((c) => c.value)])) };
  }

  // Which questions are asked, by the rules of the site and the answers so far.
  function asked(info, answers) {
    const known = new Map();
    const value = (f) => (f.hidden || !shown(f.id) ? f.initial : answers[f.id] ?? '');
    const holds = ({ fieldId, operator, value: want }) => {
      const f = info.byId.get(String(fieldId)), a = String(f ? value(f) : '').toLowerCase(), b = String(want).toLowerCase();
      if (operator === 'is') return a === b;
      if (operator === 'isnot') return a !== b;
      if (operator === 'contains') return !!b && a.includes(b);
      if (operator === 'starts_with') return !!b && a.startsWith(b);
      if (operator === 'ends_with') return !!b && a.endsWith(b);
      throw new Error(`a rule of another kind: ${operator}`);
    };
    const own = (id) => {
      const rule = info.rules[id]?.field;
      if (!rule?.rules?.length || rule.enabled === false) return true;
      const met = rule.logicType === 'all' ? rule.rules.every(holds) : rule.rules.some(holds);
      return (rule.actionType === 'show') === met;
    };
    function shown(id) {
      if (known.has(id)) return known.get(id);
      known.set(id, false); // two that depend on each other
      const section = info.inside.get(id), is = own(id) && (!section || shown(section));
      known.set(id, is);
      return is;
    }
    return Object.assign((f) => !f.hidden && shown(f.id), { holds: (f) => shown(f.id) }); // holds: also for what the site itself fills in
  }

  // ---- what is on the screen ----
  let info = null, state = '', turn = 0; // state: '', 'loading', 'away' or 'failed'
  let answers = {}, files = {}, wrong = {}; // by the number of the question, in the memory of the page only
  let stage = 'form', step = '', said = null, box = null, nodes = new Map(); // stage: 'form', 'approve' or 'sending'
  let car = { number: '', text: '' }, sure = ''; // sure: an ID number that was warned about once
  const MAX = 15, ALL = 40; // megabytes. The site allows more, but a message inside Chrome does not
  const is = (f, words) => words.test(f.name);
  const isId = (f) => f.kind === 'text' && is(f, /^מס(פר|['׳])? ?(ת["״]?ז|תעודת)/), isCar = (f) => f.kind === 'text' && is(f, /^מספר רכב/);

  async function ask(fields) {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:permit', ...(fields && { fields }) }).catch(() => null);
    if (answer?.page !== undefined) return answer.page;
    throw Object.assign(new Error('permit'), { state: answer?.away ? 'away' : 'failed' });
  }
  async function load() {
    const mine = ++turn;
    state = 'loading'; show();
    try {
      const next = read(await ask());
      asked(next, answers); // a rule that is not known is found now and not while filling
      if (mine !== turn) return;
      info = next; state = ''; nodes = new Map();
      about();
    } catch (e) { if (mine !== turn) return; console.warn('SuperSap', e); state = e.state || 'failed'; }
    show();
  }
  // What SAP knows about the student is filled in, and stays editable.
  let me = null;
  async function about() {
    me ||= SuperSapApi.personal().catch(() => { me = null; });
    const x = await me;
    if (!x || !info) return;
    const words = x.name.split(' '), put = (test, value) => { const f = value && info.fields.find((q) => !q.hidden && test(q)); if (f && !answers[f.id]) { answers[f.id] = value; const el = nodes.get(f.id)?.querySelector('input'); if (el) el.value = value; } };
    put(isId, x.identity); put((f) => is(f, /^שם פרטי$/), words.slice(0, -1).join(' ')); put((f) => is(f, /^שם משפחה$/), words.at(-1));
    put((f) => f.kind === 'email', x.mail || x.ownMail); put((f) => is(f, /נייד/), x.mobile.replace(/\D/g, '').replace(/^972/, '0'));
  }

  // The words of the site as they are, without anything that could run or lead astray.
  const KEPT = { P: 'p', OL: 'ol', UL: 'ul', LI: 'li', STRONG: 'strong', B: 'strong', U: 'u', BR: 'br' };
  function rich(node) {
    return [...node.childNodes].flatMap((n) => {
      if (n.nodeType === 3) return n.data.trim() ? [n.data.replace(/\s+/g, ' ')] : n.data ? [' '] : [];
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|INPUT)$/.test(n.tagName)) return [];
      const kids = rich(n);
      if (n.tagName === 'A') return /^https:/.test(n.getAttribute('href') || '') ? [h('a', { href: n.getAttribute('href'), target: '_blank', rel: 'noopener noreferrer' }, ...kids)] : kids;
      if (!KEPT[n.tagName] || (!kids.length && n.tagName !== 'BR')) return kids;
      return [h(KEPT[n.tagName], n.tagName === 'OL' && Number(n.getAttribute('start')) ? { start: Number(n.getAttribute('start')) } : {}, ...kids)];
    });
  }

  const digits = (f) => isId(f) || isCar(f) || !!f.max;
  function control(f) {
    const set = (value) => { answers[f.id] = value; delete wrong[f.id]; stage = 'form'; show(); };
    const quiet = (value) => { answers[f.id] = value; if (wrong[f.id] || stage === 'approve') { delete wrong[f.id]; stage = 'form'; show(); } };
    const must = f.must;
    if (f.kind === 'radio' || f.kind === 'select') {
      const el = h('select', { 'aria-label': f.name, onchange: () => { if (el.closest('[data-auto]')) delete el.closest('[data-auto]').dataset.auto; set(el.value); } }, h('option', { value: '' }, 'בחירה'), ...f.choices.map((c) => h('option', { value: c.value }, c.name)));
      el.value = answers[f.id] || '';
      return field(f.name, el, { must, wide: f.choices.some((c) => c.name.length > 40) });
    }
    if (f.kind === 'checkbox') {
      const [c] = f.choices;
      return h('div', { className: 'wide' }, f.name ? h('b', {}, f.name) : '', h('label', { className: 'tick' }, h('input', { type: 'checkbox', checked: !!answers[f.id], onchange: (e) => set(e.target.checked ? c.value : '') }), h('span', {}, c.name)));
    }
    if (f.kind === 'consent') return h('div', { className: 'wide' }, h('label', { className: 'tick' }, h('input', { type: 'checkbox', 'aria-label': f.text.length ? clean(f.text[0]) : f.name, checked: !!answers[f.id], onchange: (e) => set(e.target.checked ? '1' : '') }), h('span', {}, ...(f.text.length ? f.text.flatMap(rich) : [f.name]))));
    if (f.kind === 'fileupload') {
      const chosen = h('span', { className: 'soft' }), pick = button('בחירת קובץ', () => input.click(), undefined, { 'aria-label': `בחירת קובץ: ${f.name}` });
      const draw = () => chosen.replaceChildren(files[f.id] ? h('bdi', {}, files[f.id].name) : 'עוד לא נבחר קובץ');
      const input = h('input', { type: 'file', hidden: true, 'data-question': f.id, onchange: () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        if (file.size > MAX * 2 ** 20) { wrong[f.id] = `הקובץ גדול מדי. אפשר עד ${MAX} מגה-בייט.`; show(); return; }
        files[f.id] = file; delete wrong[f.id]; stage = 'form'; draw(); show();
      } });
      draw();
      return h('div', { className: 'field wide' }, h('span', {}, f.name, must ? h('i', {}, ' חובה') : ''), h('div', { className: 'filed' }, pick, input, chosen));
    }
    const kind = f.kind === 'date' ? 'date' : f.kind === 'email' ? 'email' : 'text';
    const input = h('input', { type: kind, value: answers[f.id] || '', autocomplete: 'off', ...(digits(f) && { inputMode: 'numeric', dir: 'ltr', maxLength: (f.max || 9) + 4 }), ...(kind === 'email' && { dir: 'ltr' }), oninput: () => {
      const value = digits(f) ? input.value.replace(/\D/g, '').slice(0, f.max || 9) : input.value; // pasted with dashes too
      if (value !== input.value) input.value = value;
      quiet(value);
      if (isCar(f)) known(f, value);
    } });
    return field(f.name, input, { must });
  }
  // The number of the car is asked twice from whoever renews, and tells its make and colour. Only the number is looked up.
  const bare = (text) => text.replace(/[^א-תa-z\d]/gi, '').replace(/(.)\1+/g, '$1').replace(/^א(?=א)/, '').toLowerCase();
  let looking = 0;
  function known(from, value) {
    clearTimeout(looking);
    const visible = asked(info, answers), put = (f, x) => { if (!answers[f.id] || nodes.get(f.id)?.dataset.auto) { answers[f.id] = x; delete wrong[f.id]; const node = nodes.get(f.id), el = node?.querySelector('input,select'); if (el) { el.value = x; node.dataset.auto = '1'; } } };
    const plate = from.page === 5 ? from : info.fields.find((f) => visible(f) && isCar(f) && f.page === 5), beside = (f) => visible(f) && f.kind === 'select' && info.inside.get(f.id) === info.inside.get(plate?.id);
    if (plate && plate !== from) put(plate, value);
    if (value.length < 7) return;
    looking = setTimeout(async () => {
      const make = info.fields.find((f) => beside(f) && is(f, /^יצרן/)), colour = info.fields.find((f) => beside(f) && is(f, /^צבע/));
      const x = await SuperSapApi.car(value, (make?.choices || []).map((c) => c.name)).catch(() => null);
      if (!x || !info) return;
      const best = (f, text) => text && f?.choices.filter((c) => bare(c.name).length > 1 && bare(text).startsWith(bare(c.name))).sort((a, b) => b.name.length - a.name.length)[0];
      const m = best(make, x.type), c = best(colour, x.color);
      if (m) put(make, m.value);
      if (c) put(colour, c.value);
      car = { number: value, text: [x.type, x.model, x.color].filter(Boolean).join(', ') };
      show();
    }, 400);
  }

  // ---- checking and sending ----
  function check() {
    const visible = asked(info, answers);
    wrong = {};
    for (const f of info.fields.filter(visible)) {
      const value = String(answers[f.id] || '').trim();
      if (f.kind === 'fileupload') { if (f.must && !files[f.id]) wrong[f.id] = 'צריך לצרף קובץ.'; }
      else if (/^(html|section)$/.test(f.kind)) continue;
      else if (f.must && !value) wrong[f.id] = /^(consent|checkbox)$/.test(f.kind) ? 'צריך לסמן כדי להמשיך.' : 'צריך למלא.';
      else if (value && isId(f) && !/^\d{9}$/.test(value)) wrong[f.id] = 'מספר תעודת הזהות הוא 9 ספרות, כולל ספרת הביקורת.';
      else if (value && isId(f) && !SuperSapApi.validId(value) && sure !== value) { sure = value; wrong[f.id] = 'ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על המשך.'; }
      else if (value && f.max && (value.length < f.min || value.length > f.max)) wrong[f.id] = 'המספר לא שלם.';
      else if (value && f.kind === 'email' && !/^\S+@\S+\.\S+$/.test(value)) wrong[f.id] = 'הכתובת לא תקינה.';
    }
    const size = info.fields.filter((f) => visible(f) && files[f.id]).reduce((n, f) => n + files[f.id].size, 0);
    if (!Object.keys(wrong).length && size > ALL * 2 ** 20) { said = { ok: false, text: `הקבצים גדולים מדי יחד. אפשר עד ${ALL} מגה-בייט.` }; return false; }
    return !Object.keys(wrong).length;
  }
  function onward() {
    said = null;
    stage = check() ? 'approve' : 'form';
    show();
    const first = stage === 'approve' ? box.end : box.form.querySelector('.bad'); // the first on the screen, which is not the order of the site
    first?.scrollIntoView({ block: 'center' });
    first?.querySelector('input:not([hidden]),select,button')?.focus({ preventScroll: true });
  }
  const packed = (file) => new Promise((done, failed) => { const r = new FileReader(); r.onload = () => done({ name: file.name, type: file.type, data: r.result.slice(r.result.indexOf(',') + 1) }); r.onerror = () => failed(r.error); r.readAsDataURL(file); });
  const written = (f, value) => { if (f.kind !== 'date' || f.order === 'ymd') return value; const [y, m, d] = value.split('-'); return (f.order === 'dmy' ? [d, m, y] : [m, d, y]).join('/'); };
  // One page as the site's own page would send it: what the site put in the form, and the answers up to this page.
  async function compose(form, page, visible) {
    const out = [];
    for (const el of form.querySelectorAll('input,select,textarea')) {
      if (!el.name || /^(submit|button|image)$/.test(el.type) || el.name === 'MAX_FILE_SIZE') continue;
      const holder = el.closest('.gfield'), f = holder && info.byId.get(number(holder));
      if (!holder) { out.push([el.name, el.value]); continue; }
      if (!f || f.page > page) continue;
      if (f.hidden) { if (visible.holds(f) && el.type !== 'file' && (!/^(radio|checkbox)$/.test(el.type) || el.checked)) out.push([el.name, el.value]); continue; }
      if (!visible(f)) continue;
      const value = answers[f.id] || '';
      if (el.type === 'file') { if (f.page === page && files[f.id]) out.push([el.name, await packed(files[f.id])]); }
      else if (el.type === 'radio' || el.type === 'checkbox') { if (value && el.value === value) out.push([el.name, el.value]); }
      else out.push([el.name, el.type === 'hidden' ? el.value : written(f, value)]);
    }
    return out;
  }
  const hiddenOf = (form, name) => form.querySelector(`input[name^="gform_${name}_page_number_"]`)?.value;
  function outcome(page) {
    const doc = parsed(page), done = doc.querySelector('[id^="gform_confirmation_wrapper"],[id^="gform_confirmation_message"]'), form = formIn(doc);
    if (done) return { done: clean(done) };
    const to = /gformRedirect\(\)\s*\{\s*document\.location\.href\s*=\s*(["'])(.*?)\1/.exec(page)?.[2]?.replace(/\\\//g, '/');
    if (to) return { done: '', to: /^https:\/\/([\w-]+\.)*technion\.ac\.il\//.test(to) ? to : '' };
    if (!form) return {};
    const errors = {};
    for (const el of form.querySelectorAll('.gfield_error')) errors[number(el)] = clean(el.querySelector('.validation_message')) || 'צריך לתקן.';
    const text = clean(doc.querySelector('.gform_validation_errors'));
    return { form, page: Number(hiddenOf(form, 'source')), refused: !!text || !!Object.keys(errors).length, errors, text };
  }
  const PLACE = ` אפשר לשאול במשרד אישורי הכניסה: ${OFFICE}`;
  async function send() {
    if (stage === 'sending') return;
    stage = 'sending'; said = null; step = 'פותח את הטופס של יחידת הביטחון...'; show();
    let last = false;
    try {
      const page = await ask(), fresh = read(page);
      if (fresh.print !== info.print) { info = fresh; nodes = new Map(); throw Object.assign(new Error('changed'), { changed: true }); }
      const visible = asked(info, answers), pages = Math.max(...info.fields.map((f) => f.page));
      for (let form = fresh.form, at = 1; ;) {
        const end = hiddenOf(form, 'target') === '0';
        if (end !== (at === pages)) throw new Error('not the page that was expected');
        const fields = await compose(form, at, visible);
        step = `שולח שלב ${at} מתוך ${pages}...`; show();
        last = end;
        const answer = outcome(await ask(fields));
        if (last && answer.done !== undefined) { said = { ok: true, text: 'הבקשה נשלחה ליחידת הביטחון.', more: answer.done, to: answer.to }; answers = {}; files = {}; nodes = new Map(); car = { number: '', text: '' }; about(); break; }
        if (answer.refused) { wrong = Object.fromEntries(Object.entries(answer.errors).filter(([id]) => visible(info.byId.get(id) || { hidden: true }))); said = { ok: false, text: 'יחידת הביטחון לא קיבלה את הטופס, והבקשה לא נשלחה.', more: Object.keys(wrong).length ? '' : [answer.text, ...Object.values(answer.errors)].join(' ') }; break; }
        if (!answer.form || !(answer.page > at)) throw new Error('not the next page');
        ({ form, page: at } = answer);
      }
    } catch (e) {
      console.warn('SuperSap', e);
      said = e.changed ? { ok: false, text: 'הטופס של יחידת הביטחון השתנה בינתיים, ולא נשלח כלום. התשובות שלך נשארו, וכדאי לעבור עליהן שוב.' }
        : last ? { ok: false, text: 'יחידת הביטחון לא ענתה אם הבקשה התקבלה. לפני ששולחים שוב, כדאי לבדוק אם הגיע מייל.', more: PLACE.trim() }
          : { ok: false, text: 'לא הצלחתי להשלים את הטופס מול יחידת הביטחון, והבקשה לא נשלחה. אפשר לנסות שוב.' };
    }
    stage = 'form'; step = ''; show();
    if (here()) box.said.scrollIntoView({ block: 'nearest' });
  }

  // ---- the screen ----
  const PARTS = { 3: 'מה צריך להכין', 4: 'הפרטים שלך', 5: 'הרכב', 6: 'מסמכים והערות' };
  const node = (f) => { if (!nodes.has(f.id)) { const el = control(f); el.dataset.field = f.id; nodes.set(f.id, el); } return nodes.get(f.id); };
  function marked(f) {
    const el = node(f), text = wrong[f.id];
    el.querySelector('.why')?.remove(); el.classList.toggle('bad', !!text);
    for (const x of el.querySelectorAll('input,select')) { x.setAttribute('aria-invalid', String(!!text)); x.disabled = stage === 'sending'; }
    if (text) el.append(h('small', { className: 'why' }, text));
    return el;
  }
  const FILLED = /^(radio|select|checkbox|consent|fileupload|text|email|date|html|section|textarea)$/;
  function drawForm() {
    const visible = asked(info, answers), all = info.fields.filter(visible), odd = all.find((f) => !FILLED.test(f.kind));
    if (odd) return [h('p', { className: 'notice' }, 'בטופס יש שאלה ש-SuperSap עוד לא יודע להציג, ולכן צריך למלא אותו באתר. ', h('a', { href: SITE, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחת הטופס'))];
    const consent = (f) => f.kind === 'consent' && f.page === 1, kinds = all.filter((f) => f.page < 3 && !consent(f)), out = [];
    out.push(h('section', { className: 'where' }, h('h3', {}, 'איזה תו'), h('div', { className: 'form permit' }, ...kinds.map(marked))));
    if (kinds.some((f) => f.must && !answers[f.id]) || !kinds.some((f) => f.page === 2)) return out; // everything after this depends on it
    const words = (f) => h('div', { className: 'wide words' }, ...rich(f.text[0]));
    for (const [page, name] of Object.entries(PARTS)) {
      const mine = all.filter((f) => f.page === Number(page)), last = page === '6';
      const parts = mine.filter((f) => !(last && /^(html|checkbox)$/.test(f.kind)));
      // The number of a car comes before the make and the colour, because it fills them in
      for (const plate of page === '5' ? parts.filter(isCar) : []) { parts.splice(parts.indexOf(plate), 1); parts.splice(parts.findIndex((f) => f.kind !== 'section' && info.inside.get(f.id) === info.inside.get(plate.id)), 0, plate); }
      if (parts.length) out.push(h('section', { className: 'where' }, h('h3', {}, name), page === '5' ? h('p', { className: 'soft', role: 'status' }, car.text ? `מולא לפי מאגר הרישוי: ${car.text}. כדאי לוודא שזה הרכב הנכון.` : 'היצרן והצבע מתמלאים לפי מספר הרכב, ממאגר הרישוי של משרד התחבורה.') : '',
        h('div', { className: 'form permit' }, ...parts.map((f) => (f.kind === 'html' ? words(f) : f.kind === 'section' ? h('b', { className: 'wide' }, f.name) : marked(f))))));
      if (last) out.push(h('section', { className: 'where' }, h('h3', {}, 'התנאים של יחידת הביטחון'), h('div', { className: 'terms', tabIndex: 0, role: 'group', 'aria-label': 'התנאים של יחידת הביטחון' }, ...(info.about.length ? [h('ul', {}, ...info.about.map((x) => h('li', {}, ...rich(x))))] : []), ...mine.filter((f) => f.kind === 'html').map(words)),
        h('div', { className: 'form permit' }, ...mine.filter((f) => f.kind === 'checkbox').map(marked), ...all.filter(consent).map(marked))));
    }
    const kind = kinds.at(-1), plate = all.find((f) => isCar(f) && f.page === 5), papers = all.filter((f) => files[f.id]).length;
    out.push(stage === 'form' ? h('div', { className: 'actions' }, button('המשך לאישור', onward, 'pill primary'))
      : h('div', { className: 'window' }, h('div', {}, h('b', {}, 'לשלוח את הבקשה ליחידת הביטחון?'), h('small', { dir: 'auto' }, kind.choices?.find((c) => c.value === answers[kind.id])?.name || ''),
        plate && answers[plate.id] ? h('small', {}, 'מספר רכב: ', ltr(answers[plate.id])) : '', h('small', {}, papers === 1 ? 'קובץ אחד' : `${papers} קבצים`), h('small', {}, 'הבקשה יוצאת בשמך, עם הפרטים וההתחייבויות שסימנת.')),
      h('div', { className: 'actions' }, button(stage === 'sending' ? step : 'אישור ושליחה', send, 'pill primary', { disabled: stage === 'sending' }), button('חזרה לעריכה', () => { stage = 'form'; show(); }, undefined, { disabled: stage === 'sending' }))));
    return out;
  }
  function show() {
    if (!box) return;
    const root = box.form.getRootNode(), was = root.activeElement, link = (name) => h('a', { className: 'pill soft-fill', href: SITE, target: '_blank', rel: 'noopener noreferrer' }, name);
    box.said.replaceChildren(...(said ? [h('div', { className: said.ok ? 'notice done' : 'notice' }, h('b', {}, said.text), said.more ? h('p', { dir: 'auto' }, said.more) : '', said.to ? h('p', {}, h('a', { href: said.to, target: '_blank', rel: 'noopener noreferrer' }, 'להמשך באתר של יחידת הביטחון')) : '')] : []));
    if (!info) {
      box.form.replaceChildren(...(state === 'loading' ? [soft('מביא את הטופס מיחידת הביטחון...')]
        : [h('p', { className: 'notice' }, state === 'away' ? 'האתר של יחידת הביטחון לא ענה. ' : 'לא הצלחתי לקרוא את הטופס של יחידת הביטחון. ', button('ניסיון נוסף', load, 'pill'), ' ', link('פתיחת הטופס'))]));
      return;
    }
    const kids = drawForm();
    box.form.replaceChildren(...kids);
    box.end = kids.at(-1);
    if (was && was !== root.activeElement && box.form.contains(was)) was.focus({ preventScroll: true });
  }
  function screen() {
    head('תו חניה', false, h('a', { className: 'pill soft-fill', href: SITE, target: '_blank', rel: 'noopener noreferrer' }, 'הטופס באתר'));
    box = { said: h('div', { role: 'status', className: 'said' }), form: h('div'), end: null };
    if (info || state === 'loading') show(); else load();
    return [box.said, box.form, links()];
  }
  return { screen, read, asked };
};

// Making SuperSap one's own: the order of the side bar, the credit bar and the main screen,
// more screens in the side bar, and shortcuts to any screen of SAP.
// Everything is kept in this browser only: prefs.layout and prefs.links.
globalThis.SuperSapCustom = ({ h, icon, head, go, render, store, prefs, entries, sections, small, phone, parts, say, forgetFrame, startPick }) => {
  const api = SuperSapApi, links = SuperSapLinks;
  const LINK = 'M7 4h10v16l-5-4-5 4z';
  let tiles = null, tilesError = false, undo = null;
  const button = (name, onclick, className = 'pill soft-fill', more = {}) => h('button', { className, onclick, ...more }, name);

  // ---- order: the student's own first, then whatever is new since ----
  const zone = (name) => prefs().layout[name] || {};
  function arrange(name, ids, extra = []) {
    const { order = [], off = [] } = zone(name);
    return [...order.filter((id) => ids.includes(id)), ...ids.filter((id) => !order.includes(id) && !extra.includes(id))].filter((id) => !off.includes(id));
  }
  function change(name, values) {
    undo = null;
    prefs().layout = { ...prefs().layout, [name]: { ...zone(name), ...values } };
    store({ layout: prefs().layout });
  }
  const without = (list = [], id) => list.filter((x) => x !== id);
  const hide = (name, id) => change(name, { off: [...without(zone(name).off, id), id], order: without(zone(name).order, id) });
  const reveal = (name, id, shown) => change(name, { off: without(zone(name).off, id), order: [...without(shown, id), id] });

  // Screens that are added only by whoever wants them. One with a tile is offered when SAP gives the student that tile.
  const optional = entries.filter((e) => e.optional).map((e) => e.view);
  const offered = (e) => !e.tile || (tiles || []).some((t) => e.tile.test(t.url));
  const all = () => [...entries.map((e) => ({ ...e, id: e.view })), ...prefs().links.map((l) => ({ ...l, icon: LINK, link: true }))];
  const nav = () => {
    const list = all(), ids = arrange('nav', list.map((e) => e.id), entries.filter((e) => e.extra).map((e) => e.view));
    if (ids.includes('today') && !zone('nav').order?.includes('today')) ids.unshift(...ids.splice(ids.indexOf('today'), 1)); // an order from before it was here
    return ids.map((id) => list.find((e) => e.id === id));
  };
  // The home screen: its parts, and the shortcuts in it. A small screen has an arrangement of its own.
  const QUICK = ['register', 'guests', 'requests', 'catalog'];
  const startZone = () => (small() ? 'today' : 'start'), quickZone = () => (small() ? 'quickSmall' : 'quick');
  const start = () => arrange(startZone(), Object.keys(parts));
  function quick() {
    const rest = all().map((e) => e.id).filter((id) => id !== 'today' && !QUICK.includes(id));
    return pickFrom(arrange(quickZone(), [...QUICK, ...rest], rest));
  }

  // On a small screen: a bar of its own with every screen in it, which scrolls sideways. Kept apart
  // from the side bar, so that arranging one never changes the other.
  const BAR = ['today', 'pinned', 'home', 'guests', 'register', 'catalog', 'requests', 'timetable', 'exams', 'degree'];
  const pickFrom = (ids) => { const list = all(); return ids.map((id) => list.find((e) => e.id === id)); };
  const tabs = () => { const ids = all().map((e) => e.id); return pickFrom(arrange('bar', [...BAR, ...ids.filter((id) => !BAR.includes(id))], optional)); };
  // Until 0.29 the bar held four, and "more" the rest. Both become the one bar, in the same order.
  function joinBar() {
    const { tabs: four, menu, ...layout } = prefs().layout;
    if (!four && !menu) return;
    const ids = all().map((e) => e.id), rest = ids.filter((id) => !BAR.slice(0, 4).includes(id));
    prefs().layout = { ...layout, old: four || {} };
    const first = arrange('old', [...BAR.slice(0, 4), ...rest], rest).slice(0, 4), off = (menu?.off || []).filter((id) => !first.includes(id));
    const order = [...new Set([...first, ...(menu?.order || [])])].filter((id) => !off.includes(id));
    prefs().layout = { ...layout, bar: layout.bar || { order, off } };
    store({ layout: prefs().layout });
  }

  // ---- moving: by dragging, or with the arrow keys on the handle ----
  function movable(box, name) {
    const items = () => [...box.children].filter((x) => x.dataset.id);
    const save = () => {
      const order = items().map((x) => x.dataset.id), at = name === startZone() ? start().indexOf('actions') : -1;
      if (at >= 0) order.splice(at, 0, 'actions'); // not in the list, and it keeps its place
      change(name, { order }); if (name === 'bar') redrawNav();
    };
    box.onpointerdown = (e) => {
      const item = e.target.closest('[data-id]');
      if (!item || e.button || e.target.closest('button:not(.grip)') || (small() && !e.target.closest('.grip'))) return; // a finger on the row scrolls
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      item.classList.add('held');
      const move = (m) => {
        const over = items().find((x) => { const r = x.getBoundingClientRect(); return x !== item && m.clientX >= r.left && m.clientX <= r.right && m.clientY >= r.top && m.clientY <= r.bottom; });
        if (!over) return;
        const a = item.getBoundingClientRect(), b = over.getBoundingClientRect(), list = items();
        const later = list.indexOf(item) < list.indexOf(over);
        const beside = a.top < b.bottom - 4 && b.top < a.bottom - 4; 
        const flow = getComputedStyle(box).direction === 'rtl' ? 1 : -1, x = (m.clientX - b.left - b.width / 2) * flow;
        const past = beside ? (later ? x < 0 : x > 0) : (later ? m.clientY > b.top + b.height / 2 : m.clientY < b.top + b.height / 2);
        if (!past || over.getAnimations().length) return; // still on its way
        over[later ? 'after' : 'before'](item);
        const c = over.getBoundingClientRect(); // the neighbour glides to its new place
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) over.animate([{ transform: `translate(${b.left - c.left}px,${b.top - c.top}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.32,.72,0,1)' });
      };
      const end = () => {
        box.removeEventListener('pointermove', move);
        for (const t of ['pointerup', 'pointercancel']) box.removeEventListener(t, end);
        item.classList.remove('held');
        item.querySelector('.grip').focus({ preventScroll: true });
        save();
      };
      box.addEventListener('pointermove', move);
      for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, end);
    };
    box.onkeydown = (e) => {
      const flow = getComputedStyle(box).direction === 'rtl' ? 1 : -1;
      const step = { ArrowUp: -1, ArrowRight: -flow, ArrowDown: 1, ArrowLeft: flow }[e.key], item = e.target.closest('[data-id]');
      if (!step || !item || !e.target.classList.contains('grip')) return;
      e.preventDefault();
      const next = items()[items().indexOf(item) + step];
      if (!next) return;
      next[step > 0 ? 'after' : 'before'](item);
      e.target.focus();
      save();
    };
  }
  const grip = (name, where = '') => h('button', { className: 'grip', 'aria-label': `הזזת ${name}${where}`, title: 'גרירה, או מקשי החיצים' }, icon('M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01'));
  const drop = (name, from, onclick) => h('button', { className: 'drop', 'aria-label': `הסרת ${name} ${from}`, title: 'הסרה', onclick }, icon('M7 7l10 10M17 7L7 17'));

  function removeLink(id) {
    prefs().links = prefs().links.filter((l) => l.id !== id);
    store({ links: prefs().links });
    for (const name of ['nav', 'bar', 'quick', 'quickSmall']) if (zone(name).order) change(name, { order: without(zone(name).order, id) });
    forgetFrame(id);
  }
  const editNav = () => nav().map((e) => h('div', { className: 'entry moving', 'data-id': e.id }, grip(e.name), h('span', {}, e.name),
    drop(e.name, 'מסרגל הצד', () => { if (e.link) removeLink(e.id); else hide('nav', e.id); render(); })));
  const editMeter = (name, ...inside) => h('div', { className: 'meter moving', 'data-id': name }, h('span', { className: 'tools' }, grip(name), drop(name, 'מהסרגל העליון', () => { hide('meters', name); render(); })), ...inside);

  // ---- shortcuts ----
  function addLink({ name, url }) {
    url = links.tidy(url) || url;
    if (!/^https?:\/\//i.test(url)) return false;
    const own = entries.find((e) => e.tile?.test(url)); // SuperSap has a screen of its own for it
    if (own) {
      const [name, shown] = small() ? ['bar', tabs()] : ['nav', nav()], ids = shown.map((e) => e.id);
      if (ids.includes(own.view)) return false;
      reveal(name, own.view, ids);
      return true;
    }
    if (prefs().links.some((l) => l.url === url)) return false;
    undo = null;
    prefs().links = [...prefs().links, { id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name, url }];
    store({ links: prefs().links });
    return true;
  }
  // A shortcut from before SuperSap had a screen of its own for it becomes that screen, where it was.
  function migrate() {
    joinBar();
    const old = prefs().links.map((l) => [l.id, entries.find((e) => e.tile?.test(l.url))?.view]).filter(([, to]) => to);
    if (!old.length) return;
    const to = new Map(old), layout = { ...prefs().layout }, swap = (ids) => [...new Set(ids.map((id) => to.get(id) || id))];
    const side = nav().map((e) => e.id), under = tabs().map((e) => e.id);
    for (const [name, z] of Object.entries(layout)) layout[name] = { ...z, order: swap(z.order || []), off: (z.off || []).filter((id) => !to.has(id)) };
    layout.nav = { ...layout.nav, order: swap(side) };
    layout.bar = { ...layout.bar, order: swap(under) };
    Object.assign(prefs(), { layout, links: prefs().links.filter((l) => !to.has(l.id)) });
    store({ layout, links: prefs().links });
  }
  // The application form refuses to be shown inside another page.
  const inside = (url) => new URL(url).origin === location.origin && !/\/zher_formrt/.test(url);

  // What SAP offers this student and SuperSap has no screen for. The application for studies
  // (zher_formrt) is left out: for someone who already studies it opens and closes at once.
  const COVERED = /#Modules-manage|#AcademicCourse-display|#GuestsApprovals-display|\/her_myrequest\/|\/zher_formrt/;
  function offers() {
    const seen = new Set(prefs().links.map((l) => l.url));
    return (tiles || []).map((t) => ({ ...t, url: links.tidy(t.url) })).filter((t) => t.url && !COVERED.test(t.url) && !entries.some((e) => e.tile?.test(t.url)) && !seen.has(t.url) && seen.add(t.url))
      .map((t) => ({ url: t.url, name: t.name, about: 'מסך של SAP' }));
  }

  // Everything that can be in the side bar and is not: under "more" at its end, ready to open.
  function rest() {
    const ids = nav().map((e) => e.id);
    return [...all().filter((e) => !ids.includes(e.id) && offered(e)), ...offers().map((t) => ({ ...t, id: `sap:${t.url}`, icon: LINK, link: true }))];
  }
  const link = (id) => prefs().links.find((l) => l.id === id) || rest().find((e) => e.link && e.id === id);
  const waiting = () => (tilesError ? h('button', { className: 'entry', onclick: () => { tilesError = false; askTiles(); redrawNav(); } }, 'רשימת המסכים של SAP לא נטענה. ', 'ניסיון נוסף') : tiles ? '' : h('p', { className: 'soft' }, 'מביא את רשימת המסכים מ-SAP...'));

  function homeParts() {
    const name = startZone(), off = zone(name).off || [], shown = quick(), ids = shown.map((e) => e.id);
    const where = quickZone(), rest = all().filter((e) => e.id !== 'today' && !ids.includes(e.id) && offered(e));
    const row = (id, title, suffix, remove) => h('li', { className: 'moving', 'data-id': id }, grip(title, suffix), h('span', { className: 'name' }, title), remove);
    const list = h('ul', { className: 'asks parts' }, ...start().filter((id) => id !== 'actions').map((id) => row(id, parts[id], small() ? '' : ' במסך הבית', drop(parts[id], 'ממסך הבית', () => { hide(name, id); render(); }))));
    const keys = h('ul', { className: 'asks parts' }, ...shown.map((e) => row(e.id, e.name, ' בקיצורים', drop(e.name, 'מהקיצורים', () => { hide(where, e.id); render(); }))));
    movable(list, name); movable(keys, where);
    return [h('h3', { className: 'section' }, 'מסך הבית'), list,
      off.length ? h('ul', { className: 'asks' }, ...off.map((id) => h('li', {}, h('span', { className: 'name' }, parts[id]), button('החזרה', () => { change(name, { off: without(off, id) }); render(); }, undefined, { 'aria-label': `החזרת ${parts[id]} למסך הבית` })))) : '',
      h('h3', { className: 'section', 'data-part': 'quick' }, 'עריכת הקיצורים במסך הפתיחה'), keys,
      rest.length ? h('div', { className: 'chips' }, ...rest.map((e) => button(`+ ${e.name}`, () => { reveal(where, e.id, ids); render(); }, undefined, { 'aria-label': `הוספת ${e.name} לקיצורים` }))) : ''];
  }

  // ---- the screen, on a phone ----
  const askTiles = () => { if (!tiles && !tilesError) return api.tiles().then((t) => { tiles = t; }, () => { tilesError = true; }).then(() => { if (here()) render(); else redrawNav(); }); return Promise.resolve(); };
  function customizeSmall() {
    head('התאמה אישית', false, button('סיום', () => go('today'), 'pill primary'));
    askTiles();
    const p = prefs(), bar = tabs(), off = (name) => zone(name).off || [];
    const list = (name, rows) => { const box = h('ul', { className: 'asks parts' }, ...rows); movable(box, name); return box; };
    const row = (id, name, ...more) => h('li', { className: 'moving', 'data-id': id }, grip(name), h('span', { className: 'name' }, name), ...more);
    const back = (name, id, title, where) => h('li', {}, h('span', { className: 'name' }, title), button('החזרה', () => { change(name, { off: without(off(name), id) }); render(); }, undefined, { 'aria-label': `החזרת ${title} ${where}` }));
    const inBar = bar.map((e) => e.id), hidden = all().filter((e) => off('bar').includes(e.id) && !e.optional);
    const own = entries.filter((e) => e.optional && !inBar.includes(e.view) && offered(e));
    return [
      h('p', { className: 'soft' }, phone ? 'גוררים לפי הנקודות. הכול נשמר לבד במכשיר הזה. הסידור של מסך רחב נשמר בנפרד.' : 'גוררים לפי הנקודות. הכול נשמר לבד, ולא משנה את התצוגה במסך רחב.'),
      h('h3', { className: 'section' }, 'הסרגל למטה'),
      h('p', { className: 'soft' }, 'הסרגל נגלל לצדדים. מה שלמעלה ברשימה מופיע בו ראשון.'),
      list('bar', bar.map((e) => row(e.id, e.name, drop(e.name, 'מהסרגל למטה', () => { if (e.link) removeLink(e.id); else hide('bar', e.id); render(); })))),
      hidden.length ? h('ul', { className: 'asks' }, ...hidden.map((e) => back('bar', e.id, e.name, 'לסרגל למטה'))) : '',
      ...homeParts(),
      h('h3', { className: 'section' }, 'מסכים נוספים'),
      h('ul', { className: 'asks' }, ...own.map((e) => h('li', {}, h('span', { className: 'name' }, e.name, h('small', {}, e.about)), button('הוספה', () => { reveal('bar', e.view, inBar); render(); }, undefined, { 'aria-label': `הוספת ${e.name} לסרגל למטה` }))), ...offers().map((t) => h('li', {}, h('span', { className: 'name' }, t.name, h('small', {}, t.about)), button('הוספה', () => { addLink(t); render(); }, undefined, { 'aria-label': `הוספת ${t.name} לסרגל למטה` })))),
      tilesError ? h('p', { className: 'notice' }, 'רשימת המסכים של SAP לא נטענה. ', button('ניסיון נוסף', () => { tilesError = false; render(); }, 'pill')) : !tiles ? h('p', { className: 'soft' }, 'מביא את רשימת המסכים מ-SAP...') : '',
      h('div', { className: 'actions' }, button('בחירת קיצור מתוך SAP', startPick)),
      ...names(p),
      h('div', { className: 'actions end' }, undo ? button('ביטול האיפוס', restore) : button('חזרה לברירת המחדל', () => reset(['bar', 'today', 'quickSmall'], phone))),
    ];
  }
  const names = (p) => (p.links.length ? [h('h3', { className: 'section' }, 'שמות הקיצורים'), h('ul', { className: 'asks names' }, ...p.links.map((l) => h('li', {}, h('input', { type: 'text', value: l.name, maxLength: 60, 'aria-label': `שם הקיצור ${l.name}`,
    onchange: (e) => { l.name = e.target.value.trim() || l.name; e.target.value = l.name; store({ links: p.links }); redrawNav(); } }), h('small', {}, inside(l.url) ? 'נפתח בתוך SuperSap' : 'נפתח בלשונית חדשה'))))] : []);
  // Only the arrangement of the kind of screen in use is reset.
  function reset(zones, links) {
    const p = prefs(), old = { layout: p.layout, links: p.links };
    const next = { layout: Object.fromEntries(Object.entries(p.layout).filter(([name]) => !zones.includes(name))), links: links ? [] : p.links };
    Object.assign(p, next);
    store(next);
    undo = old;
    say('הכול חזר לברירת המחדל.');
  }
  function restore() { if (!undo) return render(); Object.assign(prefs(), undo); store(undo); undo = null; say('ההתאמה שלך חזרה.'); }

  // ---- the screen ----
  function customize() {
    if (small()) return customizeSmall();
    head('התאמה אישית', false, button('סיום', () => leave(), 'pill primary'));
    askTiles();
    const p = prefs(), shown = nav().map((e) => e.id);
    const add = (name, about, onclick, where = 'לסרגל הצד') => h('li', {}, h('span', { className: 'name' }, name, about ? h('small', {}, about) : ''), button('הוספה', onclick, undefined, { 'aria-label': `הוספת ${name} ${where}` }));
    const own = entries.filter((e) => !shown.includes(e.view) && offered(e));
    const rows = h('ul', { className: 'asks parts' }, ...arrange('home', Object.keys(sections)).map((id) => h('li', { className: 'moving', 'data-id': id }, grip(sections[id]), h('span', { className: 'name' }, sections[id]),
      id === 'courses' ? '' : drop(sections[id], 'ממסך הקורסים', () => { hide('home', id); render(); }))));
    movable(rows, 'home');
    const off = (name) => zone(name).off || [];
    return [
      h('p', { className: 'soft' }, 'גוררים את הכפתורים בסרגל הצד ואת הסיווגים בסרגל העליון למקום שנוח לך. איקס מסיר, ומכאן אפשר להחזיר. הכול נשמר לבד, בדפדפן הזה בלבד.'),
      h('div', { className: 'window' }, h('div', {}, h('b', {}, 'חסר לך משהו מ-SAP?'), h('small', {}, matchMedia('(pointer:coarse)').matches ? 'SuperSap יזוז הצידה. לוחצים ב-SAP על מה שרוצים, והוא יתווסף לסרגל הצד.' : 'SuperSap יזוז הצידה. ב-SAP מחזיקים Shift או Ctrl ולוחצים על מה שרוצים, והוא יתווסף לסרגל הצד בעיצוב של SuperSap.')),
        button('בחירת קיצור מ-SAP', startPick, 'pill primary')),
      ...homeParts(),
      h('h3', { className: 'section' }, 'אפשר להוסיף לסרגל הצד'),
      h('ul', { className: 'asks' }, ...own.map((e) => add(e.name, e.about || '', () => { reveal('nav', e.view, shown); render(); })),
        ...offers().map((t) => add(t.name, t.about, () => { addLink(t); render(); }))),
      tilesError ? h('p', { className: 'notice' }, 'רשימת המסכים של SAP לא נטענה. ', h('button', { className: 'pill', onclick: () => { tilesError = false; render(); } }, 'ניסיון נוסף'))
        : !tiles ? h('p', { className: 'soft' }, 'מביא את רשימת המסכים מ-SAP...') : !own.length && !offers().length ? h('p', { className: 'soft' }, 'הכול כבר בסרגל הצד.') : '',
      ...names(p),
      ...(off('meters').length ? [h('h3', { className: 'section' }, 'אפשר להחזיר לסרגל העליון'), h('ul', { className: 'asks' }, ...off('meters').map((name) => add(name, '', () => { change('meters', { off: without(off('meters'), name) }); render(); }, 'לסרגל העליון')))] : []),
      h('h3', { className: 'section' }, 'מסך הקורסים'), rows,
      off('home').length ? h('ul', { className: 'asks' }, ...off('home').map((id) => add(sections[id], '', () => { change('home', { off: without(off('home'), id) }); render(); }, 'למסך הקורסים'))) : '',
      h('div', { className: 'actions end' }, undo ? button('ביטול האיפוס', restore) : button('חזרה לברירת המחדל', () => reset(['nav', 'meters', 'home', 'start', 'quick'], true))),
    ];
  }
  let here = () => false, redrawNav = () => {}, leave = () => go('today');
  const connect = (hooks) => { ({ here, redrawNav, leave } = hooks); };
  // Whether SAP gives this student the screen. null: not known yet.
  const given = (view) => { const e = entries.find((x) => x.view === view); return !e?.tile || (tiles ? offered(e) : null); };
  const again = () => { if (!tiles) tilesError = false; return askTiles(); };
  return { given, again, arrange, start, quick, nav, rest, link, waiting, askTiles, tabs, movable, editNav, editMeter, customize, addLink, migrate, inside, connect };
};

// The search on the home screen: one field that leads straight to a screen, a course, an exam, a request, a grade
// or a charge. It looks only in what SuperSap already read or reads from SAP by itself, and nothing that is typed is
// sent anywhere. Exposes globalThis.SuperSapFind.
globalThis.SuperSapFind = ({ h, icon, ltr, num, phone, screens, open, actions, sources, today }) => {
  const LOOK = 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21';
  // Other words that students use for the same screen.
  const ALSO = {
    home: 'קורסים מקצועות הלימודים שלי courses', register: 'הרשמה להירשם ביטול רישום החלפת קבוצה ממתינים registration', pinned: 'שמורים מועדפים', catalog: 'חיפוש קורס מקצוע פקולטה סילבוס catalog',
    requests: 'אישור לימודים אישור סטודנט תדפיס גיליון ציונים טופס טפסים מסמכים בקשה requests', guests: 'רכב כניסה מבקר אורחים שער guest', exams: 'מבחן מבחנים בחינות מועד א מועד ב בוחן חדר exams', bookme: 'ספריה ספרייה חדר לימוד חדרים מקום ללמוד bookme',
    cheesefork: 'cheesefork מערכת', marks: 'ציון ממוצע סריקה grades', timetable: 'שיעורים לוח שעות מערכת שבוע timetable schedule', degree: 'נקז נקודות זכות התקדמות credits', print: 'מדפסת להדפיס print', parking: 'חנייה חניון רכב תו parking',
    payments: 'תשלום לשלם שכר לימוד שכל חוב כסף מעונות שכר דירה מלגה זיכוי payments', personal: 'כתובת טלפון מייל פרטים אישיים עדכון', audit: 'סיום תואר השלמות', graduation: 'סגירת תואר דיפלומה', thesis: 'מחקר מנחה thesis', hours: 'שעות עבודה משכורת מתרגל', approvals: 'שעות עובדים', substitutions: 'המרת קורס החלפה', additions: 'הוספת מקצוע',
  };
  const plain = (s) => (s || '').toLowerCase().replace(/[\u0591-\u05c7"'׳״.\-־,()]/g, ' ').replace(/\s+/g, ' ').trim();
  const tight = (s) => (s || '').toLowerCase().replace(/[\u0591-\u05c7"'׳״.]/g, '');
  let typed = '', data = null, asked = 0, shown = 6;

  // How well a text answers what was typed: 0 is not at all. The beginning of a word is worth more than its middle.
  function score(words, name, more = '') {
    const a = ` ${plain(name)} ${tight(name)}`, b = ` ${plain(more)} ${tight(more)}`;
    let sum = 0;
    for (const w of words) {
      const at = a.startsWith(` ${w}`) ? 8 : a.includes(` ${w}`) ? 6 : b.includes(` ${w}`) ? 4 : w.length > 2 && a.includes(w) ? 2 : w.length > 2 && b.includes(w) ? 1
        : w.length > 3 && /^[הבלמוכש]/.test(w) && `${a}${b}`.includes(` ${w.slice(1)}`) ? 1 : 0; // "למבחנים", "הציונים"
      if (!at) return 0;
      sum += at;
    }
    return sum;
  }
  const best = (list, words, text) => list.map((x) => [score(words, ...text(x)), x]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).map(([, x]) => x);

  // Whatever is not here yet is asked of SAP once the field is used. What fails is only missing from the results.
  function gather() {
    if (data) return;
    const mine = data = {};
    for (const [key, load] of Object.entries(sources)) Promise.resolve().then(load).then((x) => { mine[key] = x; if (mine === data) draw(); }, () => { mine[key] ??= []; if (mine === data) draw(); });
  }

  const date = (d) => d.toLocaleDateString(SuperSapWords.locale(), { day: 'numeric', month: 'long' });
  function groups(words) {
    const d = data || {}, one = (name, list) => ({ name, list });
    const seen = new Set((d.mine || []).map((c) => c.id));
    return [
      one('מסכים', [...best(screens(), words, (e) => [e.name, `${e.about || ''} ${ALSO[e.view] || ''}`]).map((e) => ({ name: e.name, about: e.about, icon: e.icon, run: () => open.entry(e), href: e.outside })),
        ...best(actions(), words, (a) => [a.name, a.also]).map((a) => ({ name: a.name, icon: a.icon, run: a.run }))]),
      one('הקורסים שלי', best(d.mine || [], words, (c) => [c.name, c.id]).map((c) => ({ name: c.name, about: [ltr(c.id), c.group ? `, קבוצה ${c.group}` : ''], run: () => open.course(c.id) }))),
      one('מבחנים', best((d.exams || []).filter((x) => x.end > Date.now()), words, (x) => [x.name, `${x.course} ${x.kind} מבחן`]).map((x) => ({ name: x.name, about: `${x.kind}, ${date(x.day)}`, run: () => open.view('exams') }))),
      one('הגשת בקשה', best(d.kinds || [], words, (t) => [t.name, 'בקשה טופס']).map((t) => ({ name: t.name, run: () => open.kind(t) }))),
      one('הבקשות שלי', best(d.requests || [], words, (r) => [r.name, `${r.status} ${r.detail}`]).map((r) => ({ name: r.name, about: [r.status, isNaN(r.at) ? '' : date(r.at)].filter(Boolean).join(', '), run: () => open.view('requests') }))),
      one('ציונים', best((d.marks || []).filter((c) => c.mark), words, (c) => [c.name, `${c.id} ציון`]).map((c) => ({ name: c.name, about: [c.semester, c.semester ? ', ' : '', /\d/.test(c.mark) ? `ציון ${c.mark}` : c.mark], run: () => open.view('marks') }))),
      one('חיובים ותשלומים', best((d.fees || []).flatMap((s) => s.items.map((x) => ({ ...x, semester: s.name }))), words, (x) => [x.name, `${x.semester} חיוב`]).map((x) => ({ name: x.name, about: x.semester, run: () => open.view('payments') }))),
      one('קטלוג קורסים', best((d.catalogue || []).filter((c) => !seen.has(c.id)), words, (c) => [c.name, `${c.id}`]).map((c) => ({ name: c.name, about: [ltr(c.id), c.points ? `, ${num(c.points)} נק"ז` : '', c.faculty ? `, ${c.faculty}` : ''], run: () => open.course(c.id) }))),
    ].filter((g) => g.list.length);
  }

  const input = h('input', { type: 'search', 'aria-label': 'חיפוש ב-SuperSap', autocomplete: 'off', enterKeyHint: 'go',
    onfocus: gather, oninput: () => { typed = input.value; asked++; shown = 6; gather(); draw(); } });
  const box = h('div', { className: 'found' }), status = h('p', { className: 'soft', role: 'status' });
  const whole = h('div', { className: 'seekall', role: 'search', onkeydown: keys }, h('div', { className: 'find' }, icon(LOOK), input), status, box);
  const rows = () => [...box.querySelectorAll('.hit')];
  function row(x) {
    const inner = [x.icon ? icon(x.icon) : '', h('span', {}, h('b', {}, x.name), x.about?.length ? h('small', {}, ...[x.about].flat()) : '')];
    return x.href ? h('a', { className: 'hit', href: x.href, target: '_blank', rel: 'noopener noreferrer' }, ...inner) : h('button', { className: 'hit', onclick: () => { clear(); x.run(); } }, ...inner);
  }
  function draw() {
    const words = plain(typed).split(' ').filter(Boolean), root = box.getRootNode(), held = rows().indexOf(root.activeElement);
    today()?.classList.toggle('seeking', !!words.length);
    if (!words.length) { box.replaceChildren(); status.textContent = ''; return; }
    const all = groups(words), n = all.reduce((sum, g) => sum + g.list.length, 0), waiting = Object.keys(sources).some((k) => !data?.[k]);
    status.textContent = n ? '' : waiting ? 'מחפש...' : 'לא נמצאו תוצאות. אפשר לנסות מילה אחרת, או מספר קורס.';
    box.replaceChildren(...all.map((g) => h('section', {}, h('h3', { className: 'section' }, g.name), ...g.list.slice(0, shown).map(row),
      g.list.length > shown ? h('button', { className: 'pill soft-fill', onclick: () => { shown += 30; draw(); } }, `עוד ${g.list.length - shown}`) : '')));
    if (held >= 0) rows()[held]?.focus({ preventScroll: true });
  }
  // Enter opens the first result, and the arrows move between them.
  function keys(e) {
    if (e.defaultPrevented || e.isComposing) return;
    const list = rows(), at = list.indexOf(box.getRootNode().activeElement);
    if (e.key === 'Enter' && e.target === input) { e.preventDefault(); list[0]?.click(); }
    else if (e.key === 'ArrowDown' && list.length) { e.preventDefault(); list[Math.min(at + 1, list.length - 1)].focus(); }
    else if (e.key === 'ArrowUp' && at >= 0) { e.preventDefault(); (list[at - 1] || input).focus(); }
  }
  function clear() { typed = input.value = ''; shown = 6; data = null; draw(); }
  // Kept between drawings of the screen, so what was typed stays.
  function field() {
    input.placeholder = phone() ? 'חיפוש' : 'חיפוש: קורס, מבחן, בקשה, ציון או מסך';
    if (typed) queueMicrotask(draw);
    return whole;
  }
  // SAP answered with something newer: what was found is looked for again.
  const fresh = () => { if (!data) return; data = null; if (typed) gather(); };
  return { field, clear, input, fresh };
};

// What a small screen adds: a bar at the bottom, "today", a timetable by day, and the copy
// that is kept on the phone. The same screens serve the extension and the web version.
globalThis.SuperSapMobile = ({ h, ltr, icon, num, head, go, glide, render, api, state, info, periodCard, rooms }) => {
  const small = matchMedia('(max-width:700px),(max-height:500px) and (pointer:coarse)'); // the second: a phone held sideways
  // The bar holds the student's own choice of screens (custom.js). It scrolls sideways, and the settings are always last.
  const SHORT_NAMES = { home: 'קורסים', pinned: 'נעוצים', bookme: 'מרחבי לימוד', requests: 'בקשות', catalog: 'קטלוג', timetable: 'מערכת', exams: 'מבחנים', degree: 'נק"ז', marks: 'ציונים', payments: 'תשלומים', print: 'הדפסות' };
  const PARENT = { newRequest: 'requests', guest: 'guests', customize: 'more' };
  const MORE = { name: 'עוד', id: 'more', view: 'more', icon: 'M5 12h.01M12 12h.01M19 12h.01' };
  const SETTINGS = { name: 'הגדרות', id: 'more', view: 'more', icon: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4' };
  function tabs(list, view, app, open) {
    const at = PARENT[view] || view, here = (e) => (e.link ? view === 'app' && app === e.id : at === e.view);
    return [...list, SETTINGS].map((e) => {
      const props = { className: 'tab', 'aria-current': here(e) ? 'page' : 'false', onclick: () => open(e) };
      return h('button', props, icon(e.icon), h('span', {}, SHORT_NAMES[e.id] || e.name));
    });
  }

  // ---- the timetable by day ----
  const SHORT = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
  let day = null, week = false;
  const weekday = () => new Date().getDay(); // 0 is Sunday, as in api.DAYS
  const chosen = () => day ?? (weekday() < 5 ? weekday() : 0);
  const reset = () => { day = null; week = false; };
  // The days that have something in them are marked. null: the whole week is shown.
  const only = () => (small.matches && !week ? chosen() : null);
  function dayBar(busy) {
    if (!small.matches) return '';
    const button = (text, label, on, press, dot) => h('button', { className: 'dayname', 'aria-pressed': String(on), 'aria-label': label, onclick: () => { const at = () => (week ? 6 : chosen()), was = at(); press(); render(); glide(Math.sign(at() - was)); } }, text, dot ? h('i', { className: 'dot' }) : '');
    return h('div', { className: 'days', role: 'group', 'aria-label': 'בחירת יום' },
      ...SHORT.slice(0, busy.has(5) ? 6 : 5).map((s, d) => button(s, `יום ${api.DAYS[d]}${busy.has(d) ? '' : ', אין שיעורים'}`, !week && chosen() === d, () => { week = false; day = d; }, busy.has(d))),
      button('שבוע', 'כל השבוע', week, () => { week = true; }));
  }

  // ---- today ----
  const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const lesson = (m) => info(m.course.name, [
    ['מתי', `יום ${api.DAYS[m.day]}, `, ltr(`${m.from}-${m.to}`)], ['סוג', m.type], ['איפה', rooms(m.room)], ['סגל', m.staff.join(', ')], ['קבוצה', m.course.group],
  ].filter(([, text]) => text));

  // The lesson that is on now, or the next one within a week and before the semester ends.
  function nextLesson(s) {
    const now = new Date(), clock = now.getHours() * 60 + now.getMinutes();
    const all = state.plans(s.id).filter((c) => c.fromSap).flatMap(state.meetings).sort((a, b) => a.from.localeCompare(b.from));
    for (let i = 0; i <= 7; i++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (date.getTime() + 864e5 <= s.begin || date.getTime() > s.end.getTime() + 864e5) continue;
      const m = all.find((x) => x.day === date.getDay() && (i || minutes(x.to) > clock));
      if (!m) continue;
      const left = minutes(m.from) - clock;
      return { ...m, when: i === 0 ? (left <= 0 ? 'עכשיו' : left < 90 ? `בעוד ${left} דקות` : 'היום') : i === 1 ? 'מחר' : `יום ${api.DAYS[m.day]}` };
    }
    return null;
  }
  const PARTS = { window: 'חלון הרישום', actions: 'הקיצורים', lesson: 'השיעור הבא', exam: 'המבחן הבא' };
  const count = (n, one, many) => (n ? (n === 1 ? one : `${n} ${many}`) : '');

  // The usual shortcuts say more than their name in the menu.
  const TILES = { register: ['רישום לקורסים', () => count(state.waitingCourses(), 'קורס אחד ממתין', 'קורסים ממתינים') || 'הרשמה והחלפת קבוצה'], guests: ['הזמנת אורח', () => 'אישור כניסה לרכב'],
    requests: ['בקשות ואישורים', () => 'אישורים, תדפיסים וטפסים'], catalog: ['חיפוש קורס', () => 'קבוצות, מקומות וממוצעים'] };
  function today(order, quick) {
    head('בית', false);
    const s = state.current();
    if (!s) return [state.waiting()];
    const tile = (e) => { const [name, about] = TILES[e.id] || [e.name, () => e.about || '']; return h('button', { className: 'action', 'aria-label': name, onclick: () => state.open(e) }, icon(e.icon), h('b', {}, name), h('small', {}, about())); };
    const parts = {
      window: () => periodCard(),
      actions: () => h('div', {}, h('div', { className: 'doing' }, ...quick.map(tile)), h('button', { className: 'pill edit', onclick: state.edit }, 'עריכת הקיצורים')),
      lesson: () => {
        const m = nextLesson(s);
        return h('div', {}, h('h3', { className: 'section' }, 'השיעור הבא'), m ? h('button', { className: 'nextexam mine', style: state.hue(m.course.id), onclick: () => lesson(m) },
          h('span', { className: 'hours' }, h('b', {}, ltr(m.from)), h('small', {}, ltr(m.to))),
          h('span', { className: 'what' }, h('span', { className: 'name' }, m.course.name), h('span', {}, `${m.when}, ${m.type}`), h('span', {}, rooms(m.room))))
          : h('p', { className: 'soft' }, state.syncing() ? 'מביא את השיעורים שלך מ-SAP...' : 'אין שיעורים בשבוע הקרוב.'));
      },
      exam: () => {
        const x = state.tests()?.find((t) => t.end > Date.now());
        const days = x && Math.round((x.day - new Date().setHours(0, 0, 0, 0)) / 864e5);
        return h('div', {}, h('h3', { className: 'section' }, 'המבחן הבא'), x ? h('button', { className: 'nextexam mine', style: state.hue(x.course), onclick: () => go('exams') },
          h('span', { className: 'big' }, days ? String(days) : 'היום', days ? h('small', {}, days === 1 ? 'יום' : 'ימים') : ''),
          h('span', { className: 'what' }, h('span', { className: 'name' }, x.name), h('span', {}, `${x.kind}, ${x.day.toLocaleDateString(SuperSapWords.locale(), { day: 'numeric', month: 'long' })}`, x.time ? ', ' : '', x.time ? ltr(x.time.from) : ''),
            h('span', {}, x.rooms.map((r) => rooms(r.name)).join(', ') || 'החדר עוד לא פורסם')))
          : h('p', { className: 'soft' }, state.tests() ? 'אין מבחנים קרובים.' : state.testsError() ? 'המבחנים לא נטענו מ-SAP.' : 'מביא את המבחנים...'));
      },
    };
    return [state.failed(), ...order.map((id) => parts[id]())];
  }

  // ---- the end of the bar ----
  function more(settings) {
    head('הגדרות', false);
    return [h('div', { className: 'menu' }, ...settings)];
  }

  // ---- the copy that is kept on the phone ----
  // Only what is needed to look at: no request ids, no documents and no guests.
  function snapshot(progress) {
    const s = state.shown(), show = (code) => rooms(code);
    return { v: 1, at: Date.now(), sem: s.name, begin: +s.begin, end: +s.end,
      courses: state.plans(s.id).map((c) => ({ id: c.id, name: c.name, points: c.points, group: c.group, sap: !!c.fromSap, status: c.status,
        hue: Number(/\d+/.exec(state.hue(c.id))[0]), times: state.meetings(c).map((m) => ({ day: m.day, from: m.from, to: m.to, type: m.type, room: show(m.room), staff: m.staff.join(', ') })) })),
      exams: (state.tests() || []).map((x) => ({ name: x.name, kind: x.kind, day: +x.day, end: +x.end, from: x.time?.from || '', to: x.time?.to || '', room: x.rooms.map((r) => show(r.name)).join(', ') })),
      credits: progress ? [progress.total, ...progress.rows].filter((r) => r.done || r.now || r.need).map((r) => ({ name: r.name, done: r.done, now: r.now, need: r.need })) : [] };
  }
  const pack = (data) => btoa(Array.from(new TextEncoder().encode(JSON.stringify(data)), (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  return { small, MORE, PARENT, tabs, PARTS, only, dayBar, reset, today, more, lesson, snapshot, pack };
};

// The same data on the computer and on the phone. What comes from SAP is the same by itself.
// What the student decided is kept in each browser, and SuperSap has no server, so it is
// carried by a code that the student copies here and pastes there.
// The arrangement of the screens is not in it: each device keeps its own.
globalThis.SuperSapSame = ({ h, icon, prefs, store, pack, done }) => {
  const MARK = 'supersap-mine:';
  const text = (x, max = 200) => (typeof x === 'string' ? x.slice(0, max) : '');
  const amount = (x) => (Number.isFinite(x) && x >= 0 && x <= 400 ? x : null);
  const own = (c) => !c.fromSap || (c.sapGroup && c.group !== c.sapGroup); // added here, or a switch that was not sent
  const keep = (c) => ({ id: c.id, name: c.name, points: c.points, group: c.group, key: c.key, events: c.events, sap: !!c.fromSap });

  function code() {
    const p = prefs();
    const plans = Object.fromEntries(Object.entries(p.plans).map(([s, list]) => [s, list.filter(own).map(keep)]));
    return MARK + pack({ v: 1, sorted: p.sorted, needs: p.needs, catalogue: p.catalogue, plans });
  }

  // Everything is checked: a code may arrive cut, or from someone else.
  function read(typed) {
    const [, body] = /supersap-mine:([\w-]+)/.exec(typed.replace(/\s+/g, '')) || [];
    if (!body) return null;
    let x;
    try { x = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch { return null; }
    if (x?.v !== 1) return null;
    const pairs = (o, key, value) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => key.test(k)).map(([k, v]) => [k, value(v)]).filter(([, v]) => v !== null && v !== ''));
    const course = (c) => (/^\d{8}$/.test(c?.id) ? { id: c.id, name: text(c.name), points: amount(c.points) ?? 0, group: text(c.group, 20), key: text(c.key, 60), sap: !!c.sap,
      events: (Array.isArray(c.events) ? c.events : []).map((e) => ({ type: text(e?.type), room: text(e?.room), staff: (Array.isArray(e?.staff) ? e.staff : []).map((n) => text(n)),
        times: (Array.isArray(e?.times) ? e.times : []).filter((t) => t?.day >= 0 && t.day <= 6 && /^\d\d:\d\d$/.test(t.from) && /^\d\d:\d\d$/.test(t.to)).map(({ day, from, to }) => ({ day, from, to })) })) } : null);
    return {
      sorted: pairs(x.sorted, /^\d{8}$/, (v) => (typeof v === 'string' ? text(v, 60) : v?.kind ? { kind: text(v.kind, 60), to: text(v.to, 60), n: amount(v.n) ?? 0 } : null)),
      needs: pairs(x.needs, /^.{1,60}$/, amount), catalogue: text(x.catalogue, 10),
      plans: pairs(x.plans, /^\d{4}-20[0-2]$/, (list) => (Array.isArray(list) ? list.map(course).filter(Boolean) : null)),
    };
  }

  let updated = false; // said until the student leaves the screen, whatever SAP brings meanwhile
  function take(x) {
    const p = prefs(), plans = { ...p.plans };
    for (const s of new Set([...Object.keys(plans), ...Object.keys(x.plans)])) {
      const booked = (plans[s] || []).filter((c) => c.fromSap), sent = x.plans[s] || [];
      plans[s] = [...booked.map((c) => { const w = sent.find((y) => y.id === c.id && y.sap); return w ? { ...c, group: w.group, key: w.key, events: w.events } : c; }),
        ...sent.filter((y) => !y.sap && !booked.some((c) => c.id === y.id)).map(({ sap, ...c }) => ({ ...c, fromSap: false, status: '' }))].sort((a, b) => a.id.localeCompare(b.id));
    }
    const next = { sorted: x.sorted, needs: x.needs, catalogue: x.catalogue, plans };
    Object.assign(p, next);
    store(next);
    updated = true;
    done();
  }

  function card() {
    const status = h('p', { role: 'status', className: 'soft' });
    const box = h('textarea', { 'aria-label': 'הקוד מהמכשיר השני', placeholder: 'מדביקים כאן את הקוד', dir: 'ltr', autocomplete: 'off', spellcheck: false });
    const copy = async () => {
      const mine = code();
      try { await navigator.clipboard.writeText(mine); status.textContent = 'הקוד הועתק. שולחים אותו לעצמך, ופותחים את המסך הזה במכשיר השני.'; } catch { box.value = mine; box.select(); status.textContent = 'הקוד מופיע בתיבה. מעתיקים אותו משם.'; }
    };
    const paste = () => {
      const x = read(box.value);
      if (x) take(x); else status.textContent = 'זה לא קוד שלם של SuperSap. מעתיקים אותו שוב במכשיר השני.';
    };
    return h('div', {}, updated ? h('p', { className: 'notice', role: 'status' }, 'הנתונים עודכנו לפי המכשיר השני.') : '', h('details', { className: 'more same' }, h('summary', {}, h('span', { className: 'name' }, 'אותם נתונים במחשב ובנייד'), icon('M6 9l6 6 6-6')),
      h('p', { className: 'soft' }, 'מה שמגיע מ-SAP זהה בשניהם. סיווגים, תיקוני מספרים, בחירת הקטלוג והקורסים שבתכנון נשמרים בכל מכשיר לחוד, ומעבירים אותם בקוד. הקוד לא נשלח לשום שרת של SuperSap.'),
      h('button', { className: 'pill soft-fill', onclick: copy }, 'העתקת הקוד מכאן'), box,
      h('p', { className: 'soft' }, 'העדכון מחליף את מה ששמור במכשיר הזה. סידור המסכים לא משתנה.'),
      h('button', { className: 'pill primary', onclick: paste }, 'עדכון המכשיר הזה'), status));
  }
  return { card, clear: () => { updated = false; } };
};

// Courses from CheeseFork, pinned in SAP. cheesefork.js notes them, and here they are offered.
// The first time the student confirms, and can choose there that new ones are pinned by themselves.
//  prefs.cheese      what CheeseFork shows, by semester
//  prefs.cheeseDone  what was already handled: never sent again by itself, so a course that
//                    the student unpinned stays unpinned
//  prefs.cheeseAuto  the student's choice
globalThis.SuperSapCheese = ({ h, act, store, prefs, pins, setPins, semesters, say, redraw, choose }) => {
  const api = SuperSapApi;
  const count = (n) => (n === 1 ? 'קורס אחד' : `${n} קורסים`);
  const listed = (s) => prefs().cheese[s.id]?.ids || [];
  const booked = (s, id) => (prefs().plans[s.id] || []).some((c) => c.id === id && c.fromSap);
  const missing = (s, pinned = pins(s.id)) => (pinned ? listed(s).filter((id) => !pinned.some((p) => p.id === id) && !booked(s, id)) : []);
  const unhandled = (s, ids) => ids.filter((id) => !(prefs().cheeseDone[s.id] || []).includes(id));
  // A course that SAP does not offer in the semester cannot be pinned in it.
  async function known(s, ids) {
    const all = new Map((await api.courses(s)).map((c) => [c.id, c]));
    return { found: ids.filter((id) => all.has(id)).map((id) => all.get(id)), absent: ids.filter((id) => !all.has(id)) };
  }
  // Marked before sending: a lost answer must not lead to a second try.
  async function mark(s, ids) {
    const { cheeseDone = {} } = await chrome.storage.local.get('cheeseDone');
    prefs().cheeseDone = { ...cheeseDone, [s.id]: [...new Set([...(cheeseDone[s.id] || []), ...ids])] };
    await chrome.storage.local.set({ cheeseDone: prefs().cheeseDone });
  }
  // One after the other. Without an answer from SAP it stops rather than keep sending.
  async function send(s, list) {
    const sent = [], failed = [];
    for (const c of list) {
      try { await api.pin(s, c.id); sent.push(c); } catch (e) { failed.push(`${c.name}: ${e.message}`); if (!e.sap) break; }
    }
    if (sent.length) setPins(s.id, [...(pins(s.id) || []).filter((p) => !sent.some((c) => c.id === p.id)), ...sent.map((c) => ({ id: c.id, name: c.name, points: c.points, refs: [] }))]);
    return { sent, failed };
  }
  // Two SAP tabs must not pin the same course twice.
  const alone = (run) => navigator.locks.request('supersap:cheese', run);

  function ask(s) {
    const names = h('ul', { className: 'plain' });
    const auto = h('input', { type: 'checkbox', checked: true });
    let ready = [];
    act({
      title: 'נעיצת הקורסים מצ\'יזפורק', button: 'נעיצת כולם',
      text: [names, `הקורסים יישמרו ברשימת הפריטים שנבחרו ב-SAP, ל${s.name}. נעיצה היא לא רישום.`,
        prefs().cheeseAuto ? '' : h('label', { className: 'tick' }, auto, 'מעכשיו לנעוץ לבד כל קורס חדש מצ\'יזפורק')],
      prepare: async () => {
        const { found, absent } = await known(s, missing(s, await api.pinned(s)));
        ready = found;
        names.replaceChildren(...found.map((c) => h('li', {}, h('b', {}, c.name))));
        const note = absent.length ? `לא נמצאו ב-SAP בסמסטר הזה, ולכן לא יינעצו: ${absent.join(', ')}.` : '';
        if (!found.length) throw new Error(note || 'כל הקורסים כבר נעוצים.');
        return note;
      },
      run: () => alone(async () => {
        if (!prefs().cheeseAuto && auto.checked) { prefs().cheeseAuto = true; store({ cheeseAuto: true }); }
        await mark(s, listed(s));
        const { sent, failed } = await send(s, ready);
        if (failed.length) throw new Error([sent.length ? `ננעצו ${sent.length} מתוך ${ready.length}.` : '', ...failed].filter(Boolean).join('\n'));
        return sent.length === 1 ? `${sent[0].name} ננעץ.` : `${count(sent.length)} מצ'יזפורק ננעצו.`;
      }),
    });
  }

  // New courses, once the student chose that they are pinned by themselves.
  let running = false, again = false;
  async function auto() {
    if (!prefs().cheeseAuto) return;
    if (running) { again = true; return; }
    running = true;
    try {
      do {
        again = false;
        for (const s of semesters()) {
          if (!unhandled(s, listed(s)).length) continue;
          await alone(async () => {
            const stored = await chrome.storage.local.get({ cheeseAuto: false, cheeseDone: {} });
            Object.assign(prefs(), stored);
            if (!stored.cheeseAuto) return;
            const fresh = unhandled(s, missing(s, await api.pinned(s)));
            if (!fresh.length) return;
            const { found } = await known(s, fresh);
            if (!found.length) return;
            await mark(s, found.map((c) => c.id));
            const { sent, failed } = await send(s, found);
            say([sent.length ? `נוספו לנעוצים מצ'יזפורק, ל${s.name}: ${sent.map((c) => c.name).join(', ')}.` : '',
              failed.length ? `חלק מהקורסים מצ'יזפורק לא ננעצו. ${failed.join(' ')}` : ''].filter(Boolean).join(' '));
          });
        }
      } while (again);
    } catch (e) { console.warn('SuperSap', e); /* nothing was sent: the next reading tries again */ } finally { running = false; }
  }

  const offer = (s, ids) => h('div', { className: 'window' }, h('div', {}, h('b', {}, `${count(ids.length)} מצ'יזפורק עוד לא ${ids.length === 1 ? 'נעוץ' : 'נעוצים'}`), h('p', {}, `מהמערכת שבנית ל${s.name}`)),
    h('button', { className: 'pill primary', onclick: () => ask(s) }, ids.length === 1 ? 'נעיצה' : 'נעיצת כולם'));
  // On the home page: only what is new, for each semester.
  function home() {
    if (prefs().cheeseAuto) return '';
    const offers = semesters().map((s) => [s, unhandled(s, missing(s))]).filter(([, ids]) => ids.length);
    return offers.length ? h('div', {}, ...offers.map(([s, ids]) => offer(s, ids))) : '';
  }

  // ---- "pull from CheeseFork": the press itself is the student's consent ----
  const SITE = 'https://cheesefork.cf/';
  const web = !!globalThis.SuperSapWeb; // on a phone the list arrives through the clipboard
  const HOW = 'בצ\'יזפורק, כשמחוברים אליו, לוחצים "שיתוף מערכת" ואז "העתק קישור". מדביקים כאן את הקישור פעם אחת, ומאז לחיצה אחת מספיקה.';
  // A phone has no tabs to read from. The student's own share link opens the schedule to anyone
  // who has it, so it is read the way CheeseFork's page reads it: the numbers of the courses only.
  const linked = (text) => /^https:\/\/cheesefork\.cf\/\S*[?&]uid=([\w-]{10,128})(?:[&#]|$)/.exec((text || '').trim())?.[1] || '';
  const STORE = 'https://firestore.googleapis.com/v1/projects/cheesefork-de9af/databases/(default)/documents/users/';
  const KEY = 'AIzaSyAfKPyTM83mkLgdQTdx9YS9UXywiswwIYI'; // printed in CheeseFork's own page
  async function shared(uid) {
    return Promise.all(semesters().map(async (s) => {
      const at = `${s.id.slice(0, 4)}0${Number(s.id.slice(5)) - 199}`; // 2026-200 is 202601 there
      const r = await fetch(`${STORE}${uid}/semesters/${at}?key=${KEY}&mask.fieldPaths=${encodeURIComponent(`\`${at}_courses\``)}`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (r.status === 404) return { none: true }; // nothing was built for this semester
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const values = (await r.json()).fields?.[`${at}_courses`]?.arrayValue?.values || [];
      return { semester: s.id, ids: values.map((v) => v.stringValue).filter((id) => /^\d{8}$/.test(id)) };
    }));
  }
  let typed = '';
  let busy = false, note = null; // { text, open } under the button
  async function take(tabs) {
    if (tabs.length && tabs.every((t) => t.none)) return { text: 'בקישור הזה אין מערכת לסמסטר הנוכחי או לסמסטר שאחריו. בודקים בצ\'יזפורק שמחוברים לחשבון שלך, ומעתיקים שוב את הקישור.', open: true };
    if (tabs.some((t) => t.none)) tabs = tabs.filter((t) => t.semester);
    if (!tabs.length) return { open: true, text: web ? 'לא הודבק קישור מצ\'יזפורק. מעתיקים אותו שם, מדביקים אותו בתיבה, ולוחצים שוב.' : 'צ\'יזפורק לא פתוח. פותחים אותו בדפדפן הזה, מוודאים שהמערכת שלך מופיעה בו, ולוחצים שוב על המשיכה.' };
    const schedules = new Map();
    for (const t of tabs) if (t.semester) schedules.set(t.semester, [...new Set([...(schedules.get(t.semester) || []), ...t.ids])]);
    if (!schedules.size) {
      return tabs.some((t) => t.other) ? { text: 'בצ\'יזפורק לא פתוחה המערכת שלך, אלא מערכת ששיתפו איתך או דף אחר. עוברים שם למערכת שלך ולוחצים שוב.', open: true }
        : { text: 'צ\'יזפורק פתוח, אבל הוא לא ענה. מרעננים את הלשונית שלו ולוחצים שוב.' };
    }
    const mine = semesters().filter((s) => schedules.has(s.id));
    if (!mine.length) return { text: 'המערכת שפתוחה בצ\'יזפורק היא לסמסטר שהסתיים או שעוד לא פורסם ב-SAP. בוחרים שם סמסטר אחר ולוחצים שוב.' };
    const lines = [];
    for (const s of mine) await alone(async () => {
      const ids = schedules.get(s.id);
      if (!ids.length) { lines.push(`אין קורסים במערכת ל${s.name}.`); return; }
      api.internal.forget(); // another tab may have pinned a moment ago
      const pinned = await api.pinned(s);
      setPins(s.id, pinned);
      const { found, absent } = await known(s, ids.filter((id) => !pinned.some((p) => p.id === id) && !booked(s, id)));
      await mark(s, ids);
      const { sent, failed } = await send(s, found);
      if (sent.length) {
        lines.push(`${sent.length === 1 ? 'ננעץ קורס אחד' : `ננעצו ${sent.length} קורסים`} ל${s.name}: ${sent.map((c) => c.name).join(', ')}.`);
        await api.pinned(s).then((p) => setPins(s.id, p), () => {});
      } else if (!failed.length && !absent.length) lines.push(`כל הקורסים מהמערכת ל${s.name} כבר נעוצים או רשומים.`);
      if (absent.length) lines.push(`לא נמצאו ב-SAP ל${s.name}: ${absent.join(', ')}.`);
      if (failed.length) lines.push(`לא ננעצו: ${failed.join(' ')}`);
    });
    if (mine.length === 1) choose(mine[0].id); // so that what was pinned is in sight
    return { text: lines.join('\n') };
  }
  async function pull() {
    if (busy) return;
    busy = true; note = null; redraw();
    try {
      let uid = linked(typed) || (typed.trim() ? '' : prefs().cheeseLink), tabs = [];
      if (web && typed.trim() && !uid) { busy = false; note = { text: 'זה לא קישור השיתוף מצ\'יזפורק. הוא מתחיל ב-https://cheesefork.cf ויש בו uid.', open: true }; redraw(); return; }
      if (!uid) {
        const answer = await chrome.runtime.sendMessage({ type: 'supersap:cheese' });
        if (answer.error) throw new Error('tabs');
        tabs = answer.tabs;
        uid = web ? linked(tabs.find((t) => t.link)?.link) : ''; // the link was still in the clipboard
      }
      if (web && uid) {
        tabs = await shared(uid);
        if (tabs.some((t) => t.semester) && uid !== prefs().cheeseLink) { prefs().cheeseLink = uid; store({ cheeseLink: uid }); }
        typed = '';
      }
      note = await take(tabs);
    } catch (e) {
      console.warn('SuperSap', e);
      note = { text: 'המשיכה נכשלה. אפשר ללחוץ שוב.' };
    }
    busy = false; redraw();
  }
  function status(s) {
    if (!semesters().some((x) => x.id === s.id)) return [];
    const auto = h('input', { type: 'checkbox', checked: prefs().cheeseAuto, onchange: () => { prefs().cheeseAuto = auto.checked; store({ cheeseAuto: auto.checked }); if (auto.checked) run(); } });
    return [h('div', { className: 'window pull' },
      h('div', {}, h('b', {}, 'המערכת שלך מצ\'יזפורק'), h('p', {}, web ? (prefs().cheeseLink ? 'הקישור שלך שמור במכשיר הזה. הלחיצה נועצת ב-SAP את כל הקורסים מהמערכת שלך.' : `${HOW} הלחיצה נועצת את הקורסים ב-SAP.`) : 'פותחים את צ\'יזפורק מסרגל הצד או בלשונית נוספת, ולוחצים. כל הקורסים מהמערכת שלך יינעצו ב-SAP.')),
      h('button', { className: 'pill primary', 'data-pull': '', 'aria-busy': String(busy), onclick: pull }, busy ? 'מושך ונועץ...' : 'משיכה מ-cheesefork'),
      web && !prefs().cheeseLink ? h('div', { className: 'field link' }, h('input', { type: 'url', dir: 'ltr', value: typed, placeholder: 'https://cheesefork.cf/?...', 'aria-label': 'קישור השיתוף מצ\'יזפורק', autocomplete: 'off', oninput: (e) => { typed = e.target.value; } })) : '',
      web && prefs().cheeseLink ? h('button', { className: 'pill soft-fill', onclick: () => { prefs().cheeseLink = ''; store({ cheeseLink: '' }); note = null; redraw(); } }, 'החלפת הקישור') : '',
      h('div', { className: 'note', role: 'status' }, note ? h('p', {}, note.text) : '', note?.open ? h('a', { className: 'pill soft-fill', href: SITE, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחת צ\'יזפורק') : ''),
      h('label', { className: 'tick', hidden: web }, auto, 'לנעוץ לבד כל קורס חדש שאוסיף בצ\'יזפורק'))];
  }
  const run = () => auto();
  const clear = () => { if (!busy) note = null; };
  return { auto, home, status, clear, pull };
};

// The student's grades. The grade of each course comes from SAP, with no other sign-in. The Technion's grades
// site (grades.technion.ac.il) adds the parts of the grade and the scans, for whoever signs in there. It does not
// open inside another page, so background.js reads its pages with the sign-in the student made there. The web
// version shows only the grades of SAP. The grades stay in the memory of this page: they are not stored and not sent anywhere.
globalThis.SuperSapMarks = ({ h, icon, ltr, num, head, render, here, stamp }) => {
  const site = !globalThis.SuperSapWeb; // whether its pages can be read from here
  let taken = null, takenFailed = false; // what SAP says
  const SITE = 'https://grades.technion.ac.il/';
  let list = null, state = '', busy = false, tried = 0; // state: '', 'signin' or 'failed'
  let marks = new Map(); // course id there: its rows, 'loading' or 'failed'
  const opened = new Set(), cards = new Map(); // course id: its card on the screen

  async function page(id = '') {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:marks', id });
    if (answer?.page) return new DOMParser().parseFromString(answer.page, 'text/html'); // inert: nothing in it runs
    throw Object.assign(new Error('grades'), { signin: !!answer?.signin });
  }
  const clean = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  // "01/2026" is winter 2026-27: the year is the one in which the academic year begins.
  function semester(code) {
    const [, n, year] = /^0?([123])\/(\d{4})$/.exec(code || '') || [], y = Number(year);
    return n ? { at: y * 10 + Number(n), name: { 1: `חורף ${y}-${String(y + 1).slice(2)}`, 2: `אביב ${y + 1}`, 3: `קיץ ${y + 1}` }[n] } : { at: 0, name: code || '' };
  }
  function courses(doc) {
    return [...doc.querySelectorAll('li[data-sem]')].map((li) => ({ ...semester(li.dataset.sem),
      courses: [...li.querySelectorAll('a[href*="cID="]')].map((a) => {
        const text = clean(a), [, , number, name] = /^(\d+)\s+(\d+)\s+(.+)$/.exec(text) || [];
        return { id: /cID=(\d+)/.exec(a.getAttribute('href'))?.[1], number: number ? number.padStart(8, '0') : '', name: name || text };
      }).filter((c) => c.id) })).filter((s) => s.courses.length).sort((a, b) => b.at - a.at);
  }
  // The grade that counts: the one in the central computer, and without it the last of the finals:
  // A, then B, then the special one for reservists. "Exam A" is the exam alone, not a course grade.
  const given = (r) => /[\p{L}\d]/u.test(r.mark);
  function counts(list) {
    const central = list.find((r) => r.central && given(r));
    if (central) return central;
    const finals = list.filter((r) => r.turn && given(r)), dated = finals.every((r) => r.exam);
    return finals.sort((a, b) => (dated ? a.exam - b.exam : 0) || a.turn - b.turn).at(-1) || null;
  }
  const date = (text) => { const [, d, m, y] = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(text) || []; return y ? new Date(y, m - 1, d) : null; };
  // Columns are found by their titles, without spaces and vowel points.
  function rows(doc, id) {
    const table = doc.querySelector('table[id$="GV_StudentGrade"]');
    if (!table) return [];
    const all = [...table.rows], titles = [...(all.find((r) => r.querySelector('th'))?.cells || [])].map((c) => c.textContent.replace(/[\s\u0591-\u05c7]/g, ''));
    return all.filter((r) => !r.querySelector('th') && r.cells.length === titles.length).map((r) => {
      const get = (title) => clean(r.cells[titles.indexOf(title)]);
      const name = get('משימה'), kind = get('קטגוריה');
      const [, turn] = [name, kind].map((x) => /^final[\s_-]*(a|b|c|special)(?![a-z])/i.exec(x)).find(Boolean) || [];
      // The scan is a link to a page of the site. Anything else, such as a script, leads to the course there.
      const a = r.querySelector('a[href*="scan" i]') || (titles.includes('Scan') ? r.cells[titles.indexOf('Scan')].querySelector('a') : null);
      let scan = '';
      if (a) { try { const to = new URL(a.getAttribute('href'), SITE); if (to.href.startsWith(SITE)) scan = to.href; } catch { /* below */ } scan ||= `${SITE}content.aspx?cID=${id}`; }
      return { name, scan, mark: get('ציון'), central: /מחשב המרכזי/.test(name) || (!turn && /^finals?$/i.test(kind)),
        turn: turn ? { a: 1, b: 2, c: 3, special: 4 }[turn.toLowerCase()] : 0, exam: date(get('תאריךהבחינה')), at: date(get('תאריךפרסוםציון')) };
    }).filter((r) => r.name || r.mark);
  }

  async function load() {
    if (busy) return;
    busy = true; tried = Date.now();
    try {
      const found = courses(await page());
      list = found; state = ''; marks = new Map();
    } catch (e) { state = e.signin ? 'signin' : 'failed'; if (e.signin) list = null; }
    busy = false;
    render();
    const mine = marks;
    for (const c of (list || []).flatMap((s) => s.courses)) { if (mine !== marks || state) return; await open(c.id); } // the newest first, one course after another
  }
  async function open(id) {
    if (!site || state || Array.isArray(marks.get(id)) || marks.get(id) === 'loading') return;
    const mine = marks; // a refresh starts over
    mine.set(id, 'loading');
    try { mine.set(id, rows(await page(id), id)); } catch (e) { mine.set(id, 'failed'); if (e.signin && mine === marks) { state = 'signin'; list = null; } }
    if (mine !== marks) return;
    const old = cards.get(id), c = list?.flatMap((s) => s.courses).find((x) => x.id === id);
    if (state || !c || !old?.isConnected) { render(); return; }
    const held = old.contains(old.getRootNode().activeElement); // only this card is drawn again
    old.replaceWith(card(shown.get(id)));
    if (held) cards.get(id).firstChild.focus({ preventScroll: true });
  }
  function enter(again = false) {
    SuperSapApi.results().then((x) => { taken = x; takenFailed = false; stamp(true); }, () => { takenFailed = true; stamp(false); }).then(render);
    if (site && (again || !list || state)) load();
  }
  async function signin() {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:marks-signin' }).catch(() => null);
    if (!answer || answer.error) window.open(SITE, '_blank', 'noopener');
  }
  if (site) chrome.runtime.onMessage.addListener((m) => { if (m.type === 'supersap:marks-ready') load(); });
  // Coming back from signing in on the other tab.
  const back = () => { if (!document.hidden && here() && state === 'signin' && Date.now() - tried > 1500) load(); };
  window.addEventListener('focus', back);
  document.addEventListener('visibilitychange', back);

  const link = (href, name, className = 'pill soft-fill') => h('a', { className, href, target: '_blank', rel: 'noopener noreferrer' }, name);
  function body(c) {
    const found = marks.get(c.id);
    if (found === 'failed') return h('p', {}, 'הציונים של הקורס לא נטענו. ', h('button', { className: 'pill', onclick: () => open(c.id) }, 'ניסיון נוסף'));
    if (!Array.isArray(found)) return h('p', { className: 'soft' }, 'מביא את הציונים...');
    const final = counts(found);
    return h('div', {}, found.length ? h('ul', { className: 'asks' }, ...found.map((r) => h('li', {}, h('span', { className: 'name' }, r.name, r.at ? h('small', {}, `פורסם ב-${r.at.toLocaleDateString(SuperSapWords.locale(), { day: 'numeric', month: 'long', year: 'numeric' })}`) : ''), r === final ? h('span', { className: 'tag mark' }, 'הציון הקובע') : '',
      r.scan ? link(r.scan, 'סריקת מבחן') : '',
      r.mark ? h('b', { className: 'mark' }, ltr(r.mark)) : h('span', { className: 'points' }, 'עוד אין ציון'))))
      : h('p', { className: 'soft' }, 'עוד לא פורסמו ציונים בקורס הזה.'),
    h('div', { className: 'actions' }, link(`${SITE}content.aspx?cID=${c.id}`, 'פתיחה באתר הציונים')));
  }
  // One list of both: SAP's courses, and with each what the grades site has about it.
  const shown = new Map(); // course id on the site: the course as it is on the screen
  function semesters() {
    const all = new Map();
    const at = (key, name) => { if (!all.has(key)) all.set(key, { at: key, name, courses: [] }); return all.get(key).courses; };
    const rest = new Map((list || []).flatMap((x) => x.courses.map((c) => [`${x.at} ${c.number}`, { ...c, sem: x }])));
    for (const c of taken || []) {
      const [year, session] = c.sem.split('-').map(Number), when = year ? year * 10 + session - 199 : 0, key = `${when} ${c.id}`;
      at(when, c.semester || 'בלי סמסטר').push({ number: c.id, name: c.name, points: c.points, mark: c.mark, status: c.code === '01' ? 'בלימודים' : c.status, failed: c.code === '03', id: rest.get(key)?.id || '' });
      rest.delete(key);
    }
    for (const c of rest.values()) at(c.sem.at, c.sem.name).push({ number: c.number, name: c.name, points: 0, mark: '', status: '', id: c.id });
    shown.clear();
    const sorted = [...all.values()].sort((a, b) => b.at - a.at);
    for (const c of sorted.flatMap((x) => x.courses)) if (c.id) shown.set(c.id, c);
    return sorted;
  }
  function card(c) {
    const found = marks.get(c.id), final = Array.isArray(found) ? counts(found) : null, mark = c.mark || final?.mark;
    const top = [h('span', { className: 'name' }, c.name, c.number ? h('small', {}, ltr(c.number), c.points ? `, ${num(c.points)} נק"ז` : '', c.failed ? `, ${c.status}` : '') : ''),
      mark ? h('span', { className: 'tag mark' }, /\d/.test(mark) ? `ציון ${mark}` : mark) : c.status || Array.isArray(found) ? h('span', { className: 'points' }, c.status || 'עוד אין ציון סופי') : ''];
    if (!c.id) return h('div', { className: 'course flat' }, ...top);
    const el = h('details', { className: 'course', open: opened.has(c.id), ontoggle: () => { if (el.open) { opened.add(c.id); if (!marks.has(c.id)) open(c.id); } else opened.delete(c.id); } },
      h('summary', {}, ...top, icon('M6 9l6 6 6-6')),
      h('div', { className: 'body' }, body(c)));
    cards.set(c.id, el);
    return el;
  }
  function screen() {
    head('הציונים שלי', false);
    const again = (name, onclick) => h('button', { className: 'pill', onclick }, name);
    const offer = !site ? '' : state === 'signin' ? h('div', { className: 'window' }, h('div', {}, h('b', {}, 'גם ציוני מטלות, מבחנים וסריקות'), h('small', {}, 'הם נמצאים באתר הציונים, שדורש התחברות משלו. ייפתח חלון קטן של האתר, והוא ייסגר לבד אחרי ההתחברות.')),
      h('div', { className: 'actions' }, h('button', { className: 'pill primary', onclick: signin }, 'התחברות לאתר הציונים'), h('button', { className: 'pill soft-fill', onclick: load }, 'ניסיון נוסף')))
      : state === 'failed' && !busy ? h('p', { className: 'notice' }, 'אתר הציונים לא ענה, ולכן חסרים כאן ציוני המטלות והסריקות. ', again('ניסיון נוסף', load), link(SITE, 'פתיחת אתר הציונים', 'pill')) : '';
    const failed = takenFailed ? h('p', { className: 'notice' }, taken ? 'העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם. ' : 'לא הצלחתי לקבל את הציונים מ-SAP. ', again('ניסיון נוסף', () => { takenFailed = false; enter(); render(); })) : '';
    if (!taken && !takenFailed) return [offer, h('p', { className: 'soft' }, 'מביא את הציונים...')];
    const all = semesters();
    return [failed, h('p', { className: 'soft' }, list ? 'הציון הסופי מגיע מ-SAP. אתר הציונים מוסיף את מה שאין שם: ציוני מטלות ומבחנים, תאריכי פרסום וסריקות. הם לא נשמרים ולא נשלחים לשום מקום.' : 'הציונים מגיעים מ-SAP, בלי התחברות נוספת. הם לא נשמרים ולא נשלחים לשום מקום.'), offer,
      ...(all.length ? all.flatMap((x) => [h('h3', { className: 'section' }, x.name), h('div', { className: 'list' }, ...x.courses.map(card))]) : taken ? [h('p', { className: 'empty' }, 'עוד אין ציונים ב-SAP.')] : [])];
  }
  // In advance, without a window: whoever is not signed in there is asked only on the screen itself.
  const ahead = () => { if (site && !list && !state) load(); };
  return { screen, enter, ahead };
};

// Study spaces: the whole of BookMe (bookme.technion.ac.il) for rooms, in a screen of SuperSap's own. The student
// signs in once, in a small window of BookMe that closes by itself, and from there background.js reads its pages:
// the rooms this student may book, the times that are free, and the student's own bookings. Booking and cancelling
// are sent from here too, each only after its own button of approval. What BookMe also lends, such as 3D printers and
// lab instruments, is not a room and is left out. The web version cannot read another site, so it does not use this
// screen (see bookScreen() in content.js).
globalThis.SuperSapBook = ({ h, ltr, head, here, prefs, store, tools }) => {
  const { button, soft, field } = tools;
  const BOOK = 'https://bookme.technion.ac.il/booked/Web/';
  // Shorter names for the places to study, in the order in which they are shown. The rest come after them.
  const STUDY = [['3', 'הספרייה המרכזית'], ['5', 'ספריית מדעי המחשב'], ['7', 'בית הסטודנט'], ['366', 'מרחב הלמידה גאוס, פישבך'], ['4', 'ספריית הנדסת מכונות'],
    ['10', 'ספריית הנדסה כימית, ביוטכנולוגיה ומזון'], ['16', 'ספריית כימיה וביולוגיה'], ['325', 'ספריית הפקולטה לרפואה'], ['332', 'מרכז הלמידה בהנדסה ביו-רפואית'], ['323', 'כיתות לימוד בכפר ההסמכה']];
  const SIZES = [['4', '2-4'], ['1', '5-7'], ['5', '7-10'], ['9', '10-20'], ['6', '12-16'], ['7', '18-30'], ['8', '30-50']]; // the kinds of rooms on BookMe, by how many they hold
  const LONG = [['60', 'שעה'], ['90', 'שעה וחצי'], ['120', 'שעתיים'], ['180', '3 שעות'], ['240', '4 שעות']];
  const isRoom = (sid, place, name) => !/3D|printer|מדפס|תלת/i.test(name) && (STUDY.some(([id]) => id === sid) || /חדר|כית|אולם|room|library|ספרי|למידה/i.test(`${place} ${name}`));

  let info = null; // { at, token, places: [{ id, name }], rooms: Map of id: { id, name, place } }
  let mine = [], state = '', busy = false, turn = 0, retry = 0; // state: '', 'signin', 'away' or 'failed'
  let mode = 'board', said = null; // said: { ok, text, more }, what came of the last thing that was sent
  let found = null; // { key, rooms }: what the search gave
  let from = '', day = '', data = null; // the schedule: its first day ('' is today), the chosen day, and what was read
  const want = { day: '', hour: '', long: '60', size: '' }; // what is searched for
  let picked = null; // { room, range, start, end, title, sending }: what is being booked
  let leaving = null; // { id, sending }: the booking that is being cancelled
  let box = null; // the parts of the screen that change
  const details = new Map(); // room id: what BookMe says about it, or 'loading'

  const time = (stamp) => stamp.slice(11, 16);
  const hours = (a, b) => ltr(`${time(a)}-${time(b)}`);
  const at = (stamp) => new Date(stamp.replace(' ', 'T'));
  const minutes = (a, b) => (at(b) - at(a)) / 60e3;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = () => { const d = new Date(); return `${iso(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`; };
  const clean = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const short = (name) => name.replace(/^[A-Za-z\d]{2,8} \| /, '');
  const inOrder = (a, b) => a.name.localeCompare(b.name, 'he', { numeric: true }); // BookMe has 10 before 2
  const long = (d) => d.toLocaleDateString(SuperSapWords.locale(), { weekday: 'long', day: 'numeric', month: 'numeric' });
  const parsed = (page) => new DOMParser().parseFromString(page, 'text/html'); // inert: nothing in it runs

  // ---- talking to BookMe, through background.js ----
  async function ask(what, more = {}) {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:book', what, ...more }).catch(() => null);
    if (answer?.page !== undefined) return answer;
    throw Object.assign(new Error('BookMe'), { state: answer?.signin ? 'signin' : answer?.away ? 'away' : 'failed' });
  }
  function fail(e) {
    state = e.state || 'failed';
    if (state === 'signin') { info = null; found = null; picked = null; leaving = null; mine = []; }
    clearTimeout(retry);
    if (state === 'away') retry = setTimeout(() => { if (here() && !document.hidden) load(); }, 6000); // goes on by itself once there is a connection
  }
  function readInfo(calendar, dashboard) {
    const places = [], rooms = new Map();
    for (const o of calendar.querySelectorAll('#calendarFilter option')) { // each place, and after it what can be booked there
      const [, kind, id] = /^([sr])(\d+)$/.exec(o.value) || [], name = clean(o);
      if (kind === 's') places.push({ id, name: STUDY.find(([x]) => x === id)?.[1] || name, full: name });
      else if (kind && places.length && isRoom(places.at(-1).id, places.at(-1).full, name)) rooms.set(id, { id, name: short(name), place: places.at(-1).id });
    }
    const rank = (p) => { const i = STUDY.findIndex(([id]) => id === p.id); return i < 0 ? STUDY.length : i; };
    const token = dashboard.querySelector('[name=CSRF_TOKEN]')?.value;
    if (!places.length || !token) throw new Error('another page');
    return { at: Date.now(), token, rooms, places: places.filter((p) => [...rooms.values()].some((r) => r.place === p.id)).sort((a, b) => rank(a) - rank(b)) };
  }
  // The student's own bookings, from BookMe's first page: title, who, from, until, room.
  const readMine = (doc) => [...doc.querySelectorAll('.upcomingReservationsDashboard .reservation[id]')].map((row) => {
    const cells = [...row.children].map(clean), when = (text = '') => {
      const [, d, m, y, hour, minute, half] = /(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d\d)\s*([AP]M)?/i.exec(text) || [];
      return y ? `${y}-${pad(m)}-${pad(d)} ${pad(half ? (hour % 12) + (/p/i.test(half) ? 12 : 0) : hour)}:${minute}:00` : '';
    };
    return { id: row.id, title: cells[0], start: when(cells[2]), end: when(cells[3]), raw: `${cells[2]} - ${cells[3]}`, room: cells[4] || '', checkin: !!row.querySelector('.btnCheckin') };
  });

  // ---- reading ----
  async function load() {
    const my = ++turn;
    busy = true; show();
    try {
      const [calendar, dashboard] = await Promise.all([ask('calendar'), ask('dashboard')]);
      if (my !== turn) return;
      const doc = parsed(dashboard.page);
      info = readInfo(parsed(calendar.page), doc); mine = readMine(doc); state = '';
      if (box?.where) box.where = null; // the places are known only now
    } catch (e) { if (my !== turn) return; fail(e); }
    busy = false;
    if (state) show(); else await refresh();
  }
  const refresh = (wait) => (mode === 'find' ? search(wait) : schedule(wait));
  // Runs one reading, unless a later one began meanwhile.
  async function reading(wait, read) {
    const my = ++turn;
    clearTimeout(retry);
    busy = true; show();
    if (wait) { await new Promise((done) => setTimeout(done, wait)); if (my !== turn) return; } // the arrow keys pass through values on the way to one
    try { const keep = await read(); if (my !== turn) return; keep(); state = ''; } catch (e) { if (my !== turn) return; fail(e); }
    busy = false; show();
  }
  const range = (start, end) => ({ start, end, starts: [start], ends: [end] });
  // BookMe answers with every start that fits, half an hour apart. Those that touch are one free time.
  function joined(list) {
    const all = [];
    for (const x of list.sort((a, b) => (a.start < b.start ? -1 : 1))) {
      const last = all.at(-1);
      if (!last || x.start > last.end) { all.push(range(x.start, x.end)); continue; }
      if (!last.starts.includes(x.start)) last.starts.push(x.start);
      if (!last.ends.includes(x.end)) last.ends.push(x.end);
      if (x.end > last.end) last.end = x.end;
    }
    return all;
  }
  function search(wait) {
    if (!want.day || want.day < iso(new Date())) want.day = iso(new Date());
    const { day: date, hour, long: length, size } = want, key = [date, hour, length, size].join(' ');
    if (found?.key !== key) { found = null; picked = null; }
    return reading(wait, async () => {
      const until = new Date(at(`${date} ${hour || '00:00'}:00`).getTime() + length * 60e3), exact = hour && iso(until) === date; // BookMe asks for hours of one day
      const fields = [...(exact ? [['SPECIFIC_TIME', 'on'], ['beginTime', hour], ['endTime', `${pad(until.getHours())}:${pad(until.getMinutes())}`]] : [['HOURS', String(Math.floor(length / 60))], ['MINUTES', String(length % 60)]]),
        ['AVAILABILITY_RANGE', 'daterange'], ['beginDate', date], ['endDate', date], ['repeatOptions', 'none'], ['repeatEvery', '1'], ['maxParticipants', ''], ['RESOURCE_TYPE_ID', size], ['CSRF_TOKEN', info.token]];
      const doc = parsed((await ask('search', { fields })).page), rooms = new Map(), past = now();
      for (const el of doc.querySelectorAll('.opening[data-resourceid]')) {
        const { resourceid: id, startdate: start, enddate: end } = el.dataset;
        if (!info.rooms.has(id) || start < past || (hour && time(start) !== hour)) continue;
        if (!rooms.has(id)) rooms.set(id, []);
        rooms.get(id).push({ start, end });
      }
      return () => { found = { key, rooms: [...rooms].map(([id, list]) => ({ ...info.rooms.get(id), ranges: joined(list) })).sort(inOrder) }; };
    });
  }
  const place = () => (info.places.find((p) => p.id === prefs().bookPlace) || info.places[0])?.id;
  function schedule(wait) {
    const sid = place(), key = `${sid} ${from}`;
    if (data?.key !== key) { data = null; picked = null; }
    if (!sid) { busy = false; show(); return; }
    return reading(wait, async () => { const answer = await ask('schedule', { id: sid, from }), days = readDays(answer, sid); return () => { data = { key, days }; }; });
  }
  function readDays({ page, busy: taken }, sid) {
    const doc = parsed(page);
    if (doc.querySelector('input[name=sid]')?.value !== sid) throw new Error('another schedule');
    const days = [...doc.querySelectorAll('table.reservations')].map((table) => {
      const [, d, m, y] = /(\d+)\/(\d+)\/(\d{4})/.exec(table.querySelector('.resdate')?.textContent) || [];
      const rooms = [...table.querySelectorAll('tr.slots')].map((row) => {
        const id = row.querySelector('[resourceId]')?.getAttribute('resourceId') || '', here = taken.filter((x) => x.room === id);
        const slots = [...row.querySelectorAll('td.slot[data-min]')].map((td) => {
          const a = Number(td.dataset.min), b = Number(td.dataset.max);
          return { long: b - a, start: decodeURIComponent(td.dataset.start), end: decodeURIComponent(td.dataset.end),
            free: td.classList.contains('reservable') && !here.some((x) => x.from < b && x.to > a), past: td.classList.contains('pasttime') };
        });
        const ranges = []; // the free slots that follow one another
        slots.forEach((s, i) => {
          if (!s.free) return;
          if (i && slots[i - 1].free) { const r = ranges.at(-1); r.end = s.end; r.starts.push(s.start); r.ends.push(s.end); } else ranges.push(range(s.start, s.end));
        });
        return { ...info.rooms.get(id), slots, ranges };
      }).filter((r) => r.id && r.slots.length).sort(inOrder);
      return { date: `${y}-${m?.padStart(2, '0')}-${d?.padStart(2, '0')}`, at: new Date(y, m - 1, d), rooms };
    }).filter((x) => !Number.isNaN(x.at.getTime()));
    if (!days.length) throw new Error('no days');
    return days;
  }
  // The rules of a room: the shortest and longest booking, in minutes, and what BookMe writes about it.
  async function rules(id) {
    if (details.has(id)) return;
    details.set(id, 'loading');
    try {
      const doc = parsed((await ask('details', { query: { rid: id } })).page), lines = [...doc.querySelectorAll('.attributes > div')].map(clean).filter(Boolean);
      const length = (text = '') => [...text.matchAll(/(\d+)\s*(ימים|days?|שעות|hours?|דקות|minutes?)/gi)].reduce((sum, [, n, unit]) => sum + n * (/^[יd]/i.test(unit) ? 1440 : /^[שh]/i.test(unit) ? 60 : 1), 0);
      const about = [...(doc.querySelector('.description')?.childNodes || [])].reduce((all, node) => {
        if (node.nodeType === 1 && node.classList.contains('bold')) all.push([clean(node), '']); else if (all.length) all.at(-1)[1] += ` ${node.textContent}`;
        return all;
      }, []).map(([name, text]) => [name, text.replace(/\s+/g, ' ').trim()]).filter(([, text]) => text && !/^\(.*\)$/.test(text));
      details.set(id, { min: length(lines[0]), max: length(lines[1]), lines: lines.slice(0, 5), about });
    } catch { details.delete(id); return; }
    const p = picked;
    if (p?.room !== id || p.sending) return;
    const r = roomOf(id)?.ranges.find((x) => x.start === p.range);
    if (r && !ends(r).includes(p.end)) p.end = usual(r);
    redraw(id, true);
  }
  const enter = () => { if (!busy && (!info || state || Date.now() - info.at > 60e3)) load(); };
  const back = () => { if (!document.hidden && here() && !busy && (state === 'away' || state === 'signin')) load(); };
  window.addEventListener('focus', back);
  window.addEventListener('online', back);
  document.addEventListener('visibilitychange', back);
  chrome.runtime.onMessage.addListener((m) => { if (m.type === 'supersap:book-ready') load(); });
  async function signin() {
    const answer = await chrome.runtime.sendMessage({ type: 'supersap:book-signin' }).catch(() => null);
    if (!answer || answer.error) window.open(`${BOOK}dashboard.php`, '_blank', 'noopener');
  }

  // ---- sending: a booking, a cancellation, an arrival ----
  // The form is BookMe's own, as it fills it for this room and these hours, so nothing here guesses its fields.
  async function formOf(query) {
    const form = parsed((await ask('form', { query })).page).querySelector('#form-reservation');
    if (!form) throw new Error('no form');
    return form;
  }
  const fieldsOf = (form) => [...new FormData(form)].filter(([, value]) => typeof value === 'string');
  // What BookMe says. Without a clear yes or no it is not known whether it was done.
  function outcome({ page }, yes) {
    const doc = parsed(page);
    if (doc.querySelector(yes)) return { ok: true, text: '', approval: !!doc.querySelector('#approval-message') };
    const why = clean(doc.querySelector('.error:not(.fa)'));
    return why || doc.querySelector('#failed-message') ? { ok: false, text: why || clean(doc.querySelector('#failed-message')) } : null;
  }
  const UNSURE = 'BookMe לא ענה אם הבקשה התקבלה. הרשימה "ההזמנות שלי" מראה מה באמת הוזמן.';
  // `prepare` only reads. Nothing was sent if it fails.
  async function send(what, prepare, yes, done, no) {
    let fields;
    said = null;
    try { fields = await prepare(); } catch (e) { if (e.state === 'signin') { fail(e); said = null; } else said = { ok: false, text: 'לא הצלחתי להכין את הבקשה מול BookMe, ולא נשלח כלום. אפשר לנסות שוב.' }; return false; }
    let answer = null;
    try { answer = outcome(await ask(what, { fields }), yes); } catch { /* not known */ }
    said = !answer ? { ok: false, text: UNSURE } : answer.ok ? { ok: true, text: answer.approval ? 'הבקשה נשלחה, וההזמנה מחכה לאישור.' : done } : { ok: false, text: no, more: answer.text };
    return !answer || answer.ok;
  }
  async function reserve(room) {
    const p = picked, { start, end } = p;
    if (p.sending) return;
    p.sending = true; redraw(room.id);
    const over = await send('save', async () => {
      const form = await formOf({ rid: room.id, sid: room.place, rd: start.slice(0, 10), sd: start, ed: end }), get = (name) => form.elements[name]?.value;
      // BookMe must have understood the same room and the same hours
      if (get('resourceId') !== room.id || `${get('beginDate')} ${get('beginPeriod')}` !== start || `${get('endDate')} ${get('endPeriod')}` !== end) throw new Error('another booking');
      form.elements.reservationTitle.value = p.title.trim() || 'לימוד';
      return fieldsOf(form);
    }, '#reservation-created, #created-message', 'החדר הוזמן.', 'BookMe לא אישר את ההזמנה:');
    p.sending = false;
    if (over && picked === p) picked = null;
    after(over);
  }
  async function cancel(b) {
    if (leaving.sending) return;
    leaving.sending = true; drawMine();
    const over = await send('delete', async () => {
      const form = await formOf({ rn: b.id });
      if (form.elements.referenceNumber?.value !== b.id) throw new Error('another booking');
      if (form.ownerDocument.querySelector('.btnUpdateThisInstance')) form.elements.seriesUpdateScope.value = 'this'; // one of a series: only this one
      return fieldsOf(form);
    }, '#deleted-message', 'ההזמנה בוטלה.', 'BookMe לא ביטל את ההזמנה:');
    leaving = null; after(over);
  }
  async function arrive(b, el) {
    el.disabled = true;
    after(await send('checkin', async () => [['referenceNumber', b.id], ['CSRF_TOKEN', info.token]], '#checked-in-message', 'נרשם שהגעת לחדר.', 'BookMe לא רשם את ההגעה:'));
  }
  function after(over) {
    show();
    box?.said.scrollIntoView({ block: 'nearest' });
    if (over && !state) load(); // the bookings and the free hours changed
  }

  // ---- choosing hours ----
  const today = () => data?.days.find((x) => x.date === day);
  const rooms = () => (mode === 'find' ? found?.rooms : today()?.rooms) || [];
  const roomOf = (id) => rooms().find((r) => r.id === id);
  function ends(r) {
    const { min = 0, max = 0 } = details.get(picked.room) || {}, after = r.ends.filter((x) => x > picked.start), fits = after.filter((x) => minutes(picked.start, x) >= min && (!max || minutes(picked.start, x) <= max));
    return fits.length ? fits : after.slice(0, 1);
  }
  const usual = (r) => { const wish = mode === 'find' ? Number(want.long) : 120; return ends(r).filter((x) => minutes(picked.start, x) <= wish).at(-1) || ends(r)[0]; };
  function pick(room, r) {
    const same = picked?.room === room.id && picked.range === r.start, was = picked?.room;
    if (picked?.sending) return;
    picked = same ? null : { room: room.id, range: r.start, start: r.start, end: '', title: picked?.title ?? 'לימוד' };
    if (picked) { picked.end = usual(r); rules(room.id); }
    for (const id of new Set([was, room.id])) redraw(id);
    const card = box.list.querySelector(`[data-room="${room.id}"]`);
    (card.querySelector('select') || card.querySelector(`[data-range="${r.start}"]`))?.focus({ preventScroll: true });
  }
  function form(room, r) {
    const times = (name, list, value, change) => {
      const el = h('select', { 'aria-label': name, 'data-part': name, disabled: !!picked.sending, onchange: () => { change(el.value); redraw(room.id, true); } }, ...list.map((x) => h('option', { value: x }, time(x))));
      el.value = value;
      return el;
    };
    const title = h('input', { type: 'text', maxLength: 80, value: picked.title, 'data-part': 'title', disabled: !!picked.sending, oninput: () => { picked.title = title.value; } });
    const about = details.get(room.id);
    return h('div', { className: 'booking' },
      field('משעה', times('משעה', r.starts, picked.start, (x) => { picked.start = x; if (!ends(r).includes(picked.end)) picked.end = usual(r); })),
      field('עד שעה', times('עד שעה', ends(r), picked.end, (x) => { picked.end = x; })),
      field('כותרת ההזמנה', title),
      h('div', { className: 'approve' }, h('span', {}, h('b', { dir: 'auto' }, room.name), h('small', {}, long(at(picked.start)), ' ', hours(picked.start, picked.end))),
        h('button', { className: 'pill primary', 'data-part': 'send', disabled: !!picked.sending, onclick: () => reserve(room) }, picked.sending ? 'שולח ל-BookMe...' : 'אישור והזמנה')),
      about?.lines ? h('div', { className: 'soft roomrules' }, ...about.about.map(([name, text]) => h('p', { dir: 'auto' }, h('b', {}, `${name}: `), text)), h('p', { dir: 'auto' }, about.lines.join(' · '))) : '');
  }

  // ---- the screen ----
  function card(room) {
    const on = picked?.room === room.id ? room.ranges.find((r) => r.start === picked.range) : null;
    return h('li', { 'data-room': room.id, className: room.slots ? '' : 'plain' },
      h('div', { className: 'name' }, h('span', { dir: 'auto' }, room.name)),
      room.slots ? h('div', { className: 'taken' },
        h('div', { className: 'slotline', 'aria-hidden': 'true' }, ...room.slots.map((s) => h('i', { className: s.free ? 'free' : s.past ? 'past' : '', style: `flex-grow:${s.long}` }))),
        h('div', { className: 'edges', 'aria-hidden': 'true' }, h('span', {}, time(room.slots[0].start)), h('span', {}, time(room.slots.at(-1).end)))) : '',
      h('div', { className: 'ranges' }, ...(room.ranges.length ? room.ranges.map((r) => h('button', { className: r === on ? 'pill primary' : 'pill soft-fill', 'data-range': r.start, 'aria-expanded': String(r === on), 'aria-label': `${room.name}, פנוי ${time(r.start)}-${time(r.end)}`, onclick: () => pick(room, r) }, hours(r.start, r.end)))
        : [h('span', { className: 'points' }, 'אין שעות פנויות')])),
      on ? form(room, on) : '');
  }
  function redraw(id, hold) {
    const old = box?.list.querySelector(`[data-room="${id}"]`), room = roomOf(id);
    if (!old || !room) return;
    const part = hold && old.contains(old.getRootNode().activeElement) && old.getRootNode().activeElement.dataset, next = card(room);
    const field = part?.part === 'title' && old.querySelector('input'), caret = field && [field.selectionStart, field.selectionEnd];
    old.replaceWith(next);
    const to = part?.part ? next.querySelector(`[data-part="${part.part}"]`) : part?.range && next.querySelector(`[data-range="${part.range}"]`);
    to?.focus({ preventScroll: true });
    if (caret) to?.setSelectionRange(...caret);
  }
  function chips(name, list, chosen, choose) {
    const all = h('div', { className: 'chips', role: 'group', 'aria-label': name }, ...list.map(([value, ...inside]) => h('button', { className: 'chip', 'aria-pressed': String(value === chosen), 'data-value': value, onclick: () => choose(value) }, ...inside)));
    return all;
  }
  const dayChip = (d, full) => { const locale = SuperSapWords.locale(); return [iso(d), h('b', {}, d.toLocaleDateString(locale, { weekday: 'long' })), h('span', {}, d.toLocaleDateString(locale, { day: 'numeric', month: 'numeric' })), full ? h('span', {}, 'מלא') : '']; };
  // Draws a part again, and the focus stays where it was in it.
  function put(part, ...kids) {
    const el = part.getRootNode().activeElement, value = part.contains(el) && el.dataset.value;
    part.replaceChildren(...kids);
    if (value) part.querySelector(`[data-value="${value}"]`)?.focus({ preventScroll: true });
  }
  function drawMine() {
    if (!box) return;
    if (!info) { box.mine.replaceChildren(); return; }
    const row = (b) => {
      const asked = leaving?.id === b.id;
      return h('li', { 'data-booking': b.id }, h('div', { className: 'name' }, h('span', { dir: 'auto' }, short(b.room)), h('small', {}, ...(b.start && b.end ? [long(at(b.start)), ' ', hours(b.start, b.end)] : [b.raw]))),
        h('div', { className: 'ranges' }, ...(asked ? [h('span', { className: 'points' }, 'לבטל את ההזמנה?'),
          button(leaving.sending ? 'מבטל...' : 'כן, לבטל', () => cancel(b), 'pill primary', { disabled: !!leaving.sending }), button('להשאיר', () => { leaving = null; drawMine(); }, 'pill soft-fill', { disabled: !!leaving.sending })]
          : [b.checkin ? h('button', { className: 'pill primary', onclick: (e) => arrive(b, e.currentTarget) }, 'הגעתי לחדר') : '',
            h('button', { className: 'pill soft-fill', 'aria-label': `ביטול ההזמנה של ${short(b.room)}`, onclick: () => { leaving = { id: b.id }; drawMine(); box.mine.querySelector(`[data-booking="${CSS.escape(b.id)}"] button`).focus({ preventScroll: true }); } }, 'ביטול ההזמנה')])));
    };
    box.mine.replaceChildren(h('h3', {}, 'ההזמנות שלי'), mine.length ? h('ul', { className: 'asks bookings' }, ...mine.map(row)) : soft('אין לך הזמנות קרובות.'));
  }
  function select(name, list, value, change) {
    const el = h('select', { 'aria-label': name, onchange: () => change(el.value) }, ...list.map(([x, text]) => h('option', { value: x }, text)));
    el.value = value;
    return field(name, el);
  }
  // The fields are made once for each way of looking, because drawing a list again closes it if it is open.
  function filters() {
    if (box.where === mode) return;
    box.where = mode;
    const change = (name) => (value) => { want[name] = value; search(300); };
    const clock = Array.from({ length: 31 }, (_, i) => { const t = `${pad(7 + Math.floor(i / 2))}:${i % 2 ? '30' : '00'}`; return [t, t]; });
    box.form.className = mode === 'find' ? 'form thirds' : 'form';
    box.form.replaceChildren(...(mode === 'find' ? [select('באיזו שעה', [['', 'כל שעה'], ...clock], want.hour, change('hour')), select('לכמה זמן', LONG, want.long, change('long')),
      select('כמה אנשים', [['', 'לא משנה'], ...SIZES.map(([id, n]) => [id, n])], want.size, change('size'))]
      : [select('איפה', info.places.map((p) => [p.id, p.name]), place(), (value) => { prefs().bookPlace = value; store({ bookPlace: value }); day = ''; schedule(300); })]));
  }
  function drawFind() {
    const first = new Date(), list = Array.from({ length: 7 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + i));
    put(box.days, h('div', { className: 'when' }, chips('יום', list.map((d) => dayChip(d)), want.day, (value) => { want.day = value; search(); })));
    if (!found) { box.list.replaceChildren(); return; }
    const groups = info.places.map((p) => [p, found.rooms.filter((r) => r.place === p.id)]).filter(([, all]) => all.length);
    box.list.replaceChildren(...(groups.length ? groups.map(([p, all]) => h('section', { className: 'where' }, h('h3', { dir: 'auto' }, p.name), h('ul', { className: 'asks rooms' }, ...all.map(card))))
      : [h('p', { className: 'empty' }, 'לא נמצא חדר פנוי. אפשר לנסות שעה אחרת, זמן קצר יותר או יום אחר.')]));
  }
  function drawBoard() {
    if (!data) { box.days.replaceChildren(); box.list.replaceChildren(info.places.length ? '' : h('p', { className: 'empty' }, 'אין כרגע חדרים שאפשר להזמין מהחשבון שלך.')); return; }
    if (!today()) day = (data.days.find((x) => x.rooms.some((r) => r.ranges.length)) || data.days[0]).date;
    const last = data.days.at(-1).at, week = (next) => { from = next; day = ''; schedule(); };
    put(box.days, h('div', { className: 'when' }, chips('יום', data.days.map((x) => dayChip(x.at, !x.rooms.some((r) => r.ranges.length))), day, (value) => { day = value; picked = null; show(); }),
      from ? button('חזרה להיום', () => week('')) : '', button('הימים הבאים', () => week(iso(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1))))),
      h('p', { className: 'legend' }, ...[['free', 'פנוי'], ['', 'תפוס'], ['past', 'שעות שעברו']].map(([kind, name]) => h('span', {}, h('i', { className: kind }), name))));
    const all = today().rooms;
    box.list.replaceChildren(all.length ? h('ul', { className: 'asks rooms' }, ...all.map(card)) : h('p', { className: 'empty' }, 'אין כאן חדרים להזמנה ביום הזה.'));
  }
  function show() {
    if (!box) return;
    box.fresh.setAttribute('aria-busy', String(busy)); box.list.setAttribute('aria-busy', String(busy));
    const again = button('ניסיון נוסף', () => (info ? refresh() : load()), 'pill');
    const windowed = (title, text, action) => h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('small', {}, text)), action);
    box.said.replaceChildren(...(state === 'away' ? [windowed('BookMe זמין רק מהרשת של הטכניון', 'מתחברים ל-Wi-Fi בקמפוס או ל-VPN של הטכניון, וחוזרים לכאן. המסך ימשיך לבד ברגע שיש חיבור.',
      h('a', { className: 'pill primary', href: 'https://library.technion.ac.il/off-campus-access/', target: '_blank', rel: 'noopener noreferrer' }, 'איך מתחברים ל-VPN'))]
      : state === 'signin' ? [windowed('מתחברים פעם אחת ל-BookMe', 'ייפתח חלון קטן של BookMe עם ההתחברות של הטכניון, והוא ייסגר לבד. אחר כך מחפשים, מזמינים ומבטלים כאן.', button('התחברות ל-BookMe', signin, 'pill primary'))]
        : state === 'failed' && !busy ? [h('p', { className: 'notice' }, 'לא הצלחתי לקרוא את החדרים מ-BookMe. ', again)]
          : busy && !(info && (mode === 'find' ? found : data)) ? [soft('מביא את החדרים מ-BookMe...')] : []),
    ...(said ? [h('p', { className: said.ok ? 'notice done' : 'notice' }, h('span', {}, said.text), said.more ? h('span', { dir: 'auto' }, ` ${said.more}`) : '')] : []));
    drawMine();
    box.modes.replaceChildren(); box.form.hidden = !info;
    if (!info) { box.days.replaceChildren(); box.list.replaceChildren(); return; }
    box.modes.replaceChildren(chips('איך לחפש', [['board', h('b', {}, 'לוח לפי מקום')], ['find', h('b', {}, 'חיפוש זמן פנוי')]], mode, (value) => {
      if (mode === value) return;
      mode = value; picked = null; refresh(); box.modes.querySelector(`[data-value="${value}"]`)?.focus({ preventScroll: true });
    }));
    filters();
    if (mode === 'find') drawFind(); else drawBoard();
  }
  function screen() {
    const fresh = button('רענון', () => { said = null; load(); });
    head('מרחבי לימוד', false, fresh, h('a', { className: 'pill soft-fill', href: `${BOOK}dashboard.php`, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחת BookMe'));
    box = { fresh, said: h('div', { role: 'status', className: 'said' }), mine: h('section', { className: 'where' }), modes: h('div', { className: 'when' }), form: h('div', { className: 'form' }), days: h('div'), list: h('div'), where: '' };
    show();
    return [box.said, box.mine, box.modes, box.form, box.days, box.list];
  }
  return { screen, enter };
};

// The small drawings beside the greeting: a sun that rises and a bird, a sun that puts on
// sunglasses, a sun that yawns and gives way to the moon, and stars that come out one by one.
// Lines are drawn as if by a pen, once, in 2.7 seconds, and then stay still.
globalThis.SuperSapDoodles = (() => {
  const SVG = 'http://www.w3.org/2000/svg', PEN = 'cubic-bezier(.45,.05,.35,1)', SOFT = 'cubic-bezier(.32,.72,0,1)';
  const LONG = 2700; // each drawing is timed at its own pace, and then all of it is fitted into this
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
  return (kind, calm) => {
    still = calm; turn++; moves = [];
    const drawing = make('svg', { viewBox: '0 0 120 100', class: 'doodle', 'aria-hidden': 'true', 'data-kind': kind }, ...DRAW[kind]());
    const effects = moves.map((a) => a.effect), pace = LONG / Math.max(...effects.map((e) => e.getComputedTiming().endTime));
    for (const e of effects) { const { delay, duration } = e.getTiming(); e.updateTiming({ delay: delay * pace, duration: duration * pace }); }
    return drawing;
  };
})();

// Lessons and exams as an .ics file, which every calendar opens. The file is made in the
// browser and goes nowhere by itself.
globalThis.SuperSapCalendar = (() => {
  const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const digits = (s) => s.replace(/\D/g, '');
  const pad = (n) => String(n).padStart(2, '0');
  const utc = (day) => new Date(`${day}T00:00:00Z`);
  const iso = (d) => d.toISOString().slice(0, 10);
  const add = (day, n) => iso(new Date(utc(day).getTime() + n * 864e5));
  const local = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // the day as the clock on the wall has it

  // A line of the file is at most 75 bytes; the rest goes on in the next, after a space. No letter is cut.
  function fold(line) {
    const size = (c) => new TextEncoder().encode(c).length, out = [];
    let part = '', bytes = 0;
    for (const c of line) {
      if (bytes + size(c) > 73) { out.push(part); part = ''; bytes = 0; }
      part += c; bytes += size(c);
    }
    return [...out, part].join('\r\n ');
  }
  // Israel's clock: summer time from the Friday before the last Sunday of March to the last Sunday of October.
  const ZONE = ['BEGIN:VTIMEZONE', 'TZID:Asia/Jerusalem',
    'BEGIN:DAYLIGHT', 'DTSTART:20130329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=FR;BYMONTHDAY=23,24,25,26,27,28,29', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0300', 'TZNAME:IDT', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'DTSTART:20131027T020000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0200', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE'];

  // events: { uid, title, place, text, day: '2026-12-31', from: '09:00', to: '12:00', until: a day }. Without hours it lasts the whole day.
  function file(events) {
    const now = `${digits(new Date().toISOString().slice(0, 19)).replace(/^(\d{8})/, '$1T')}Z`;
    const at = (day, time) => `;TZID=Asia/Jerusalem:${digits(day)}T${digits(time)}00`;
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SuperSap//SuperSap//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ZONE,
      ...events.flatMap((e) => ['BEGIN:VEVENT', `UID:${e.uid}@supersap`, `DTSTAMP:${now}`,
        ...(e.from ? [`DTSTART${at(e.day, e.from)}`, `DTEND${at(e.day, e.to)}`] : [`DTSTART;VALUE=DATE:${digits(e.day)}`, `DTEND;VALUE=DATE:${digits(add(e.day, 1))}`]),
        ...(e.until ? [`RRULE:FREQ=WEEKLY;UNTIL=${digits(e.until)}T215959Z`] : []),
        `SUMMARY:${esc(e.title)}`, ...(e.place ? [`LOCATION:${esc(e.place)}`] : []), ...(e.text ? [`DESCRIPTION:${esc(e.text)}`] : []), 'END:VEVENT']),
      'END:VCALENDAR', ''].map(fold).join('\r\n');
  }

  // Every weekly meeting, from its first day in the range to its last. meeting: { id, day: 0 for Sunday, from, to, ... }
  function lessons(meetings, start, end) {
    const seen = new Map();
    return meetings.map(({ id, day, ...m }) => {
      const first = add(start, (day - utc(start).getUTCDay() + 7) % 7), key = `${id}-${day}-${digits(m.from)}`;
      seen.set(key, (seen.get(key) || 0) + 1);
      return { ...m, uid: seen.get(key) > 1 ? `${key}-${seen.get(key)}` : key, day: first, until: end };
    }).filter((e) => e.day <= end);
  }

  // SAP's semester goes on until the last exam, and nowhere says when the lessons end. This is a first
  // guess for the student to correct: fourteen weeks (eight in the summer), and before the first exam.
  function teaching(sem, exams = []) {
    const start = iso(sem.begin), long = add(start, (sem.session === '202' ? 8 : 14) * 7 - 1);
    return { start, end: [long, iso(sem.end), ...exams.filter((d) => d > start).map((d) => add(d, -1))].sort()[0] };
  }

  function save(name, events) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([file(events)], { type: 'text/calendar;charset=utf-8' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
  }
  return { file, lessons, teaching, save, local };
})();

(() => {
  if (window.top !== window) return;

  const STATE = 'supersap:closed'; // sessionStorage: closed in this tab until the next sign-in
  const SVG = 'http://www.w3.org/2000/svg';
  // Every entry is a screen of SuperSap. The student may hide, move and add (custom.js).
  const ENTRIES = [
    { name: 'בית', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', view: 'today', about: 'הקיצורים שלך, השיעור הבא והמבחן הבא' },
    { name: 'הקורסים שלי', icon: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5', view: 'home', about: 'הקורסים, הסטטוס והנק"ז' },
    { name: 'רישום', icon: 'M4 12l5 5L20 6', view: 'register' },
    { name: 'הנעוצים שלי', icon: 'M9 3h6l-1 7 4 4H6l4-4zM12 14v7', view: 'pinned', about: 'קורסים ששמרת לקראת הרישום' },
    { name: 'קטלוג קורסים', icon: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', view: 'catalog' },
    { name: 'הבקשות שלי', icon: 'M4 13l3-9h10l3 9v7H4zM4 13h5l1 3h4l1-3h5', view: 'requests' },
    { name: 'הזמנת אורח', icon: 'M10 12a4 4 0 100-8 4 4 0 000 8zM2 21c0-9 16-9 16 0M20 7v6M17 10h6', view: 'guests' },
    { name: 'חדרי בחינה', icon: 'M6 21V4l9-1v18M3 21h18M15 6h4v15M12 12v1', view: 'exams', about: 'מתי ואיפה המבחנים שלך' },
    { name: 'מרחבי לימוד', icon: 'M4 20V9l8-5 8 5v11M4 20h16M8 13h8M9 13v4M15 13v4', view: 'bookme', about: 'תיאום מקום ללמוד בפקולטות, באתר BookMe' },
    { name: 'צ\'יזפורק', icon: 'M2 16.5L15 10.5c4 0 7 2.5 7 6zM2 16.5v5h20v-5M7 19v.01M12.5 19.2v.01M17.5 18.8v.01M6.4 13.7L5 10.5Q4 8.3 6.6 7.1Q9.1 6 10.1 8.3L11.6 11.5M9 12.6L4.1 1.6', view: 'cheesefork', extension: true, about: 'בניית מערכת שעות' },
    { name: 'הציונים שלי', icon: 'M6 3h9l4 4v14H6zM15 3v4h4M9 13l2 2 4-4M9 18h6', view: 'marks', about: 'הציון בכל קורס, לפי סמסטר' },
    // not in the side bar until the student adds them
    { name: 'מערכת השעות שלי', icon: 'M4 6h16v14H4zM4 11h16M9 3v5M15 3v5M9 11v9M15 11v9', view: 'timetable', extra: true, about: 'השיעורים לפי ימים ושעות' },
    { name: 'הנק"ז שלי', icon: 'M5 20v-7M12 20V4M19 20v-10', view: 'degree', extra: true, about: 'כמה הושלם וכמה נדרש, לפי סיווג' },
    { name: 'הדפסות', icon: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z', view: 'print', extra: true, about: 'שליחה להדפסה, מחירים ומיקומי המדפסות' },
    { name: 'תו חניה', icon: 'M4 4h16v16H4zM10 17V7h3a3 3 0 010 6h-3', view: 'parking', extra: true, about: 'הזמנת תו חניה לרכב שלך' },
    // the same, and on the phone too. One with a tile is offered only to whom SAP gives that tile (campus.js)
    { name: 'חיובים ותשלומים', icon: 'M3 6h18v12H3zM3 10h18M7 15h4', view: 'payments', extra: true, optional: true, about: 'שכר לימוד, זיכויים ומה נשאר לשלם' },
    { name: 'הפרטים שלי', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-9 16-9 16 0', view: 'personal', extra: true, optional: true, about: 'כתובות, טלפון ופרטים אישיים', tile: /#Student-manage/ },
    { name: 'בדיקת גמר תואר', icon: 'M5 4h14v16H5zM8 9l1.5 1.5L12 8M8 15l1.5 1.5L12 14M14.5 9.5h2M14.5 15.5h2', view: 'audit', extra: true, optional: true, about: 'מה SAP דורש כדי לסיים את התואר', tile: /#DegreeAudit-display/ },
    { name: 'גמר לימודים', icon: 'M12 14a5 5 0 100-10 5 5 0 000 10zM9 13l-2 8 5-3 5 3-2-8', view: 'graduation', extra: true, optional: true, about: 'מצב תהליך סיום הלימודים', tile: /#Graduation-display/ },
    { name: 'התזה שלי', icon: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM9 9h6M9 13h6', view: 'thesis', extra: true, optional: true, about: 'תוכנית התזה והסטטוס שלה', tile: /#Thesis-display/ },
    { name: 'גיליון השעות שלי', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 3', view: 'hours', extra: true, optional: true, about: 'דיווח שעות, לסטודנטים שעובדים בטכניון', tile: /#TimeEntry-manageTimesheet/ },
    { name: 'אישור גיליונות שעות', icon: 'M9 4h6v3H9zM6 5h12v16H6zM9 14l2 2 4-4', view: 'approvals', extra: true, optional: true, about: 'למי שמאשר שעות של עובדים', tile: /#TimeEntry-approveTimesheet/ },
    { name: 'החלפת מקצועות', icon: 'M4 8h15l-4-4M20 16H5l4 4', view: 'substitutions', extra: true, optional: true, about: 'בקשה להחליף מקצוע בתואר במקצוע אחר', tile: /#StudentModules-substitute/ },
    { name: 'הוספת קורסים לתואר', icon: 'M5 4h14v16H5zM12 9v6M9 12h6', view: 'additions', extra: true, optional: true, about: 'בקשה להוסיף קורסים לתואר', tile: /#StudentModules-add/ },
  ].filter((e) => !e.extension || !globalThis.SuperSapWeb); // a bookmark cannot read another site
  const api = SuperSapApi, words = SuperSapWords;
  const web = globalThis.SuperSapWeb; // set only when a bookmark opened SuperSap, without the extension

  let host, root, ui, data = {}, signature = '', handled = false, told = false;
  let prefs = { auto: true, booked: false, bookPlace: '3', theme: 'auto', plans: {}, kinds: {}, needs: {}, sorted: {}, averages: {}, layout: {}, links: [], cheese: {}, cheeseDone: {}, cheeseAuto: false, cheeseLink: '', catalogue: '', lang: 'he', nameLatin: '', cheeseWide: true, cheeseKnown: false, last: {} };
  let pins = {}, periods = null, syncing = false, again = false, syncError = false; // read from SAP on every opening
  let view = 'today', notice = '', sems = null, semError = false, semId = '', turn = 0, faculty = '', only = '', order = '', picking = '', sending = false;
  let app = '', choosing = 0;
  let looked = Date.now(), earned = null, earnedError = false, taken = [], dropped = {}, tests = null, testsError = false, buildings = new Map(), before = 'home', pressed = false, waiting = false;

  // ---- small DOM helpers: outside text only ever goes in as textContent ----
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), guarded(v));
      else if (k === 'style') el.style.cssText = v; // unlike the attribute, not subject to the page's CSP
      else if (k in el && k !== 'role') el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.filter((k) => k != null && k !== ''));
    return el;
  };
  // A press must never end in silence: whatever goes wrong is shown.
  const guarded = (run) => (e) => {
    const failed = (err) => { console.error('SuperSap', err); trouble('הפעולה נכשלה בגלל תקלה ב-SuperSap. רענון הדף אמור לפתור אותה.'); };
    try { Promise.resolve(run(e)).catch(failed); } catch (err) { failed(err); }
    if (!alive()) trouble('התוסף עודכן, והדף הזה עדיין מריץ את הגרסה הקודמת. צריך לרענן אותו.');
  };
  // After the extension is updated, a page that was already open loses its link to it.
  const alive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  const store = (values) => { try { Promise.resolve(chrome.storage.local.set(values)).catch(() => {}); } catch { /* guarded() tells the user */ } };
  function trouble(text) {
    if (!ui?.alert || ui.alert.dataset.text === text) return;
    ui.alert.dataset.text = text;
    ui.alert.replaceChildren(h('span', {}, text, web ? ' אחרי הרענון מפעילים שוב את הסימנייה.' : ''), h('button', { className: 'pill', onclick: () => location.reload() }, 'רענון הדף'));
    ui.alert.hidden = false;
  }
  const icon = (d, box = '0 0 24 24') => {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', box);
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.append(path);
    return svg;
  };
  // ---- motion: only what the student set off moves. New data from SAP is drawn in place. ----
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  const move = (el, frames, more) => { if (!calm.matches) el.animate(frames, { duration: 340, easing: EASE, fill: 'backwards', ...more }); };
  const ROWS = '.course,.asks > li,.exams > li,.degree > li,.paper,.faculties > button';
  let entered = -1; // the drawing that followed a press
  // Rows come in one after the other, quickly, and only as many as fit a screen.
  const rise = (box) => [...box.children].flatMap((x) => { const rows = [...x.querySelectorAll(ROWS)]; return rows.length ? rows : [x]; }).slice(0, 14)
    .forEach((el, i) => move(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { delay: i * 22 }));
  function enter(slid) {
    entered = turn;
    if (slid) return;
    move(ui.title, [{ opacity: 0 }, { opacity: 1 }]);
    rise(ui.main);
  }
  // Moving to another screen: the card slides away and the next one comes after it. Forward, the cards move
  // from left to right in every language, and backward the other way. 1 is forward, -1 is backward.
  let leaving = null; // the card that is on its way out
  function slide(way, draw) {
    leaving?.remove(); leaving = null;
    const card = ui.main.parentElement;
    card.classList.remove('sliding');
    if (!way || calm.matches || document.hidden || !isOpen()) { draw(); return false; }
    const at = ui.panel.scrollTop, tall = Math.min(card.offsetHeight, innerHeight), row = ui.title.parentElement.cloneNode(true);
    const lists = row.querySelectorAll('select');
    ui.title.parentElement.querySelectorAll('select').forEach((x, i) => { lists[i].value = x.value; }); // a copy forgets what was chosen
    const old = h('div', { className: 'leaving' }, row, ui.find.hidden ? '' : ui.find.cloneNode(true), ...ui.main.childNodes);
    old.inert = true; old.setAttribute('aria-hidden', 'true');
    draw();
    old.style.top = `${ui.panel.scrollTop - at}px`; // where it was seen, although the next screen starts from its top
    card.classList.add('sliding'); card.append(old); leaving = old;
    const far = card.clientWidth * way, time = { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' };
    card.animate([{ minHeight: `${tall}px` }, { minHeight: `${Math.min(card.offsetHeight, tall)}px` }], time);
    for (const el of [ui.title.parentElement, ui.find, ui.main, ui.frames]) el.animate([{ transform: `translateX(${-far}px)` }, { transform: 'none' }], time);
    const out = old.animate([{ transform: 'none' }, { transform: `translateX(${far}px)` }], { ...time, fill: 'forwards' });
    out.onfinish = out.oncancel = () => { old.remove(); if (leaving === old) { leaving = null; card.classList.remove('sliding'); } };
    return true;
  }
  // Between the days of the timetable only the timetable itself moves: the row of days stays under the finger.
  const glide = (way) => { const el = ui.main.querySelector('.table'), far = -48 * way; if (el && way) move(el, [{ opacity: 0, transform: `translateX(${far}px)` }, { opacity: 1, transform: 'none' }], { duration: 260 }); };
  // Where a screen stands in the side bar, or in the bar of a small screen. A screen inside another comes right after it.
  let stood = null;
  function standing(name) {
    const small = mobile.small.matches, list = small ? custom.tabs() : [...custom.nav(), ...custom.rest()], parent = mobile.PARENT[name], at = parent || name;
    const i = small && at === 'more' ? list.length : list.findIndex((e) => (e.link ? at === 'app' && app === e.id : at === e.view));
    return i < 0 ? null : i + (parent ? 0.5 : 0);
  }
  // What arrives from SAP later joins the entrance of the screen it belongs to.
  const arrive = (box, mine) => { if (mine === entered && mine === turn) rise(box); };
  const widths = new Map(); // bars grow from where they were
  const grow = (el, key, width) => {
    const old = widths.get(key) || '0%';
    widths.set(key, width);
    if (old !== width) move(el, [{ width: old }, { width }], { duration: 700 });
    return el;
  };
  const ltr = (text) => h('bdi', { dir: 'ltr' }, text);
  const num = (n) => String(Math.round(n * 10) / 10);

  // Keeps the keyboard's place when a control is drawn again. On an iPhone, focus from code opens
  // a list, so there it is left alone.
  const touch = matchMedia('(pointer:coarse)');
  const hold = (el) => { if (el && !(touch.matches && el.localName === 'select')) el.focus({ preventScroll: true }); };

  const closed = () => sessionStorage.getItem(STATE) === '1';
  const sem = () => sems?.list.find((s) => s.id === semId);
  const plan = () => prefs.plans[semId] || [];
  const hue = (id) => `--hue:${[212, 28, 150, 330, 268, 185, 48, 0][Math.max(0, plan().findIndex((c) => c.id === id)) % 8]}`;
  const savePlans = () => store({ plans: prefs.plans });

  // ---- acting on the original SAP page ----
  function clickOriginal(el) {
    el.setAttribute('data-supersap-click', '');
    document.dispatchEvent(new CustomEvent('supersap:click'));
  }
  // ---- plan: courses read from SAP or added here, per semester ----
  function put(course, extra, at = semId) {
    const all = prefs.plans[at] || [];
    const rest = all.filter((c) => c.id !== course.id);
    const old = all.find((c) => c.id === course.id);
    prefs.plans[at] = [...rest, { id: course.id, name: course.name, points: course.points, group: '', events: [], fromSap: false, status: '', ...old, ...extra }]
      .sort((a, b) => a.id.localeCompare(b.id));
    savePlans();
  }
  function drop(id) {
    prefs.plans[semId] = plan().filter((c) => c.id !== id);
    savePlans();
  }
  // A course that was removed can be put back as it was, with its group, for some seconds and on any screen.
  let undoing = 0;
  function removeFromPlan(id) {
    const at = semId, old = plan().find((c) => c.id === id), chosen = picking;
    if (!old) return;
    drop(id);
    render();
    const box = ui.undo, away = (ms) => { clearTimeout(undoing); undoing = setTimeout(forgetUndo, ms); };
    const back = h('button', { className: 'pill', onclick: () => {
      if (!(prefs.plans[at] || []).some((c) => c.id === id)) put(old, old, at);
      if (at === semId && view === 'timetable') picking = chosen;
      forgetUndo();
      render();
    } }, 'ביטול ההסרה');
    box.replaceChildren(h('span', {}, `${old.name} הוסר מהתכנון.`), back);
    box.hidden = false;
    box.onpointerenter = box.onfocusin = () => clearTimeout(undoing); // whoever is on it is not hurried
    box.onpointerleave = box.onfocusout = () => away(4000);
    move(box, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }]);
    away(10000);
  }
  function forgetUndo() {
    clearTimeout(undoing);
    ui.undo.hidden = true;
    ui.undo.replaceChildren();
  }
  const past = () => sem()?.end.getTime() + 864e5 < Date.now();
  // SAP writes rooms with the number of the building. Students know its name.
  const place = (text) => (text || '').replace(/\b\d+-\w+/g, (code) => { const p = buildings.get(code); return p ? `${p.building}, חדר ${p.room}` : code; });
  const meetings = (c) => c.events.flatMap((e) => e.times.map((t) => ({ ...t, type: e.type, room: e.room, staff: e.staff, course: c })));
  function clashes(id, events) {
    const mine = plan().filter((c) => c.id !== id).flatMap(meetings);
    return [...new Set(events.flatMap((e) => e.times).flatMap((t) => mine
      .filter((m) => m.day === t.day && m.from < t.to && t.from < m.to).map((m) => m.course.name)))];
  }

  // What to know before a request is sent: lessons and exams that fall together with those of the
  // other courses in the plan. It never blocks: some students choose an overlap. What could not
  // be compared is said as well, so that silence means there is no clash.
  const other = (c) => `${c.name}${c.fromSap ? '' : ' (בתכנון)'}`;
  const unsure = (text) => h('p', { className: 'soft' }, text);
  const inOrder = (notes) => { // clashes first, then what was not compared, each once
    const once = notes.filter((x, i) => notes.findIndex((y) => (y.textContent ?? y) === (x.textContent ?? x)) === i);
    return [...once.filter((x) => !(x instanceof Node)), ...once.filter((x) => x instanceof Node)];
  };
  function hourNotes(c, others) {
    const mine = meetings(c);
    if (!mine.length) return [];
    return others.flatMap((o) => {
      if (!o.group) return o.fromSap ? [unsure(`השעות של ${o.name} לא ידועות, ולכן לא נבדקה חפיפה איתו.`)] : [];
      const at = [...new Set(meetings(o).flatMap((m) => mine.filter((t) => m.day === t.day && m.from < t.to && t.from < m.to)
        .map((t) => `יום ${api.DAYS[t.day]} ${t.from > m.from ? t.from : m.from}-${t.to < m.to ? t.to : m.to}`)))];
      return at.length ? [`${c.name} חופף בשעות עם ${other(o)}: ${at.join(', ')}.`] : [];
    });
  }
  async function examNotes(s, c, others) {
    if (!others.length) return [];
    const load = (x) => api.examTimes(s, x.id).catch(() => null);
    const [mine, ...theirs] = await Promise.all([c, ...others].map(load));
    if (!mine) return [unsure(`המבחנים של ${c.name} לא נטענו, ולכן לא נבדקה התנגשות במבחנים.`)];
    const now = new Date(), today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    return others.flatMap((o, i) => {
      if (!theirs[i]) return [unsure(`המבחנים של ${o.name} לא נטענו, ולכן לא נבדקה התנגשות איתם.`)];
      const together = mine.filter((a) => a.day >= today).flatMap((a) => theirs[i].filter((b) => a.day === b.day).map((b) => {
        const same = a.time && b.time && a.time.from < b.time.to && b.time.from < a.time.to;
        return `${a.name === b.name ? a.name : `${a.name} מול ${b.name}`} ${same ? 'באותן שעות' : 'באותו יום'} (${a.day.split('-').reverse().map(Number).join('.')})`;
      }));
      return together.length ? [`מבחנים של ${c.name} ושל ${other(o)}: ${[...new Set(together)].join(', ')}.`] : [];
    });
  }

  // SAP's classification is the default. The student's own choice, prefs.sorted, wins over it:
  // a section, or { kind, to, n } when n of the credits count in another section.
  const sapKind = (id, at = semId) => api.kind(prefs.kinds[at]?.courses[id]);
  function sortedAs(c) {
    const own = prefs.sorted[c.id];
    if (!own) return null;
    const { kind, to, n = 0 } = typeof own === 'string' ? { kind: own } : own;
    const moved = Math.min(n, c.points);
    return [[kind, c.points - moved], [to, moved]].filter(([name, sum], i) => name && (sum || !i));
  }
  const kindOf = (c) => prefs.kinds[semId] && (sortedAs(c)?.map(([name, sum], _, all) => (all.length > 1 ? `${num(sum)} ${name}` : name)).join(' + ') || sapKind(c.id));

  // Brings everything from SAP, so nobody has to walk through its screens.
  // An older semester is read only when it is the one on screen.
  async function sync() {
    if (!sems) return;
    if (syncing) { again = true; return; }
    syncing = true;
    const mine = ++reading;
    let reads, whole = false; // whether everything on the screens is from now
    const read = (load) => { reads.push(load.then(() => true, () => false)); };
    fresh();
    syncKinds(sems.list.find((x) => x.id === sems.current)).catch(() => {});
    do {
      again = false;
      syncError = false;
      reads = [];
      if (renewing === '' || needsTests() || !tests) read(loadTests());
      const now = sems.list.findIndex((s) => s.id === sems.current);
      const order = sems.list.filter((s, i) => i >= now || s.id === semId).sort((a, b) => (b.id === semId) - (a.id === semId));
      const credits = api.credits();
      read(credits);
      credits.then((c) => { earned = c; earnedError = false; soft(); }, () => { earnedError = !earned; soft(); })
        .then(() => readName(true)); // the last try, after the credits: by then SAP has a session
      read(api.results().then((r) => { taken = r; soft(); }));
      read(api.windows().then((w) => { periods = w; soft(); }));
      api.rooms(sems.list[now]).then((r) => { if (r.size !== buildings.size) { buildings = r; soft(); } }, () => {});
      await Promise.all(order.map(async (s) => {
        read(api.pinned(s).then((p) => { pins[s.id] = p; soft(); }));
        try { await syncCourses(s); } catch { if (s.id === semId) syncError = true; }
        soft();
      }));
    } while (again);
    syncing = false;
    savePlans();
    soft();
    Promise.all(reads).then((all) => {
      if (mine !== reading) return; // a newer reading is on its way
      whole = !syncError && all.every(Boolean);
      stamp('', whole);
      find.fresh();
      if (!whole) later(sync);
    });
    if (isOpen()) cheese.auto();
    ahead();
    for (const s of [sem(), sems.list.find((x) => x.id === sems.current)]) await syncKinds(s).catch(() => {}); // slower, and only adds labels
  }

  // ---- when what is on the screen was read, and reading it again ----
  // Requests and guests are read by their own screens, and all the others together.
  const OWN = ['requests', 'guests', 'marks', 'payments', 'personal', 'audit', 'graduation', 'thesis', 'hours', 'approvals', 'additions', 'substitutions'], TIMED = ['today', 'home', 'register', 'pinned', 'timetable', 'exams', 'degree', ...OWN];
  const stamps = {}; // screen, or '' for what is read together: { at, failed }
  const timer = () => (OWN.includes(view) ? view : '');
  let reading = 0, renewing = null; // the one that the student asked to read again
  function stamp(key, whole) {
    stamps[key] = whole ? { at: new Date() } : { ...stamps[key], failed: true };
    if (key === renewing) {
      renewing = null;
      // The student asked for it, so an open card gives way to what is new. What is being typed does not.
      if (!key && isOpen() && TIMED.includes(view) && !timer() && !ui.dialog.open && !ui.main.contains(root.activeElement)) render();
    }
    fresh();
  }
  function fresh() {
    if (!host) return;
    ui.fresh.hidden = !TIMED.includes(view);
    const { at, failed } = stamps[timer()] || {}, busy = renewing === timer() || (!at && !failed);
    const clock = at && `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
    const day = at && at.toDateString() !== new Date().toDateString() ? `${at.getDate()}.${at.getMonth() + 1} ` : '';
    const text = busy ? 'מתעדכן...' : failed ? 'חלק מהנתונים לא התעדכנו' : `עודכן ב-${day}${clock}`;
    if (ui.fresh.dataset.text !== text) { ui.fresh.dataset.text = text; ui.fresh.firstChild.textContent = text; }
    ui.fresh.classList.toggle('failed', !busy && !!failed);
    ui.fresh.lastChild.setAttribute('aria-busy', String(busy));
  }
  function renew() {
    if (renewing === timer()) return;
    renewing = timer();
    api.internal.forget();
    if (renewing === 'marks') marks.enter(true);
    else if (renewing) render();
    else if (sems) sync();
    else loadSemesters();
    fresh();
  }

  // What the other screens show, read once after the student's own courses, one thing after another:
  // no screen waits for its first press. What fails here is read again when its screen is opened.
  // Right after a sign-in SAP may refuse the first requests, so what failed is asked for again, more and more slowly.
  const WAITS = [4e3, 10e3, 30e3, 90e3];
  let early = false, tries = 0;
  function later(run) { if (tries < WAITS.length) setTimeout(() => { if (alive() && !data.login) run(); }, WAITS[tries++]); }
  async function ahead() {
    if (early) return;
    early = true;
    if (isOpen()) marks.ahead(); // another site, so it waits for nothing here
    const now = sems.list.findIndex((s) => s.id === sems.current), pause = (ms) => new Promise((done) => setTimeout(done, ms));
    let left = [...screenReads, () => custom.again().then(() => { if (custom.given('audit') === null) throw new Error('tiles'); }),
      ...firsts.map(({ view: name, read }) => async () => {
        if (custom.given(name) === null) throw new Error('tiles');
        if (custom.given(name)) { await read(); if (!stamps[name]) stamp(name, true); }
      }), ...sems.list.slice(now).map((s) => () => api.courses(s))];
    for (const wait of [0, ...WAITS]) {
      if (wait) await pause(wait);
      const failed = [];
      for (const read of left) await read().catch(() => failed.push(read));
      left = failed;
      if (!left.length) break;
    }
    if (isOpen()) frontload();
  }

  async function syncCourses(s) {
    const all = await api.registered(s), mine = all.filter((c) => c.active);
    dropped[s.id] = all.filter((c) => !c.active);
    const before = prefs.plans[s.id] || [];
    // Cancelled in SAP since the last time: no longer ours.
    prefs.plans[s.id] = (prefs.plans[s.id] || []).filter((c) => !c.fromSap || mine.some((m) => m.id === c.id));
    // The list first: the groups take SAP several seconds more.
    for (const c of mine) put(c, { name: c.name, points: c.points, fromSap: true, status: c.status, request: c.request, groupRequest: c.groupRequest }, s.id);
    soft();
    await Promise.all(mine.map(async (c) => {
      const old = before.find((x) => x.id === c.id);
      const found = (await api.groups(s, c.id).catch(() => [])).find((g) => g.key === c.key);
      const booked = found?.group || old?.sapGroup || '';
      const extra = { name: c.name, points: c.points, fromSap: true, status: c.status, sapGroup: booked };
      // A different group picked here is a plan to switch: keep it.
      const switching = old?.fromSap && old.sapGroup && old.group !== old.sapGroup;
      if (found && !switching) Object.assign(extra, { group: found.group, key: found.key, events: found.events });
      put(c, extra, s.id);
    }));
  }

  // The study plan rarely changes, and reading it takes dozens of requests.
  async function syncKinds(s) {
    if (Date.now() - (prefs.kinds[s.id]?.at || 0) < 7 * 864e5) return;
    prefs.kinds[s.id] = { at: Date.now(), courses: await api.plan(s) };
    store({ kinds: prefs.kinds });
    soft();
  }

  // Redraws with new data, unless that would close a card or move the focus.
  function soft() {
    if (!host) return;
    if (pressed) { waiting = true; return; } // replacing a button while it is pressed loses the press
    meters();
    if (isOpen() && !(view in screens) && !['catalog', 'customize', 'app', 'cheesefork', 'bookme', 'marks'].includes(view) && !ui.main.contains(root.activeElement) && !ui.main.querySelector('details[open]')) render();
  }

  // ---- export to a calendar: a file for the student, nothing is sent ----
  const calendar = SuperSapCalendar, exportable = chrome.runtime.id !== 'web'; // not on the phone for now
  function toCalendar(title, text, name, collect, range) {
    const box = ui.dialog, status = h('div', { 'aria-live': 'polite' });
    const field = (label, value) => { const input = h('input', { type: 'date', value, required: true }); return [h('label', { className: 'field' }, label, input), input]; };
    const [first, start] = field('תחילת הלימודים', range?.start), [last, end] = field('סוף הלימודים', range?.end);
    const say = (line) => status.replaceChildren(h('p', { className: 'problem' }, line));
    const go = h('button', { className: 'pill primary', onclick: () => {
      if (range && !(start.value && end.value && start.value <= end.value)) { say('בוחרים יום התחלה, ויום סיום שאחריו.'); return; }
      const events = collect(start.value, end.value);
      if (!events.length) { say('אין מה לייצא בין התאריכים האלה.'); return; }
      // A download that starts while a dialog is open can leave the page hidden from screen readers.
      box.close();
      setTimeout(() => calendar.save(name, events), 250);
      notice = h('span', {}, 'הקובץ ירד למחשב.', h('br'), 'ביומן Google: הגדרות, ואז "ייבוא וייצוא", ואז בוחרים את הקובץ. כדאי לייבא ליומן חדש, כדי שיהיה קל למחוק הכול ביחד.', h('br'), 'ב-Outlook וביומן של Apple פותחים את הקובץ.');
      ui.panel.scrollTop = 0;
      render();
    } }, 'הורדת הקובץ');
    box.className = 'sheet';
    box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), ...text.map((t) => h('p', {}, t)), range ? h('div', { className: 'dates' }, first, last) : '', status,
      h('div', { className: 'buttons' }, go, h('button', { className: 'pill', onclick: () => box.close() }, 'סגירה')));
    box.showModal();
    return { start, end };
  }
  const worded = (s) => words.t(s || '');
  function exportLessons() {
    const s = sem(), mine = plan().filter((c) => meetings(c).length), open = calendar.teaching(s);
    const dates = toCalendar('ייצוא השיעורים ליומן', [
      `כל השיעורים שבמערכת של ${s.name}, גם של קורסים בתכנון שעוד לא נרשמת אליהם. כל שיעור חוזר פעם בשבוע.`,
      'SAP לא מפרסם מתי הלימודים מסתיימים, לכן כדאי לבדוק את התאריכים מול לוח השנה של הטכניון. חגים ושינויים חד-פעמיים לא נכללים, והיומן לא מתעדכן לבד.',
    ], 'supersap-lessons.ics', (start, end) => calendar.lessons(mine.flatMap(meetings).map((m) => ({
      id: `${s.id}-${m.course.id}-${m.course.group || ''}`, day: m.day, from: m.from, to: m.to, title: [m.course.name, worded(m.type)].filter(Boolean).join(' - '), place: worded(place(m.room)), text: [m.course.id, ...m.staff].join('\n'),
    })), start, end), open);
    // The first exam arrives a moment later, and moves the last day only if it was not touched.
    Promise.all(mine.map((c) => api.examTimes(s, c.id).catch(() => []))).then((all) => {
      const finals = all.flat().filter((x) => x.name.startsWith('מועד')).map((x) => x.day);
      if (dates.end.isConnected && dates.end.value === open.end) dates.end.value = calendar.teaching(s, finals).end;
    });
  }
  function exportTests() {
    toCalendar('ייצוא המבחנים ליומן', ['כל המבחנים ובחני האמצע שמופיעים כאן, עם השעה והחדר אם SAP כבר פרסם אותם. מבחן בלי שעה נכנס כאירוע של יום שלם.', 'החדר והשעה עוד יכולים להשתנות, והיומן לא מתעדכן לבד. כדאי לבדוק שוב לפני כל מבחן.'], 'supersap-exams.ics',
      () => tests.filter((x) => x.end > Date.now()).map((x) => ({ uid: `exam-${x.id}`, title: [x.name, worded(x.kind)].filter(Boolean).join(' - '), day: calendar.local(x.day), from: x.time?.from, to: x.time?.to, place: x.rooms.map((r) => worded(place(r.name))).join(', '), text: x.course })));
  }

  // ---- actions: SAP is changed only from this dialog, after its button is pressed ----
  // prepare() may return a warning to show, a list of them, or a function to run instead of asking.
  function act({ title, text = [], button, danger, prepare, run, done }) {
    const box = ui.dialog;
    box.className = 'sheet';
    const status = h('div', { 'aria-live': 'polite' });
    const go = h('button', { className: danger ? 'pill danger' : 'pill primary', onclick: send }, button);
    const back = h('button', { className: 'pill', onclick: () => box.close() }, 'חזרה');
    const busy = (on, label) => { sending = on; go.disabled = back.disabled = on; go.textContent = on ? label : button; };
    box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), ...text.map((t) => (t instanceof Node ? t : h('p', {}, t))), status, h('div', { className: 'buttons' }, go, back));
    box.showModal();
    if (danger) back.focus(); // Enter must not cancel anything by itself
    const fail = (e) => { status.replaceChildren(h('p', { className: 'problem' }, e.message)); go.hidden = true; back.textContent = 'סגירה'; };
    if (prepare) {
      go.disabled = true;
      status.replaceChildren(h('p', { className: 'soft' }, 'בודק מול SAP...'));
      prepare().then((answer) => {
        if (!box.open || !status.isConnected) return;
        if (typeof answer === 'function') { box.close(); answer(); return; }
        go.disabled = false;
        status.replaceChildren(...[answer || []].flat().map((x) => (x instanceof Node ? x : h('p', { className: 'problem' }, x))));
      }, (e) => { if (status.isConnected) fail(e); });
    }
    async function send() {
      busy(true, 'שולח...');
      try {
        const extra = await run();
        busy(false);
        box.close();
        notice = [done, typeof extra === 'string' ? extra : ''].filter(Boolean).join(' ');
        ui.panel.scrollTop = 0;
        render();
      } catch (e) {
        busy(false);
        fail(e);
      }
      sync();
    }
  }

  // Details to read, with nothing to send.
  function info(title, lines) {
    const box = ui.dialog;
    box.className = 'sheet';
    box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), h('dl', {}, ...lines.flatMap(([name, ...text]) => [h('dt', {}, name), h('dd', {}, ...text)])),
      h('div', { className: 'buttons' }, h('button', { className: 'pill soft-fill', onclick: () => box.close() }, 'סגירה')));
    box.showModal();
  }

  // A document, shown here instead of in an SAP window.
  function peek(name, url) {
    const box = ui.dialog;
    const body = h('div', { className: 'page' }, h('p', { className: 'soft' }, 'פותח את המסמך...'));
    const save = h('a', { className: 'pill primary', hidden: true }, 'הורדה');
    let blob = '';
    box.className = 'sheet wide';
    box.setAttribute('aria-label', name);
    box.replaceChildren(h('div', { className: 'row paperhead' }, h('h2', {}, name), save, h('button', { className: 'pill soft-fill', onclick: () => box.close() }, 'סגירה')), body);
    box.showModal();
    box.addEventListener('close', () => { URL.revokeObjectURL(blob); setTimeout(() => { if (body.isConnected && !box.open) box.replaceChildren(); }, 250); }, { once: true }); // after it faded out
    fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(r.status);
      const file = await r.blob();
      if (!body.isConnected) return;
      blob = URL.createObjectURL(file);
      const kind = file.type.split(';')[0];
      Object.assign(save, { href: blob, download: name, hidden: false });
      if (kind === 'application/pdf' && web && touch.matches) await web.pages(file, body, (n, all) => words.t(all === 1 ? name : `עמוד ${n} מתוך ${all}`)).catch((e) => { console.error('SuperSap', e); body.replaceChildren(h('p', {}, 'לא הצלחתי להציג כאן את המסמך, אבל אפשר להוריד אותו.')); });
      else if (kind === 'application/pdf') body.replaceChildren(h('iframe', { src: blob, title: name }));
      else if (/^image\/(png|jpeg|gif|webp)$/.test(kind)) body.replaceChildren(h('img', { src: blob, alt: name }));
      else body.replaceChildren(h('p', {}, 'אי אפשר להציג כאן קובץ מהסוג הזה, אבל אפשר להוריד אותו.'));
    }).catch(() => { if (body.isConnected) body.replaceChildren(h('p', { className: 'problem' }, 'לא הצלחתי לקבל את המסמך מ-SAP. אפשר לסגור ולנסות שוב.')); });
  }

  // The prerequisites that are still missing. SAP decides; this only tells in advance.
  const NEED = 'קורס מספר';
  function missingText(ways) {
    const one = (c) => `${NEED} ${c.id} (${c.name})`;
    if (ways.length === 1) return ways[0].map((c) => `חסר לך קדם, ${one(c)}.`);
    return ['חסר לך קדם. מספיקה אחת מהאפשרויות:', ...ways.slice(0, 3).map((way) => `• ${way.map(one).join(' וגם ')}`), ways.length > 3 ? `ועוד ${ways.length - 3} אפשרויות.` : ''].filter(Boolean);
  }
  const missingNotes = (s, c) => api.missing(s, c.id).then((ways) => (!ways ? [unsure(`הקדמים של ${c.name} לא נבדקו.`)] : ways.length ? [h('div', { className: 'problem' }, h('span', {}, `${c.name}:`), ...missingText(ways).map((x) => h('p', {}, x)))] : []), () => [unsure(`הקדמים של ${c.name} לא נבדקו.`)]);

  const keyOf = async (s, c) => c.key || (await api.groups(s, c.id)).find((g) => g.group === c.group)?.key;

  // One course or several: checked together, confirmed once, sent one after the other.
  function register(list) {
    const s = sem();
    let ready = [];
    act({
      title: list.length === 1 ? `הרשמה ל${list[0].name}` : `הרשמה ל-${list.length} קורסים`, button: 'הרשמה',
      text: [h('ul', { className: 'plain' }, ...list.map((c) => h('li', {}, h('b', {}, c.name), `, קבוצה ${c.group}`))), `הבקשה תישלח ל-SAP לסמסטר ${s.name}.`],
      prepare: async () => {
        const notes = [];
        for (const c of list) {
          try {
            const key = await keyOf(s, c);
            if (!key) throw new Error(`קבוצה ${c.group} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.`);
            const [warning, places] = await Promise.all([api.checkRegister(s, c.id), api.places(s, c.id).catch(() => new Map())]);
            ready.push({ ...c, key });
            if (warning) notes.push(`${c.name}: ${warning}`);
            if (!/קדם/.test(warning || '')) notes.push(...await missingNotes(s, c)); // SAP's own words are enough
            if (places.get(key)?.free === 0) notes.push(`${c.name}: אין כרגע מקום פנוי בקבוצה ${c.group}.`);
          } catch (e) {
            if (list.length === 1) throw e;
            notes.push(`${c.name} לא יישלח: ${e.message}`);
          }
        }
        if (!ready.length) throw new Error(notes.join('\n'));
        const checks = await Promise.all(ready.map(async (c, i) => { // two courses sent together are compared once
          const others = plan().filter((o) => o.id !== c.id && !ready.slice(0, i).some((r) => r.id === o.id));
          return [...hourNotes(c, others), ...await examNotes(s, c, others)];
        }));
        return inOrder([...notes, ...checks.flat()]);
      },
      run: async () => {
        const failed = [], notes = [];
        let sent = 0;
        for (const c of ready) {
          try { const w = await api.register(s, c.id, c.key); sent++; if (w) notes.push(`${c.name}: ${w}`); } catch (e) {
            failed.push(`${c.name}: ${e.message}`);
            if (!e.sap) break; // no answer: stop rather than keep sending
          }
        }
        if (failed.length) throw new Error([sent ? `נשלחו ${sent} מתוך ${ready.length}.` : '', ...failed].filter(Boolean).join('\n'));
        return notes.join(' ');
      },
      done: list.length === 1 ? `הבקשה להרשמה ל${list[0].name} נשלחה. הסטטוס מתעדכן מ-SAP.` : 'הבקשות להרשמה נשלחו. הסטטוס מתעדכן מ-SAP.',
    });
  }
  const cancelCourse = (c) => act({
    title: `ביטול הרישום ל${c.name}`, button: 'ביטול הרישום', danger: true,
    text: [`הרישום ב-SAP${c.sapGroup ? ` לקבוצה ${c.sapGroup}` : ''} יבוטל. המקום בקבוצה עלול להיתפס, ולא בטוח שאפשר יהיה לחזור.`],
    run: () => api.cancel(c.request), done: `הביטול של ${c.name} נשלח ל-SAP.`,
  });
  function switchCourse(c) {
    const s = sem();
    let key;
    act({
      title: `החלפת קבוצה ב${c.name}`, button: 'החלפת קבוצה', text: [`מקבוצה ${c.sapGroup} לקבוצה ${c.group}.`],
      prepare: async () => {
        key = await keyOf(s, c);
        if (!key) throw new Error(`קבוצה ${c.group} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.`);
        const full = (await api.places(s, c.id).catch(() => new Map())).get(key)?.free === 0;
        return inOrder([...(full ? [`אין כרגע מקום פנוי בקבוצה ${c.group}.`] : []), ...hourNotes(c, plan().filter((o) => o.id !== c.id))]);
      },
      run: () => api.switchGroup(c.groupRequest, key), done: `הבקשה להחלפת קבוצה ב${c.name} נשלחה ל-SAP.`,
    });
  }
  function togglePin(c) {
    const s = sem(), old = (pins[s.id] || []).find((p) => p.id === c.id);
    act(old ? { title: `הסרת הנעיצה של ${c.name}`, button: 'הסרת הנעיצה', text: ['הקורס יוסר מרשימת הפריטים שנבחרו ב-SAP. הרישום לא משתנה.'], run: () => api.unpin(s, c.id).then(() => { pins[s.id] = pins[s.id].filter((p) => p.id !== c.id); return ''; }), done: 'הנעיצה הוסרה.' }
      : { title: `נעיצת ${c.name}`, button: 'נעיצה', text: ['הקורס יישמר ברשימת הפריטים שנבחרו ב-SAP. נעיצה היא לא רישום.'], run: () => api.pin(s, c.id).then(() => ''), done: 'הקורס ננעץ.' });
  }

  // Sending the group that was chosen: a registration, or a change of the group booked in SAP.
  function sendGroup(p) {
    const button = (name, onclick) => h('button', { className: 'pill primary send', 'aria-label': `${name} לקבוצה ${p.group}`, onclick }, name);
    if (!p.fromSap) return button('הרשמה', () => register([p]));
    return p.sapGroup && p.group !== p.sapGroup && p.groupRequest ? button('החלפה', () => switchCourse(p)) : '';
  }

  // What else can be done with a course right now. A semester that ended has no actions.
  function courseActions(c) {
    if (past()) return '';
    const p = plan().find((x) => x.id === c.id);
    const pinned = (pins[semId] || []).find((x) => x.id === c.id);
    const button = (name, onclick, className = 'pill soft-fill') => h('button', { className, onclick }, name);
    return h('div', { className: 'actions' },
      p?.fromSap && p.request ? button('ביטול הרישום', () => cancelCourse(p), 'pill soft-fill danger-text') : '',
      !pinned || pinned.refs.length ? button(pinned ? 'הסרת הנעיצה' : 'נעיצה ב-SAP', () => togglePin(c)) : '',
      p && !p.fromSap ? button('הסרה מהתכנון', () => removeFromPlan(c.id)) : '');
  }

  // ---- views ----
  // The title row outlives redraws, so an open semester list is not closed by new data.
  function head(title, semester, ...extra) {
    ui.title.textContent = title;
    ui.sem.hidden = !semester || !sems;
    ui.find.hidden = view !== 'catalog';
    ui.extra.replaceChildren(...extra);
    if (!sems) return;
    const names = [...sems.list].reverse().map((s) => [s.id, s.name + (s.id === sems.current ? ' (נוכחי)' : '')]);
    if (ui.sem.dataset.list !== String(names)) {
      ui.sem.dataset.list = String(names);
      ui.sem.replaceChildren(...names.map(([value, text]) => h('option', { value }, text)));
    }
    ui.sem.value = semId;
  }
  function pickSemester(id) { const slid = slide(id > semId ? 1 : -1, () => { semId = id; notice = ''; picking = ''; render(); }); enter(slid); sync(); }

  function creditBar() {
    const mine = plan();
    const total = mine.reduce((n, c) => n + c.points, 0);
    return h('div', { className: 'credits' },
      h('p', {}, h('b', {}, num(total)), ' נקודות זכות'),
      h('div', { className: 'bar' }, ...mine.filter((c) => c.points).map((c) => h('span', {
        style: `flex-grow:${c.points};${hue(c.id)}`, title: `${c.name}: ${num(c.points)} נק"ז`,
      }, num(c.points)))), kindSummary(mine), bubble());
  }

  // The logo (tools/logo.svg): a hero with a cape in the wind.
  function logo() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '-24 10 260 236'); svg.setAttribute('aria-hidden', 'true');
    for (const [name, d] of [['cape', 'M140 84C112 84 96 104 72 108C48 112 26 102 6 82C2 118 -6 156 -20 186C6 176 28 182 42 204C60 190 84 196 98 220C126 204 148 184 160 150V84Z'], ['arms', 'M134 95L113 130L143 148M200 95L221 130L191 148'],
      ['hero', 'M136 84H198C206 84 211 91 209 99L196 146V156L212 222C214 231 206 236 199 236C192 236 188 233 186 227L170 176H164L148 227C146 233 142 236 135 236C128 236 120 231 122 222L138 156V146L125 99C123 91 128 84 136 84ZM194 46A27 27 0 11140 46A27 27 0 11194 46Z']]) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', name); path.setAttribute('d', d); svg.append(path);
    }
    return svg;
  }

  // ---- the language of the courses ----
  const TONGUE = 'שפת הקורס';
  let tongue = '', rechip = false; // the language chosen in the catalogue
  let spoken = { kind: '', pick: '', of: null, sem: '' }; // the classification and the language chosen in the student's own courses
  // A bubble with the languages these courses are taught in. SAP is asked for them only when it opens.
  function tongues(ids, value, set, counted) {
    const box = h('div', { className: 'bubble', role: 'group', 'aria-label': TONGUE });
    const load = () => {
      box.replaceChildren(h('p', { className: 'soft' }, 'טוען שפות...'));
      api.languages(sem()).then((of) => {
        const sums = new Map();
        for (const id of ids) sums.set(of(id), (sums.get(of(id)) || 0) + 1);
        if (value && !sums.has(value)) sums.set(value, 0);
        box.replaceChildren(...[['', ids.length], ...[...sums].sort((a, b) => b[1] - a[1])].map(([name, n]) => h('button', { className: 'chip', 'aria-pressed': String(name === value), onclick: () => { rechip = true; set(name, of); } },
          h('b', {}, name || 'כל השפות'), counted ? h('span', {}, n === 1 ? 'קורס אחד' : `${n} קורסים`) : '')));
        if (rechip) hold(box.querySelector('[aria-pressed=true]'));
        rechip = false;
      }, () => box.replaceChildren(h('p', {}, 'לא הצלחתי לקבל את שפות הקורסים מ-SAP. ', h('button', { className: 'pill', onclick: load }, 'ניסיון נוסף'))));
    };
    load();
    return box;
  }
  const sectionsOf = (c) => sortedAs(c) || [[sapKind(c.id) || UNSORTED, c.points]];
  const leftOut = (c) => (spoken.kind === TONGUE ? !!spoken.pick && !!spoken.of && spoken.of(c.id) !== spoken.pick : !!spoken.kind && !sectionsOf(c).some(([kind]) => kind === spoken.kind));
  function bubble() {
    return spoken.kind === TONGUE ? tongues(plan().map((c) => c.id), spoken.pick, (pick, of) => { spoken = { ...spoken, pick, of }; showTongue(); }, true) : h('div', { className: 'bubble', hidden: true });
  }
  // Only what the choice changes is drawn, so an open course stays open.
  function showTongue() {
    ui.main.querySelector('ul.kinds')?.replaceWith(kindSummary(plan()));
    ui.main.querySelector('.credits .bubble')?.replaceWith(bubble());
    for (const card of ui.main.querySelectorAll('details.course')) { const c = plan().find((x) => x.id === card.dataset.id); card.hidden = !!c && leftOut(c); }
  }

  // Credits by the sections of the student's plan in SAP. Nothing is guessed.
  function kindSummary(mine) {
    if (!prefs.kinds[semId]) return h('p', { className: 'soft' }, 'מביא את סיווג הנק"ז מ-SAP...');
    const sums = new Map();
    for (const c of mine) {
      for (const [kind, sum] of sectionsOf(c)) sums.set(kind, (sums.get(kind) || 0) + sum);
    }
    if (spoken.kind !== TONGUE && !sums.has(spoken.kind)) spoken.kind = '';
    // As in the catalogue: the languages open only for whoever chooses "course language" here.
    const pick = h('select', { 'aria-label': 'סיווג', onchange: () => { spoken = { ...spoken, kind: pick.value, pick: '', of: null }; showTongue(); hold(ui.main.querySelector('ul.kinds select')); } },
      ...[['', 'כל הסיווגים'], ...[...sums.keys(), TONGUE].map((k) => [k, k])].map(([v, text]) => h('option', { value: v }, text)));
    pick.value = spoken.kind;
    return h('ul', { className: 'kinds', 'aria-label': 'נקודות זכות לפי סיווג' }, ...[...sums].sort((a, b) => b[1] - a[1])
      .map(([kind, sum]) => h('li', {}, h('bdi', {}, kind), ' ', h('b', {}, h('bdi', {}, num(sum))))),
    h('li', {}, pick));
  }

  // ---- progress towards the degree ----
  // Earned credits and their sections come from SAP, the required ones from the Technion's
  // catalogue (programmes.js). The student can correct both, and that is remembered.
  const UNSORTED = 'לא מסווג ב-SAP', DEPENDS = 'תלוי בגרסת התוכנית';
  const SECTIONS = ['חובה', 'בחירה פקולטית', 'מל"ג', 'ספורט', 'בחירה חופשית'];
  function progress() {
    const kinds = prefs.kinds[sems?.current]?.courses;
    if (!earned) return null;
    const catalogue = api.required(earned.programme || {}, prefs.catalogue);
    const rows = new Map(SECTIONS.map((name) => [name, { name, done: 0, now: 0 }]));
    const unsure = [], sure = [];
    if (kinds) for (const field of ['done', 'now']) for (const c of earned[field]) {
      let name = api.kind(kinds[c.id]) || UNSORTED;
      if (name === UNSORTED || name === DEPENDS) { unsure.push(c); name = UNSORTED; } else sure.push(c);
      if (name === 'אנגלית' && catalogue) name = 'חובה'; // where the catalogue counts it
      for (const [section, sum] of sortedAs(c) || [[name, c.points]]) {
        if (!rows.has(section)) rows.set(section, { name: section, done: 0, now: 0 });
        rows.get(section)[field] += sum;
      }
    }
    const sum = (list) => list.reduce((n, c) => n + c.points, 0);
    const need = (key) => prefs.needs[key] ?? catalogue?.needs[key] ?? 0;
    const order = (r) => (r.name === UNSORTED ? 99 : (SECTIONS.indexOf(r.name) + 1 || 50));
    return { sorted: !!kinds, catalogue, unsure, sure, total: { name: 'לתואר', done: sum(earned.done), now: sum(earned.now), need: need('total') },
      rows: [...rows.values()].map((r) => ({ ...r, need: need(r.name) })).sort((x, y) => order(x) - order(y)) };
  }
  const share = (n, r) => `${Math.max(0, Math.min(100, (n / r.need) * 100))}%`;
  const track = (r, at = 'top') => h('span', { className: 'track', 'aria-hidden': 'true' }, ...(r.need ? [
    grow(h('span', { className: 'now', style: `width:${share(r.done + r.now, r)}` }), `${at} ${r.name} now`, share(r.done + r.now, r)),
    grow(h('span', { style: `width:${share(r.done, r)}` }), `${at} ${r.name}`, share(r.done, r))] : []));
  const amount = (r) => h('bdi', { dir: 'ltr', className: 'amount' }, h('b', {}, num(r.done)), r.need ? `/${num(r.need)}` : '');

  // The bar at the top: how much was completed out of what is required, by section.
  function meters() {
    const p = progress();
    const editing = view === 'customize' && !!p?.sorted;
    ui.meters.hidden = editing;
    ui.arrange.hidden = !editing;
    if (!p) { ui.meters.replaceChildren(h('span', { className: 'soft' }, earnedError ? 'הנק"ז לא נטען מ-SAP' : 'מביא את הנק"ז שלך...')); return; }
    const rows = [p.total, ...p.rows.filter((r) => p.sorted && (r.done || r.now || r.need))];
    const list = custom.arrange('meters', rows.map((r) => r.name).filter((name) => name !== UNSORTED)).map((name) => rows.find((r) => r.name === name));
    if (editing) { ui.arrange.replaceChildren(...list.map((r) => custom.editMeter(r.name, h('span', { className: 'name' }, r.name), amount(r)))); return; }
    ui.meters.replaceChildren(...[...list, ...rows.filter((r) => r.name === UNSORTED)].map((r) => (r.name === UNSORTED
      ? h('span', { className: 'meter unsure' }, h('span', { className: 'name' }, 'לסיווג'), ' ', amount({ done: r.done + r.now }), ' ', h('small', {}, 'לחיצה לסיווג'))
      // Courses being taken now are shown too: classifying one of them must be seen here.
      : h('span', { className: 'meter' }, h('span', { className: 'name' }, r.name), ' ', amount(r), ' ', track(r), r.now ? h('small', {}, ltr(`+${num(r.now)}`), ' בלימודים') : ''))));
  }

  // Changes how one course is counted, once "שמור" is pressed. Splitting is rare, so it is
  // offered only after a choice.
  const drafts = new Map(); // chosen but not saved yet, by course
  function sorter(c, sap, changed) {
    const box = h('div', { className: 'sorter' });
    const label = (el) => el?.getAttribute('aria-label');
    const status = h('span', { className: 'saved', role: 'status' });
    const redraw = () => {
      const at = label(root.activeElement);
      draw();
      hold([...box.querySelectorAll('select,button')].find((x) => [label(x), words.t(label(x))].includes(at)) || (at && box.querySelector('select')));
    };
    const set = (value, again = true) => {
      if (value === (prefs.sorted[c.id] || '')) drafts.delete(c.id); else drafts.set(c.id, value);
      status.textContent = '';
      if (again) redraw();
    };
    const save = async () => {
      const value = drafts.get(c.id), sorted = { ...prefs.sorted };
      if (value) sorted[c.id] = value; else delete sorted[c.id];
      try { await chrome.storage.local.set({ sorted }); } catch { status.textContent = 'השמירה נכשלה'; return; }
      prefs.sorted = sorted;
      drafts.delete(c.id);
      redraw();
      status.textContent = 'נשמר';
      changed();
    };
    function draw() {
      const draft = drafts.has(c.id), own = draft ? drafts.get(c.id) : prefs.sorted[c.id], kind = own?.kind || own || '';
      let split = own && typeof own === 'object' ? own : null;
      const list = (name, value, options, picked) => {
        const el = h('select', { 'aria-label': `${name}: ${c.name}`, onchange: () => picked(el.value) }, ...options.map(([v, text]) => h('option', { value: v }, text)));
        el.value = value;
        return el;
      };
      const others = (k) => SECTIONS.filter((s) => s !== k);
      const main = list('סיווג', kind, [['', sap && sap !== DEPENDS ? `${sap} (לפי SAP)` : 'בחירת סיווג'], ...SECTIONS.map((s) => [s, s])],
        (v) => set(v && split ? { ...split, kind: v, to: split.to === v ? others(v).at(-1) : split.to } : v));
      const rest = h('small', { className: 'rest' });
      const left = () => { if (split) rest.textContent = `היתר, ${num(c.points - split.n)} נק"ז: ${split.kind}`; };
      left();
      const part = split && h('input', { type: 'number', min: 0.5, max: c.points - 0.5, step: 0.5, value: split.n, 'aria-label': `נק"ז בסיווג הנוסף: ${c.name}`, oninput: () => {
        const n = Number(part.value);
        keep.hidden = !(n > 0 && n < c.points);
        if (keep.hidden) { rest.textContent = `צריך להיות בין 0 ל-${num(c.points)}`; return; }
        split = { ...split, n };
        left();
        set(split, false);
      } });
      const keep = h('button', { className: 'pill primary', hidden: !draft, 'aria-label': `שמור: ${c.name}`, onclick: save }, 'שמור');
      if (!draft && own && !status.textContent) status.textContent = 'נשמר';
      box.replaceChildren(main, keep, status, ...(split
        ? [h('button', { className: 'pill', 'aria-label': `ביטול הפיצול: ${c.name}`, onclick: () => set(split.kind) }, 'ביטול הפיצול'), h('span', { className: 'split' }, 'מתוכו', part, 'נק"ז', list('סיווג נוסף', split.to, others(split.kind).map((s) => [s, s]), (to) => set({ ...split, to })), rest)]
        : kind && c.points > 0.5 ? [h('button', { className: 'pill', 'aria-label': `פיצול הנק"ז: ${c.name}`, onclick: () => set({ kind, to: others(kind).at(-1), n: Math.max(0.5, Math.floor(c.points) / 2) }) }, 'פיצול הנק"ז')] : []));
    }
    draw();
    return box;
  }

  function degree() {
    head('הנק"ז שלי', false);
    const p = progress();
    if (!p) {
      return [earnedError ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הנק"ז מ-SAP. ', h('button', { className: 'pill', onclick: () => { earnedError = false; sync(); render(); } }, 'ניסיון נוסף'))
        : h('p', { className: 'soft' }, 'מביא את הנק"ז והסיווג מ-SAP...')];
    }
    const reset = h('button', { className: 'pill soft-fill', onclick: () => { prefs.needs = {}; store({ needs: {} }); render(); } }, 'חזרה למספרים של הקטלוג');
    const corrected = () => { reset.hidden = !p.catalogue || !Object.keys(prefs.needs).length; };
    corrected();
    const line = (r, key) => {
      const shown = h('span', { className: 'sum' });
      const bar = h('span');
      const draw = () => {
        shown.replaceChildren(amount(r), r.now ? h('small', {}, `ועוד ${num(r.now)} בלימודים`) : '');
        bar.replaceChildren(track(r, 'degree'));
      };
      draw();
      const need = h('input', { type: 'number', min: 0, max: 400, step: 0.5, value: r.need || '', placeholder: 'כמה?', 'aria-label': `נדרש: ${r.name}`, oninput: () => {
        r.need = Math.max(0, Number(need.value) || 0);
        if (need.value === '' || r.need === p.catalogue?.needs[key]) { delete prefs.needs[key]; r.need = p.catalogue?.needs[key] || 0; } else prefs.needs[key] = r.need;
        store({ needs: prefs.needs });
        corrected();
        draw();
        meters();
      } });
      return h('li', { className: key === 'total' ? 'whole' : '' }, h('b', { className: 'name' }, r.name), bar, shown, h('label', {}, 'נדרש', need));
    };
    const rows = h('ul', { className: 'degree' });
    const drawRows = () => { const x = progress(); rows.replaceChildren(line(x.total, 'total'), ...x.rows.filter((r) => x.sorted && r.name !== UNSORTED).map((r) => line(r, r.name))); };
    drawRows();
    const pickKind = (c) => h('li', {}, h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`)),
      sorter(c, sapKind(c.id, sems.current), () => { drawRows(); meters(); }));
    return [
      h('p', { className: 'soft' }, 'מה שהושלם מגיע מ-SAP. ', p.catalogue
        ? h('span', {}, 'הנדרש לפי ', h('a', { href: p.catalogue.source, target: '_blank', rel: 'noreferrer' }, `קטלוג הטכניון ${p.catalogue.year}`), `, ${earned.programme.name}. אפשר לסיים לפי הקטלוג של השנה שבה התחלת או לפי קטלוג מאוחר יותר. אם שלך אחר, מתקנים את המספרים.`)
        : 'את הנדרש בתוכנית שלך לא מצאתי בצורה חד משמעית בקטלוג, אז כותבים אותו כאן פעם אחת והוא נשמר.'),
      p.catalogue ? h('label', { className: 'choice' }, 'לפי איזה קטלוג', h('select', { 'aria-label': 'לפי איזה קטלוג', onchange: (e) => { prefs.catalogue = e.target.value; store({ catalogue: prefs.catalogue }); meters(); render(); hold(ui.main.querySelector('.choice select')); } },
        ...p.catalogue.years.map((y, i) => h('option', { value: y, selected: y === p.catalogue.year }, i ? y : `${y} (החדש ביותר)`)))) : '',
      rows,
      reset,
      h('p', { className: 'key' }, h('span', { className: 'full' }), 'הושלם', h('span', { className: 'part' }), 'בלימודים עכשיו'),
      p.sorted ? '' : h('p', { className: 'soft' }, 'מביא את הסיווג מ-SAP...'),
      ...(p.unsure.length ? [h('h3', { className: 'section' }, 'קורסים ש-SAP לא מסווג'), h('p', { className: 'soft' }, 'בוחרים סיווג ולוחצים "שמור". הוא נשמר בדפדפן שלך ונספר בסרגל.'), h('ul', { className: 'asks' }, ...p.unsure.map(pickKind))] : []),
      ...(p.sure.length ? [h('details', { className: 'more' }, h('summary', {}, h('span', { className: 'name' }, 'שינוי הסיווג של שאר הקורסים'), icon('M6 9l6 6 6-6')),
        h('p', { className: 'soft' }, 'ברירת המחדל היא הסיווג של SAP. אם קורס נחשב לך אחרת, בוחרים כאן ולוחצים "שמור".'), h('ul', { className: 'asks' }, ...p.sure.map(pickKind)))] : []),
      same.card(),
    ];
  }

  // ---- registration windows, as SAP publishes them for this student ----
  const isChanges = (w) => /שינויים/.test(w.name);
  const when = (d) => `${d.toLocaleDateString(words.locale(), { weekday: 'long', day: 'numeric', month: 'long' })} בשעה ${d.toLocaleTimeString(words.locale(), { hour: '2-digit', minute: '2-digit' })}`;
  function countdown(to) {
    const box = h('span', { className: 'clock', role: 'timer', 'aria-label': 'הזמן שנותר' });
    const tick = () => {
      const left = Math.max(0, Math.floor((to - Date.now()) / 1000));
      const parts = [[Math.floor(left / 86400), 'ימים'], [Math.floor(left / 3600) % 24, 'שעות'], [Math.floor(left / 60) % 60, 'דקות'], [left % 60, 'שניות']];
      box.replaceChildren(...parts.map(([n, unit]) => h('span', {}, h('b', {}, String(n).padStart(2, '0')), h('small', {}, unit))));
      if (left) return;
      clearInterval(timer);
      setTimeout(soft, 1000);
    };
    const timer = setInterval(() => { if (box.isConnected) tick(); else clearInterval(timer); }, 1000);
    tick();
    return box;
  }
  // Where registering is possible now: the semester on screen if its window is open, or else the first that is.
  function openSemester() {
    const now = Date.now(), open = (periods || []).filter((w) => w.from <= now && w.to > now && sems.list.some((s) => s.id === w.sem)).sort((a, b) => a.from - b.from);
    return (open.find((w) => w.sem === semId) || open[0])?.sem || '';
  }
  // The window that matters now: an open one, or else the next. On the home page, of any semester.
  function period(anywhere) {
    if (!periods) return '';
    const now = Date.now();
    const mine = periods.filter((w) => anywhere || w.sem === semId);
    const next = mine.filter((w) => w.to > now).sort((a, b) => (a.from > now) - (b.from > now) || a.from - b.from)[0];
    const semester = (w) => sems.list.find((s) => s.id === w.sem)?.name || '';
    if (next) {
      const open = next.from <= now;
      const title = [next.name, semester(next)].filter(Boolean).join(', ');
      if (isChanges(next) && !open) return h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('p', {}, `נפתחת ב${when(next.from)}`)));
      return h('div', { className: 'window' }, h('div', {}, h('b', {}, title), h('p', {}, open ? `פתוח עד ${when(next.to)}` : `נפתח ב${when(next.from)}`)),
        h('div', {}, h('small', {}, open ? 'נסגר בעוד' : 'נפתח בעוד'), countdown(open ? next.to : next.from)),
        open && anywhere && sems.list.some((s) => s.id === next.sem) ? h('button', { className: 'pill primary', onclick: () => { pickSemester(next.sem); go('register'); } }, 'לרישום') : '');
    }
    // Registration ended, and SAP has not published the changes period yet.
    const last = mine.filter((w) => sems.list.some((s) => s.id === w.sem && s.end > now)).sort((a, b) => b.to - a.to)[0];
    if (last && !isChanges(last)) return h('p', { className: 'notice' }, `הרישום${semester(last) ? ` ל${semester(last)}` : ''} נסגר. מועד תקופת השינויים עוד לא פורסם ב-SAP, וכשיפורסם הוא יופיע כאן.`);
    return anywhere ? h('p', { className: 'notice' }, 'אין כרגע חלון רישום מתוכנן ב-SAP. כשיפורסם, תופיע כאן ספירה לאחור.') : '';
  }

  const semesterFailed = () => (syncError ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הקורסים שלך מ-SAP. ', h('button', { className: 'pill', onclick: () => { sync(); render(); } }, 'ניסיון נוסף')) : '');

  // "Good morning", the student's name, faculty and programme: on the home screen only.
  let full = '', named = false, asking = null;
  // The name is the first thing asked of SAP. Right after sign-in SAP may not answer yet, so it is asked again
  // when the semesters arrive and when the credits do. Only then the portal's own header is good enough.
  async function readName(last = false) {
    for (let i = 0; i < (last ? 2 : 1) && !full; i++) await (asking ||= api.studentName().catch(() => '').then((name) => { full ||= name; asking = null; }));
    if (last) full ||= welcomed();
    if (named || !(full || last)) return;
    named = true;
    soft();
    latinName();
  }
  // In the other languages the name is in Latin letters, when SAP or the portal's header has it so.
  // Otherwise the student can write it, and it is kept in this browser only.
  const LATIN = /^[\p{Script=Latin}\p{M}'’.\- ]{2,60}$/u;
  let latin = null, asked = false, naming = false;
  async function latinName() {
    if (asked || words.lang() === 'he') return;
    asked = true;
    const found = [full, welcomed()];
    try { found.push(await api.studentName('EN')); } catch { /* the student can write it */ }
    api.studentName().catch(() => {}); // SAP remembers the last language it was asked in: back to Hebrew
    latin = found.find((x) => LATIN.test(x)) || '';
    soft();
  }
  function ownName() {
    if (words.lang() === 'he' || latin !== '') return '';
    if (!naming) return h('button', { className: 'pill soft-fill', onclick: () => { naming = true; render(); ui.main.querySelector('.naming input').focus(); } }, prefs.nameLatin ? 'שינוי השם באנגלית' : 'הוספת השם שלי באנגלית');
    const input = h('input', { type: 'text', maxLength: 60, value: prefs.nameLatin, 'aria-label': 'השם שלי באנגלית', autocomplete: 'off', dir: 'auto' });
    return h('form', { className: 'naming', onsubmit: (e) => { e.preventDefault(); prefs.nameLatin = input.value.replace(/\s+/g, ' ').trim(); store({ nameLatin: prefs.nameLatin }); naming = false; render(); } },
      input, h('button', { className: 'pill primary' }, 'שמירה'), h('button', { className: 'pill', type: 'button', onclick: () => { naming = false; render(); } }, 'ביטול'));
  }
  // The greeting is in the handwriting of Yael Leibushor, from the memorial project Ot Hayim. A font
  // cannot be declared inside a shadow root, and as bytes it does not depend on the portal's policy.
  // Arabic, Russian and French have handwriting of their own, all under the Open Font License.
  const HANDS = { he: ['OH Yael Leibushor', 'OHYaelLeibushor2.0-Regular'], ar: ['Playpen Sans Arabic', 'PlaypenSansArabic-Regular'], ru: ['Caveat', 'Caveat-Cyrillic'], fr: ['Playwrite FR Moderne', 'PlaywriteFRModerne-Regular'] };
  const written = new Set();
  async function handwriting(lang = 'he') {
    if (!HANDS[lang] || written.has(lang) || (web && lang !== 'he')) return;
    written.add(lang);
    const [family, file] = HANDS[lang];
    try {
      const bytes = web ? web.font : await (await fetch(chrome.runtime.getURL(`fonts/${file}.woff2`))).arrayBuffer();
      document.fonts.add(await new FontFace(family, bytes).load());
    } catch { /* the greeting stays in the regular font */ }
  }

  // The text itself: IBM Plex Sans, drawn for Hebrew, Latin, Arabic and Cyrillic together. Each script is brought when it is needed.
  const PLEX = { hebrew: 'U+0590-05FF,U+20AA,U+FB1D-FB4F', latin: 'U+0000-02FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212', arabic: 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC', cyrillic: 'U+0400-04FF,U+2116' };
  async function plex(script) {
    if (written.has(script) || (web && !web.plex[script])) return;
    written.add(script);
    await Promise.all(['400', '600'].map(async (weight) => {
      try {
        const bytes = web ? web.plex[script][weight] : await (await fetch(chrome.runtime.getURL(`fonts/Plex-${script}-${weight}.woff2`))).arrayBuffer();
        document.fonts.add(await new FontFace('SuperSap Plex', bytes, { weight, unicodeRange: PLEX[script] }).load());
      } catch { /* the font of the system */ }
    }));
  }

  // ---- languages: words.js translates whatever is shown ----
  function speak() {
    words.use(prefs.lang);
    if (!host) return;
    handwriting(); // the names of the students are in Hebrew
    handwriting(words.lang());
    for (const script of ['hebrew', 'latin', { ar: 'arabic', ru: 'cyrillic' }[words.lang()]]) if (script) plex(script);
    for (const el of [ui.panel, ui.dialog, ui.pick]) { el.dir = words.dir(); el.lang = words.lang(); }
    ui.lang.value = words.lang();
    words.walk(root);
  }
  function setLanguage(lang) {
    prefs.lang = lang;
    store({ lang });
    speak();
    if (named) latinName();
    render(); // dates are written by the language
  }
  const languages = (more = {}) => {
    const el = h('select', { 'aria-label': 'שפה', onchange: () => setLanguage(el.value), ...more }, ...Object.entries(words.LANGS).map(([id, [name]]) => h('option', { value: id, lang: id }, name)));
    el.value = words.lang();
    return el;
  };
  // When SAP does not say, the portal's own header does: "Welcome: name".
  const welcomed = () => {
    for (const el of document.querySelectorAll('span,div,td,a,li')) if (!el.childElementCount) {
      const name = /^\s*(?:Welcome|ברוכים הבאים|ברוך הבא|ברוכה הבאה)[\s:,]+([\p{L}'\- ]{2,40}?)\s*$/u.exec(el.textContent)?.[1];
      if (name) return name.trim();
    }
    return '';
  };
  let doodle = null, line = null, greeted = false; // drawn on every entrance to the home screen, and typed on the first one only
  function greeting() {
    const hour = new Date().getHours(), hebrew = words.lang() === 'he';
    const [text, kind] = hour >= 5 && hour < 12 ? ['בוקר טוב', 'morning'] : hour >= 12 && hour < 17 ? ['צהריים טובים', 'noon'] : hour >= 17 && hour < 21 ? ['ערב טוב', 'evening'] : ['לילה טוב', 'night'];
    // In another language the Hebrew name waits until it is known that there is no other.
    const sure = hebrew ? named : !!prefs.nameLatin || latin !== null, name = hebrew ? full : prefs.nameLatin || latin || (sure ? full : '');
    return { kind, sure, text: name ? `${text}, ${name}` : text };
  }
  // When the drawing is done the greeting is typed beside it, one letter after another. If the name is
  // still on its way the typing waits for it. Screen readers have the whole line from the start.
  function writing(drawing) {
    const whole = h('i'), typed = h('i', { className: 'typed', 'aria-hidden': 'true' }), still = calm.matches || greeted, box = h('b', { className: still ? '' : 'typing' }, whole, typed);
    let start = 0, shown = '', timer = 0;
    const next = (ms) => { clearTimeout(timer); timer = setTimeout(step, ms); };
    function step() {
      if (line?.box !== box) return; // the screen was left
      const { text, sure } = greeting(), goal = words.t(text), now = performance.now();
      if (whole.dataset.text !== text) { whole.dataset.text = text; whole.textContent = text; }
      if (still) return;
      if (!drawing.isConnected) { next(30); return; } // it plays only once it is on the page
      if (!start && drawing.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) { next(40); return; }
      start ||= now;
      if (!goal.startsWith(shown)) shown = goal; // another language or another name: at once
      else if (shown !== goal) shown = [...goal].slice(0, [...shown].length + 1).join('');
      const done = shown === goal && (sure || now - start > 8000);
      if (done) greeted = true;
      box.classList.toggle('typing', !done);
      typed.textContent = done ? '' : shown;
      if (!done) next(shown === goal ? 120 : 65);
      else if (!sure) next(500); // a name that is very late is still added
    }
    return { box, step };
  }
  function hello() {
    const { kind } = greeting();
    if (doodle?.dataset.kind !== kind) { // first in the line, so it stays in place when the name arrives; kept between drawings, so new data does not start it over
      doodle = SuperSapDoodles(kind, calm.matches);
      line = writing(doodle);
    }
    line.step();
    const { faculties = [], tracks = [] } = earned || {};
    return h('div', { className: 'hello' }, h('div', { className: 'brand onphone', dir: 'ltr' }, logo(), 'SuperSap'), h('div', { className: 'greeting' }, doodle, line.box), ownName(),
      faculties.length ? h('span', {}, `הפקולטה: ${faculties.join(', ')}`) : '',
      tracks.length ? h('span', {}, `מסלול הלימודים: ${tracks.join(', ')}`) : '',
      ...faculties.map((name) => h('a', { className: 'pill soft-fill', href: api.facultySite(name), target: '_blank', rel: 'noopener noreferrer' }, faculties.length > 1 ? `לאתר הפקולטה: ${name}` : 'לאתר הפקולטה')),
      h('small', {}, 'באתר נעשה שימוש בגופן "יעל לייבושור" מתוך ', h('a', { href: 'https://www.ot-hayim.co.il/', target: '_blank', rel: 'noreferrer' }, 'אות.חיים'), ' מיזם הנצחה בכתב ידם.'));
  }

  function home() {
    head('הקורסים שלי', true);
    const ways = mobile.small.matches ? h('div', { className: 'actions' }, h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'חיפוש קורס'), h('button', { className: 'pill soft-fill', onclick: () => go('register') }, 'לרישום')) : '';
    const s = sem();
    const mine = plan();
    const lost = notCompleted();
    if (spoken.sem !== semId || !custom.arrange('home', ['credits']).length) spoken = { kind: '', pick: '', of: null, sem: semId }; // never hide courses with nothing on the screen that says so
    if (s && mine.length) {
      const parts = { window: () => period(true), credits: creditBar, courses: () => h('div', { className: 'list' }, ...mine.map((c) => { const card = courseCard(c); card.hidden = leftOut(c); return card; })), dropped: () => lost };
      return [semesterFailed(), cheese.home(), ways, ...custom.arrange('home', Object.keys(parts)).map((id) => parts[id]())];
    }
    return [
      s && custom.arrange('home', ['window']).length ? period(true) : '',
      semesterFailed(),
      s ? cheese.home() : '',
      ...(!s ? [semesterStatus()]
        : syncing ? [h('p', { className: 'soft' }, 'מביא את הקורסים שלך מ-SAP...')]
        : past() ? [lost ? '' : h('p', { className: 'empty' }, 'לא היית רשום לקורסים בסמסטר הזה.')]
        : [h('div', { className: 'empty' }, h('h3', {}, 'עוד אין קורסים בסמסטר הזה'),
          h('p', {}, 'חיפוש קורס מראה שעות, מרצים, מקומות פנויים וממוצעים, ומשם אפשר להוסיף אותו למערכת.'),
          h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'חיפוש קורס'))]),
      s && custom.arrange('home', ['dropped']).length ? lost : '',
    ];
  }

  // Courses of the semester that were cancelled, rejected or not passed, with what SAP says about each.
  function notCompleted() {
    const mine = plan().filter((c) => c.fromSap), failed = taken.filter((c) => c.sem === semId && c.code === '03');
    const all = [...(dropped[semId] || []).map((c) => ({ ...c, mark: failed.find((x) => x.id === c.id)?.mark })), ...failed.filter((c) => !(dropped[semId] || []).some((x) => x.id === c.id))]
      .filter((c, i, list) => !mine.some((m) => m.id === c.id) && list.findIndex((x) => x.id === c.id && x.status === c.status && x.reason === c.reason) === i);
    if (!all.length) return '';
    const day = (d) => d.toLocaleDateString(words.locale(), { day: 'numeric', month: 'long', year: 'numeric' });
    return h('section', {}, h('h3', { className: 'section' }, 'קורסים שלא הושלמו'), h('ul', { className: 'asks dropped' }, ...all.map((c) => h('li', {}, h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`)),
      h('span', { className: 'why' }, h('b', {}, c.status), c.reason ? h('small', {}, `סיבה: ${c.reason}`) : '', c.mark ? h('small', {}, `ציון ${c.mark}`) : '', c.at ? h('small', {}, `נרשם ב-${day(c.at)}`) : '')))));
  }

  // Everything that still waits for a registration, ready to be sent.
  function registration() {
    head('רישום', true);
    if (!sem()) return [semesterStatus()];
    if (past()) return [h('p', { className: 'empty' }, 'הסמסטר הזה הסתיים, ואין בו רישום.')];
    const waiting = plan().filter((c) => !c.fromSap), ready = waiting.filter((c) => c.group);
    const switching = plan().filter((c) => c.fromSap && c.sapGroup && c.group !== c.sapGroup && c.groupRequest);
    const pinned = (pins[semId] || []).filter((p) => !plan().some((c) => c.id === p.id));
    const row = (c, state, button) => {
      const need = h('small', { className: 'clash' });
      if (!c.fromSap) api.missing(sem(), c.id).then((ways) => { if (ways?.length) need.replaceChildren(...missingText(ways).map((x) => h('span', { className: 'block' }, x))); }, () => {});
      return h('li', { className: 'mine', style: hue(c.id) }, h('span', { className: 'name' }, c.name, h('small', {}, ltr(c.id), `, ${num(c.points)} נק"ז`), need), h('span', {}, state), button);
    };
    const open = period();
    return [
      open || (periods ? h('p', { className: 'notice' }, 'SAP לא מציג כרגע חלון רישום לסמסטר הזה. אפשר לבנות מערכת ולשמור אותה, ולשלוח כשהרישום ייפתח.') : ''),
      semesterFailed(),
      ...(waiting.length || switching.length ? [h('ul', { className: 'asks courses' },
        ...waiting.map((c) => row(c, c.group ? `קבוצה ${c.group}` : 'לא נבחרה קבוצה', c.group
          ? h('button', { className: 'pill soft-fill', onclick: () => register([c]), 'aria-label': `הרשמה ל${c.name}` }, 'הרשמה')
          : h('button', { className: 'pill soft-fill', onclick: () => { go('timetable'); picking = c.id; render(); }, 'aria-label': `בחירת קבוצה ל${c.name}` }, 'בחירת קבוצה'))),
        ...switching.map((c) => row(c, `מקבוצה ${c.sapGroup} לקבוצה ${c.group}`, h('button', { className: 'pill soft-fill', onclick: () => switchCourse(c), 'aria-label': `החלפת קבוצה ב${c.name}` }, 'החלפת קבוצה')))),
        ready.length > 1 ? h('button', { className: 'pill primary', onclick: () => register(ready) }, `הרשמה לכל ${ready.length} הקורסים`) : '']
        : [h('div', { className: 'empty' }, h('h3', {}, 'אין קורסים שממתינים לרישום'), h('p', {}, 'קורס שמוסיפים למערכת השעות מופיע כאן, עם הקבוצה שנבחרה.'),
          h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'לקטלוג הקורסים'))]),
      ...(pinned.length ? [h('h3', { className: 'section' }, 'נעוצים ב-SAP'), h('div', { className: 'list' }, ...pinned.map(courseCard))] : []),
    ];
  }

  // What the student kept for a registration.
  function pinnedList() {
    head('הנעוצים שלי', true);
    if (!sem()) return [semesterStatus()];
    const list = pins[semId];
    if (!list) return [h('p', { className: 'soft' }, 'מביא את הקורסים הנעוצים מ-SAP...')];
    if (!list.length) return [...cheese.status(sem()), h('div', { className: 'empty' }, h('h3', {}, 'אין קורסים נעוצים בסמסטר הזה'), h('p', {}, 'בקטלוג פותחים קורס ולוחצים "נעיצה ב-SAP", והוא נשמר כאן לקראת הרישום.'),
      h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'לקטלוג הקורסים'))];
    return [period(), ...cheese.status(sem()), h('p', { className: 'soft' }, past() ? 'הסמסטר הזה הסתיים.' : 'פותחים קורס כדי לבחור קבוצה, להירשם או להסיר את הנעיצה.'), h('div', { className: 'list' }, ...list.map(courseCard))];
  }

  // ---- exam rooms ----
  const needsTests = () => ['exams', 'today', 'more'].includes(view);
  // Read when the screen is opened, and never saved.
  function loadTests() {
    if (!sems) return Promise.resolve();
    const now = sems.list.findIndex((s) => s.id === sems.current), load = api.myExams(sems.list.slice(now));
    load.then((x) => { tests = x; testsError = false; soft(); }, () => { testsError = true; soft(); });
    return load;
  }
  function examRooms() {
    head('חדרי בחינה', false, exportable && tests?.some((x) => x.end > Date.now()) ? h('button', { className: 'pill soft-fill', onclick: exportTests }, 'ייצוא ליומן') : '');
    if (!tests) {
      return [testsError ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את המבחנים מ-SAP. ', h('button', { className: 'pill', onclick: () => { testsError = false; loadTests(); render(); } }, 'ניסיון נוסף'))
        : sems ? h('p', { className: 'soft' }, 'מביא את המבחנים שלך מ-SAP...') : semesterStatus()];
    }
    const next = tests.filter((x) => x.end > Date.now());
    if (!next.length) return [h('div', { className: 'empty' }, h('h3', {}, 'אין מבחנים קרובים'), h('p', {}, 'מבחנים ובחני אמצע של הקורסים שלך יופיעו כאן כשיפורסמו ב-SAP.'))];
    const today = new Date().setHours(0, 0, 0, 0);
    const short = (d) => d.toLocaleDateString(words.locale(), { day: 'numeric', month: 'numeric' });
    return [
      testsError ? h('p', { className: 'notice' }, 'העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם.') : '',
      h('p', { className: 'soft' }, 'החדר מופיע כאן ברגע ש-SAP משבץ אותו, והוא עוד יכול להשתנות. כדאי לבדוק שוב ביום המבחן.'),
      h('ul', { className: 'exams' }, ...next.map((x) => {
        const days = Math.round((x.day - today) / 864e5);
        return h('li', { className: 'mine', style: hue(x.course) },
          h('div', { className: 'date' }, h('b', {}, String(x.day.getDate())), h('span', {}, x.day.toLocaleDateString(words.locale(), { month: 'long' }))),
          h('div', { className: 'what' }, h('span', { className: 'name' }, x.name), h('span', {}, x.kind),
            h('span', {}, `${x.day.toLocaleDateString(words.locale(), { weekday: 'long' })}, `, x.time ? ltr(`${x.time.from}-${x.time.to}`) : 'השעה עוד לא פורסמה', `, ${days ? days === 1 ? 'מחר' : `בעוד ${days} ימים` : 'היום'}`),
            x.signup && x.signup.to > Date.now() ? h('small', {}, `ההרשמה למבחן ב-SAP: ${short(x.signup.from)} עד ${short(x.signup.to)}`) : ''),
          h('div', { className: x.rooms.length ? 'room' : 'room none' }, ...(x.rooms.length ? x.rooms.flatMap((r) => {
            const p = buildings.get(r.name);
            return [h('b', {}, p ? p.building : ltr(r.name)), p ? h('span', {}, 'חדר ', ltr(p.room)) : '', r.extra ? h('small', {}, 'עם תוספת זמן') : ''];
          }) : ['החדר עוד לא פורסם'])));
      }))];
  }

  // The catalogue is found as it was left: the search, the filters, the length of the list and the place in it.
  let left = null, resume = null, length = 40;
  function settle() {
    if (resume) ui.panel.scrollTop = resume.scroll;
    resume = null;
  }
  const clearing = () => (faculty || only || tongue || order || ui.search.value ? h('button', { className: 'pill soft-fill', onclick: () => {
    faculty = only = tongue = order = ''; ui.search.value = ''; ui.panel.scrollTop = 0; render(); if (!touch.matches) ui.search.focus({ preventScroll: true });
  } }, 'ניקוי החיפוש והסינון') : '');
  function catalog() {
    const q = ui.search.value.trim();
    if (q.length > 1) return search(q);
    head(faculty || 'קטלוג קורסים', true, clearing());
    if (!sem()) return [semesterStatus()];
    return [courseBox((all, box) => {
      if (faculty || only || order) return listing(all, box);
      const count = new Map();
      for (const c of all) if (c.faculty) count.set(c.faculty, (count.get(c.faculty) || 0) + 1);
      box.replaceChildren(h('div', { className: 'faculties' }, ...[...count].sort((a, b) => a[0].localeCompare(b[0], 'he'))
        .map(([name, n]) => h('button', { onclick: () => intoFaculty(name) }, h('span', {}, name), h('span', { className: 'points' }, n === 1 ? 'קורס אחד' : `${n} קורסים`)))));
      settle();
    })];
  }

  function entries() {
    if (view === 'customize') return custom.editNav();
    const rest = custom.rest(), within = rest.some((e) => (e.link ? view === 'app' && app === e.id : view === e.view));
    return [...custom.nav().map(entry),
      h('button', { className: 'entry', 'aria-expanded': String(unfolded), 'aria-current': within && !unfolded ? 'page' : 'false', onclick: () => { unfolded = !unfolded; if (unfolded) custom.askTiles(); drawNav(); const side = ui.nav.parentElement, at = ui.nav.querySelector('[aria-expanded]'); if (unfolded) side.scrollTop += at.getBoundingClientRect().top - side.getBoundingClientRect().top - 10; at.focus({ preventScroll: true }); } }, icon(mobile.MORE.icon), h('span', {}, 'עוד'), icon('M6 9l6 6 6-6')),
      ...(unfolded ? [...rest.map(entry), custom.waiting()].filter(Boolean) : [])];
  }
  let unfolded = false; // "more" at the end of the side bar
  function drawNav() {
    if (!host) return;
    const held = ui.nav.contains(root.activeElement) && root.activeElement.textContent;
    ui.nav.replaceChildren(...entries());
    if (held) [...ui.nav.children].find((x) => x.textContent === held)?.focus({ preventScroll: true });
  }
  function entry(e) {
    return (e.link && !custom.inside(e.url)
      ? h('a', { className: 'entry', href: e.url, target: '_blank', rel: 'noopener noreferrer', title: 'נפתח בלשונית חדשה' }, icon(e.icon), h('span', {}, e.name))
      : h('button', { className: 'entry', 'aria-current': (e.link ? view === 'app' && app === e.id : view === e.view) ? 'page' : 'false', onclick: () => openEntry(e) }, icon(e.icon), h('span', {}, e.name)));
  }

  function semesterStatus() {
    return semError
      ? h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הסמסטרים מ-SAP. ', h('button', { className: 'pill', onclick: loadSemesters }, 'ניסיון נוסף'))
      : h('p', { className: 'soft' }, 'טוען סמסטרים...');
  }

  // ---- filters and sorting in the catalogue ----
  // The sections a course can count in: the student's own choice, or every version of the
  // plan. SAP does not mark free electives: they are the courses outside the plan.
  let refocus = ''; // the filter just used: drawing the list again replaces it
  const FREE = 'בחירה חופשית';
  const kindsOf = (c) => {
    const own = sortedAs(c)?.map(([name]) => name) || api.kinds(prefs.kinds[semId].courses[c.id]);
    return own.length ? own : [FREE];
  };
  function filters(all) {
    const ready = !!prefs.kinds[semId];
    const choice = (label, value, options, set) => {
      const el = h('select', { 'aria-label': label, onchange: () => {
        set(el.value);
        resume = null;
        refocus = label;
        render();
      } }, ...options.map(([v, text]) => h('option', { value: v }, text)));
      el.value = value;
      return h('label', {}, label, el);
    };
    const inPlan = ready ? new Set(Object.values(prefs.kinds[semId].courses).flatMap((x) => api.kinds(x))) : new Set();
    const kinds = [...SECTIONS, ...[...inPlan].filter((k) => k !== 'אנגלית' && !SECTIONS.includes(k))];
    const faculties = [...new Set(all.map((c) => c.faculty).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'he'));
    if (!ready) { // rarely: the first minute of a semester that was never opened
      const mine = turn;
      syncKinds(sem()).then(() => { if (mine === turn && view === 'catalog') render(); }, () => {});
    }
    return h('div', {}, h('div', { className: 'filters' },
      choice('פקולטה', faculty, [['', 'כל הפקולטות'], ...faculties.map((f) => [f, f])], (v) => { faculty = v; }),
      choice('סיווג', only, ready ? [['', 'כל הסיווגים'], ...[...kinds, TONGUE].map((k) => [k, k])] : [['', 'הסיווגים נטענים...']], (v) => { only = v; tongue = ''; }),
      choice('מיון', order, [['', 'ללא מיון'], ['up', 'ממוצע מנמוך לגבוה'], ['down', 'ממוצע מגבוה לנמוך']], (v) => { order = v; })),
    only === TONGUE ? tongues((faculty ? all.filter((c) => c.faculty === faculty) : all).map((c) => c.id), tongue, (v) => { tongue = v; resume = null; render(); }) : '');
  }
  // The averages' site has a file per course and no list of all, so only the courses of the
  // list on the screen are asked for, and the answers are kept for two weeks.
  const average = (id) => { const x = prefs.averages[id]; return x && Date.now() - x[1] < 14 * 864e5 ? x[0] : undefined; };
  async function loadAverages(list, wanted, progress) {
    const queue = list.filter((c) => average(c.id) === undefined), total = queue.length;
    let done = 0, failed = 0;
    if (!total) return 0;
    progress(0, total);
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (let c = queue.shift(); c && wanted(); c = queue.shift()) {
        try { prefs.averages[c.id] = [(await api.grades(c.id))[0]?.average || 0, Date.now()]; } catch { failed++; }
        progress(++done, total);
      }
    }));
    store({ averages: prefs.averages });
    return failed;
  }
  async function listing(all, box) {
    const mine = turn;
    let hits = faculty ? all.filter((c) => c.faculty === faculty) : all;
    if (only === TONGUE) {
      if (tongue) {
        const of = await api.languages(sem()).catch(() => null); // the bubble says it failed
        if (mine !== turn) return;
        if (of) hits = hits.filter((c) => of(c.id) === tongue);
      }
    } else if (only && prefs.kinds[semId]) hits = hits.filter((c) => kindsOf(c).includes(only));
    const notes = only === FREE ? [h('p', { className: 'soft' }, 'SAP לא מסמן קורסי בחירה חופשית. אלה הקורסים שלא מופיעים בתוכנית הלימודים שלך, ואלה שסיווגת כך.')] : [];
    if (!order) return results(hits, box, 40, notes);
    const bar = h('progress', { max: 1, value: 0, 'aria-label': 'טעינת ממוצעים' }), text = h('span');
    const failed = await loadAverages(hits, () => mine === turn, (n, total) => {
      if (mine !== turn) return;
      if (!bar.isConnected) box.replaceChildren(h('p', { className: 'soft loading', 'aria-live': 'off' }, text, bar));
      bar.value = n / total;
      text.textContent = `מביא ממוצעים: ${n} מתוך ${total}`;
    });
    if (mine !== turn) return;
    const known = hits.filter((c) => average(c.id)), rest = hits.filter((c) => !average(c.id));
    known.sort((a, b) => (average(a.id) - average(b.id)) * (order === 'up' ? 1 : -1));
    if (known.length) notes.push(h('p', { className: 'soft' }, 'לפי הממוצע בסמסטר האחרון שיש עליו נתונים.', rest.length ? ` ${rest.length === 1 ? 'קורס אחד בלי ממוצע מופיע' : `${rest.length} קורסים בלי ממוצע מופיעים`} בסוף.` : ''));
    if (failed) notes.push(h('p', { className: 'notice' }, `${failed === 1 ? 'ממוצע אחד לא נטען' : `${failed} ממוצעים לא נטענו`}. `, h('button', { className: 'pill', onclick: render }, 'ניסיון נוסף')));
    results([...known, ...rest], box, 40, notes);
  }

  // The filters need the list of courses, so they are drawn together with it.
  function courseBox(fill) {
    const top = h('div'), inner = h('div', { 'aria-live': 'polite' }, h('p', { className: 'soft' }, 'טוען קורסים...')), whole = h('div', {}, top, inner);
    const mine = turn;
    api.courses(sem()).then((all) => { if (mine !== turn) return;
      if (faculty && !all.some((c) => c.faculty === faculty)) { faculty = ''; render(); return; } // not in this semester
      top.replaceChildren(filters(all));
      if (refocus) hold([...top.querySelectorAll('select')].find((x) => x.getAttribute('aria-label') === refocus));
      refocus = '';
      fill(all, inner);
      arrive(inner, mine);
    }, () => { if (mine === turn) inner.replaceChildren(h('p', { className: 'notice' }, 'לא הצלחתי לקבל את הקורסים מ-SAP. ', h('button', { className: 'pill', onclick: render }, 'ניסיון נוסף'))); });
    return whole;
  }
  function results(hits, box, shown = 40, notes = []) {
    if (resume) shown = resume.length;
    length = shown;
    box.replaceChildren(...notes, h('p', { className: 'soft' }, hits.length === 1 ? 'תוצאה אחת' : `${hits.length} תוצאות`),
      hits.length ? h('div', { className: 'list' }, ...hits.slice(0, shown).map(courseCard)) : '',
      hits.length > shown ? h('button', { className: 'pill soft-fill', onclick: () => results(hits, box, shown + 80, notes) }, 'הצגת עוד קורסים') : '');
    settle();
    if (unfold && box.querySelector('details')) { box.querySelector('details').open = true; unfold = ''; }
  }
  function search(q) {
    head('תוצאות חיפוש', true, clearing());
    if (!sem()) return [semesterStatus()];
    const words = q.toLowerCase().split(/\s+/);
    return [courseBox((all, box) => listing(all.filter((c) => words.every((w) => `${c.id} ${c.name}`.toLowerCase().includes(w))), box))];
  }

  // All the groups of a course, with hours, staff, free places and clashes.
  function groupList(c, chose) {
    const semester = sem();
    const box = h('div', {}, h('p', { className: 'soft' }, 'טוען קבוצות...'));
    const free = api.places(semester, c.id);
    free.catch(() => {});
    const row = (g, list) => {
      const mine = plan().find((x) => x.id === c.id);
      const chosen = mine?.group === g.group;
      const clash = past() ? [] : clashes(c.id, g.events);
      const seats = h('span', { className: 'seats' });
      if (!past()) free.then((all) => {
        const p = all.get(g.key);
        if (!p) return;
        seats.classList.toggle('full', !p.free);
        seats.append(p.free ? h('b', {}, p.free === 1 ? 'מקום פנוי אחד' : `${p.free} מקומות פנויים`) : h('b', {}, 'אין מקום פנוי'), ` מתוך ${p.total}`,
          p.waiting ? `, ${p.waiting} בהמתנה` : '');
      }, () => { seats.textContent = 'המקומות הפנויים לא נטענו'; });
      return h('div', { className: 'group' },
        h('h3', {}, `קבוצה ${g.group}`, mine?.fromSap && mine.sapGroup === g.group ? h('small', {}, 'רשום ב-SAP') : ''),
        h('div', { className: 'events' }, ...g.events.map((e) => h('div', { className: 'event' },
          h('b', {}, e.type),
          h('span', {}, ...(e.times.length ? e.times.flatMap((t, i) => [i ? ', ' : '', `${api.DAYS[t.day]} `, ltr(`${t.from}-${t.to}`)]) : [e.text || 'אין שעות'])),
          h('span', {}, e.staff.join(', ') || 'סגל לא פורסם'))),
        clash.length ? h('span', { className: 'clash' }, `חופף עם ${clash.join(', ')}`) : '', seats),
        past() ? '' : h('div', { className: 'take' }, h('button', {
          className: chosen ? 'pill' : 'pill primary', disabled: chosen, 'aria-label': `קבוצה ${g.group}: ${chosen ? 'במערכת' : 'הוספה למערכת'}`,
          onclick: () => { choose(c, g); show(list); chose(); },
        }, chosen ? 'במערכת' : 'הוספה למערכת'), chosen ? sendGroup(mine) : ''));
    };
    const show = (list) => box.replaceChildren(...(list.length ? list.map((g) => row(g, list)) : [h('p', { className: 'soft' }, 'SAP לא פרסם עדיין קבוצות לקורס בסמסטר הזה.'),
      !past() && !plan().some((x) => x.id === c.id) ? h('button', { className: 'pill soft-fill', onclick: () => { put(c, {}); show(list); chose(); } }, 'שמירה בתכנון') : '']));
    const load = () => api.groups(semester, c.id).then(show, () => box.replaceChildren(h('p', {}, 'לא הצלחתי לטעון את הקבוצות. ', h('button', { className: 'pill', onclick: load }, 'ניסיון נוסף'))));
    load();
    return box;
  }
  const choose = (c, g) => put(c, { group: g.group, key: g.key, events: g.events });

  const shortDay = (d) => d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric' });
  // The addresses in what SAP wrote can be pressed. Nothing else in it is more than text.
  const linked = (text) => text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]])/).map((x, i) => (i % 2 ? h('a', { href: x, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr' }, x) : x));
  function courseCard(c) {
    const semester = sem();
    const body = h('div', { className: 'body' });
    const tag = h('span', { className: 'tag' });
    const about = h('small', { title: Object.values(prefs.kinds[semId]?.courses[c.id] || {}).flat().join('\n') });
    const describe = () => about.replaceChildren(ltr(c.id), kindOf(c) ? `, ${kindOf(c)}` : '', c.faculty ? `, ${c.faculty}` : '');
    describe();
    const label = () => {
      const p = plan().find((x) => x.id === c.id);
      tag.hidden = !p;
      card.classList.toggle('mine', !!p);
      card.style.cssText = p ? hue(c.id) : '';
      const switching = p?.fromSap && p.sapGroup && p.group !== p.sapGroup;
      tag.textContent = p ? [p.fromSap ? p.status || 'מ-SAP' : 'בתכנון', p.fromSap && p.sapGroup ? `קבוצה ${p.sapGroup}` : p.group ? `קבוצה ${p.group}` : p.fromSap && syncing ? 'הקבוצה נטענת' : 'לא נבחרה קבוצה',
        switching ? `בתכנון ${p.group}` : ''].filter(Boolean).join(', ') : '';
    };
    let loaded = false;
    const card = h('details', {
      className: 'course', 'data-id': c.id, ontoggle: () => {
        if (!card.open || loaded) return;
        loaded = true;
        fill();
      },
    }, h('summary', {}, h('span', { className: 'name' }, c.name, about), tag,
      order && view === 'catalog' ? h('span', { className: 'avg' }, ...(average(c.id) ? ['ממוצע ', h('b', {}, average(c.id).toFixed(1))] : ['אין ממוצע'])) : '', h('span', { className: 'points' }, `${num(c.points)} נק"ז`), icon('M6 9l6 6 6-6')), body);
    label();

    function fill() {
      const grades = h('div', { className: 'fact' }, h('h3', {}, 'ממוצע הקורס'), 'טוען...');
      const exams = h('div', { className: 'fact' }, h('h3', {}, 'מבחנים'), 'טוען...');
      const actions = h('div', {}, courseActions(c));
      const kind = h('div', { className: 'fact' }, h('h3', {}, 'סיווג הנק"ז'), sorter(c, sapKind(c.id), () => {
        describe();
        meters();
        ui.main.querySelector('ul.kinds')?.replaceWith(kindSummary(plan()));
      }));
      const warn = h('div', { role: 'status' }), about = h('div', { className: 'facts' }), notes = h('div');
      if (!past()) api.missing(semester, c.id).then((ways) => { if (ways?.length) warn.replaceChildren(h('div', { className: 'notice needs' }, ...missingText(ways).map((x) => h('p', {}, x)))); }, () => {});
      const tell = () => api.details(semester, c.id).then((x) => {
        const fact = (title, text) => (text ? h('div', { className: 'fact' }, h('h3', {}, title), h('bdi', {}, text)) : '');
        about.replaceChildren(...[fact(x.staff.length > 1 ? 'מרצים אחראים' : 'מרצה אחראי', x.staff.join(', ')), fact('שפת ההוראה', x.language)].filter(Boolean));
        const said = (title, text) => (text ? h('div', { className: 'said' }, h('h3', {}, title), h('p', { className: 'lines', dir: 'auto' }, ...linked(text))) : '');
        const syllabus = h('p', { className: 'lines said', dir: 'auto', hidden: true }, x.syllabus);
        const press = h('button', { className: 'pill soft-fill', 'aria-expanded': 'false', onclick: () => { syllabus.hidden = !syllabus.hidden; press.setAttribute('aria-expanded', String(!syllabus.hidden)); press.textContent = syllabus.hidden ? 'סילבוס' : 'סגירת הסילבוס'; } }, 'סילבוס');
        notes.replaceChildren(...[said('הערה לסמסטר', x.semesterNote), said('הערות לקורס', x.note), ...(x.syllabus ? [h('div', { className: 'actions' }, press), syllabus] : [])].filter(Boolean));
      }, () => notes.replaceChildren(h('p', { className: 'soft' }, 'פרטי הקורס לא נטענו. ', h('button', { className: 'pill', onclick: tell }, 'ניסיון נוסף'))));
      tell();
      body.replaceChildren(warn, actions, h('div', { className: 'facts' }, grades, exams, kind), about, notes, groupList(c, () => { label(); actions.replaceChildren(courseActions(c)); }));
      const set = (el, ...kids) => el.replaceChildren(el.firstChild, ...kids);
      const failed = (el) => () => set(el, 'לא הצלחתי לטעון');
      api.grades(c.id).then((g) => set(grades, ...(g.length ? [
        h('b', { className: 'big' }, g[0].average.toFixed(1)), ` ${g[0].semester}`,
        h('ul', {}, ...g.slice(0, 6).map((x) => h('li', {}, h('b', {}, x.average.toFixed(1)),
          ` ${x.semester}${x.kind ? `, ${x.kind}` : ''}${x.staff ? `, ${x.staff}` : ''}`))),
      ] : ['אין נתונים במאגר']))).catch(failed(grades));
      api.exams(semester, c.id).then((x) => set(exams, h('ul', {}, ...x.mid.map((m) => h('li', {}, `${m.name}: `, m.day || 'לא פורסם')), h('li', {}, 'מועד א: ', x.a || 'לא פורסם'), h('li', {}, 'מועד ב: ', x.b || 'לא פורסם'), ...x.signup.map((w) => h('li', {}, `הרשמה ל${w.name}: `, ltr(`${shortDay(w.from)}-${shortDay(w.to)}`)))))).catch(failed(exams));
    }
    return card;
  }

  // The timetable is also where one is built: the groups of the course being picked are
  // shown in their hours, and choosing one moves on to the next course without a group.
  function timetable() {
    head('מערכת השעות שלי', true, exportable && sem() && !past() && plan().some((c) => meetings(c).length) ? h('button', { className: 'pill soft-fill', onclick: exportLessons }, 'ייצוא ליומן') : '');
    if (!sem()) return [semesterStatus()];
    const mine = plan();
    if (!mine.length) {
      return [semesterFailed(), h('div', { className: 'empty' }, h('h3', {}, 'המערכת לסמסטר הזה ריקה'),
        ...(past() ? [] : [h('p', {}, 'בוחרים קורסים בקטלוג, ואז מתאימים לכל אחד קבוצה. התכנון נשמר לבד.'), h('button', { className: 'pill primary', onclick: () => go('catalog') }, 'לקטלוג הקורסים')]))];
    }
    const course = !past() && mine.find((c) => c.id === picking);
    const grid = h('div', {}, ...board());
    const missing = mine.filter((c) => !meetings(c).length && c.group);
    const done = mine.filter((c) => c.group).length;
    if (course) {
      const mineTurn = turn;
      Promise.all([api.groups(sem(), course.id), api.places(sem(), course.id).catch(() => new Map())])
        .then(([list, places]) => { if (mineTurn === turn) { grid.replaceChildren(...board(course, list, places)); if (mineTurn === entered) grid.querySelectorAll('.slot').forEach((x) => move(x, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260 })); } }, () => {});
    }
    const next = () => {
      const left = plan().find((c) => !c.group && c.id !== picking);
      picking = left && !plan().find((c) => c.id === picking)?.fromSap ? left.id : '';
      render();
    };
    ui.next = next;
    return [
      past() ? '' : h('div', { className: 'builder' },
        h('p', { className: 'soft' }, done === mine.length ? 'לכל הקורסים נבחרה קבוצה. לחיצה על קורס מציגה את הקבוצות האחרות שלו.' : `נבחרה קבוצה ל-${done} מתוך ${mine.length} קורסים. לחיצה על קורס מציגה את כל הקבוצות שלו.`),
        h('div', { className: 'chips' }, ...mine.map((c) => h('button', { className: 'chip mine', style: hue(c.id), 'aria-pressed': String(c.id === picking), onclick: () => { picking = c.id === picking ? '' : c.id; render(); entered = turn; } },
          h('b', {}, c.name), h('span', {}, c.group ? `קבוצה ${c.group}` : 'לא נבחרה קבוצה')))),
        mine.some((c) => !c.fromSap && c.group) ? h('button', { className: 'pill primary', onclick: () => go('register') }, 'לרישום') : ''),
      missing.length ? h('p', { className: 'notice' }, `בלי שעות קבועות: ${missing.map((c) => c.name).join(', ')}.`) : '',
      grid,
      course ? h('h3', { className: 'section' }, `הקבוצות של ${course.name}`) : '',
      course ? groupList(course, next) : '',
    ];
  }

  // On a small screen one day at a time, with a bar of days above it.
  function board(course, groups = [], places) {
    const busy = new Set([...plan().filter((c) => c.id !== course?.id || !groups.length).flatMap(meetings), ...groups.flatMap((g) => g.events).flatMap((e) => e.times)].map((m) => m.day));
    const day = mobile.only();
    return [mobile.dayBar(busy), day == null || busy.has(day) ? table(course, groups, places, day) : h('p', { className: 'empty' }, `אין שיעורים ביום ${api.DAYS[day]}.`)].filter(Boolean);
  }
  function table(course, groups = [], places = new Map(), only = null) {
    const slots = new Map(); // meetings of several groups at the same hours share one block
    for (const g of groups) for (const e of g.events) for (const t of e.times) {
      const id = `${t.day} ${t.from} ${t.to} ${e.type}`;
      if (!slots.has(id)) slots.set(id, { ...t, type: e.type, course, groups: [] });
      if (!slots.get(id).groups.includes(g)) slots.get(id).groups.push(g);
    }
    const all = [...plan().filter((c) => c.id !== course?.id || !groups.length).flatMap(meetings), ...slots.values()].filter((m) => only == null || m.day === only);
    const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
    const first = Math.min(only == null ? 8 : 23, ...all.map((m) => Math.floor(minutes(m.from) / 60)));
    const last = Math.max(only == null ? 18 : 0, ...all.map((m) => Math.ceil(minutes(m.to) / 60)));
    const hours = last - first;
    const pct = (t) => (minutes(t) - first * 60) / (hours * 60) * 100;
    const days = only == null ? api.DAYS.slice(0, all.some((m) => m.day === 5) ? 6 : 5) : [api.DAYS[only]];
    const mark = (key, on) => el.querySelectorAll(`[data-group="${key}"]`).forEach((b) => b.classList.toggle('lit', on));
    const pick = (g) => {
      const full = places.get(g.key)?.free === 0;
      const chosen = plan().find((c) => c.id === course.id)?.group === g.group;
      return h('button', { className: `pick${full ? ' full' : ''}`, 'data-group': g.key, 'aria-pressed': String(chosen), 'aria-label': `בחירת קבוצה ${g.group}${full ? ', אין מקום פנוי' : ''}`, title: full ? 'אין מקום פנוי' : '',
        onclick: () => { choose(course, g); ui.next(); }, onmouseenter: () => mark(g.key, true), onmouseleave: () => mark(g.key, false) }, g.group);
    };
    const column = (d) => {
      const list = all.filter((m) => m.day === d).sort((a, b) => a.from.localeCompare(b.from));
      const lanes = []; // overlapping meetings go side by side
      for (const m of list) {
        m.lane = lanes.findIndex((end) => end <= m.from);
        if (m.lane < 0) m.lane = lanes.length;
        lanes[m.lane] = m.to;
      }
      return h('div', { className: 'day' }, ...list.map((m) => {
        const beside = list.filter((o) => o !== m && o.from < m.to && m.from < o.to);
        const wide = beside.length ? lanes.length : 1;
        return h(m.groups ? 'div' : 'button', {
          onclick: m.groups ? () => {} : () => mobile.lesson(m),
          className: `meeting${wide > 1 ? ' narrow' : ''}${!m.groups && beside.some((o) => !o.groups) ? ' overlap' : ''}${m.groups ? ' slot' : ''}`,
          style: `top:${pct(m.from)}%;height:${pct(m.to) - pct(m.from)}%;width:${100 / wide}%;inset-inline-start:${wide > 1 ? m.lane * 100 / wide : 0}%;${hue(m.course.id)}`,
          title: m.groups ? '' : [m.course.name, m.type, `${m.from}-${m.to}`, m.staff.join(', '), place(m.room)].filter(Boolean).join('\n'),
        }, ...(m.groups ? [h('span', {}, `${m.type} `, ltr(`${m.from}-${m.to}`)), h('div', { className: 'picks' }, ...m.groups.map(pick))]
          : [h('b', {}, m.course.name), h('span', {}, `${m.type} `, ltr(`${m.from}-${m.to}`)), h('span', {}, m.staff.join(', ')), h('span', {}, place(m.room))]));
      }));
    };
    const el = h('div', { className: 'table', style: `--hours:${hours};--days:${days.length}` },
      h('span'), ...days.map((d) => h('b', { className: 'head' }, d)),
      h('div', { className: 'hours' }, ...Array.from({ length: hours }, (_, i) => h('span', {}, ltr(`${String(first + i).padStart(2, '0')}:00`)))),
      ...days.map((_, d) => column(only ?? d)));
    return el;
  }

  // ---- small screens (mobile.js) ----
  const mobile = SuperSapMobile({ glide, h, ltr, icon, num, head, api, info, go: (v) => go(v), render: () => render(), rooms: (code) => place(code), periodCard: () => period(true),
    state: { hue, meetings, open: (e) => openEntry(e), edit: () => editHome(),
      waitingCourses: () => (prefs.plans[openSemester() || sems.current] || []).filter((c) => !c.fromSap).length, current: () => sems?.list.find((s) => s.id === sems.current), shown: sem, plans: (id) => prefs.plans[id] || [], tests: () => tests, testsError: () => testsError,
      syncing: () => syncing, waiting: () => semesterStatus(), failed: () => semesterFailed() } });
  // Turning a device or resizing a window redraws only what is built differently: an open card or a form
  // stays. The menu that only a small screen has gives way to the home screen.
  mobile.small.addEventListener('change', () => { if (host) canBack(); if (host && !mobile.small.matches && view === 'more') go('today', true); else if (host && ['today', 'home', 'timetable', 'customize'].includes(view)) render(); });
  const GLOBE = 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18';
  const SAVE = 'M12 3v12M7 10l5 5 5-5M4 20h16';
  function more() {
    const item = (name, d, onclick) => h('button', { className: 'entry', onclick }, icon(d), h('span', {}, name));
    return mobile.more([
      web ? item('שמירה למכשיר', SAVE, keep) : '',
      item('התאמה אישית', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', () => go('customize')),
      item(`מראה: ${THEMES[prefs.theme][0].replace('המחשב', 'המכשיר')}`, THEMES.dark[1], () => { nextTheme(); render(); }),
      h('label', { className: 'entry' }, icon(GLOBE), h('span', {}, 'שפה'), languages()),
      data.logoff ? item('התנתקות', 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', logoff) : '',
      item('ל-SAP הרגיל', 'M7 7l10 10M17 7L7 17', hide),
    ].filter(Boolean));
  }
  // The copy goes in the part of the address after "#", which is never sent to a server.
  function keep() {
    if (!sem()) return;
    const box = ui.dialog, code = mobile.pack(mobile.snapshot(progress()));
    const status = h('p', { role: 'status', className: 'soft' });
    box.className = 'sheet';
    box.setAttribute('aria-label', 'שמירה למכשיר');
    box.replaceChildren(h('h2', {}, 'שמירה למכשיר'), h('p', {}, `המערכת של ${sem().name}, המבחנים והנק"ז יישמרו במכשיר הזה ויהיו זמינים גם בלי אינטרנט. הם לא נשלחים לשום שרת.`),
      syncing || !tests || !earned ? h('p', { className: 'problem' }, 'חלק מהנתונים עוד לא הגיעו מ-SAP, ולכן יחסרו בעותק. אפשר לחכות רגע ולפתוח שוב.') : '', status,
      h('div', { className: 'buttons' }, !web.site ? '' : h('a', { className: 'pill primary', href: `${web.site}#data=${code}`, target: '_blank', rel: 'noopener noreferrer' }, 'שמירה באתר'),
        h('button', { className: 'pill soft-fill', onclick: async () => { try { await navigator.clipboard.writeText(`supersap-data:${code}`); status.textContent = 'הועתק. פותחים את SuperSap מהאייקון ולוחצים "הדבקה".'; } catch { status.textContent = 'ההעתקה נחסמה. אפשר להשתמש ב"שמירה באתר".'; } } }, 'העתקה לאייקון'),
        h('button', { className: 'pill', onclick: () => box.close() }, 'סגירה')));
    box.showModal();
  }

  // What the student decided, carried between the computer and the phone (same.js).
  const same = SuperSapSame({ h, icon, prefs: () => prefs, store, pack: mobile.pack, done: () => { meters(); render(); sync(); } });

  // Screens that do not depend on the semester live in screens.js.
  const { ahead: screenReads, tools, up, begin: beginRequest, ...screens } = SuperSapScreens({ h, ltr, head, act, peek, go: (v) => go(v), render: () => render(), turn: () => turn, arrive, stamp: (key, whole) => stamp(key, whole) });
  const { early: firsts, ...campus } = SuperSapCampus({ h, ltr, icon, num, head, act, peek, go: (v) => go(v), render: () => render(), tools });
  Object.assign(screens, campus);
  const { links: securityLinks, ...life } = SuperSapLife({ h, ltr, head, web, here: () => isOpen() && view === 'print', tools });
  Object.assign(screens, life);
  if (!web) screens.parking = SuperSapPermit({ h, ltr, head, here: () => isOpen() && view === 'parking', links: securityLinks, tools }).screen;
  // ---- the student's own arrangement, and SAP screens inside SuperSap ----
  const custom = SuperSapCustom({ h, icon, head, go: (v) => go(v), render: () => render(), store, prefs: () => prefs, entries: ENTRIES,
    small: () => mobile.small.matches, phone: !!web, parts: mobile.PARTS,
    sections: { window: 'חלון הרישום', credits: 'סיכום הנק"ז', courses: 'הקורסים', dropped: 'קורסים שלא הושלמו' }, say: (text) => { notice = text; render(); notice = ''; }, forgetFrame: (id) => { frames.get(id)?.remove(); frames.delete(id); }, startPick });
  const leaveCustom = () => go(['customize', 'more'].includes(before) ? 'today' : before); // back to where it was opened
  custom.connect({ leave: leaveCustom, here: () => view === 'customize', redrawNav: () => { drawNav(); if (host) bar(); } });
  // ---- the schedule the student built in CheeseFork ----
  const cheese = SuperSapCheese({ h, act, store, prefs: () => prefs, pins: (id) => pins[id], setPins: (id, list) => { pins[id] = list; },
    semesters: () => (sems ? sems.list.slice(sems.list.findIndex((s) => s.id === sems.current)) : []), say: (text) => { notice = text; soft(); }, choose: (id) => { semId = id; },
    redraw: () => { if (view !== 'pinned') return; const held = root.activeElement?.hasAttribute('data-pull'); render(); if (held) ui.main.querySelector('[data-pull]')?.focus({ preventScroll: true }); } });
  // An opened screen stays loaded while the student looks at others, with what was typed in it.
  const frames = new Map();
  function sapScreen() {
    const link = custom.link(app);
    if (!link) { view = 'home'; return home(); }
    head(link.name, false, h('button', { className: 'pill soft-fill', onclick: () => sessionStorage.setItem(SuperSapLinks.BACK, JSON.stringify({ name: SuperSapLinks.FRAME + link.id, at: Date.now() })) }, 'חזרה במסך'),
      h('button', { className: 'pill soft-fill', onclick: () => { frames.get(link.id)?.remove(); frames.delete(link.id); render(); } }, 'טעינה מחדש'));
    return inside(link.id, 'פותח את המסך מ-SAP...', { name: SuperSapLinks.FRAME + link.id, title: link.name, src: link.url });
  }
  function inside(id, waiting, props, about = '') {
    frame(id, waiting, props, about);
    for (const [key, box] of frames) if (key === id) { box.classList.remove('early'); box.inert = box.hidden = false; } else if (!box.classList.contains('early')) box.hidden = true;
    return [];
  }
  function frame(id, waiting, props, about = '') {
    if (!frames.get(id)?.isConnected) {
      const wait = h('p', { className: 'soft' }, waiting);
      const frame = h('iframe', { ...props, onload: () => { wait.remove(); web?.enter(frame.contentWindow); } });
      const box = h('div', { className: 'app' }, about, wait, frame);
      frames.set(id, box);
      ui.frames.append(box);
    }
    return frames.get(id);
  }
  // The screens of SAP that the student added open in advance too, out of sight and one after another. Each is a whole
  // page of SAP, so only the first few, and only on a computer.
  async function frontload() {
    if (web || mobile.small.matches || (navigator.deviceMemory || 8) < 4) return;
    for (const e of custom.nav().filter((x) => x.link && custom.inside(x.url)).slice(0, 3)) {
      if (!isOpen() || frames.has(e.id)) continue;
      const box = frame(e.id, 'פותח את המסך מ-SAP...', { name: SuperSapLinks.FRAME + e.id, title: e.name, src: e.url });
      box.classList.add('early'); box.inert = true; ui.frames.hidden = false;
      ui.frames.classList.toggle('aside', !['app', 'cheesefork', 'bookme'].includes(view));
      await new Promise((done) => { box.querySelector('iframe')?.addEventListener('load', () => setTimeout(done, 4000)); setTimeout(done, 20e3); });
    }
  }
  // CheeseFork itself, beside the other screens. cheesefork.js reads the schedule in it as in a tab.
  const CHEESE = 'https://cheesefork.cf/';
  function cheeseScreen() {
    const size = mobile.small.matches ? '' : h('button', { className: 'pill soft-fill', 'data-size': '', onclick: () => { prefs.cheeseWide = !prefs.cheeseWide; store({ cheeseWide: prefs.cheeseWide }); ui.panel.scrollTop = 0; render(); ui.extra.querySelector('[data-size]').focus({ preventScroll: true }); } }, prefs.cheeseWide ? 'חזרה לגודל הרגיל' : 'מסך מלא יותר');
    head('צ\'יזפורק', false, size, h('button', { className: 'pill primary', onclick: () => { go('pinned'); return cheese.pull(); } }, 'משיכה מ-cheesefork'),
      h('a', { className: 'pill soft-fill', href: CHEESE, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה'));
    const about = prefs.cheeseKnown ? '' : h('p', { className: 'soft about' }, 'כאן צ\'יזפורק נפרד מהלשונית הרגילה שלו. בפעם הראשונה צריך להתחבר אליו גם כאן כדי לראות את המערכת שלך.', ' ',
      h('button', { className: 'pill soft-fill', onclick: () => { prefs.cheeseKnown = true; store({ cheeseKnown: true }); about.remove(); } }, 'הבנתי'));
    return inside('cheesefork', 'פותח את צ\'יזפורק...', { title: 'CheeseFork', src: CHEESE, allow: 'clipboard-write' }, about);
  }
  // BookMe, the Technion's booking of study rooms. The extension draws its rooms in a screen of its own (book.js).
  // The web version cannot read it, so there it is shown as it is. Its sign-in is Microsoft's, which refuses to open inside
  // another page, so it opens in a small window, and BookMe itself is shown here after it.
  const BOOK = 'https://bookme.technion.ac.il/booked/Web/calendar.php';
  // Its language is kept in a cookie, for its own pages only. Both sites are the Technion's, so the default can be set
  // from here. A language that is chosen in BookMe itself is kept under a longer path, and wins.
  const hebrewBook = () => { if (words.lang() !== 'en') document.cookie = 'language=he; domain=technion.ac.il; path=/booked; max-age=31536000; secure; samesite=lax'; };
  let booking = 0; // when the window was opened
  const signBook = () => { booking = Date.now(); window.open(BOOK, '_blank', 'noopener,popup,width=620,height=720'); };
  function booked() {
    if (!booking || document.hidden || Date.now() - booking < 1000) return;
    booking = 0; prefs.booked = true; store({ booked: true });
    frames.get('bookme')?.remove(); frames.delete('bookme');
    if (isOpen() && view === 'bookme') render();
  }
  if (web) { window.addEventListener('focus', booked); document.addEventListener('visibilitychange', booked); }
  // It answers only inside the Technion's network, and a page cannot turn a VPN on. So it is asked first
  // whether it answers, and again every few seconds, and the screen goes on by itself once it does.
  let reach = null, reachAt = 0, reaching = 0;
  function tryBook() {
    if (reaching) return;
    reachAt = Date.now();
    const mine = reaching = reachAt;
    fetch(BOOK, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(7000) }).then(() => true, () => false).then((now) => {
      if (mine === reaching) reaching = 0;
      const changed = now !== reach; reach = now;
      if (!isOpen() || view !== 'bookme') return;
      if (changed) render();
      if (!now) setTimeout(() => { if (isOpen() && view === 'bookme' && !reach && !document.hidden) tryBook(); }, 6000);
    });
  }
  window.addEventListener('online', () => { if (web && view === 'bookme' && !reach) tryBook(); });
  document.addEventListener('visibilitychange', () => { if (web && !document.hidden && view === 'bookme' && !reach) tryBook(); });
  function bookScreen() {
    hebrewBook();
    if (!reach || Date.now() - reachAt > 60e3) tryBook();
    if (!reach) {
      head('מרחבי לימוד', false);
      return [reach === null ? h('p', { className: 'soft', role: 'status' }, 'בודק אם BookMe זמין מהרשת שלך...')
        : h('div', { className: 'window', role: 'status' }, h('div', {}, h('b', {}, 'BookMe זמין רק מהרשת של הטכניון'), h('small', {}, 'מתחברים ל-Wi-Fi בקמפוס או ל-VPN של הטכניון, וחוזרים לכאן. המסך ימשיך לבד ברגע שיש חיבור.')),
          h('div', { className: 'actions' }, h('a', { className: 'pill primary', href: 'https://library.technion.ac.il/off-campus-access/', target: '_blank', rel: 'noopener noreferrer' }, 'איך מתחברים ל-VPN'),
            h('a', { className: 'pill soft-fill', href: BOOK, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה')))];
    }
    const tab = h('a', { className: 'pill soft-fill', href: BOOK, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה');
    if (!prefs.booked) {
      head('מרחבי לימוד', false, tab);
      return [h('div', { className: 'window' }, h('div', {}, h('b', {}, 'תיאום מקום ללמוד בפקולטות'), h('small', {}, 'האתר BookMe דורש את ההתחברות של הטכניון. הוא ייפתח בחלון קטן. אחרי שמתחברים סוגרים את החלון, ו-BookMe יופיע כאן.')),
        h('button', { className: 'pill primary', onclick: signBook }, 'התחברות ל-BookMe'))];
    }
    head('מרחבי לימוד', false, h('button', { className: 'pill soft-fill', onclick: signBook }, 'התחברות ל-BookMe'),
      h('button', { className: 'pill soft-fill', onclick: () => { frames.get('bookme')?.remove(); frames.delete('bookme'); render(); } }, 'טעינה מחדש'), tab);
    return inside('bookme', 'פותח את BookMe...', { title: 'BookMe', src: BOOK }, h('p', { className: 'soft about' }, 'המסך ריק או חסום? צריך להתחבר שוב.'));
  }
  const book = web ? null : SuperSapBook({ h, ltr, head, here: () => isOpen() && view === 'bookme', prefs: () => prefs, store, tools });
  const marks = SuperSapMarks({ h, icon, ltr, head, render: () => { if (view === 'marks') render(); }, here: () => isOpen() && view === 'marks', stamp: (whole) => stamp('marks', whole), num });

  // ---- choosing a shortcut in SAP: SuperSap steps aside and waits for a press ----
  function startPick() {
    sessionStorage.removeItem(SuperSapLinks.PICKED);
    sessionStorage.removeItem(SuperSapLinks.SCREEN);
    sessionStorage.setItem(SuperSapLinks.PICKING, '1');
    setOpen(false);
    const status = h('small', { role: 'status' }), open = h('span');
    ui.pick.replaceChildren(h('div', {}, h('b', {}, touch.matches ? 'לוחצים על מה שרוצים להוסיף' : 'מחזיקים Shift או Ctrl, ולוחצים על מה שרוצים להוסיף'),
      h('span', {}, touch.matches ? 'הלחיצה לא תפתח אותו. הלשוניות למעלה, כמו Campus, עדיין מחליפות מסך.' : 'לחיצה רגילה עובדת ב-SAP כמו תמיד, כך שאפשר להגיע לכל מסך. המסגרת מראה מה יתווסף.'), status), open,
      h('button', { className: 'pill', onclick: () => stopPick() }, 'ביטול'));
    ui.pick.hidden = false;
    ui.dock.hidden = true;
    ui.pick.querySelector('button').focus({ preventScroll: true });
    let last = '';
    clearInterval(choosing);
    choosing = setInterval(() => {
      const s = SuperSapLinks.read(SuperSapLinks.SCREEN), now = s && Date.now() - s.at < 3000 ? s : null;
      if ((now?.url || '') + now?.name === last) return;
      last = (now?.url || '') + now?.name;
      open.replaceChildren(now ? h('button', { className: 'pill primary', onclick: () => picked(SuperSapLinks.read(SuperSapLinks.SCREEN) || now) }, `הוספת המסך הפתוח: ${now.name}`) : '');
    }, 500);
    let told = 0;
    ui.pick.tell = (text) => { const mine = ++told; status.textContent = text; setTimeout(() => { if (told === mine) status.textContent = ''; }, 8000); };
  }
  function endPick() {
    clearInterval(choosing);
    sessionStorage.removeItem(SuperSapLinks.PICKING);
    ui.pick.hidden = true;
    ui.dock.hidden = false;
  }
  const isPicking = () => !!host && !ui.pick.hidden;
  function stopPick(text = '') {
    endPick();
    show();
    go('customize');
    if (text) { notice = text; render(); notice = ''; }
  }
  function picked(item) {
    if (!isPicking()) return;
    if (item.cancel) return stopPick();
    if (item.none || !item.url) return ui.pick.tell('זה לא קישור למסך, ולכן אי אפשר להוסיף אותו. אפשר לבחור כרטיסייה, קישור או את המסך הפתוח.');
    stopPick(custom.addLink(item) ? `"${item.name}" נוסף ל${mobile.small.matches ? 'סרגל למטה' : 'סרגל הצד'}.` : `"${item.name}" כבר נמצא ב${mobile.small.matches ? 'סרגל למטה' : 'סרגל הצד'}.`);
  }
  SuperSapLinks.picked = picked;
  window.addEventListener('storage', (e) => {
    if (e.key === SuperSapLinks.PICKED && e.newValue) picked(SuperSapLinks.read(SuperSapLinks.PICKED) || {});
    if (e.key !== SuperSapLinks.BLANK || !e.newValue) return;
    const link = custom.link(SuperSapLinks.read(SuperSapLinks.BLANK)?.name?.slice(SuperSapLinks.FRAME.length));
    if (link) frames.get(link.id)?.replaceChildren(h('p', { className: 'notice' }, 'SAP לא מציג את המסך הזה בתוך SuperSap. ', h('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' }, 'פתיחה בלשונית חדשה')));
  });

  const VIEWS = { customize: custom.customize, app: sapScreen, cheesefork: cheeseScreen, bookme: book ? book.screen : bookScreen, marks: marks.screen, home, degree, pinned: pinnedList, register: registration, catalog, timetable, exams: examRooms, today: () => [find.field(), hello(), mobile.small.matches ? '' : cheese.home(), ...mobile.today(custom.start(), custom.quick())], more, ...screens };

  // ---- the search on the home screen ----
  // A course opens in the catalogue, unfolded.
  let unfold = '';
  function openCourse(id) { go('catalog'); faculty = only = tongue = order = ''; resume = null; ui.search.value = id; unfold = id; render(); }
  const find = SuperSapFind({ h, icon, ltr, num, phone: () => mobile.small.matches, today: () => ui?.main,
    screens: () => [...custom.nav(), ...custom.rest()].filter((e) => e.view !== 'today').map((e) => ({ ...e, outside: e.link && !custom.inside(e.url) ? e.url : '' })),
    open: { entry: (e) => openEntry(e), view: (v) => go(v), course: openCourse, kind: (t) => beginRequest(t) },
    actions: () => [{ name: 'התאמה אישית', also: 'הגדרות סידור עיצוב קיצורים customize settings', icon: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', run: () => go('customize') },
      { name: 'מראה בהיר או כהה', also: 'מצב לילה צבעים ערכת נושא dark light theme', icon: THEMES.dark[1], run: () => { nextTheme(); render(); } },
      ...(earned?.faculties || []).map((name) => ({ name: `לאתר הפקולטה: ${name}`, also: 'אתר', icon: 'M4 20V9l8-5 8 5v11M4 20h16M9 20v-6h6v6', run: () => window.open(api.facultySite(name), '_blank', 'noopener') }))],
    sources: { mine: async () => plan(), exams: async () => tests || api.myExams(sems.list.slice(sems.list.findIndex((s) => s.id === sems.current))), kinds: () => api.requestTypes(), requests: () => api.requests(), marks: () => api.results(), fees: () => api.fees(), catalogue: () => api.courses(sem()) } });

  function openEntry(e, root = false) {
    if (e.link && !custom.inside(e.url)) { window.open(e.url, '_blank', 'noopener'); return; }
    if (e.link) app = e.id;
    go(e.link ? 'app' : e.view, false, root);
  }
  function editHome() {
    go('customize');
    ui.main.querySelector('[data-part=quick]')?.scrollIntoView({ block: 'center' });
  }
  function bar() {
    const list = custom.tabs(), made = mobile.tabs(list, view, app, (e) => openEntry(e, true)), strip = ui.tabs.firstChild;
    // The same buttons stay, so that a finger that is scrolling them is not interrupted.
    const now = JSON.stringify([words.lang(), list.map((e) => [e.id, e.name, e.url])]);
    if (strip.dataset.list !== now) { const at = strip.scrollLeft; strip.replaceChildren(...made); strip.dataset.list = now; strip.scrollLeft = at; }
    else made.forEach((b, i) => strip.children[i].setAttribute('aria-current', b.getAttribute('aria-current')));
    edges();
    const on = strip.querySelector('[aria-current=page]'), at = on && `${view} ${app}`;
    if (!on || strip.dataset.at === at || !strip.clientWidth) return;
    strip.dataset.at = at; // the screen that is open is brought into sight, once
    const a = strip.getBoundingClientRect(), b = on.getBoundingClientRect();
    strip.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  // An edge fades where there is more of the bar to scroll to.
  function edges() {
    const strip = ui.tabs.firstChild, far = strip.scrollWidth - strip.clientWidth, at = Math.abs(strip.scrollLeft), rtl = getComputedStyle(strip).direction === 'rtl';
    const start = at > 4, end = at < far - 4;
    strip.classList.toggle('left', rtl ? end : start); strip.classList.toggle('right', rtl ? start : end);
  }
  // ---- the way back ----
  // "within" holds the way that led here, as { view, app }. On a small screen: the screens that were entered from
  // another one, not from the bar. On a large one: every screen since home, each of them once.
  let within = [], shown = null; // shown is what is drawn now
  const alike = (a, b) => a.view === b.view && (a.view !== 'app' || a.app === b.app);
  // The menu is only on a small screen, and a shortcut may have been removed since.
  const behind = () => within.findLast((x) => (x.view !== 'more' || mobile.small.matches) && (x.view !== 'app' || custom.link(x.app)));
  const canBack = () => { ui.back.hidden = !(behind() || mobile.PARENT[view] || inFaculty()); };
  function wayTo(next, back, root) {
    const to = { view: next, app }, from = shown || to, seen = within.findIndex((x) => alike(x, to)), small = mobile.small.matches;
    if (root || next === 'today') return [];
    // A form or an arrangement that was left is not returned to: what it was about may be done.
    const passing = !small && (!!mobile.PARENT[from.view] || from.view === 'degreeForm');
    if (seen >= 0 && (small || back || passing || from.view === 'degree')) return within.slice(0, seen);
    if (back || alike(from, to)) return within;
    return [...within.filter((x) => !alike(x, to)), ...(passing ? [] : [from])];
  }
  const inFaculty = () => view === 'catalog' && !!faculty;
  function intoFaculty(name) {
    if (web) { trail.push({ out: true }); history.pushState(history.state, ''); } // the phone's own "back" returns to the faculties
    slide(1, () => { faculty = name; ui.panel.scrollTop = 0; render(); });
  }
  const outOfFaculty = () => slide(-1, () => { faculty = ''; resume = null; ui.panel.scrollTop = 0; render(); });
  function backOut() {
    if (inFaculty()) { if (trail.at(-1)?.out) history.back(); else outOfFaculty(); return; }
    if (view === 'newRequest' && up()) return;
    const last = behind();
    if (last && web) history.back(); // the same as the phone's own "back"
    else if (last) { app = last.app; go(last.view, true); }
    else if (view === 'customize' && !mobile.small.matches) leaveCustom();
    else go(mobile.PARENT[view], false, true);
  }
  let typing;
  // Results wait while something is pressed: replacing a button at that moment loses the press.
  function found() {
    if (pressed) typing = setTimeout(found, 60);
    else render();
  }
  function render() {
    turn++;
    const spot = () => ui.nav.querySelector('[aria-current=page]'), was = spot()?.getBoundingClientRect();
    const parts = VIEWS[view]();
    ui.main.replaceChildren(...(notice ? [h('p', { className: 'notice', role: 'status' }, notice)] : []), ...parts.filter(Boolean));
    ui.nav.replaceChildren(...entries());
    bar();
    ui.wrap.classList.toggle('small', mobile.small.matches);
    const now = was && spot()?.getBoundingClientRect(); // the mark glides to the screen that was chosen
    if (now && (now.x !== was.x || now.y !== was.y)) move(spot(), [{ transform: `translate(${was.x - now.x}px,${was.y - now.y}px)` }, { transform: 'none' }], { pseudoElement: '::before', duration: 420 });
    const framed = view === 'app' || view === 'cheesefork' || (view === 'bookme' && !book && prefs.booked && reach);
    if (!framed) for (const box of frames.values()) if (!box.classList.contains('early')) box.hidden = true;
    ui.frames.hidden = !framed && !ui.frames.querySelector('.early');
    ui.frames.classList.toggle('aside', !framed);
    ui.main.hidden = framed && !notice;
    ui.panel.classList.toggle('wide', view === 'cheesefork' && prefs.cheeseWide && !mobile.small.matches);
    canBack();
    const editing = view === 'customize';
    ui.panel.classList.toggle('editing', editing);
    ui.nav.onpointerdown = ui.nav.onkeydown = null;
    if (editing) { custom.movable(ui.nav, 'nav'); custom.movable(ui.arrange, 'meters'); }
    ui.custom.setAttribute('aria-pressed', String(editing));
    for (const key of ['title', 'aria-label']) ui.custom.setAttribute(key, editing ? 'סיום ההתאמה' : 'להתאמה אישית');
    meters();
    ui.meters.setAttribute('aria-pressed', String(view === 'degree'));
    ui.logoff.hidden = !data.logoff;
    fresh();
    stood = standing(view); shown = { view, app };
  }
  function go(next, back = false, root = false) {
    if (web && !back && !alike(shown || { view, app }, { view: next, app })) { trail.push({ ...(shown || { view, app }), within }); history.pushState(history.state, ''); }
    const from = stood, to = standing(next);
    const way = back || view === 'customize' ? -1 : next === view && from === to ? -Number(inFaculty()) : from === null || to === null || from === to ? 1 : Math.sign(to - from);
    within = wayTo(next, back, root);
    if (!['degree', 'customize'].includes(view)) before = view; // arranging returns to where it was opened
    if (next === 'timetable') mobile.reset();
    // Registration opens where it is open. From the timetable it stays with the semester planned there.
    const other = next === 'register' && view !== 'timetable' && !back && sems ? openSemester() : '', moved = !!other && other !== semId;
    if (moved) semId = other;
    cheese.clear(); same.clear(); find.clear();
    // Pressing the catalogue again while it is open starts it over.
    if (view === 'catalog') left = next === 'catalog' ? null : { q: ui.search.value, faculty, only, tongue, order, scroll: resume?.scroll ?? ui.panel.scrollTop, length: resume?.length ?? length };
    const kept = next === 'catalog' && left || { q: '', faculty: '', only: '', tongue: '', order: '' };
    ({ faculty, only, tongue, order } = kept); ui.search.value = kept.q; resume = kept.length ? kept : null;
    if (line) greeted = true; // whoever left in the middle has seen enough
    enter(slide(way, () => {
      view = next; doodle = line = null; if (renewing) renewing = null; // a screen that was left is read again on return
      notice = ''; picking = ''; ui.panel.scrollTop = 0; remember(); render();
    }));
    if (moved) sync();
    if (needsTests()) loadTests();
    if (view === 'marks') marks.enter();
    if (view === 'bookme') book?.enter();
    if (view === 'catalog' && !mobile.small.matches && !touch.matches) ui.search.focus({ preventScroll: true });
  }
  // In the web version the phone's own "back" goes one screen back, and from the first one to SAP.
  let trail = [];
  if (web) window.addEventListener('popstate', () => {
    if (!isOpen()) return;
    if (ui.dialog.open || sending) { if (!sending) ui.dialog.close(); history.pushState(history.state, ''); return; }
    if (view === 'newRequest' && up()) { history.pushState(history.state, ''); return; }
    let last = trail.pop();
    if (last?.out && inFaculty()) { outOfFaculty(); return; }
    while (last?.out) last = trail.pop(); // a faculty that was left in another way
    if (last) { app = last.app; go(last.view, true); within = last.within; canBack(); } else hide();
  });
  // The credit bar at the top opens its screen, and closes it when it is open.
  const toggle = (name) => go(view === name ? (before === name ? 'home' : before) : name);

  async function loadSemesters() {
    semError = false;
    try {
      sems = await api.semesters();
      semId ||= sems.current;
      readName();
    } catch { semError = true; stamp('', false); later(() => { if (!sems) loadSemesters(); }); }
    if (host) render();
    sync();
  }

  // ---- shell ----
  function build() {
    host = document.createElement('div');
    host.id = 'supersap-host';
    // Inline, so the overlay is never shown unstyled or shifted by portal CSS.
    host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none';
    root = host.attachShadow({ mode: 'closed' });
    ui = {};
    ui.search = h('input', {
      type: 'search', placeholder: 'חיפוש קורס לפי שם או מספר', 'aria-label': 'חיפוש קורס',
      oninput: () => { clearTimeout(typing); typing = setTimeout(found, 200); },
    });
    ui.logoff = h('button', { className: 'pill', onclick: logoff }, 'התנתקות');
    ui.meters = h('button', { className: 'meters', title: 'הנק"ז שלי', onclick: () => toggle('degree') });
    ui.arrange = h('div', { className: 'meters', hidden: true, role: 'group', 'aria-label': 'סידור הסרגל העליון' });
    ui.custom = h('button', { className: 'pill custom', onclick: () => (view === 'customize' ? leaveCustom() : go('customize')) }, icon('M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4'));
    ui.frames = h('div', { hidden: true });
    ui.pick = h('div', { className: 'picker', role: 'region', 'aria-label': 'בחירת קיצור מ-SAP', hidden: true });
    ui.find = h('div', { className: 'find' }, icon('M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21'), ui.search);
    ui.alert = h('div', { className: 'alert', role: 'alert', hidden: true });
    ui.undo = h('div', { className: 'alert undo', role: 'status', hidden: true });
    ui.auto = h('input', { type: 'checkbox', checked: prefs.auto, onchange: () => { prefs.auto = ui.auto.checked; store({ auto: prefs.auto }); } });
    ui.theme = h('button', { className: 'pill theme', onclick: () => {
      nextTheme();
      move(ui.theme.firstChild, [{ opacity: 0, transform: 'rotate(-50deg) scale(.7)' }, { opacity: 1, transform: 'none' }]);
    } });
    ui.lang = languages({ className: 'lang' });
    ui.title = h('h2');
    ui.sem = h('select', { 'aria-label': 'סמסטר', onchange: () => pickSemester(ui.sem.value) });
    ui.extra = h('span', { className: 'extra' });
    ui.fresh = h('span', { className: 'fresh', hidden: true }, h('span', { role: 'status' }), h('button', { className: 'pill', 'aria-label': 'רענון הנתונים מ-SAP', title: 'רענון הנתונים מ-SAP', onclick: renew }, icon('M20 11a8 8 0 10-2.300 6.300M20 4v7h-7')));
    ui.main = h('div');
    ui.dialog = h('dialog', { className: 'sheet', oncancel: (e) => { if (sending) e.preventDefault(); } });
    ui.nav = h('nav', { 'aria-label': 'מסכים' });
    ui.tabs = h('nav', { className: 'tabs', 'aria-label': 'תפריט' }, h('div', { className: 'strip', onscroll: edges }));
    ui.back = h('button', { className: 'pill soft-fill back', hidden: true, onclick: backOut }, icon('M9 5l7 7-7 7'), h('span', {}, 'חזור'));
    ui.panel = h('div', { className: 'panel', role: 'dialog', 'aria-label': 'SuperSap', tabIndex: -1 },
      h('header', {},
        h('div', { className: 'side' }, ui.lang, ui.custom, ui.theme),
        h('button', { className: 'brand', dir: 'ltr', title: 'לעמוד הראשי', onclick: () => go('today') }, logo(), 'SuperSap'), // in the middle of the bar
        h('div', { className: 'side' }, ui.logoff, h('button', { className: 'pill soft-fill', onclick: hide, title: 'Esc' }, 'ל-SAP הרגיל')), ui.meters, ui.arrange),
      h('div', { className: 'layout' },
        h('aside', {}, ui.nav, h('label', { hidden: !!web }, ui.auto, 'לפתוח אחרי התחברות'), web ? h('button', { className: 'entry', onclick: keep }, icon(SAVE), h('span', {}, 'שמירה למכשיר')) : ''),
        h('main', {}, h('div', { className: 'row' }, ui.back, ui.title, ui.fresh, ui.extra, ui.sem), ui.find, ui.main, ui.frames)), ui.tabs, ui.dialog, ui.undo, ui.alert);
    ui.panel.addEventListener('pointerdown', () => { pressed = true; }, true);
    const released = () => setTimeout(() => { pressed = false; if (waiting) { waiting = false; soft(); } }); // after the click itself
    for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, released, true);
    ui.dock = h('button', { className: 'dock', dir: 'ltr', onclick: show, title: 'פתיחת SuperSap (Alt+S)' }, 'SuperSap');
    const css = h('link', { rel: 'stylesheet', href: chrome.runtime.getURL('overlay.css') });
    css.addEventListener('load', () => { ui.wrap.hidden = false; if (isOpen()) ui.panel.focus({ preventScroll: true }); });
    ui.wrap = h('div', { hidden: true }, ui.panel, ui.dock, ui.pick);
    root.append(css, ui.wrap);
    // Keep typing in the overlay from triggering SAP's own keyboard shortcuts.
    for (const t of ['keydown', 'keyup', 'keypress']) root.addEventListener(t, (e) => e.stopPropagation());
    speak();
    words.watch(root);
    document.documentElement.append(host);
    paint();
  }

  function logoff() {
    const el = data.logoff;
    sessionStorage.removeItem(STATE);
    setOpen(false);
    if (el?.isConnected) clickOriginal(el);
  }
  function setOpen(open) {
    if (document.body) document.body.inert = open; // Tab must not reach SAP while it is covered
    ui.wrap.classList.toggle('is-open', open);
    ui.panel.inert = !open;
    ui.dock.inert = open;
  }
  // ---- light and dark ----
  const system = matchMedia('(prefers-color-scheme: dark)');
  // One button, a press moves to the next. Automatic is a screen with a sun, a slash and a moon.
  const THEMES = {
    auto: ['אוטומטי, לפי המחשב', 'M5 2h34a3 3 0 013 3v17a3 3 0 01-3 3H5a3 3 0 01-3-3V5a3 3 0 013-3zM22 25v5M15 30h14M31 10.7a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6zM31 6.6v1M31 19.4v1M24.1 13.5h1M36.9 13.5h1M26.1 8.6l.7.7M35.2 17.7l.7.7M35.9 8.6l-.7.7M26.8 17.7l-.7.7M23.5 7l-4 13M15.3 15.7A5.2 5.2 0 119.6 8.7a4.2 4.2 0 005.7 7z', '0 0 44 32'],
    light: ['בהיר', 'M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4'],
    dark: ['כהה', 'M20.5 14.5A8.5 8.5 0 119.5 3.5a7 7 0 0011 11z'],
  };
  function nextTheme() {
    const keys = Object.keys(THEMES);
    prefs.theme = keys[(keys.indexOf(prefs.theme) + 1) % keys.length];
    store({ theme: prefs.theme });
    paint();
  }
  function paint() {
    if (!host) return;
    host.dataset.theme = prefs.theme === 'auto' ? (system.matches ? 'dark' : 'light') : prefs.theme;
    if (sessionStorage.getItem(SuperSapLinks.LOOK) !== host.dataset.theme) sessionStorage.setItem(SuperSapLinks.LOOK, host.dataset.theme); // for the screens of SAP (dress.js)
    const [name, ...drawing] = THEMES[prefs.theme] || THEMES.auto;
    ui.theme.replaceChildren(icon(...drawing));
    ui.theme.title = `מראה: ${name}. לחיצה מחליפה`;
    ui.theme.setAttribute('aria-label', `מראה: ${name}`);
  }
  system.addEventListener('change', paint);

  // ---- the on-screen keyboard ----
  // It lies on top of the page without making it smaller. While it is open the panel takes only the
  // part that is still seen, the top bar scrolls away (overlay.css) and the field moves to the top.
  const seen = window.visualViewport;
  let covered = false;
  function keyboard() {
    if (!host) return;
    const { style } = ui.panel, full = ui.panel.offsetHeight + (parseFloat(style.top) || 0) + (parseFloat(style.bottom) || 0);
    const now = touch.matches && isOpen() && seen.scale < 1.05 && full - seen.height > 120; // less is the browser's own bar, or a hardware keyboard's
    const top = now ? Math.max(0, Math.min(seen.offsetTop, full - seen.height)) : 0;
    style.top = now ? `${top}px` : ''; style.bottom = now ? `${full - seen.height - top}px` : '';
    if (now === covered) return;
    covered = now;
    ui.panel.classList.toggle('keys', now);
    const el = root.activeElement;
    if (!now || !el?.matches('input,textarea') || ui.dialog.contains(el)) return;
    ui.panel.scrollTop += (el.closest('.find,label') || el).getBoundingClientRect().top - ui.panel.getBoundingClientRect().top - 12;
  }
  for (const t of ['resize', 'scroll']) seen?.addEventListener(t, keyboard);

  const isOpen = () => !!host && ui.wrap.classList.contains('is-open');

  // The first opening of a day starts at home. Later that day it continues from the last screen, and a phone always starts at home.
  const remember = () => { const day = new Date().toDateString(); prefs.last = { day, view: ENTRIES.some((e) => e.view === view) ? view : prefs.last.day === day ? prefs.last.view : 'today' }; store({ last: prefs.last }); };
  function begin() {
    const { day, view: at } = prefs.last;
    if (day !== new Date().toDateString()) { if (host) return go('today', true); view = 'today'; }
    else if (!host && !mobile.small.matches && ENTRIES.some((e) => e.view === at)) view = at;
    remember();
  }
  function show() {
    begin();
    readName();
    doodle = line = null;
    if (!host) build();
    if (isPicking()) endPick();
    if (web && !isOpen()) { trail = []; history.pushState(history.state, ''); }
    sessionStorage.removeItem(STATE);
    refresh(true);
    setOpen(true);
    ui.panel.focus({ preventScroll: true });
    if (view === 'marks') marks.enter();
    if (view === 'bookme') book?.enter();
    if (sems) sync();
    else loadSemesters();
  }
  function hide() {
    if (sending) return; // the answer to an action is still on its way
    ui.dialog.close();
    sessionStorage.setItem(STATE, '1');
    notice = '';
    forgetUndo();
    setOpen(false);
  }

  // Escape first leaves the field, so that what was typed does not take SuperSap with it.
  function leaveField() {
    const el = root.activeElement;
    if (!el?.matches('input:not([type=checkbox]),select,textarea')) return false;
    if (el === ui.search && el.value) { el.value = ''; render(); } else if (el === find.input && el.value) find.clear(); else ui.panel.focus({ preventScroll: true });
    return true;
  }
  function handleKey(e) {
    if (e.key === 'Escape' && isPicking()) stopPick();
    else if (e.key === 'Escape' && isOpen()) { if (!ui.dialog.open) { if (!leaveField()) hide(); } else if (!sending) ui.dialog.close(); }
    else if (e.altKey && e.code === 'KeyS' && (host || data.signedIn)) isOpen() ? hide() : show();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  function refresh(force) {
    data = SuperSapScan.scan();
    const next = String(!!data.logoff);
    if (!host || (!force && next === signature)) return;
    signature = next;
    if (force) render();
    else ui.logoff.hidden = !data.logoff;
  }

  function check() {
    refresh(false);
    if (data.login) { // login screen: get out of the way, and re-arm auto-open
      sessionStorage.removeItem(STATE);
      handled = false;
      if (host) { setOpen(false); host.remove(); host = null; }
      if (web && !told) { told = true; web.login(); }
      return;
    }
    if (!web && !data.signedIn && !data.app) return;
    if (handled) return;
    handled = true;
    if (sessionStorage.getItem(SuperSapLinks.PICKING) && data.signedIn) { if (!host) build(); startPick(); } // the page was replaced while choosing
    else if (web || (prefs.auto && data.signedIn && !closed())) show();
    else { if (!host) build(); setOpen(isOpen()); if (data.signedIn && !sems) loadSemesters(); } // ready also for whoever opens it later
  }

  chrome.runtime.onMessage.addListener((m) => {
    if (m.type === 'supersap:toggle') isOpen() ? hide() : show();
  });
  if (web) web.show = () => (SuperSapScan.scan().login ? web.login() : show());
  chrome.storage.onChanged.addListener((c) => { // another SAP tab changed them
    for (const k of ['plans', 'auto', 'theme', 'kinds', 'needs', 'sorted', 'layout', 'links', 'cheese', 'cheeseDone', 'cheeseAuto', 'lang']) if (c[k]?.newValue !== undefined) prefs[k] = c[k].newValue;
    paint();
    if (c.lang && prefs.lang !== words.lang()) { speak(); if (host) soft(); }
    if (c.cheese && sems) { soft(); cheese.auto(); }
  });
  document.addEventListener('keydown', handleKey, true);

  // Sign-in happens on Microsoft's site, so the portal's own password field is never
  // seen: arriving from another site counts as a new sign-in and re-arms auto-open.
  const arrival = performance.getEntriesByType('navigation')[0]?.type;
  if (arrival === 'navigate' && document.referrer && !document.referrer.startsWith(`${location.origin}/`)) sessionStorage.removeItem(STATE);

  chrome.storage.local.remove(['favorites', 'recent', 'seen']); // left over from earlier versions
  chrome.storage.local.get(prefs).then((stored) => {
    prefs = stored;
    custom.migrate();
    words.use(prefs.lang);
    check();
    let timer;
    new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(check, 400); })
      .observe(document.documentElement, { childList: true, subtree: true });
    // Changes inside the portal's frames are not seen above, so look again now and then.
    setInterval(() => {
      if (document.hidden) return;
      if (alive()) {
        check();
        // A registration window can be published while the page stays open.
        if (isOpen() && sems && Date.now() - looked > 10 * 60e3) { looked = Date.now(); if (needsTests()) loadTests(); api.windows().then((w) => { periods = w; soft(); }, () => {}); }
      }
      else trouble('התוסף עודכן, והדף הזה עדיין מריץ את הגרסה הקודמת. צריך לרענן אותו.');
    }, 5000);
  });
})();

// While a shortcut is chosen, SAP's frames come and go.
setInterval(() => {
  if (sessionStorage.getItem('supersap:picking') !== '1') return;
  const walk = (w) => { for (let i = 0; i < w.length; i++) { globalThis.SuperSapWeb.enter(w[i]); try { walk(w[i]); } catch { /* another site */ } } };
  walk(window);
}, 500);
})();
