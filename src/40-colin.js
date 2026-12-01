/* ------------------------------------------------------------------ buildings dressed after the photographs of Matthieu Colin
   Two buildings of Marseille global that the packs hold as plain extruded outlines, found there by their number (see CLAUDE.md), get what
   his pictures show and an outline cannot say:
   - the FRAC (Kengo Kuma, boulevard de Dunkerque): its tower at the tip of the block and its main body along rue Vincent-Leblanc (both
     checked on a satellite view: the tower's panels show round its roof, the main body has the planted terrace): a skin of white glass panels set in a chequer a hand's breadth off the
     walls, each tilted its own way, from above the ground floor to past the roof line, lit a cold white at night;
   - the roof of the Cité radieuse: the parapet, the tall board-marked block of the lifts, the two flared ventilation stacks, the glazed box
     on stilts and its paddling pool in turquoise mosaic, the vault of the gymnasium, the wall of the open-air stage. Their places along the
     roof were read on a satellite view (looked at, not copied): from the north end, the stage wall, the gymnasium some 45 m in, the lifts and
     the stacks near the middle, the box on stilts some 20 m south of the middle and the pool south of it.
   A building is dressed only if the pack's record still has the height expected of it. */
const COLIN = { global: { frac: [[28477, 24, 38], [24746, 10, 20]] }, 'global-s3': { radieuse: 1558 }, 'global-n1': { tower: true, marseillaise: [32, 115, 140] } };
function colinExtras(D, G, S, Bs, segs) {
  const C = COLIN[D.head.id]; if (!C) return;
  for (const [i, h0, h1] of C.frac || []) { const b = Bs[i], h = b ? (b.eave - b.base) * S : 0; if (h > h0 && h < h1) colinFrac(G, S, b); }
  if (C.tower) {                                                                                                         // the CMA CGM tower in its own district: the tallest building there, the glass bodies set round its outline
    let best = null; for (const b of Bs) { const h = (b.eave - b.base) * S; if (h > 125 && (!best || h > (best.eave - best.base) * S)) best = b; }
    if (best) { const R = best.rings[0]; let len = 0, th = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > len) { len = d; th = Math.atan2(q[1] - p[1], q[0] - p[0]); } }
      const ca = Math.cos(th), sa = Math.sin(th); for (const p of R) { const u = p[0] * ca + p[1] * sa, v = -p[0] * sa + p[1] * ca; x0 = Math.min(x0, u); x1 = Math.max(x1, u); z0 = Math.min(z0, v); z1 = Math.max(z1, v); }
      const um = (x0 + x1) / 2, vm = (z0 + z1) / 2, hl = (x1 - x0) / 2 * S, hw = (z1 - z0) / 2 * S, g = towerModel((best.eave - best.base) * S + 1.5, 0.985);      // the model: 36 m over its two bodies (X, set along the long side, as seen from the sea), 30 m deep (Z)
      g.scale.set(Math.max(1, hl * 2.2 / 36) / S, 1 / S, Math.max(1, hw * 2.2 / 30) / S); g.position.set(um * ca - vm * sa, best.base, um * sa + vm * ca); g.rotation.y = -th; G.add(g); farTower.real = true; if (farTower.g) farTower.g.visible = false; } }
  if (C.radieuse !== undefined) { const b = Bs[C.radieuse]; if (b && (b.eave - b.base) * S > 48) colinRadieuse(G, S, b, segs); }
  if (C.marseillaise) { const [i, h0, h1] = C.marseillaise, b = Bs[i], h = b ? (b.eave - b.base) * S : 0; if (h > h0 && h < h1) colinMarseillaise(G, S, b); }
}
function colinInside(R, x, z) { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; }
function colinFrac(G, S, b) {
  const back = new THREE.MeshStandardMaterial({ color: 0xc9ced3, roughness: 0.55, metalness: 0.15 });
  const R = b.rings[0], n = R.length, pw = 1.0 / S, ph = 1.4 / S, y0 = b.base + 3.8 / S, rows = Math.ceil((b.eave - y0 + 1.5 / S) / ph), M = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new V3(pw * 0.94, ph * 0.94, 0.05 / S), p3 = new V3();
  for (let i = 0; i < n; i++) {
    const a = R[i], c = R[(i + 1) % n], dx = c[0] - a[0], dz = c[1] - a[1], len = Math.hypot(dx, dz); if (len < pw * 1.5) continue;
    const ux = dx / len, uz = dz / len; let nx = uz, nz = -ux; if (colinInside(R, (a[0] + c[0]) / 2 + nx * 0.6 / S, (a[1] + c[1]) / 2 + nz * 0.6 / S)) { nx = -nx; nz = -nz; }          // the side of the wall that looks out
    const cols = Math.floor(len / pw), yaw = Math.atan2(nx, nz);
    { const hW = b.eave - b.base, wall = new THREE.Mesh(new THREE.PlaneGeometry(len, hW), back); wall.position.set((a[0] + c[0]) / 2 + nx * 0.12 / S, b.base + hW / 2, (a[1] + c[1]) / 2 + nz * 0.12 / S); wall.rotation.y = yaw; wall.receiveShadow = true; G.add(wall); }      // the wall behind the panels: pale and plain, in place of the photo of an ordinary front
    for (let k = 0; k < cols; k++) for (let j = 0; j < rows; j++) { if ((k + j + i) % 2) continue; const t = (k + 0.5) * len / cols;
      p3.set(a[0] + ux * t + nx * 0.42 / S, y0 + (j + 0.5) * ph, a[1] + uz * t + nz * 0.42 / S); e.set(((k * 7 + j * 3) % 3 - 1) * 0.15, yaw + (((k * 5 + j) % 4) - 1.5) * 0.1, 0, 'YXZ'); q.setFromEuler(e); m4.compose(p3, q, sc); M.push(m4.clone()); }
  }
  const mat = new THREE.MeshStandardMaterial({ color: 0xf1f4f6, roughness: 0.2, metalness: 0.08, envMapIntensity: 1.1, emissive: 0xcfe0ff, emissiveIntensity: 0 }), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, M.length);
  M.forEach((m, k) => im.setMatrixAt(k, m)); im.castShadow = true; im.userData.noAO = true; G.add(im); amb.night.push({ mat, key: 'emissiveIntensity', day: 0, night: 0.6 });
}
function colinRadieuse(G, S, b, segs) {
  // the frame of the roof: along the longest side of the outline, centred on its extent (the corners are not spread evenly: their mean is not the middle)
  const R = b.rings[0]; let best = 0, th = 0; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > best) { best = d; th = Math.atan2(q[1] - p[1], q[0] - p[0]); } }
  if (Math.sin(th) > 0) th += Math.PI;                                                                                  // +X of the roof: along the building, towards the north
  const ca = Math.cos(th), sa = Math.sin(th); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of R) { const u = p[0] * ca + p[1] * sa, v = -p[0] * sa + p[1] * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, cx = um * ca - vm * sa, cz = um * sa + vm * ca, L = (u1 - u0) / 2 * S, W = (v1 - v0) / 2 * S;       // the middle of the roof (game units), half length and half width (metres)
  const g = new THREE.Group(), std = (c, r = 0.9, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), conc = std(0xbfb3a1), dark = std(0x23272b, 0.3, 0.4), frame = std(0x7a3b22, 0.7), pool = std(0x0d8a8c, 0.25, 0.1);
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const solid = (x, z, y1, r) => { const wx = cx + (x * ca - z * sa) / S, wz = cz + (x * sa + z * ca) / S; segs.push([wx, wz, wx, wz, b.eave, b.eave + y1 / S, r / S]); };
  box(L * 2, 1.6, 0.3, 0, 0, W - 0.15, conc); box(L * 2, 1.6, 0.3, 0, 0, -W + 0.15, conc); box(0.3, 1.6, W * 2, L - 0.15, 0, 0, conc); box(0.3, 1.6, W * 2, -L + 0.15, 0, 0, conc);          // the parapet
  box(8.5, 12, 8, -3, 0, -1.5, conc); box(0.12, 5, 0.12, -3, 12, -1.5, dark); solid(-3, -1.5, 12, 5.6);                                                                                       // the block of the lifts, its mast
  const prof = [[1.5, 0], [1.45, 3], [1.7, 6.5], [2.5, 9.2], [2.75, 9.6], [2.45, 9.6]].map(([r, y]) => new THREE.Vector2(r, y));
  for (const [x, z] of [[6, -4.5], [-12, 4]]) { const o = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), conc); o.position.set(x, 0, z); o.scale.set(1, 1, 0.72); o.castShadow = true; g.add(o); solid(x, z, 9.6, 2.4); }      // the ventilation stacks
  { const x = -21, z = -1.5; for (const px of [-6, 0, 6]) for (const pz of [-3, 3]) box(0.35, 3.2, 0.35, x + px, 0, z + pz, conc); box(15, 0.4, 8.5, x, 3.2, z, conc); box(15, 0.5, 8.5, x, 6.9, z, conc);                      // the box on stilts: slabs, glass, frames
    box(14.6, 3.3, 8.1, x, 3.6, z, dark); for (let k = 0; k <= 10; k++) box(0.12, 3.3, 8.3, x - 7.3 + k * 1.46, 3.6, z, frame); box(14.8, 0.12, 8.3, x, 5.2, z, frame); solid(x, z, 7.4, 6.5);
    box(12.4, 0.35, 8.6, x - 15, 0, 1, conc); box(11.6, 0.06, 7.8, x - 15, 0.35, 1, pool); }                                                                                              // the paddling pool
  { const o = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 22, 18, 1, false, 0, Math.PI), conc); o.rotation.z = Math.PI / 2; o.rotation.y = Math.PI / 2; o.position.set(L - 45, 0, 0); o.scale.set(1, 1, 0.95); o.castShadow = true; g.add(o); box(22, 2.2, 10.4, L - 45, 0, 0, conc); solid(L - 45, 0, 5.2, 7); }      // the gymnasium: a vault like a hull turned over
  box(0.4, 5.5, 13, L - 9, 0, 0, conc); box(5, 0.7, 9, L - 13, 0, 0, conc);                                                                                                               // the stage and its wall
  g.scale.setScalar(1 / S); g.position.set(cx, b.eave, cz); g.rotation.y = -th; G.add(g);
}

