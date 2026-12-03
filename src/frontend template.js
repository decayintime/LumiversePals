/*
 * Puppy's Pals for Lumiverse
 * A Lumiverse (Spindle) port of "Puppy's Pals: JanitorAI Chat Pets" by Puppywastaken
 * Original project: https://github.com/PuppyWasTaken/Puppys-JanitorAI-Chat-Pets
 * Licensed GPL-3.0 like the original. Lumiverse port by @ouroborost.
 * Pet art: AI generated (see original README). Sounds: CC0 from Freesound (see SOUND-CREDITS.md).
 */
const SKINS = __SKINS__;
const SOUNDS = __SOUNDS__;

const STORE_KEY = 'puppys_pals_lumiverse_settings_v1';
const DEFAULTS = { enabled: true, skin: 'classic', size: 64, gap: 4, soundEnabled: false, sound: SOUNDS[0].id, volume: 50 };
const TYPING_INPUT = new Set(['insertText', 'insertCompositionText', 'insertReplacementText', 'insertLineBreak', 'deleteContentBackward', 'deleteContentForward', 'deleteWordBackward', 'deleteWordForward']);
const BLOCKED = '[role="dialog"], dialog, [aria-modal="true"], [role="search"]';
const MIRRORED = ['direction', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontVariant', 'lineHeight', 'letterSpacing', 'textTransform', 'textIndent', 'textAlign', 'tabSize', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth'];
const ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="16.5" rx="5" ry="4"/><circle cx="5.5" cy="11" r="2.2"/><circle cx="9.5" cy="6.5" r="2.2"/><circle cx="14.5" cy="6.5" r="2.2"/><circle cx="18.5" cy="11" r="2.2"/></svg>';

const CSS = `
.pp-pet{position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;display:none}
.pp-pet img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain;user-select:none;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.2));opacity:0}
.pp-pet img.pp-on{opacity:1}
.pp-panel{padding:14px;display:flex;flex-direction:column;gap:14px;color:var(--lumiverse-text);font-size:13px}
.pp-panel h3{margin:0 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--lumiverse-text-muted)}
.pp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:34px}
.pp-row input[type=range]{flex:1;min-width:0;accent-color:var(--lumiverse-accent)}
.pp-row select{flex:1;min-width:0;padding:6px;background:var(--lumiverse-fill-subtle);color:var(--lumiverse-text);border:1px solid var(--lumiverse-border);border-radius:var(--lumiverse-radius)}
.pp-val{min-width:44px;text-align:right;color:var(--lumiverse-text-muted);font-variant-numeric:tabular-nums}
.pp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pp-skin{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;background:var(--lumiverse-fill-subtle);color:var(--lumiverse-text);border:1px solid var(--lumiverse-border);border-radius:var(--lumiverse-radius);cursor:pointer;font-size:11px}
.pp-skin img{width:100%;height:44px;object-fit:contain}
.pp-skin[aria-pressed=true]{border-color:var(--lumiverse-accent);box-shadow:0 0 0 1px var(--lumiverse-accent)}
.pp-credit{font-size:11px;line-height:1.5;color:var(--lumiverse-text-dim)}
.pp-credit a{color:var(--lumiverse-accent)}
`;

const clamp = (n, fallback, min, max) => Number.isFinite(Number(n)) ? Math.min(max, Math.max(min, Number(n))) : fallback;

function normalize(v) {
  if (!v || typeof v !== 'object') v = {};
  return {
    enabled: typeof v.enabled === 'boolean' ? v.enabled : DEFAULTS.enabled,
    skin: SKINS.some(s => s.id === v.skin) ? v.skin : DEFAULTS.skin,
    size: clamp(v.size, DEFAULTS.size, 32, 112),
    gap: clamp(v.gap, DEFAULTS.gap, -24, 160),
    soundEnabled: typeof v.soundEnabled === 'boolean' ? v.soundEnabled : DEFAULTS.soundEnabled,
    sound: SOUNDS.some(s => s.id === v.sound) ? v.sound : DEFAULTS.sound,
    volume: clamp(v.volume, DEFAULTS.volume, 0, 100)
  };
}
function loadSettings() {
  try { return normalize(JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); } catch { return normalize({}); }
}
function saveSettings(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* storage can be blocked; settings just won't persist */ }
}
const skinById = id => SKINS.find(s => s.id === id) || SKINS[0];

