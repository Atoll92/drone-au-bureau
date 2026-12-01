# Tarpin Haut — handoff for a new session

Browser game: fly a drone (or a small plane, or an electric scooter) over a 1:4 reconstruction of Marseille built from open data. Owner: Arthur (French; writes French and English; the game's interface is in French). The repo is still named `drone-au-bureau` (the game's first name); the public site is GitHub Pages.

- Landing page: `index.html` (assets in `landing/`). Game: `play.html`, **a build product** of `src/` — never edit it by hand.
- Live: https://atoll92.github.io/drone-au-bureau/ (branch `gh-pages`, kept identical to `main`).

## Build, test, publish
- Build: `python3 build.py --release --out play.html` (concatenates `src/*.js` in the order listed in `build.py`, plus `src/style.css` and `src/body.html`). Without `--release` the build keeps `window.__game`, which the tests need. `--inline` embeds `data/marseille.pack` for a single-file copy.
- All modules share ONE scope: a new module must prefix its top-level names (a clash breaks the build). Syntax check: extract the `<script type="module">` and run `node --check`.
- Tests: `tools/tests/run.py <script.py>` (Playwright + headless Chrome with a software renderer; serves the source folder as `http://game.test/`; the harness has to be set up again in a new workspace). `kerr.py` = startup check; `k18.py` = links, loading screen, street search, photo; `k20`–`k26` = trams, boats, lamps, buses, traffic, trial flow (branch), clip; `k27` = touch buttons with emulated touch (office, then the level `marseille`); `k28` = a circuit of one's own and its link (level `marseille`; gate crossings are played by hand, the city draws at a frame every few seconds in the harness); `k29` = the drone's freestyle, each figure staged by hand; `k30` = the wind that pushes (physics stepped by hand); `k31` = dishes and words of the deliveries; `k32` = a drone set down on the Ferry Boat rides with it (Marseille global, about 3 minutes, nothing drawn); `k33` = one's own quarter and its tallies; `k34` = the viaduct of the Vallon des Auffes (Marseille global by the link `?lieu=vallon-des-auffes`, 5 minutes to load; `MODE=shots` for pictures, two or three views per run). One level per browser run; runs longer than ~9 minutes die.
- Publish: commit on `main`, then `git push origin main` and `git push origin main:gh-pages`. Push every increment.

## Standing rules from the owner
- « Le but est un réalisme maximum. » Prefer existing online 3D models (clear licence, credited) over hand-built ones when possible.
- Keep the level « Marseille BB » (`bb`) as it is: it is the backup. New things go in « Marseille global » (`global`, seven districts).
- `main` is free and Marseille only. Everything about paid cities, pricing and future levels lives on the branch `niveaux-payants` as to-do material (`A-FAIRE-villes-payantes.md`); gameplay and technical work goes on `main`.
- Four commercial music tracks are in the repo (JuL, Fonky Family, Mad Rey, Casual Gabberz). Whether they stay is the owner's decision before any promotion; do not remove them unasked.
- Never enter credentials, tokens or payment details for him; no CAPTCHA. Data downloads for the project (IGN, OpenStreetMap, Panoramax, open-data portals) are approved: say afterwards what was fetched, from where, how big.

## What exists (src/, in build order after the core)
`07-city` city builder from `levels/<district>/city.pack`; `20-districts` seven districts of Marseille global, one active + neighbours; `23-depart` start map; `25-lien` place links (`?lieu=`, `?niveau=global&d=x,z`, `&ciel=`), street search, photo (O), vertical clip (J), loading screen; `26-port` cruise ship at the J4; `27-tram` tramways T1/T2/T3 from OpenStreetMap, real headways; `28-bateaux` Ferry Boat and island/coast shuttles; `29-lampes` the city's 19 000 real light points; `30-bus` forty RTM bus lines from the GTFS feed; `31-trafic` cars in traffic; `32-circuit` a circuit of one's own (X drops a gate in free roam, 2 to 12 gates, own record, the whole circuit and the time to beat in the link `?niveau=…&circuit=…&t=…`, no server); `33-freestyle` style points for the drone over a city (skims, walls, narrow streets, dives, flips, the Ombrière from underneath), on the scooter's tally (`trottScore`); `34-vent` the mistral and the storm push the drone and the plane, in gusts, with shelter behind buildings; `35-quartier` the quarter one flies for and its tallies (km, euros delivered, sardines), on the device only; `36-arche` the viaduct of the Vallon des Auffes opened at load time in the district `global-c2` (three arches rebuilt from the pack's own ground grid, own collisions under the deck; `ARCHE` holds the line of the bridge, another filled bridge could be opened the same way); plus monuments, parties, concert, stadium, delivery mode, scooter, ambiances. Touch: two sticks and the buttons Saut, Turbo, Lancer/Tirer (`touchBtn`, `touchSync` in `02-drone.js`; markup `#touch` in `body.html`). Data files of these modules: `levels/global/{tram,bateaux,lampes,bus}.json`, converters in `tools/pipeline/`.

## Not in the repo
The raw data behind the district packs (LiDAR, aerial photos, intermediate files, several GB) lived in the first session's workspace only. A new session can change code and the small JSON data sets, but cannot rebuild or extend districts without downloading that data again through `tools/pipeline/`.

## Open work on `main`, in the order last agreed
1. Load the district asked for first (a link to the Vélodrome still downloads the 44 MB centre before its own district).
2. What is left of the owner's product list (« What I would add », worked through on 1 December 2026; done since: touch buttons, circuit by link, drone freestyle, wind that pushes, Marseille deliveries, riding the Ferry Boat, one's own quarter, the Vallon des Auffes arch):
   - The ranking of the quarters against each other (« guerre des quartiers »): needs a server to add up everyone's tallies, so an account of the owner's. `35-quartier.js` keeps the figures it would be sent.
   - An instant replay after a long throw of a delivery.
3. Real car models: CC-BY low-poly French cars were found on Sketchfab (Renault Clio 1998 by Schafter, Peugeot 206 by elenaisakova248, Peugeot 208 by grunystudio, Renault Mégane I by aleko2144); downloading needs the owner signed in to Sketchfab. They should replace the box cars in both `07-city.js` (parked) and `31-trafic.js`, with credits.
4. Technical debt: three.js is loaded from a public CDN through the import map (bring it in-house); `levels/` on GitHub Pages will not survive heavy traffic (move to a CDN: needs the owner's account); phones get the small level until Marseille global has been seen to hold on real phones (`TELEPHONE_GRAND` in `25-lien.js`); city building blocks the main thread; textures are not GPU-compressed.

## Never verified on a real device
The viaduct of the Vallon des Auffes flown by hand (its collisions were tested with a sphere carried along straight lines, its look in still pictures); this workspace could not reach `data.geopf.fr` (refused by its network proxy), so nothing that needs fresh IGN data can be done from a session like it. Frame rate with trams, boats, lamps, buses and traffic together; phones (touch, the touch buttons' size and place under real thumbs, memory, share sheet); the night look of trams and boats up close; the clip export outside the test harness.

## Still keyboard-only on a phone
Bell (B), back to the start or the last gate (R), next sky (L), new delivery service (K), cannon tilt (T / G). The centre gauges of the scooter (turbo, wheelie) sit behind the sticks on a phone held upright.