/* ------------------------------------------------------------------ La Marseillaise (Jean Nouvel, quai d'Arenc), 2 December 2026
   The pack holds it as a plain block of 127 m. What the street panoramas of Panoramax (June 2025) and Street View (October 2024, looked at,
   nothing copied) show: glass behind a lattice of thin concrete sunshades, a fin every bay and a shelf every floor, painted in some
   thirty shades of the city: the blues of the sky, mostly on the east front where a deep blue patch runs across the middle; the white
   of the clouds on the south front and at every edge; the reds of the roof tiles low on the fronts and in a block of squares half-way
   up the north one. Half-way up the south front two floors are set back behind planting. Above the roof the lattice goes on, empty,
   white against the sky, round a terrace with trees. Here: on each wall of the block a skin of glass and floor edges, the fins a metre in
   front of it on a second skin cut out by its alpha, the open crown in thin white bars, a few trees. The west front, towards the sea,
   was not seen in any picture: it is given blues and whites like the east one, paler. No collisions for the crown. */
function colinMarseillaise(G, S, b) {
  const R = b.rings[0], n = R.length, u = 1 / S, hW = b.eave - b.base, hM = hW * S, FL = 31, fh = hM / FL, BAY = 1.35, ppm = 8;
  const rnd = (k) => { const v = Math.sin(k * 12.9898 + 4.1414) * 43758.5453; return v - Math.floor(v); };
  const BLUE = ['#1f58b8', '#2a6fd0', '#3f86dc', '#6aa3e6', '#93bdec', '#b9d4f1'], WHITE = ['#f4f3ee', '#ecebe5', '#fafaf7', '#e4e6e6'], RED = ['#b9472f', '#c95a3c', '#d9764f', '#e39a72', '#a63d2c'];
  const pick = (A, r) => A[Math.min(A.length - 1, Math.floor(r * A.length))];
  // the colour of the fin of a cell: side 0 south, 1 east, 2 north, 3 west; x across the front (0..1, as seen from outside, left to right), v up it
  const fin = (side, x, v, r, r2) => {
    const edge = Math.min(x, 1 - x) < 0.07 || v > 0.94, low = Math.max(0, 0.34 - v) / 0.34;
    if (side === 0) return r < low * 0.5 ? pick(RED, r2) : r < 0.2 + 0.25 * (1 - v) ? pick(BLUE.slice(3), r2) : pick(WHITE, r2);
    if (side === 2) { if (x > 0.5 && x < 0.95 && v > 0.36 && v < 0.56) return r < 0.6 ? pick(RED, r2) : pick(WHITE, r2); return edge ? pick(WHITE, r2) : r < low * 0.35 ? pick(RED, r2) : r < 0.75 ? pick(BLUE, 0.25 + r2 * 0.75) : pick(WHITE, r2); }
    const d = Math.hypot((x - 0.56) * 1.5 - (v - 0.5) * 0.45, (v - 0.5) * 1.1), deep = Math.max(0, 1 - d / 0.42), pale = side === 3 ? 0.35 : 0;      // the deep patch leans across the middle
    if (edge) return pick(WHITE, r2); if (x < 0.3 && v < 0.2 && r < 0.5) return pick(RED, r2);
    return r < 0.18 + pale ? pick(WHITE, r2) : pick(BLUE, Math.min(0.999, Math.max(0, 1 - deep - pale * 0.5) * 0.8 + r2 * 0.2));
  };
  const bars = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p3 = new V3(), sc = new V3();
  const bar = (x, y, z, sx, sy, sz, yaw, roll) => { p3.set(x, y, z); e.set(0, yaw, roll || 0, 'YXZ'); q.setFromEuler(e); sc.set(sx, sy, sz); m4.compose(p3, q, sc); bars.push(m4.clone()); };
  let cx = 0, cz = 0; for (const p of R) { cx += p[0] / n; cz += p[1] / n; }
  for (let i = 0; i < n; i++) {
    const a = R[i], c = R[(i + 1) % n], dx = c[0] - a[0], dz = c[1] - a[1], len = Math.hypot(dx, dz), lenM = len * S; if (lenM < 6) continue;
    const ux = dx / len, uz = dz / len; let nx = uz, nz = -ux; if (colinInside(R, (a[0] + c[0]) / 2 + nx * 0.6 * u, (a[1] + c[1]) / 2 + nz * 0.6 * u)) { nx = -nx; nz = -nz; }
    const yaw = Math.atan2(nx, nz), side = Math.abs(nz) > Math.abs(nx) ? (nz > 0 ? 0 : 2) : (nx > 0 ? 1 : 3);      // the canvas of a front is read from outside: its left is the viewer's left
    const W = Math.round(lenM * ppm), H = Math.round(hM * ppm), ga = newCanvas(W, H), g = ga.getContext('2d'), la = newCanvas(W, H), l = la.getContext('2d'), em = newCanvas(W, H), y = em.getContext('2d'), cols = Math.round(lenM / BAY), bw = W / cols, rh = H / FL;
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, side === 2 ? '#4d6a84' : '#6d8fad'); gr.addColorStop(1, side === 2 ? '#22303d' : '#2c3d4d'); g.fillStyle = gr; g.fillRect(0, 0, W, H); y.fillStyle = '#000'; y.fillRect(0, 0, W, H);
    for (let f = 0; f < FL; f++) { const v = (f + 0.5) / FL, y0 = H - (f + 1) * rh, back = side === 0 && f >= 12 && f <= 13;           // row f from the ground; the two floors set back on the south front
      for (let k = 0; k < cols; k++) { const x = (k + 0.5) / cols, id = i * 7919 + f * 131 + k, r = rnd(id), r2 = rnd(id + 0.37), x0 = k * bw;
        if (back) { g.fillStyle = r < 0.45 ? '#2f4a2c' : '#141b20'; g.fillRect(x0, y0, bw + 1, rh); continue; }
        if (r2 < 0.22) { g.fillStyle = 'rgba(226,230,228,0.55)'; g.fillRect(x0 + 1, y0 + rh * 0.12, bw - 1, rh * (0.25 + r * 0.5)); }                // a blind half down
        if (rnd(id + 0.71) < 0.4) { y.fillStyle = `rgba(255,${226 + Math.floor(r * 24)},${180 + Math.floor(r2 * 50)},${0.4 + r * 0.6})`; y.fillRect(x0 + 1, y0 + rh * 0.16, bw - 1, rh * 0.72); }
        l.fillStyle = fin(side, x, v, r, r2); l.fillRect(x0, y0, Math.max(2, bw * 0.34), rh); if (r < 0.3) l.fillRect(x0, y0 + rh * (0.3 + r2 * 0.4), bw, Math.max(1, rh * 0.06)); }       // the fin of the bay, and now and then a shelf across it
      g.fillStyle = '#e9e8e2'; g.fillRect(0, y0 + rh - Math.max(2, rh * 0.11), W, Math.max(2, rh * 0.11)); if (!back) { l.fillStyle = side === 2 ? '#dfe2e2' : '#f4f3ee'; l.fillRect(0, y0 + rh - Math.max(2, rh * 0.09), W, Math.max(2, rh * 0.09)); } }
    const glass = new THREE.MeshStandardMaterial({ map: toTex(ga, true, false), roughness: 0.25, metalness: 0.45, envMapIntensity: 1.1, emissive: 0xffffff, emissiveMap: toTex(em, true, false), emissiveIntensity: 0 }); amb.night.push({ mat: glass, key: 'emissiveIntensity', day: 0, night: 0.9 });
    const lat = new THREE.MeshStandardMaterial({ map: toTex(la, true, false), roughness: 0.8, alphaTest: 0.4, side: THREE.DoubleSide });
    const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2;
    for (const [mat, off, grow] of [[glass, 0.25, 0], [lat, 1.1, 1.1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(len + grow * 2 * u, hW), mat); m.position.set(mx + nx * off * u, b.base + hW / 2, mz + nz * off * u); m.rotation.y = yaw; m.receiveShadow = true; G.add(m); }
    // the crown: the lattice goes on above the roof, three storeys of posts, rails and braces with nothing behind
    const CH = 2.6 * fh, t = 0.22 * u, posts = Math.round(lenM / (BAY * 2));
    for (let k = 0; k <= posts; k++) { const s = k / posts, px = a[0] + dx * s + nx * 1.1 * u, pz = a[1] + dz * s + nz * 1.1 * u, hh = CH * (0.72 + 0.28 * rnd(i * 53 + k));        // an uneven top edge, as if left unfinished
      bar(px, b.eave + hh * u / 2, pz, t, hh * u, t, yaw); if (k < posts && k % 2 === (i % 2)) { const L2 = Math.hypot(lenM / posts, fh); bar(px + dx / posts / 2, b.eave + (fh * 1.5) * u, pz + dz / posts / 2, L2 * u, t * 0.8, t * 0.8, Math.atan2(-uz, ux), (k % 4 < 2 ? 1 : -1) * Math.atan2(fh, lenM / posts)); } }
    for (let j = 1; j <= 2; j++) bar(mx + nx * 1.1 * u, b.eave + j * fh * u, mz + nz * 1.1 * u, len + 2.2 * u, t, t, Math.atan2(-uz, ux));
  }
  const white = new THREE.MeshStandardMaterial({ color: 0xf3f2ec, roughness: 0.7 }), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), white, bars.length); bars.forEach((m, k) => im.setMatrixAt(k, m)); im.castShadow = true; im.userData.noAO = true; G.add(im);
  const leaf = new THREE.MeshStandardMaterial({ color: 0x3d6a38, roughness: 0.95 }), tg = new THREE.IcosahedronGeometry(1, 1);        // the trees of the terrace, between the bars
  for (let k = 0; k < 9; k++) { const p = R[k % n], s = 0.25 + 0.5 * rnd(k + 90), r = (1.6 + 1.4 * rnd(k + 40)) * u, m = new THREE.Mesh(tg, leaf); m.position.set(cx + (p[0] - cx) * s, b.eave + r * 1.3 + 0.8 * u, cz + (p[1] - cz) * s); m.scale.set(r, r * 1.25, r); m.castShadow = true; G.add(m); }
}
