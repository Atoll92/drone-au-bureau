/* ------------------------------------------------------------------ « Pilote Pro »: a real radio, an acro mode with rates, the drone's tune
   For pilots who fly with a radio (RadioMaster, TBS, DJI… plugged in by USB, seen by the browser as a joystick) and want the sticks to do
   what they do on a real quad. Off by default: `?pro=1` in the address turns it on for this browser (`?pro=0` off again), then the menu
   has a panel « Pilote Pro » and a fourth way of flying, « Acro ».
   - Radio: which axis of the joystick is which stick. Two presets follow the channel order of EdgeTX/OpenTX radios (AETR, TAER); any other
     radio is assigned by hand, stick after stick (the browser does not say what an axis is). The gas stick does not spring back: its
     travel is the whole throttle, bottom = motors idle.
   - Acro: the sticks ask for a rate of rotation, the drone keeps the attitude it was left in (no self-levelling), the gas is the thrust.
     The rates are Betaflight's « Actual » ones: degrees per second at the centre, at full stick, and an expo between the two.
   - Tune: the tilt of the FPV camera, the thrust for the weight, how fast the rates follow the sticks, the drag.
   Everything is kept in this browser. Nothing here is a pass to real flight. */
const PRO = { RATES: { bf: ['Betaflight (défaut)', [70, 670, 0], [70, 670, 0]], freestyle: ['Freestyle', [200, 800, 0.5], [180, 650, 0.4]], course: ['Course', [130, 620, 0.3], [120, 520, 0.25]], cine: ['Cinématique', [60, 320, 0.2], [50, 220, 0.2]] },
  RADIOS: { pad: ['Manette de jeu (standard)', null], aetr: ['Radio EdgeTX / OpenTX, ordre AETR (RadioMaster, TBS…)', { roll: [0, 1], pitch: [1, 1], thr: [2, 1], yaw: [3, 1] }], taer: ['Radio, ordre TAER', { thr: [0, 1], roll: [1, 1], pitch: [2, 1], yaw: [3, 1] }], custom: ['Assignée à la main', null] },
  STEPS: [['thr', 'Gaz : poussez le manche du bas jusqu\'en haut'], ['yaw', 'Lacet : manche à fond à droite'], ['pitch', 'Tangage : manche à fond vers l\'avant'], ['roll', 'Roulis : manche à fond à droite']] };
const pro = { on: false, cfg: { radio: 'pad', map: null, rates: 'bf', rp: [70, 670, 0], yaw: [70, 670, 0], tilt: 25, twr: 3.2, resp: 1, drag: 1 }, thr: null, radio: false, wiz: null, tiltQ: new THREE.Quaternion(), ui: null };
(() => { try { const q = new URLSearchParams(location.search).get('pro'); if (q === '1' || q === '0') store.set('drone-bureau-pro', q === '1' ? '1' : ''); pro.on = store.get('drone-bureau-pro') === '1';
  const c = JSON.parse(store.get('drone-bureau-pro-reglages') || 'null'); if (c && typeof c === 'object') for (const k of Object.keys(pro.cfg)) if (c[k] !== undefined && typeof c[k] === typeof pro.cfg[k]) pro.cfg[k] = c[k]; if (!PRO.RADIOS[pro.cfg.radio]) pro.cfg.radio = 'pad'; } catch { /* defaults */ } })();
