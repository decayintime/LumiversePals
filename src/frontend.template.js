/*
 * Puppy's Pals for Lumiverse
 * A Lumiverse (Spindle) port of "Puppy's Pals: JanitorAI Chat Pets" by Puppywastaken
 * Original project: https://github.com/PuppyWasTaken/Puppys-JanitorAI-Chat-Pets
 * Licensed GPL-3.0 like the original. Lumiverse port by Decayintime.
 * Pet art: AI generated (see original README). Sounds: CC0 from Freesound (see SOUND-CREDITS.md).
 */
const SKINS = __SKINS__;
const SOUNDS = __SOUNDS__;

const STORE_KEY = 'puppys_pals_lumiverse_settings_v1';
const DEFAULTS = { enabled: true, skin: 'classic', size: 64, gap: 4, pawTime: 110, soundEnabled: false, sound: SOUNDS[0].id, volume: 50 };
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
.pp-skin span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pp-num{width:68px;flex:none;box-sizing:border-box;padding:5px 6px;background:var(--lumiverse-fill-subtle);color:var(--lumiverse-text);border:1px solid var(--lumiverse-border);border-radius:var(--lumiverse-radius);text-align:right;font:inherit;font-variant-numeric:tabular-nums}
.pp-unit{min-width:16px;color:var(--lumiverse-text-muted)}
.pp-field{width:100%;box-sizing:border-box;padding:6px;background:var(--lumiverse-fill-subtle);color:var(--lumiverse-text);border:1px solid var(--lumiverse-border);border-radius:var(--lumiverse-radius);font:inherit}
.pp-btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;padding:7px 10px;background:var(--lumiverse-fill-subtle);color:var(--lumiverse-text);border:1px solid var(--lumiverse-border);border-radius:var(--lumiverse-radius);cursor:pointer;font:inherit;font-size:12px}
.pp-btn:disabled{opacity:.45;cursor:default}
.pp-btn input[type=file]{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.pp-actions{display:flex;gap:8px;flex-wrap:wrap}
.pp-actions .pp-btn{flex:1}
.pp-stack{display:flex;flex-direction:column;gap:8px}
.pp-poses{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pp-pose{display:flex;flex-direction:column;align-items:stretch;gap:6px;font-size:11px;text-align:center}
.pp-thumb{height:52px;display:flex;align-items:center;justify-content:center;border:1px dashed var(--lumiverse-border);border-radius:var(--lumiverse-radius);overflow:hidden;color:var(--lumiverse-text-dim)}
.pp-thumb img{max-width:100%;max-height:100%;object-fit:contain}
.pp-hint{font-size:11px;line-height:1.5;color:var(--lumiverse-text-dim)}
`;

const CUSTOM_KEY = 'puppys_pals_lumiverse_custom_v1';
const POSE_NAMES = ['Idle', 'Left paw', 'Right paw'];
const MAX_BYTES = 5 * 1024 * 1024, MAX_DIM = 4096, OUT_MAX = 320;
const DATA_IMG = /^data:image\/(png|webp|jpeg);base64,/;
function loadCustoms() {
  try {
    const v = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]');
    return Array.isArray(v) ? v.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string' && Array.isArray(p.frames) && p.frames.length === 3 && p.frames.every(f => typeof f === 'string' && DATA_IMG.test(f))) : [];
  } catch { return []; }
}
function saveCustoms(list) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(list)); return true; } catch { return false; }
}
let customs = loadCustoms();
const allSkins = () => [...SKINS, ...customs.map(p => ({ id: 'custom:' + p.id, label: p.name, frames: p.frames, custom: true }))];

function readDataUrl(file) {
  return new Promise((resolve, reject) => {
    const okType = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || (!file.type && /\.(png|jpe?g|webp)$/i.test(file.name || ''));
    if (!okType) return reject(new Error('Choose a PNG, JPEG or WebP image.'));
    if (!file.size || file.size > MAX_BYTES) return reject(new Error('Each image must be under 5 MB.'));
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(new Error('Could not read that file.'));
    fr.readAsDataURL(file);
  });
}
async function decodeImage(src) {
  const im = new Image();
  im.src = src;
  try { await im.decode(); } catch { throw new Error('This image could not be opened. Try a different file.'); }
  if (!im.naturalWidth || !im.naturalHeight || im.naturalWidth > MAX_DIM || im.naturalHeight > MAX_DIM) throw new Error('Image sides must be between 1 and 4096 px.');
  return im;
}
// Puts all three poses on one shared, bottom-aligned canvas (so the pet doesn't jump between poses) and shrinks them.
async function normalizeFrames(srcs) {
  const ims = await Promise.all(srcs.map(decodeImage));
  const W = Math.max(...ims.map(i => i.naturalWidth)), H = Math.max(...ims.map(i => i.naturalHeight));
  const sc = Math.min(1, OUT_MAX / Math.max(W, H));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(W * sc));
  canvas.height = Math.max(1, Math.round(H * sc));
  const c = canvas.getContext('2d');
  c.imageSmoothingQuality = 'high';
  return ims.map(im => {
    c.clearRect(0, 0, canvas.width, canvas.height);
    const w = im.naturalWidth * sc, h = im.naturalHeight * sc;
    c.drawImage(im, (canvas.width - w) / 2, canvas.height - h, w, h);
    let out = canvas.toDataURL('image/webp', 0.9);
    if (!out.startsWith('data:image/webp')) out = canvas.toDataURL('image/png');
    return out;
  });
}

const clamp = (n, fallback, min, max) => Number.isFinite(Number(n)) ? Math.min(max, Math.max(min, Number(n))) : fallback;

function normalize(v) {
  if (!v || typeof v !== 'object') v = {};
  return {
    enabled: typeof v.enabled === 'boolean' ? v.enabled : DEFAULTS.enabled,
    skin: allSkins().some(s => s.id === v.skin) ? v.skin : DEFAULTS.skin,
    size: clamp(v.size, DEFAULTS.size, 32, 112),
    gap: clamp(v.gap, DEFAULTS.gap, -24, 160),
    pawTime: clamp(v.pawTime, DEFAULTS.pawTime, 80, 500),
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
const skinById = id => allSkins().find(s => s.id === id) || SKINS[0];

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
  let host = null, imgs = [], mirror = null, editor = null, tab = null;
  let raf = 0, soon = 0, paws = 0, paw = 0, lastKey = 0, lastFlip = 0, positioned = false;

  function setPose(i) { imgs.forEach((im, n) => im.classList.toggle('pp-on', n === i)); }
  function applyFrames() {
    const skin = skinById(settings.skin);
    imgs.forEach((im, n) => { im.src = skin.frames[n]; im.style.objectPosition = skin.custom ? 'center bottom' : ''; });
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

  // True when something else (the settings drawer, a modal, a menu) is drawn on top of the box,
  // so the pet stays on the chat instead of floating over those panels.
  function covered(el) {
    const r = el.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 1, Math.max(0, r.left + r.width / 2));
    const y = Math.min(window.innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const top = document.elementFromPoint(x, y);
    if (!top || top === el || el.contains(top) || top.contains(el)) return false;
    const shell = el.parentElement && el.parentElement.parentElement;
    return !(shell && shell.contains(top));
  }
  function eligible(el) {
    if (!(el instanceof HTMLTextAreaElement)) return false;
    if (tab && tab.root.contains(el)) return false;
    if (composerApi && !composerMounted()) return false;
    if (el.disabled || el.readOnly || el.closest(BLOCKED) || inMessage(el)) return false;
    const r = el.getBoundingClientRect(), st = getComputedStyle(el);
    return r.width > 80 && r.height > 15 && st.visibility !== 'hidden' && st.display !== 'none' && !covered(el);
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
    const under = document.elementFromPoint(Math.min(window.innerWidth - 1, Math.max(0, left + w / 2)), Math.min(window.innerHeight - 1, Math.max(0, top + h / 2)));
    if (under && ((tab && tab.root.contains(under)) || under.closest(BLOCKED))) { hide(); return; }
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

  // The paws run on their own clock: typing only keeps them going. So it makes no
  // difference how many input events a keyboard sends, or how they are spaced.
  function flip(now) {
    lastFlip = now;
    paw = 1 - paw;
    setPose(paw + 1);
  }
  function step() {
    const now = performance.now();
    if (now - lastKey > settings.pawTime + 110) { paws = 0; setPose(0); return; }
    if (now - lastFlip >= settings.pawTime) flip(now);
    paws = requestAnimationFrame(step);
  }
  function tap() {
    if (!imgs.length || !settings.enabled) return;
    lastKey = performance.now();
    if (paws) return;
    flip(lastKey);
    paws = requestAnimationFrame(step);
  }
  // Phone keyboards send "composing" input for almost every key, so (unlike the
  // desktop original) we animate on every real typing input, composing or not.
  function onInput(e) {
    if (!eligible(e.target)) return;
    schedule();
    const t = e.inputType || '';
    if (t === 'insertFromPaste' || t === 'insertFromDrop') return;
    // Removed-then-reinserted composition text: only the reinsert counts.
    if (t === 'deleteCompositionText') return;
    tap();
    if (!t || TYPING_INPUT.has(t)) player.play();
  }

  const docEvents = ['selectionchange', 'focusin', 'focusout', 'keyup', 'pointerup', 'scroll'];
  document.addEventListener('input', onInput, true);
  for (const n of docEvents) document.addEventListener(n, schedule, true);
  window.addEventListener('resize', schedule);
  const vv = window.visualViewport;
  if (vv) { vv.addEventListener('resize', schedule); vv.addEventListener('scroll', schedule); }
  const poll = setInterval(schedule, 500); // catches drawers that finish sliding open/closed without a DOM change
  const observer = new MutationObserver(scheduleSoon);
  observer.observe(document.body, { childList: true, subtree: true });
  let unsubComposer = null;
  if (composerApi) { try { unsubComposer = ctx.composer.onChange(schedule); } catch { /* optional */ } }

  // ---------- settings tab ----------
  tab = ctx.ui.registerDrawerTab({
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
    const n = el('input', { type: 'number', class: 'pp-num', min: String(min), max: String(max), step: '1', 'aria-label': label });
    r.addEventListener('input', () => apply({ [key]: Number(r.value) }));
    // Typing: apply live while the number is in range; clamp and tidy it up when done.
    n.addEventListener('input', () => {
      const t = n.value.trim(), v = Number(t);
      if (t !== '' && Number.isFinite(v) && v >= min && v <= max) apply({ [key]: Math.round(v) });
    });
    const commit = () => {
      const t = n.value.trim();
      if (t !== '' && Number.isFinite(Number(t))) apply({ [key]: Math.round(Number(t)) });
      n.value = String(settings[key]);
    };
    n.addEventListener('change', commit);
    n.addEventListener('blur', commit);
    n.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); n.blur(); } });
    refreshers.push(() => { r.value = String(settings[key]); if (document.activeElement !== n) n.value = String(settings[key]); });
    return el('div', { class: 'pp-row' }, [el('span', { text: label }), r, n, el('span', { class: 'pp-unit', text: unit })]);
  }
  const grid = el('div', { class: 'pp-grid' });
  let skinButtons = [];
  const refreshSkins = () => skinButtons.forEach(([id, b]) => b.setAttribute('aria-pressed', String(id === settings.skin)));
  function rebuildGrid() {
    grid.replaceChildren();
    skinButtons = allSkins().map(sk => {
      const b = el('button', { type: 'button', class: 'pp-skin', title: sk.label }, [el('img', { src: sk.frames[0], alt: '' }), el('span', { text: sk.label })]);
      b.addEventListener('click', () => apply({ skin: sk.id }));
      grid.append(b);
      return [sk.id, b];
    });
    refreshSkins();
  }
  refreshers.push(refreshSkins);
  rebuildGrid();

  // ---------- custom pets ----------
  let editId = '', pending = [null, null, null], busy = false, armDelete = 0;
  const presetSel = el('select', { class: 'pp-field' });
  const nameIn = el('input', { type: 'text', class: 'pp-field', maxlength: '40', placeholder: 'Pet name, e.g. Sleepy kitten', 'aria-label': 'Custom pet name' });
  const statusEl = el('div', { class: 'pp-hint', role: 'status', 'aria-live': 'polite', text: 'Pick an idle, left paw and right paw image, name it, then save.' });
  const saveBtn = el('button', { type: 'button', class: 'pp-btn' });
  const delBtn = el('button', { type: 'button', class: 'pp-btn', text: 'Delete' });
  const say = t => { statusEl.textContent = t; };
  const thumbs = POSE_NAMES.map((pose, i) => {
    const img = el('img', { alt: '' }); img.hidden = true;
    const none = el('span', { text: 'None' });
    const input = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
    input.addEventListener('change', async () => {
      const f = input.files && input.files[0];
      if (!f) return;
      try {
        const url = await readDataUrl(f);
        await decodeImage(url);
        pending[i] = url;
        say(`${pose} image ready.`);
      } catch (e) { say(e.message || 'That image did not work.'); }
      input.value = '';
      renderEditor();
    });
    return { img, none, node: el('div', { class: 'pp-pose' }, [el('span', { text: pose }), el('div', { class: 'pp-thumb' }, [img, none]), el('label', { class: 'pp-btn' }, [document.createTextNode('Choose'), input])]) };
  });
  function renderEditor() {
    thumbs.forEach((t, i) => {
      t.img.hidden = !pending[i]; t.none.hidden = !!pending[i];
      if (pending[i]) t.img.src = pending[i]; else t.img.removeAttribute('src');
    });
    saveBtn.disabled = busy || !nameIn.value.trim() || pending.some(x => !x);
    saveBtn.textContent = editId ? 'Update & use' : 'Save & use';
    delBtn.disabled = busy || !editId;
    if (!armDelete) delBtn.textContent = 'Delete';
  }
  function presetOptions() {
    presetSel.replaceChildren(new Option('New custom pet', ''), ...customs.map(p => new Option(p.name, p.id)));
    presetSel.value = editId;
  }
  function loadPreset(id) {
    const p = customs.find(x => x.id === id);
    editId = p ? p.id : '';
    nameIn.value = p ? p.name : '';
    pending = p ? p.frames.slice() : [null, null, null];
    presetOptions(); renderEditor();
  }
  presetSel.addEventListener('change', () => { loadPreset(presetSel.value); say(editId ? 'Loaded for editing. Choose a new image to replace a pose.' : 'Pick all three poses and name your pet.'); });
  nameIn.addEventListener('input', renderEditor);
  saveBtn.addEventListener('click', async () => {
    busy = true; renderEditor();
    try {
      const frames = await normalizeFrames(pending);
      const name = nameIn.value.trim().slice(0, 40);
      let id = editId, next;
      if (id) next = customs.map(p => p.id === id ? { ...p, name, frames } : p);
      else { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); next = [...customs, { id, name, frames }]; }
      if (!saveCustoms(next)) throw new Error('Not enough browser storage. Delete a custom pet and try again.');
      customs = next; editId = id;
      rebuildGrid(); presetOptions();
      apply({ skin: 'custom:' + id });
      if (imgs.length) applyFrames();
      pending = frames.slice();
      say(`Saved "${name}" and switched to it.`);
    } catch (e) { say(e.message || 'Could not save this pet.'); }
    busy = false; renderEditor();
  });
  delBtn.addEventListener('click', () => {
    if (!editId) return;
    if (!armDelete) {
      delBtn.textContent = 'Tap again to delete';
      armDelete = setTimeout(() => { armDelete = 0; renderEditor(); }, 3000);
      return;
    }
    clearTimeout(armDelete); armDelete = 0;
    const id = editId;
    const next = customs.filter(p => p.id !== id);
    if (!saveCustoms(next)) { say('Could not delete (storage error).'); renderEditor(); return; }
    customs = next;
    if (settings.skin === 'custom:' + id) apply({ skin: DEFAULTS.skin });
    rebuildGrid(); loadPreset('');
    say('Custom pet deleted.');
  });
  presetOptions(); renderEditor();
  const select = el('select', {}, SOUNDS.map(s => el('option', { value: s.id, text: s.name })));
  select.addEventListener('change', () => { apply({ sound: select.value }); player.play(); });
  refreshers.push(() => { select.value = settings.sound; });
  const link = (href, text) => el('a', { href, target: '_blank', rel: 'noopener noreferrer', text });
  const credit = el('div', { class: 'pp-credit' }, [
    document.createTextNode("Puppy's Pals was created by Puppywastaken as a JanitorAI extension: "),
    link('https://github.com/PuppyWasTaken/Puppys-JanitorAI-Chat-Pets', 'original project'),
    document.createTextNode('. Lumiverse port by '),
    link('https://github.com/Decayintime', 'Decayintime'),
    document.createTextNode('. GPL-3.0. Typing sounds are CC0 from Freesound. Pet art is AI generated.')
  ]);
  tab.root.append(el('div', { class: 'pp-panel' }, [
    section('Pet', toggleRow('Show pet', 'enabled'), grid),
    section('Custom pets', el('div', { class: 'pp-stack' }, [
      presetSel, nameIn,
      el('div', { class: 'pp-poses' }, thumbs.map(t => t.node)),
      el('div', { class: 'pp-actions' }, [saveBtn, delBtn]),
      statusEl,
      el('div', { class: 'pp-hint', text: 'PNG, JPEG or WebP, up to 5 MB each. Transparent PNGs look best. Keep the pet the same size and position in all three poses. Images stay on this device.' })
    ])),
    section('Size and position', sliderRow('Size', 'size', 32, 112, 'px'), sliderRow('Height gap', 'gap', -24, 160, 'px')),
    section('Pat animation', sliderRow('Paw delay', 'pawTime', 80, 500, 'ms'), el('div', { class: 'pp-hint', text: 'How long each paw stays down. Higher is slower. Default is 110.' })),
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
    clearInterval(poll);
    if (unsubComposer) unsubComposer();
    cancelAnimationFrame(raf); clearTimeout(soon); cancelAnimationFrame(paws);
    player.stop();
    clearTimeout(armDelete);
    if (host) host.remove();
    if (mirror) mirror.remove();
    try { tab.destroy(); } catch { /* already gone */ }
    removeStyle();
    try { ctx.dom.cleanup(); } catch { /* ignore */ }
  };
}
