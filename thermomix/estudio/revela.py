"""De PNG a webp en dos tamaños: horizontal para computadora y recortado a la máquina para celular."""
import os, sys
from PIL import Image
B = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]; PASOS = [12,12,12,12,12,16,12]; ini = [0]
for p in PASOS: ini.append(ini[-1] + p)
def recorta(im): w, h = im.size; a = round(h*.78); x = round(w*.662 - a/2); return im.crop((x, 0, x + a, h))
def guarda(im, ruta, q):
    if os.path.exists(ruta) and '-f' not in sys.argv: return
    im.save(ruta, 'WEBP', quality=q, method=6)
for c in ('grande', 'chica'): os.makedirs(f'{D}/{c}', exist_ok=True)
for i, n in enumerate(ini):
    r = f'{B}/foto/{i}.png'
    if not os.path.exists(r): continue
    im = Image.open(r).convert('RGB'); guarda(im, f'{D}/grande/foto-{i}.webp', 84); guarda(recorta(im), f'{D}/chica/foto-{i}.webp', 80)
    m = im.resize((1280, 800), Image.LANCZOS); guarda(m, f'{D}/grande/{n:03d}.webp', 66); guarda(recorta(m), f'{D}/chica/{n:03d}.webp', 62)
for a in sorted(os.listdir(B + '/cuadro')):
    if a.endswith('.tmp.png') or not a.endswith('.png'): continue
    im = Image.open(f'{B}/cuadro/{a}').convert('RGB'); guarda(im, f'{D}/grande/{a[:-4]}.webp', 66); guarda(recorta(im), f'{D}/chica/{a[:-4]}.webp', 62)
for c in ('grande', 'chica'): l = [f'{D}/{c}/{x}' for x in os.listdir(f'{D}/{c}')]; f = [x for x in l if 'foto' in x]; print(c, len(l), 'archivos', sum(map(os.path.getsize, l))//1024, 'KB; fotos', sum(map(os.path.getsize, f))//1024, 'KB')