function proSave() { store.set('drone-bureau-pro-reglages', JSON.stringify(pro.cfg)); pro.tiltQ.setFromAxisAngle(_rt.set(1, 0, 0), pro.cfg.tilt * DEG); }
pro.tiltQ.setFromAxisAngle(new V3(1, 0, 0), pro.cfg.tilt * DEG);
/* Betaflight « Actual » rates: x in -1..1 -> degrees per second */
function proRate(x, r) { const a = Math.abs(x), e = a * (Math.pow(x, 5) * r[2] + x * (1 - r[2])); return x * r[0] + Math.max(0, r[1] - r[0]) * e; }
/* the four sticks read from a radio: null when the radio is a plain game pad, or not there */
function proRadio(gp) {
  if (!pro.on || pro.cfg.radio === 'pad') return null; const M = pro.cfg.radio === 'custom' ? pro.cfg.map : PRO.RADIOS[pro.cfg.radio][1]; if (!M) return null;
  const A = gp.axes, get = (k) => { const m = M[k]; if (!m || m[0] >= A.length) return null; const lo = m[2] ?? -1, hi = m[3] ?? 1, v = clamp((A[m[0]] - (lo + hi) / 2) / Math.max(0.05, (hi - lo) / 2), -1, 1) * m[1]; return v; };
  const t = get('thr'), y = get('yaw'), p = get('pitch'), r = get('roll'); if (t === null || y === null || p === null || r === null) return null;
  const c = (v) => (Math.abs(v) < 0.02 ? 0 : v); return { thr: (t + 1) / 2, yaw: c(y), pitch: c(p), roll: c(r) };
}
/* acro: body rates from the sticks, attitude kept as a quaternion, thrust straight from the gas */
function flyAcro(dt) {
  const d = drone, C = pro.cfg, air = d.grounded && d.thrust < G * 0.9 ? 0.15 : 1, k = 1 - Math.exp(-dt * 22 * C.resp);
  d.pr += (-proRate(input.pitch, C.rp) * DEG * air - d.pr) * k; d.rr += (-proRate(input.roll, C.rp) * DEG * air - d.rr) * k; d.yawRate += (-proRate(input.yaw, C.yaw) * DEG - d.yawRate) * k;
  if (d.landed) { d.quat.slerp(_q.setFromEuler(_e.set(0, d.yaw, 0)), 1 - Math.exp(-8 * dt)); d.pr = d.rr = 0; }                 // on the ground she sits level, ready to leave
  else d.quat.multiply(_q.setFromEuler(_e.set(d.pr * dt, d.yawRate * dt, d.rr * dt))).normalize();
  _e.setFromQuaternion(d.quat, 'YXZ'); d.pitch = _e.x; d.yaw = _e.y; d.roll = _e.z; _up.set(0, 1, 0).applyQuaternion(d.quat);
  // a radio gives the whole travel of its gas stick; keys, pads and touch sticks spring back to the middle, which is made the hover
  const radio = pro.radio && pro.thr !== null, it = input.throttle, t = radio ? pro.thr : clamp(it >= 0 ? (1 + (C.twr - 1) * it) / C.twr : (1 + it) / C.twr, 0, 1);
  d.thrust = damp(d.thrust, d.landed && (radio ? t < 0.04 : it < 0.08) ? 0 : G * C.twr * t, 24, dt);
  const sp = d.vel.length(); d.vel.addScaledVector(_up, d.thrust * dt); d.vel.y -= G * dt; d.vel.addScaledVector(d.vel, -(0.3 + 0.1 * sp) * C.drag * dt);
}
const proRaw = () => settings.mode === 'manual' || settings.mode === 'acro';                      // the two ways of flying where nothing levels or aims for the pilot

/* ---- assigning a radio by hand: one stick after the other, the axis that moves is the stick */
function proPad() { try { for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) if (gp && gp.connected && gp.axes.length >= 4) return gp; } catch { /* blocked */ } return null; }
function proWizard() {
  if (pro.wiz) { clearInterval(pro.wiz.timer); pro.wiz = null; proUi(); return; }
  const gp = proPad(); if (!gp) { toast('Aucune radio vue : branchez-la en USB (mode joystick) et bougez un manche'); return; }
  const W = pro.wiz = { i: 0, map: {}, base: gp.axes.slice(), lo: gp.axes.slice(), hi: gp.axes.slice(), hold: 0, rest: 0, timer: 0, last: performance.now() };
  W.timer = setInterval(() => {
    const now = performance.now(), h = Math.min(0.5, (now - W.last) / 1000); W.last = now;                                    // real time: a busy page ticks late
    const g = proPad(); if (!g) return; const A = g.axes, [key] = PRO.STEPS[W.i], used = new Set(Object.values(W.map).map((m) => m[0]));
    if (W.rest > 0) { W.rest -= h; if (W.rest <= 0) { W.base = A.slice(); W.lo = A.slice(); W.hi = A.slice(); } proUi(); return; }       // between two sticks: let go, then the rest position is read again
    let best = -1, span = 0; for (let a = 0; a < A.length; a++) { W.lo[a] = Math.min(W.lo[a], A[a]); W.hi[a] = Math.max(W.hi[a], A[a]); const s = Math.abs(A[a] - W.base[a]); if (!used.has(a) && s > span) { span = s; best = a; } }
    const need = key === 'thr' ? 1.2 : 0.6; W.hold = best >= 0 && span > need ? W.hold + h : 0;
    if (W.hold >= 0.5) { const s = Math.sign(A[best] - W.base[best]) || 1, half = Math.abs(A[best] - W.base[best]);
      W.map[key] = key === 'thr' ? [best, s, +W.lo[best].toFixed(3), +W.hi[best].toFixed(3)] : [best, s, +(W.base[best] - half).toFixed(3), +(W.base[best] + half).toFixed(3)];
      W.i++; W.hold = 0; W.rest = 1.2;
      if (W.i >= PRO.STEPS.length) { clearInterval(W.timer); pro.cfg.map = W.map; pro.cfg.radio = 'custom'; pro.wiz = null; proSave(); toast('Radio assignée : essayez les manches, les barres doivent suivre'); } }
    proUi();
  }, 50);
  proUi();
}

