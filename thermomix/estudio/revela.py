"""Convierte lo que calculó Blender en lo que usa la página.

Deja en ../pelicula, para computadora (grande) y para celular (chica, recortada a la máquina):
  foto-0.webp … foto-7.webp   una foto nítida por pretexto
  tira-00.webp …              los cuadros de movimiento, 4 seguidos por imagen, uno debajo del otro

Se llama sin nada para usar todos los cuadros, o con --sin-medios para dejar fuera los que van a la mitad.
"""
import glob, io, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B = os.path.dirname(os.path.abspath(__file__)); D = os.environ.get('DESTINO', os.path.join(B, '..', 'pelicula'))
PASOS = [12, 12, 12, 12, 12, 16, 12]; INI = [sum(PASOS[:i]) for i in range(8)]
def recorta(im): w, h = im.size; a = round(h*.78); x = round(w*.662 - a/2); return im.crop((x, 0, x + a, h))
def webp(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue()
def abre(n):
    if n in INI: return Image.open(f'{B}/foto/{INI.index(n)}.png').convert('RGB').resize((1280, 800), Image.LANCZOS)
    return Image.open(f'{B}/cuadro/{int(n):03d}{"-5" if n % 1 else ""}.png').convert('RGB')
medios = [] if '--sin-medios' in sys.argv else [int(os.path.basename(a)[:3]) + .5 for a in glob.glob(f'{B}/cuadro/*-5.png')]
CUADROS = sorted([*range(INI[-1] + 1), *medios]); T = 4
def tira(k):
    ims = [abre(n) for n in CUADROS[k*T:(k + 1)*T]]
    for carpeta, lista, q in (('grande', ims, 80), ('chica', [recorta(i) for i in ims], 76)):
        w, h = lista[0].size; hoja = Image.new('RGB', (w, h*len(lista)))
        for j, i in enumerate(lista): hoja.paste(i, (0, j*h))
        open(f'{D}/{carpeta}/tira-{k:02d}.webp', 'wb').write(webp(hoja, q))
for carpeta in ('grande', 'chica'):
    os.makedirs(f'{D}/{carpeta}', exist_ok=True)
    for a in glob.glob(f'{D}/{carpeta}/tira-*.webp'): os.remove(a)
for i in range(8):
    im = Image.open(f'{B}/foto/{i}.png').convert('RGB'); open(f'{D}/grande/foto-{i}.webp', 'wb').write(webp(im, 88)); open(f'{D}/chica/foto-{i}.webp', 'wb').write(webp(recorta(im), 80))
with ThreadPoolExecutor(4) as grupo: list(grupo.map(tira, range(-(-len(CUADROS)//T))))
for carpeta in ('grande', 'chica'): l = glob.glob(f'{D}/{carpeta}/tira-*.webp'); print(carpeta, len(CUADROS), 'cuadros en', len(l), 'tiras,', sum(map(os.path.getsize, l))//1024, 'KB')