function createPlayer() {
  let source = null, volume = 0.5, voices = [];
  function stop() { for (const a of voices) { a.pause(); a.currentTime = 0; } voices = []; }
  return {
    configure(src, percent) {
      if (src !== source) { stop(); source = src; }
      volume = Math.max(0, Math.min(1, percent / 100));
      for (const a of voices) a.volume = volume;
      if (volume === 0) stop();
    },
    play() {
      if (!source || volume === 0) return;
      let a = voices.find(v => v.paused || v.ended);
      if (!a && voices.length < 8) { a = new Audio(source); a.preload = 'auto'; voices.push(a); }
      if (!a) { a = voices.shift(); a.pause(); voices.push(a); }
      try { a.currentTime = 0; a.volume = volume; a.play()?.catch(() => {}); } catch { /* a bad clip must never break typing */ }
    },
    stop
  };
}

export function setup(ctx) {
  let settings = loadSettings();
  const player = createPlayer();
  const soundSrc = () => settings.soundEnabled ? (SOUNDS.find(s => s.id === settings.sound) || SOUNDS[0]).src : null;
  player.configure(soundSrc(), settings.volume);

  const composerApi = !!(ctx.composer && ctx.host && ctx.host.capabilities && ctx.host.capabilities['composer-v1'] >= 1);
  const composerMounted = () => { try { return !!ctx.composer.getState().mounted; } catch { return true; } };
  const inMessage = el => { try { return !!(ctx.dom.getMessageId && ctx.dom.getMessageId(el)); } catch { return false; } };

  const removeStyle = ctx.dom.addStyle(CSS);
  let host = null, imgs = [], mirror = null, editor = null;
  let raf = 0, soon = 0, resetTimer = 0, paw = 0, positioned = false;

  function setPose(i) { imgs.forEach((im, n) => im.classList.toggle('pp-on', n === i)); }
  function applyFrames() {
    const frames = skinById(settings.skin).frames;
    imgs.forEach((im, n) => { im.src = frames[n]; });
    setPose(0);
  }
  function ensureHost() {
    if (host && host.isConnected) return;
    host = document.createElement('div');
    host.className = 'pp-pet';
    host.setAttribute('aria-hidden', 'true');
    imgs = [0, 1, 2].map(() => { const im = document.createElement('img'); im.alt = ''; im.draggable = false; host.append(im); return im; });
    document.body.append(host);
    mirror = document.createElement('div');
    mirror.setAttribute('aria-hidden', 'true');
    mirror.style.cssText = 'position:fixed;top:0;left:-10000px;visibility:hidden;pointer-events:none;box-sizing:border-box;border-style:solid;overflow:hidden;height:auto;';
    document.body.append(mirror);
    applyFrames();
  }
  function hide() { if (host) host.style.display = 'none'; positioned = false; }

  function eligible(el) {
    if (!(el instanceof HTMLTextAreaElement)) return false;
    if (composerApi && !composerMounted()) return false;
    if (el.disabled || el.readOnly || el.closest(BLOCKED) || inMessage(el)) return false;
    const r = el.getBoundingClientRect(), st = getComputedStyle(el);
    return r.width > 80 && r.height > 15 && st.visibility !== 'hidden' && st.display !== 'none';
  }
  function chooseEditor() {
    const a = document.activeElement;
    if (eligible(a)) return a;
    if (editor && editor.isConnected && eligible(editor)) return editor;
    const c = [...document.querySelectorAll('textarea')].filter(eligible);
    c.sort((x, y) => y.getBoundingClientRect().bottom - x.getBoundingClientRect().bottom);
    return c[0] || null;
  }
  function caretX(el) {
    const rect = el.getBoundingClientRect(), st = getComputedStyle(el);
    for (const k of MIRRORED) mirror.style[k] = st[k];
    mirror.style.width = `${el.clientWidth + parseFloat(st.borderLeftWidth) + parseFloat(st.borderRightWidth)}px`;
    mirror.style.whiteSpace = 'pre-wrap';
    mirror.style.overflowWrap = 'break-word';
    mirror.style.wordBreak = st.wordBreak;
    const pos = (el.selectionDirection === 'backward' ? el.selectionStart : el.selectionEnd) ?? el.value.length;
    mirror.textContent = el.value.slice(0, pos);
    const marker = document.createElement('span');
    marker.textContent = el.value.slice(pos) || '\u200b';
    mirror.append(marker);
    const mr = marker.getClientRects()[0] || marker.getBoundingClientRect();
    const mir = mirror.getBoundingClientRect();
    return { x: rect.left + (st.direction === 'rtl' ? mr.right : mr.left) - mir.left - el.scrollLeft, rect };
  }
  function update() {
    raf = 0;
    if (!settings.enabled) { hide(); return; }
    const next = chooseEditor();
    if (!next) { hide(); return; }
    if (next !== editor) { positioned = false; editor = next; }
    ensureHost();
    host.style.display = 'block';
    const { x, rect } = caretX(editor);
    if (rect.right < 0 || rect.left > window.innerWidth || rect.bottom < 0 || rect.top > window.innerHeight) { hide(); return; }
    const w = settings.size, h = w * 0.75;
    const viewMax = Math.max(0, window.innerWidth - w);
    const minL = Math.max(0, Math.min(viewMax, rect.left));
    const maxL = Math.max(minL, Math.min(viewMax, rect.right - w));
    const left = Math.max(minL, Math.min(maxL, x - w / 2));
    const top = Math.max(0, rect.top - h - settings.gap);
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.style.width = `${w}px`;
    host.style.height = `${h}px`;
    host.style.transition = positioned && !calm ? 'transform 120ms ease-out' : 'none';
    host.style.top = `${top}px`;
    host.style.transform = `translateX(${left}px)`;
    positioned = true;
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
  const scheduleSoon = () => { clearTimeout(soon); soon = setTimeout(schedule, 200); };

  function tap() {
    if (!imgs.length || !settings.enabled) return;
    paw = 1 - paw;
    setPose(paw + 1);
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => setPose(0), 140);
  }
  // Phone keyboards send "composing" input for almost every key, so (unlike the
  // desktop original) we animate on every real typing input, composing or not.
  function onInput(e) {
    if (!eligible(e.target)) return;
    schedule();
    const t = e.inputType || '';
    if (t === 'insertFromPaste' || t === 'insertFromDrop') return;
    tap();
    if (!t || TYPING_INPUT.has(t)) player.play();
  }

  const docEvents = ['selectionchange', 'focusin', 'focusout', 'keyup', 'pointerup', 'scroll'];
  document.addEventListener('input', onInput, true);
  for (const n of docEvents) document.addEventListener(n, schedule, true);
  window.addEventListener('resize', schedule);
  const vv = window.visualViewport;
  if (vv) { vv.addEventListener('resize', schedule); vv.addEventListener('scroll', schedule); }
  const observer = new MutationObserver(scheduleSoon);
  observer.observe(document.body, { childList: true, subtree: true });
  let unsubComposer = null;
  if (composerApi) { try { unsubComposer = ctx.composer.onChange(schedule); } catch { /* optional */ } }

  // ---------- settings tab ----------
  const tab = ctx.ui.registerDrawerTab({
    id: 'pals', title: "Puppy's Pals", shortName: 'Pals', headerTitle: "Puppy's Pals",
    description: 'Typing pet that follows your cursor in the chat box',
    keywords: ['pet', 'typing', 'animal', 'pal', 'puppy', 'cat', 'fox'], iconSvg: ICON
  });
  const el = (tag, props = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }
    for (const c of kids) n.append(c);
    return n;
  };
  const section = (title, ...rows) => el('div', {}, [el('h3', { text: title }), ...rows]);
  const refreshers = [];
  function apply(patch) {
    const before = settings;
    settings = normalize({ ...settings, ...patch });
    saveSettings(settings);
    if (settings.skin !== before.skin && imgs.length) applyFrames();
    player.configure(soundSrc(), settings.volume);
    if (!settings.enabled) hide(); else schedule();
    refreshers.forEach(f => f());
  }
  function toggleRow(label, key) {
    const box = el('input', { type: 'checkbox' });
    box.addEventListener('change', () => apply({ [key]: box.checked }));
    refreshers.push(() => { box.checked = !!settings[key]; });
    return el('label', { class: 'pp-row' }, [el('span', { text: label }), box]);
  }
  function sliderRow(label, key, min, max, unit) {
    const r = el('input', { type: 'range', min: String(min), max: String(max), step: '1' });
    const val = el('span', { class: 'pp-val' });
    r.addEventListener('input', () => apply({ [key]: Number(r.value) }));
    refreshers.push(() => { r.value = String(settings[key]); val.textContent = settings[key] + unit; });
    return el('div', { class: 'pp-row' }, [el('span', { text: label }), r, val]);
  }
  const grid = el('div', { class: 'pp-grid' });
  const skinButtons = SKINS.map(s => {
    const b = el('button', { type: 'button', class: 'pp-skin' }, [el('img', { src: s.frames[0], alt: '' }), el('span', { text: s.label })]);
    b.addEventListener('click', () => apply({ skin: s.id }));
    grid.append(b);
    return [s.id, b];
  });
  refreshers.push(() => skinButtons.forEach(([id, b]) => b.setAttribute('aria-pressed', String(id === settings.skin))));
  const select = el('select', {}, SOUNDS.map(s => el('option', { value: s.id, text: s.name })));
  select.addEventListener('change', () => { apply({ sound: select.value }); player.play(); });
  refreshers.push(() => { select.value = settings.sound; });
  const link = (href, text) => el('a', { href, target: '_blank', rel: 'noopener noreferrer', text });
  const credit = el('div', { class: 'pp-credit' }, [
    document.createTextNode("Puppy's Pals was created by Puppywastaken as a JanitorAI extension: "),
    link('https://github.com/PuppyWasTaken/Puppys-JanitorAI-Chat-Pets', 'original project'),
    document.createTextNode('. Lumiverse port by @ouroborost. GPL-3.0. Typing sounds are CC0 from Freesound. Pet art is AI generated.')
  ]);
  tab.root.append(el('div', { class: 'pp-panel' }, [
    section('Pet', toggleRow('Show pet', 'enabled'), grid),
    section('Size and position', sliderRow('Size', 'size', 32, 112, 'px'), sliderRow('Height gap', 'gap', -24, 160, 'px')),
    section('Typing sound', toggleRow('Play sound', 'soundEnabled'), el('div', { class: 'pp-row' }, [select]), sliderRow('Volume', 'volume', 0, 100, '%')),
    credit
  ]));
  refreshers.forEach(f => f());
  schedule();

  return () => {
    document.removeEventListener('input', onInput, true);
    for (const n of docEvents) document.removeEventListener(n, schedule, true);
    window.removeEventListener('resize', schedule);
    if (vv) { vv.removeEventListener('resize', schedule); vv.removeEventListener('scroll', schedule); }
    observer.disconnect();
    if (unsubComposer) unsubComposer();
    cancelAnimationFrame(raf); clearTimeout(soon); clearTimeout(resetTimer);
    player.stop();
    if (host) host.remove();
    if (mirror) mirror.remove();
    try { tab.destroy(); } catch { /* already gone */ }
    removeStyle();
    try { ctx.dom.cleanup(); } catch { /* ignore */ }
  };
}
