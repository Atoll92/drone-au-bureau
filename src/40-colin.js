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
const COLIN = { global: { frac: [[28477, 24, 38], [24746, 10, 20]] }, 'global-s3': { radieuse: 1558 }, 'global-n1': { tower: true } };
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
