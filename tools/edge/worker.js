// À FAIRE — service des villes payantes (Cloudflare Worker + bucket R2 privé). ÉBAUCHE NON DÉPLOYÉE, NON TESTÉE.
// Rôle : vérifier une clé d'achat et servir les fichiers d'une ville payante ; servir sans clé le petit paquet d'essai.
// Liaisons attendues (wrangler.toml) : NIVEAUX = bucket R2 privé ; SECRET = secret HMAC ; ORIGINE = adresse du site du jeu (CORS).
// Clé = base64url(JSON { v: ['lyon'] | ['*'], t: date d'émission }) + '.' + HMAC-SHA256(base64url) en hexadécimal.
const b64 = (s) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
async function droits(cle, env) {
  const [corps, sig] = String(cle || '').split('.'); if (!corps || !sig) return null;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(corps)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (mac.length !== sig.length) return null; let d = 0; for (let i = 0; i < mac.length; i++) d |= mac.charCodeAt(i) ^ sig.charCodeAt(i); if (d) return null;      // comparaison à temps constant
  try { return JSON.parse(b64(corps)).v || []; } catch { return null; }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), cors = { 'Access-Control-Allow-Origin': env.ORIGINE || '*', 'Vary': 'Origin' }, part = u.pathname.split('/').filter(Boolean);
    if (part[0] === 'droits') { const v = await droits(u.searchParams.get('cle'), env); return Response.json({ villes: v || [] }, { headers: cors }); }
    if (part[0] === 'essai' || part[0] === 'niveau') {                       // /essai/<niveau>/<fichier> : sans clé, dossier essai/ du bucket ; /niveau/<niveau>/<fichier> : avec clé
      const niveau = part[1] || '', fichier = part.slice(2).join('/'), ville = niveau.split('-')[0]; if (!/^[a-z0-9-]+$/.test(niveau) || !/^[\w./-]+$/.test(fichier) || fichier.includes('..')) return new Response('adresse refusée', { status: 400, headers: cors });
      if (part[0] === 'niveau') { const v = await droits(u.searchParams.get('cle'), env); if (!v || !(v.includes(ville) || v.includes('*'))) return new Response('clé refusée', { status: 403, headers: cors }); }
      const o = await env.NIVEAUX.get(`${part[0] === 'essai' ? 'essai' : 'villes'}/${niveau}/${fichier}`); if (!o) return new Response('introuvable', { status: 404, headers: cors });
      return new Response(o.body, { headers: { ...cors, 'Content-Length': String(o.size), 'Cache-Control': part[0] === 'essai' ? 'public, max-age=86400' : 'private, max-age=3600' } });
    }
    // À FAIRE : /webhook — à la commande payée chez le prestataire de paiement, émettre la clé et l'envoyer par courriel (dépend du prestataire choisi, non écrit).
    return new Response('Tarpin Haut — service des niveaux', { headers: cors });
  },
};
