import pathlib
src = pathlib.Path(__file__).parent / 'src'
css = (src/'style.css').read_text()
body = (src/'body.html').read_text()
import base64
pack = base64.b64encode((src.parent/'data'/'marseille.pack').read_bytes()).decode()
js = '\n'.join((src/f).read_text() for f in ['01-core.js','01b-art.js','01c-physics.js','01d-room.js','02-drone.js','03-dog.js','05-fx.js','06-replay.js','07-city.js','08-place.js','09-cannon.js','10-monde.js','11-landmarks.js','12-streets.js','13-monuments.js','14-trott.js','15-ambiance.js','16-fete.js','17-longchamp.js','18-livraison.js','19-mucem.js','20-districts.js','21-velodrome.js','22-sud.js','23-depart.js','24-concert.js','04-game.js'])
html = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Drone au bureau</title>
<meta name="description" content="Pilotez un drone, un mini avion ou une voiture radiocommandée dans des lieux réels scannés au téléphone, et dans un quartier de Marseille reconstruit depuis les données de l'IGN.">
<meta name="theme-color" content="#0b0e12">
<meta property="og:title" content="Drone au bureau">
<meta property="og:description" content="Jeu d'arcade dans le navigateur : drone, avion et voiture RC dans des lieux réels scannés.">
<meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%230b0e12'/%3E%3Cg fill='none' stroke='%23ff7a1a' stroke-width='4'%3E%3Cellipse cx='16' cy='25' rx='11' ry='4'/%3E%3Cellipse cx='48' cy='25' rx='11' ry='4'/%3E%3Cpath d='M16 29v7h32v-7M27 36l4 9h2l4-9'/%3E%3C/g%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500&family=Big+Shoulders+Display:wght@800;900&family=Share+Tech+Mono&display=swap" rel="stylesheet">
<style>
{css}</style>
<script type="importmap">
{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"}}}}
</script>
</head>
<body>
{body}
<script type="application/octet-stream" id="data-marseille">{pack}</script>
<script type="module">
{js}</script>
</body>
</html>
"""
import sys, re
if '--release' in sys.argv: html = re.sub(r'\nwindow\.__game = .*?;\n', '\n', html)
out = pathlib.Path(__file__).parent / (sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'index.html')      # in the repository: --out play.html (index.html is the landing page there)
out.write_text(html)
print('built', out, len(html), 'bytes')
