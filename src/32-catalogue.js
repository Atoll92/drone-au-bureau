/* ------------------------------------------------------------------ other cities, sold one by one (BRANCH niveaux-payants: nothing of this is on the public site)
   Marseille stays free. A city of the catalogue can be flown for a free trial of two minutes; then the flight pauses on a card that
   offers the city for good. Buying happens on a checkout page outside the game (CATALOGUE.achat); the buyer comes back with a key in
   the address (?cle=…), kept on the device. The key is checked by a small service (CATALOGUE.service, see tools/edge/worker.js), which
   alone can hand out the files of a paid city: this page never decides by itself that someone has paid.
   Nothing is switched on while `service` and `achat` are empty and no city is `pret`: the menu then only announces the cities to come.
   For trying the flow without a city to sell: ?demo-payant=1 treats « Marseille BB » as a paid city (trial, card, key box). */
const CATALOGUE = { service: '', achat: '', essai: 120, cle: 'tarpin-haut-cle',
  villes: [{ id: 'lyon', nom: 'Lyon', prix: '2,99 €', pret: false }, { id: 'paris', nom: 'Paris', prix: '3,99 €', pret: false }], pack: { nom: 'Pack France', prix: '6,99 €' } };
const cat = { cle: '', droits: new Set(), t: 0, ville: null, bloque: false, puce: null, carte: null, demo: /[?&]demo-payant=1/.test(location.search) };
if (cat.demo) CATALOGUE.villes.push({ id: 'bb', nom: 'Marseille BB (démonstration)', prix: '0,00 €', pret: true, demo: true });
function catVille(id) { return CATALOGUE.villes.find((v) => v.id === id && v.pret) || null; }
function catOuverte(id) { return !catVille(id) || cat.droits.has(id) || cat.droits.has('*'); }
async function catBoot() {                                                   // a key in the address is kept; the service says which cities it opens
  try { const q = new URLSearchParams(location.search), k = q.get('cle'); if (k && /^[\w.-]{16,400}$/.test(k)) { store.set(CATALOGUE.cle, k); q.delete('cle'); const s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } } catch { /* the address stays */ }
  cat.cle = store.get(CATALOGUE.cle) || ''; if (!cat.cle || !CATALOGUE.service) return;
  try { const r = await fetch(CATALOGUE.service + '/droits?cle=' + encodeURIComponent(cat.cle)); if (r.ok) { const j = await r.json(); cat.droits = new Set(j.villes || []); if (cat.ville && catOuverte(cat.ville.id)) catFermer(); } } catch (e) { console.warn('catalogue', e); }
}
/* where the files of a level come from: beside the page for the free ones; from the service, with the key (or as a trial), for a paid city */
function levelUrl(which, file) {
  const v = catVille(which.split('-')[0]); if (!v || v.demo || !CATALOGUE.service) return which === 'marseille' && file === 'city.pack' ? 'data/marseille.pack' : `levels/${which}/${file}`;
  return catOuverte(v.id) ? `${CATALOGUE.service}/niveau/${which}/${file}?cle=${encodeURIComponent(cat.cle)}` : `${CATALOGUE.service}/essai/${which}/${file}`;
}
function catOptions(sel, opt) {                                              // the cities of the catalogue in the list of levels
  const g = document.createElement('optgroup'); g.label = 'Autres villes';
  for (const v of CATALOGUE.villes) { const o = opt(v.id, v.pret ? `${v.nom} · ${catOuverte(v.id) ? 'débloquée' : 'essai gratuit de 2 minutes, puis ' + v.prix}` : `${v.nom} · bientôt`); o.disabled = !v.pret; if (!v.demo || cat.demo) g.append(o); }
  if (g.children.length) sel.append(g);
}
function catEntrer(id) {                                                     // called when a level has been entered
  const v = catVille(id); cat.ville = v && !catOuverte(id) ? v : null; cat.t = cat.ville ? Math.min(cat.t > 0 && cat.pour === id ? cat.t : CATALOGUE.essai, CATALOGUE.essai) : 0; cat.pour = id; cat.bloque = !!cat.ville && cat.t <= 0; catPuce();
}
function catPuce() {
  if (!cat.puce) { const p = cat.puce = document.createElement('p'); p.style.cssText = 'position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);z-index:30;margin:0;padding:6px 12px;border-radius:3px;background:rgba(11,14,18,.82);border:1px solid var(--line);color:var(--gate);font:13px var(--font-osd);pointer-events:none'; document.body.append(p); }
  cat.puce.hidden = !cat.ville; if (cat.ville) { const s = Math.max(0, Math.ceil(cat.t)); cat.puce.textContent = `Essai gratuit · ${cat.ville.nom} · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
}
function catCarte() {                                                        // the trial is over: what was flown, what the city costs, and the ways on
  const v = cat.ville; if (!v) return; catFermer(true);
  const c = cat.carte = document.createElement('section'); c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Fin de l\'essai gratuit');
  c.style.cssText = 'position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:20px;background:rgba(12,24,34,.9)';
  const b = document.createElement('div'); b.style.cssText = 'width:min(460px,100%);display:grid;gap:12px;color:var(--paper)'; c.append(b);
  const el = (tag, txt, css) => { const e = document.createElement(tag); e.textContent = txt; if (css) e.style.cssText = css; b.append(e); return e; };
  el('h2', `Vous venez de survoler ${v.nom}`, 'margin:0;font:800 clamp(30px,6vw,44px)/1 var(--font-display);text-transform:uppercase');
  el('p', `Débloquez toute la ville, ses courses et ses livraisons, pour de bon : ${v.prix}. Le ${CATALOGUE.pack.nom} (toutes les villes) : ${CATALOGUE.pack.prix}. Marseille reste gratuite.`, 'margin:0;color:var(--muted);line-height:1.45');
  const buy = el('a', `Débloquer ${v.nom} · ${v.prix}`, 'display:block;text-align:center;text-decoration:none;padding:14px;border-radius:4px;background:var(--gate);color:#1b0e02;font:800 20px var(--font-display);text-transform:uppercase');
  if (CATALOGUE.achat) { buy.href = CATALOGUE.achat + (CATALOGUE.achat.includes('?') ? '&' : '?') + 'ville=' + encodeURIComponent(v.id); buy.target = '_blank'; buy.rel = 'noopener'; } else { buy.textContent = 'La vente n\'est pas encore ouverte'; buy.style.opacity = '.55'; }
  const row = document.createElement('form'); row.style.cssText = 'display:flex;gap:8px'; b.append(row);
  const inp = document.createElement('input'); inp.placeholder = 'Déjà acheté ? Collez votre clé'; inp.setAttribute('aria-label', 'Clé d\'achat'); inp.autocomplete = 'off'; inp.style.cssText = 'flex:1;min-width:0;height:44px;padding:0 10px;border-radius:4px;border:1px solid var(--line);background:var(--ink-2);color:var(--paper);font:15px Barlow,sans-serif';
  const ok = document.createElement('button'); ok.type = 'submit'; ok.className = 'btn'; ok.textContent = 'Valider'; row.append(inp, ok);
  const msg = el('p', '', 'margin:0;min-height:1.3em;font-size:14px;color:var(--gate)'), back = el('button', 'Retour à Marseille', ''); back.type = 'button'; back.className = 'btn';
  for (const e of [inp]) e.addEventListener('keydown', (ev) => ev.stopPropagation());
  row.addEventListener('submit', async (ev) => { ev.preventDefault(); const k = inp.value.trim(); if (!/^[\w.-]{16,400}$/.test(k)) { msg.textContent = 'Cette clé n\'a pas la bonne forme.'; return; }
    if (v.demo) { cat.droits.add(v.id); msg.textContent = ''; catFermer(); catEntrer(v.id); return; }                                                    // the demonstration takes any well-formed key
    if (!CATALOGUE.service) { msg.textContent = 'La vérification des clés n\'est pas encore en service.'; return; }
    msg.textContent = 'Vérification…'; store.set(CATALOGUE.cle, k); await catBoot(); if (catOuverte(v.id)) { catFermer(); setLevel(v.id); } else msg.textContent = 'Cette clé n\'ouvre pas ' + v.nom + '.'; });
  back.addEventListener('click', () => { catFermer(); setLevel('global'); });
  document.body.append(c); inp.focus?.();
}
function catFermer(keep) { if (cat.carte) { cat.carte.remove(); cat.carte = null; } if (!keep) catPuce(); }
function updateCatalogue(dt) {                                               // the trial only runs in flight
  if (!cat.ville || cat.bloque) return; if (game.state === 'play') { cat.t -= dt; catPuce(); if (cat.t <= 0) { cat.bloque = true; openMenu('pause'); catCarte(); } }
}
catBoot();