/* ---- the panel of the menu */
function proBuild() {
  const B = $('pro-body'), U = pro.ui = {}, el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e; };
  const sel = (id, opts) => { const s = el('select', { id }); for (const [v, t] of opts) s.append(el('option', { value: v, textContent: t })); return s; };
  const slide = (label, min, max, step, get, set, unit) => { const out = el('output'), r = el('input', { type: 'range', min, max, step, value: get() }), show = () => { out.textContent = `${(+r.value).toLocaleString('fr-FR')}${unit || ''}`; }; r.addEventListener('input', () => { set(+r.value); show(); proSave(); proCurve(); }); show(); const row = el('label', { className: 'pro-row' }, el('span', { textContent: label }), r, out); row._sync = () => { r.value = get(); show(); }; return row; };
  U.radio = sel('pro-radio', Object.entries(PRO.RADIOS).map(([k, v]) => [k, v[0]])); U.radio.addEventListener('change', () => { if (U.radio.value === 'custom' && !pro.cfg.map) { proWizard(); U.radio.value = pro.cfg.radio; return; } pro.cfg.radio = U.radio.value; proSave(); proUi(); });
  U.assign = el('button', { type: 'button', textContent: 'Assigner les manches…' }); U.assign.addEventListener('click', proWizard);
  U.live = el('p', { className: 'pro-live' }); U.step = el('p', { className: 'pro-step', hidden: true });
  U.rates = sel('pro-rates', [...Object.entries(PRO.RATES).map(([k, v]) => [k, v[0]]), ['custom', 'Personnalisés']]); U.rates.addEventListener('change', () => { const p = PRO.RATES[U.rates.value]; pro.cfg.rates = U.rates.value; if (p) { pro.cfg.rp = p[1].slice(); pro.cfg.yaw = p[2].slice(); } proSave(); proUi(); });
  const own = () => { pro.cfg.rates = 'custom'; U.rates.value = 'custom'; };
  U.rows = [slide('Roulis · tangage, au centre', 10, 400, 5, () => pro.cfg.rp[0], (v) => { pro.cfg.rp[0] = v; own(); }, ' °/s'), slide('Roulis · tangage, à fond', 100, 1400, 10, () => pro.cfg.rp[1], (v) => { pro.cfg.rp[1] = v; own(); }, ' °/s'), slide('Roulis · tangage, expo', 0, 1, 0.05, () => pro.cfg.rp[2], (v) => { pro.cfg.rp[2] = v; own(); }),
    slide('Lacet, au centre', 10, 400, 5, () => pro.cfg.yaw[0], (v) => { pro.cfg.yaw[0] = v; own(); }, ' °/s'), slide('Lacet, à fond', 100, 1400, 10, () => pro.cfg.yaw[1], (v) => { pro.cfg.yaw[1] = v; own(); }, ' °/s'), slide('Lacet, expo', 0, 1, 0.05, () => pro.cfg.yaw[2], (v) => { pro.cfg.yaw[2] = v; own(); }),
    slide('Caméra FPV, inclinaison', 0, 60, 1, () => pro.cfg.tilt, (v) => { pro.cfg.tilt = v; }, '°'), slide('Poussée pour le poids', 1.8, 8, 0.1, () => pro.cfg.twr, (v) => { pro.cfg.twr = v; }, ' ×'), slide('Réponse aux manches', 0.4, 2.5, 0.05, () => pro.cfg.resp, (v) => { pro.cfg.resp = v; }, ' ×'), slide('Traînée', 0.4, 1.6, 0.05, () => pro.cfg.drag, (v) => { pro.cfg.drag = v; }, ' ×')];
  U.curve = el('canvas', { width: 280, height: 120, className: 'pro-curve' });
  B.append(el('p', { className: 'pro-note', textContent: 'Pour voler à la radio comme sur un vrai quad. Le mode « Acro » (à côté de Manuel) ne remet rien à plat : le drone garde l\'assiette qu\'on lui laisse, les manches règlent des vitesses de rotation, les gaz la poussée.' }),
    el('label', { className: 'pro-row' }, el('span', { textContent: 'Radio' }), U.radio), el('div', { className: 'circ-btns' }, U.assign), U.step, U.live,
    el('label', { className: 'pro-row' }, el('span', { textContent: 'Rates' }), U.rates), ...U.rows.slice(0, 6), U.curve, el('p', { className: 'pro-note', textContent: 'Le drone (mode Acro)' }), ...U.rows.slice(6));
  setInterval(proLive, 120);
}
function proCurve() {
  const U = pro.ui; if (!U || !U.curve.isConnected) return; const c = U.curve, x = c.getContext('2d'), W = c.width, H = c.height, top = Math.max(pro.cfg.rp[1], pro.cfg.yaw[1], 200); x.clearRect(0, 0, W, H);
  x.strokeStyle = 'rgba(243,239,228,.25)'; x.lineWidth = 1; x.strokeRect(0.5, 0.5, W - 1, H - 1); x.font = '10px sans-serif'; x.fillStyle = 'rgba(243,239,228,.7)'; x.fillText(`${Math.round(top)} °/s`, 4, 12); x.fillText('manche →', W - 52, H - 5);
  for (const [r, col] of [[pro.cfg.rp, '#ff7a1a'], [pro.cfg.yaw, '#35d07f']]) { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 50; i++) { const s = i / 50, y = H - 4 - proRate(s, r) / top * (H - 16); i ? x.lineTo(s * (W - 2) + 1, y) : x.moveTo(1, y); } x.stroke(); }
}
/* what the radio sends, shown while the menu is open: the raw axes, and the four sticks as the game reads them */
function proLive() {
  const U = pro.ui; if (!U || $('menu').hidden || !$('pro').open) return; const gp = proPad(), bar = (v) => '▁▂▃▄▅▆▇█'[clamp(Math.round((v + 1) * 3.5), 0, 7)];
  if (!gp) { U.live.textContent = 'Aucune radio ni manette vue. Branchez-la en USB, en mode joystick (HID), puis bougez un manche : le navigateur ne la montre qu\'après.'; return; }
  const R = proRadio(gp), raw = Array.from(gp.axes, (v, i) => `${i}:${v >= 0 ? '+' : ''}${v.toFixed(2)}`).join('  ');
  U.live.textContent = `${gp.id.slice(0, 46)} · axes ${raw}` + (R ? ` · gaz ${Math.round(R.thr * 100)} % ${bar(R.thr * 2 - 1)}  lacet ${bar(R.yaw)}  tangage ${bar(R.pitch)}  roulis ${bar(R.roll)}` : pro.cfg.radio === 'pad' ? ' · lue comme une manette de jeu' : ' · pas assez d\'axes pour ce réglage');
}
function proUi() {
  const box = $('pro'); box.hidden = !pro.on; $('mode-acro').hidden = !pro.on; $('rp-4k').hidden = !pro.on; if (!pro.on) return; if (!pro.ui) proBuild(); const U = pro.ui, W = pro.wiz;
  U.radio.value = pro.cfg.radio; U.rates.value = PRO.RATES[pro.cfg.rates] ? pro.cfg.rates : 'custom'; U.rows.forEach((r) => r._sync()); U.assign.textContent = W ? 'Annuler l\'assignation' : 'Assigner les manches…';
  U.step.hidden = !W; if (W) U.step.textContent = W.rest > 0 ? `${W.i} sur 4 · relâchez les manches…` : `${W.i + 1} sur 4 · ${PRO.STEPS[W.i][1]}, et tenez-le une demi-seconde`;
  proCurve();
}

