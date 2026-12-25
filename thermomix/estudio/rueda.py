"""Calcula primero las 8 fotos grandes y luego los cuadros intermedios; si se corta, retoma donde iba."""
from pelicula import *
PASOS = [12,12,12,12,12,16,12]
# Tramos con un cuadro extra a la mitad, donde el movimiento es brusco. Igual que RANGOS en js/pelicula.js
MEDIOS = [(36, 47), (24, 35), (7, 14), (69, 78), (48, 53)]
s, P = arma(); s.cycles.adaptive_min_samples = 6
def hace(ruta, t, w, h, m):
    if os.path.exists(ruta): return
    i = min(7, int(t + 1e-6)); momento(P, i, max(0, t - i)); toma(ruta[:-4] + '.tmp.png', w, h, m); os.replace(ruta[:-4] + '.tmp.png', ruta)
if __name__ == '__main__':
    for i in (0,6,1,3,2,4,5,7): os.makedirs(f'{B}/foto', exist_ok=True); os.makedirs(f'{B}/cuadro', exist_ok=True); hace(f'{B}/foto/{i}.png', i, 2048, 1280, 24)
    n = 0; todos = []
    for i, p in enumerate(PASOS):
        for k in range(p): todos.append((n + k, i, k, p))
        n += p
    for r in (4, 2, 1):
        for f, i, k, p in todos:
            if k and k % r == 0: hace(f'{B}/cuadro/{f:03d}.png', i + k/p, 1280, 800, 12)
    for a, b in MEDIOS:
        for n in range(a, b + 1): i = max(j for j in range(7) if sum(PASOS[:j]) <= n); hace(f'{B}/cuadro/{n:03d}-5.png', i + (n + .5 - sum(PASOS[:i]))/PASOS[i], 1280, 800, 12)
