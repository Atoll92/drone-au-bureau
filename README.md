# Drone au bureau

Jeu d'arcade jouable dans le navigateur : un drone, un petit avion ou une voiture radiocommandée à piloter dans des lieux réels.

- **Bureau** : niveau de test construit à la main.
- **Marseille, rue d'Italie** : le quartier reconstruit depuis les données ouvertes de l'IGN (LiDAR HD à 50 cm, photo aérienne à 20 cm, BD TOPO), à l'échelle 1:4.
- **Le Carton** : le bureau scanné au téléphone (cuisine, couloir, début de l'open space), en Gaussian splats au format SPZ, rangé dans `levels/` et listé dans `levels/index.json`.
- **Marseille BB** : 2,4 km de côté autour du bureau, du Vieux-Port à la gare Saint-Charles, des Réformés à la Major, de la Plaine à Castellane et à Notre-Dame de la Garde, 24 600 immeubles, à l'échelle 1:4. Les données (`levels/bb/city.pack`, 27 Mo) sont chargées à la demande. Relief et toits d'après le LiDAR HD de l'IGN (maille de 1,5 m), voirie, passages piétons, tram, arbres et bassin du port d'après OpenStreetMap et le LiDAR ; bateaux du Vieux-Port le long des pontons d'OpenStreetMap, monuments modélisés à la main et placés d'après OpenStreetMap et le LiDAR (`src/13-monuments.js`) : Notre-Dame de la Garde, l'Ombrière, les Réformés et leurs deux flèches, la Porte d'Aix (on passe dessous), la fontaine Cantini de la place Castellane, la Major, le Monument des Mobiles, les marches de l'escalier de Saint-Charles ; façades photo Panoramax chargées par quartier (`levels/bb/l*.webp` puis `f*.webp` près du drone) ; nom de rue et numéro sous l'engin (noms BD TOPO/OpenStreetMap, numéros de la Base Adresse Nationale), option « Adresse » du menu.
- **Le Carton → Marseille** : le bureau scanné posé à sa place au deuxième étage du 18 rue d'Italie, dans le quartier reconstruit à l'échelle 1:1. On sort par la fenêtre à barreaux du couloir, côté cour, par-dessus le toit jusqu'à la rue, retour par la même fenêtre. Le niveau découpe `levels/le-carton.spz` au chargement.
- **Façades photo** : cours Lieutaud, autour de la préfecture et dans quelques rues voisines, 2,4 km de murs portent les vraies façades, projetées depuis les panoramas de rue [Panoramax](https://panoramax.fr) (instance IGN, Licence Ouverte 2.0 : Région Sud – Immergis, Ville de Marseille, Geovelo). Les pages de textures sont dans `levels/marseille/`. Les rues sans photo libre gardent des façades dessinées.
- **Voirie et arbres** : chaussées, trottoirs, bordures, passages piétons, rails du tram et arbres sont placés d'après [OpenStreetMap](https://www.openstreetmap.org/copyright) (© les contributeurs d'OpenStreetMap, ODbL) ; les toits de tuiles reçoivent un grain de tuiles canal.

Tout tient dans `index.html` ; three.js et le moteur de splats Spark sont chargés depuis jsDelivr. Pour ajouter un niveau, déposer un fichier `.spz` dans `levels/` et l'ajouter à `levels/index.json`.

Données cartographiques : © IGN, Licence Ouverte Etalab 2.0.