/* ---- a replay written to a film, frame after frame (the button « Export 4K » of the replay)
   Not a recording of the screen: the renderer is set to the size of the film (3840 × 2160, or the largest the browser's encoder takes),
   the replay is stepped a thirtieth of a second at a time however long each frame takes to draw, and every frame goes through WebCodecs
   into an MP4 (vendor/mp4-muxer, MIT). Written straight to a file the pilot chooses where the browser allows it, otherwise kept in
   memory and downloaded. No sound. A second press stops it and keeps what is done. */
async function proExport(opt = {}) {
  if (pro.exp) { pro.exp.stop = true; return null; }
  if (game.state !== 'replay') return null;
  if (!window.VideoEncoder || !window.VideoFrame) { toast('Ce navigateur ne sait pas encoder un film image par image : il faut Chrome ou Edge sur ordinateur'); return null; }
  const fps = opt.fps || 30, sizes = opt.w ? [[opt.w, opt.h]] : [[3840, 2160], [2560, 1440], [1920, 1080]]; let cfg = null;
  for (const [w, h] of sizes) { for (const codec of ['avc1.640034', 'avc1.640033', 'avc1.64002A', 'avc1.42E01F', 'vp09.00.51.08', 'vp09.00.40.08']) { const c = { codec, width: w, height: h, bitrate: opt.bitrate || Math.round(w * h * fps * 0.14), framerate: fps }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) { cfg = c; break; } } catch { /* next */ } } if (cfg) break; }
  if (!cfg) { toast('Aucun encodeur vidéo utilisable dans ce navigateur'); return null; }
  const W = cfg.width, H = cfg.height, name = `tarpin-haut-replay-${W}x${H}.mp4`; let handle = null;
  if (window.showSaveFilePicker && !opt.memory) { try { handle = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Film MP4', accept: { 'video/mp4': ['.mp4'] } }] }); } catch (e) { if (e && e.name === 'AbortError') return null; handle = null; } }
  let MX; try { MX = await import('./vendor/mp4-muxer/mp4-muxer.mjs'); } catch (e) { console.error(e); toast('Le module d\'écriture du film n\'a pas pu être chargé'); return null; }
  if (game.state !== 'replay' || pro.exp) return null;
  const stream = handle ? await handle.createWritable() : null, target = stream ? new MX.FileSystemWritableFileStreamTarget(stream) : new MX.ArrayBufferTarget();
  const muxer = new MX.Muxer({ target, video: { codec: cfg.codec.startsWith('avc') ? 'avc' : 'vp9', width: W, height: H, frameRate: fps }, fastStart: stream ? false : 'in-memory' });
  let err = null; const enc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (e) => { err = e; } }); enc.configure(cfg);
  const X = pro.exp = { stop: false, now: 0, n: 0 }, pr = renderer.getPixelRatio(), max = Math.min(opt.sec || 90, rp.dur), btn = $('rp-4k'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); if (fx.composer) { fx.composer.setPixelRatio(1); fx.composer.setSize(W, H); }
  seekReplay(0, false); rp.paused = false; rp.speed = 1; X.now = last = performance.now();
  try {
    for (let i = 0; i < max * fps * 4 && !X.stop && !err && game.state === 'replay'; i++) {
      X.now += 1000 / fps; frame(X.now);
      const vf = new VideoFrame(renderer.domElement, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close(); X.n = i + 1;
      if (i % 3 === 0) btn.textContent = `Export ${Math.min(99, Math.round(rp.t / max * 100))} % · arrêter`;
      while (enc.encodeQueueSize > 3) await wait(4); await wait(0);
      if (rp.t >= max - 1.5 / fps) break;
    }
  } finally { renderer.setPixelRatio(pr); resize(); last = performance.now(); pro.exp = null; btn.textContent = 'Export 4K'; }
  try { await enc.flush(); enc.close(); muxer.finalize(); if (err) throw err;
    if (stream) { await stream.close(); toast(`Film écrit : ${X.n} images en ${W} × ${H}`); return { frames: X.n, w: W, h: H, codec: cfg.codec, file: true }; }
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    if (!opt.keep) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); toast(`Film prêt : ${X.n} images en ${W} × ${H}, ${(blob.size / 1e6).toFixed(1)} Mo`); }
    return { frames: X.n, w: W, h: H, codec: cfg.codec, bytes: blob.size, blob: opt.keep ? blob : null, head: new TextDecoder().decode(new Uint8Array(await blob.slice(4, 12).arrayBuffer())) };
  } catch (e) { console.error(e); try { if (stream) await stream.abort(); } catch { /* gone */ } toast(`L'export a échoué (${e.message || e})`); return null; }
}
$('rp-4k').addEventListener('click', () => { proExport(); });
