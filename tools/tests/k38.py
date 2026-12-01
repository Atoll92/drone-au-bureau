# « Pilote Pro » (src/38-pro.js): hidden without ?pro=1; with it, the panel, the rates, a radio read through a preset and through the
# hand assignment (a made-up joystick stands for the radio), and the acro mode flown by hand-stepped physics in the level « marseille ».
import json
async def J(js): return json.loads(await page.evaluate("JSON.stringify(" + js + ")"))
await page.evaluate("localStorage.clear()"); await page.goto('http://game.test/index.html'); await page.wait_for_timeout(3000)
print('without ?pro=1', await J("({ on: __game.pro.on, panel: !document.getElementById('pro').hidden, acroButton: !document.getElementById('mode-acro').hidden, acroRefused: (__game.setMode('acro'), __game.settings.mode) })"))
await page.goto('http://game.test/index.html?pro=1'); await page.wait_for_timeout(3000)
print('with ?pro=1', await J("({ on: __game.pro.on, panel: !document.getElementById('pro').hidden, acroButton: !document.getElementById('mode-acro').hidden, rows: document.querySelectorAll('#pro-body .pro-row').length })"))
print('rates', await J("({ bfFull: __game.proRate(1, [70, 670, 0]), bfHalf: __game.proRate(0.5, [70, 670, 0]), bfHalfLeft: __game.proRate(-0.5, [70, 670, 0]), expoHalf: +__game.proRate(0.5, [200, 800, 0.5]).toFixed(1), centreSlope: +(__game.proRate(0.01, [200, 800, 0.5]) / 0.01).toFixed(0) })"))
# a made-up radio: 8 axes, not the standard layout
await page.evaluate("window.FAKE = { id: 'Radio de test (Vendor: 1209 Product: 4f54)', connected: true, mapping: '', axes: [0, 0, -1, 0, 0, 0, 0, 0], buttons: Array.from({ length: 8 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [FAKE];")
print('preset AETR', await J("""(() => { const G = __game; G.pro.cfg.radio = 'aetr'; G.setCraft('quad'); G.setMode('acro'); FAKE.axes = [0.5, 0.8, -1, -0.25, 0, 0, 0, 0]; G.readInput(1 / 60); const a = { roll: G.input.roll, pitch: G.input.pitch, yaw: G.input.yaw, thr: G.pro.thr, radio: G.pro.radio };
  FAKE.axes = [0, 0, 0.2, 0, 0, 0, 0, 0]; G.readInput(1 / 60); a.thr60 = G.pro.thr; return a; })()"""))
# the assignment by hand, on a radio wired otherwise: gas on axis 3 (upside down), yaw on 0 (right = -1), pitch on 4, roll on 1
await page.evaluate("window.requestAnimationFrame = () => 0; FAKE.axes = [0, 0, 0, 1, 0, 0, 0, 0]; __game.pro.cfg.radio = 'pad'; __game.pro.cfg.map = null; __game.openMenu('menu'); document.getElementById('pro').open = true; __game.proWizard()")
for axis, target in [(3, -1), (0, -1), (4, 0.9), (1, 1)]:
    await page.wait_for_timeout(300); await page.evaluate("FAKE.axes[%d] = %s" % (axis, target)); await page.wait_for_timeout(900)
    if axis != 3: await page.evaluate("FAKE.axes[%d] = 0" % axis)
    await page.wait_for_timeout(1500)
print('assigned', await J("({ radio: __game.pro.cfg.radio, map: __game.pro.cfg.map, wizardOver: !__game.pro.wiz, kept: !!JSON.parse(localStorage.getItem('drone-bureau-pro-reglages')).map })"))
print('read back', await J("(() => { const G = __game; FAKE.axes = [-0.5, 1, 0, 0, 0.45, 0, 0, 0]; const r = G.proRadio(FAKE); return { thr_mid: +r.thr.toFixed(2), yawRight: +r.yaw.toFixed(2), pitchFwd: +r.pitch.toFixed(2), rollRight: +r.roll.toFixed(2), live: (document.getElementById('pro').open = true, 0) }; })()"))
await page.wait_for_timeout(400); print('live line', (await page.evaluate("document.querySelector('.pro-live').textContent"))[:230])
await page.set_viewport_size({'width': 560, 'height': 1500}); await page.evaluate("document.getElementById('pro').scrollIntoView({ block: 'start' })"); await page.wait_for_timeout(300); await page.screenshot(path='/home/claude/test/k38-panel.png'); await page.set_viewport_size({'width': 1280, 'height': 720})
# acro in the open air
await page.evaluate("__game.setLevel('marseille')")
for n in range(60):
    await page.wait_for_timeout(2000)
    if await page.evaluate("!!(__game.world.city && __game.city.col && __game.world.cityId === 'marseille') && !__game.depart.busy"): break
print('acro', await J("""(() => { const G = __game, d = G.drone, C = G.pro.cfg; G.setAmbiance('jour'); G.pro.cfg.radio = 'aetr'; G.setPlay('libre'); G.setCraft('quad'); G.setMode('acro'); G.startGame(); window.requestAnimationFrame = () => 0;
  const step = (sec, axes) => { FAKE.axes = axes; for (let i = 0; i < sec * 120; i++) { G.readInput(1 / 120); G.updateDrone(1 / 120); } }, hover = 2 / C.twr - 1, up = () => +new d.pos.constructor(0, 1, 0).applyQuaternion(d.quat).y.toFixed(3);
  d.pos.y += 40; d.vel.set(0, 0, 0); d.state = 'fly'; d.landed = false; d.grounded = false; d.quat.set(0, 0, 0, 1); d.pr = d.rr = d.yawRate = 0; d.thrust = 9.81;
  step(1, [0, 0, hover, 0, 0, 0, 0, 0]); const out = { mode: G.settings.mode, hoverVy: +d.vel.y.toFixed(2), upAtHover: up() };
  step(0.2, [1, 0, hover, 0, 0, 0, 0, 0]); out.rollRate_dps = Math.round(-d.rr * 180 / Math.PI); step(0.07, [1, 0, hover, 0, 0, 0, 0, 0]); out.upAfterQuarterSecondOfFullRoll = up();     // 670 deg/s: past upside down after 0.27 s
  step(1, [0, 0, hover, 0, 0, 0, 0, 0]); out.rateAfterRelease = Math.round(Math.abs(d.rr) * 180 / Math.PI); out.upKeptAfterRelease = up(); out.selfLevelled = up() > 0.99;
  d.quat.set(0, 0, 0, 1); d.vel.set(0, 0, 0); step(0.5, [0, 0, 1, 0, 0, 0, 0, 0]); out.fullGasClimb = +d.vel.y.toFixed(1); step(0.5, [0, 0, -1, 0, 0, 0, 0, 0]); out.thrustAtZeroGas = +d.thrust.toFixed(2);
  out.tiltDeg = +(2 * Math.acos(G.pro.tiltQ.w) * 180 / Math.PI).toFixed(1); return out; })()"""))
print('LOGS', [l[:300] for l in logs if 'ERR_FAILED' not in l and 'ReadPixels' not in l][:8])
