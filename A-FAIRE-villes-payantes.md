# À faire — villes payantes et suite commerciale (branche `niveaux-payants`)

Rien de ceci n'est sur le site public : la branche `main` reste **gratuite et Marseille seulement**. Cette branche rassemble la piste à suivre et un premier échafaudage. Les montants et le modèle viennent de l'audit produit du 1er décembre 2026 ; les chiffres de frais et de TVA qu'il cite n'ont pas été vérifiés et demandent l'avis d'un comptable.

## Le modèle visé
- Marseille (20 km²) : gratuite pour toujours, c'est elle qui fait connaître le jeu.
- Lyon 2,99 € · Paris 3,99 € · Pack France 6,99 € (pas 2,00 € : les frais fixes de paiement mangent les petits prix).
- Essai gratuit de deux minutes au-dessus de chaque ville payante, puis une carte d'achat ; pas de compte, une clé reçue par courriel.
- Plus tard : édition de bureau (Steam / itch.io), scènes sponsorisées (festivals, lieux), vitrines « du trottoir à l'intérieur » avec un scan.

## Ce qui est déjà écrit ici (échafaudage, jamais essayé avec une vraie vente)
- `src/32-catalogue.js` : catalogue des villes, essai chronométré, carte de fin d'essai, saisie d'une clé, `levelUrl()` qui fait venir `city.pack` du service quand la ville est payante. Tout est éteint tant que `CATALOGUE.service` et `CATALOGUE.achat` sont vides et qu'aucune ville n'est `pret`. `?demo-payant=1` traite Marseille BB comme une ville payante pour voir le parcours.
- `tools/edge/worker.js` : ébauche du service (vérification de clé HMAC, fichiers depuis un bucket R2 privé, dossier d'essai public). Non déployée, non testée.

## À faire, dans l'ordre
1. **Comptes à ouvrir par Arthur** : Cloudflare (R2 + Workers) ; un prestataire de paiement qui gère la TVA européenne à sa place (« merchant of record » : Lemon Squeezy, Paddle…) ; choisir un statut pour encaisser.
2. **Faire passer tous les fichiers d'un niveau par `levelUrl()`** : aujourd'hui seul `city.pack` y passe ; les pages de façades (`P.dir`), les cartes, sons, tramways, lampes et bus sont encore lus à côté de la page.
3. **Un paquet d'essai par ville** : un seul quartier, textures réduites. Sans cela l'essai livrerait la ville entière à qui sait lire les requêtes.
4. **Le webhook de paiement** : à la commande payée, émettre la clé (`v: ['lyon']` ou `['*']`) et l'envoyer par courriel ; page de retour `play.html?cle=…`.
5. **Les villes elles-mêmes** : le pipeline (`tools/pipeline/`) tourne sur des données nationales (LiDAR HD, BD TOPO, BD ORTHO, BAN, Panoramax, OSM), mais Lyon et Paris demandent : ponts sous lesquels on passe (indispensable sur la Seine, le Rhône et la Saône), toits haussmanniens procéduraux (zinc, mansardes, lucarnes), textures compressées KTX2 pour monter en finesse sans faire tomber l'onglet, et quelques pièces maîtresses (tour Eiffel, bateaux-mouches, métro aérien de Bir-Hakeim ; Fourvière, Confluence, Fête des Lumières).
6. **Hébergement** : sortir `levels/` de GitHub Pages vers un CDN avant toute vente (et avant un gros coup de projecteur sur Marseille).
7. **Conditions de vente, mentions légales, remboursement** : à rédiger avec un professionnel.
8. **Classement des quartiers et classements en ligne** (« guerre des quartiers ») : demande le même petit service (Worker + base clé-valeur) ; à faire avec lui.
9. **Passe « Pilote Pro »** (réglages radio, circuits illimités, export 4K) et partenariats avec des écoles de télépilotes : à étudier après les villes.

## Ce qui ne va PAS sur cette branche
Tout ce qui est jeu ou technique (circuits à partager, figures de style du drone, vent du mistral, export vidéo 9:16, arche du vallon des Auffes, commandes marseillaises des livraisons, chargement direct d'un quartier, boutons tactiles) se fait sur `main`.
