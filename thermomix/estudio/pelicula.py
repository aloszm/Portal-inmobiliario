"""Una sola toma: pasa el día mientras la máquina se abre.  uso: pelicula.py salida ancho alto muestras momento [momento…]"""
from estudio import *
LEJOS = 6.6; f_ = [0, LEJOS, 0, 0, 0, 0]; sinV = dict(hondo=f_, charola=f_, cupula=f_); N0 = [0]*6
# camara: giro, altura, distancia, mira(x,y,z) · piezas: x, y, z, giros · sol: rumbo, altura, fuerza, color · cielo · vano: medio ancho, arriba, abajo
E = [
 dict(c=(-27,8,14.4,0,1.66,0), p={**sinV}, s=(50,25,5.6,(1,.78,.56)), k=(.20,(.55,.60,.85)), v=(2.3,3.4,-2.6)),
 dict(c=(-20,9,21.2,0,3.3,-.3), p=dict(hondo=[0,.12,0,0,0,0], charola=[0,.62,0,.10,0,0], cupula=[.1,2.05,-.1,-.10,0,-.14]), s=(41,29,5.6,(1,.84,.66)), k=(.22,(.55,.63,.88)), v=(2.7,6.4,-2.8)),
 dict(c=(20,24,17.6,0,2.65,-.4), p={**sinV, 'vaso':[0,.2,0,0,0,0], 'tapa':[.75,1.75,-.25,-.2,0,-.42], 'cubilete':[1.25,2.6,-.3,-.2,0,-.6]}, s=(27,38,5.6,(1,.90,.78)), k=(.24,(.6,.68,.9)), v=(2.6,5,-2.8)),
 dict(c=(14,30,7.6,0,4.15,-.6), p={**sinV, 'vaso':[0,-.35,0,0,0,0], 'base':[0,-1.2,0,0,0,0], 'cuchillas':[0,2.95,0,.42,.5,-.16], 'tapa':f_, 'cubilete':f_}, s=(10,44,5.6,(1,.94,.86)), k=(.25,(.62,.7,.9)), v=(2.6,5,-2.8)),
 dict(c=(-10,38,10.8,0,1.0,.55), p={**sinV}, s=(-14,42,5.4,(1,.92,.82)), k=(.24,(.6,.68,.9)), v=(2.6,4,-2.8)),
 dict(c=(-34,24,17,0,2.05,-.1), p={**sinV, 'vaso':[0,1.75,-.3,-.1,0,.1], 'cuchillas':[0,1.8,-.3,-.1,0,.1], 'mariposa':[0,1.8,-.3,-.1,0,.1], 'cestillo':[0,1.8,-.3,-.1,0,.1], 'tapa':[0,1.85,-.3,-.1,0,.1], 'cubilete':[0,1.85,-.3,-.1,0,.1]}, s=(-30,35,5.4,(1,.86,.70)), k=(.22,(.58,.62,.88)), v=(2.6,5.2,-2.8)),
 dict(c=(-24,8,25.6,0,4.5,-.4), p=dict(vaso=[-.75,.65,0,0,0,0], cuchillas=[1.35,2.15,.2,.25,0,-.15], mariposa=[-1.75,2.75,.2,0,.5,.1], cestillo=[1.45,2.75,0,.1,0,-.08], tapa=[-.45,2.2,0,0,0,0], cubilete=[-.3,2.65,0,0,0,0], hondo=[0,2.85,0,0,0,0], charola=[0,2.95,0,0,0,0], cupula=[0,3.75,0,0,0,0]), s=(-42,25,6.0,(1,.62,.34)), k=(.18,(.62,.50,.80)), v=(3.2,9.6,-3)),
 dict(c=(20,7,16.2,0,1.75,0), p={**sinV}, s=(-54,24,1.5,(.36,.48,1)), k=(.105,(.36,.40,1)), v=(2.6,4,-2.8)),
]
PZ = ['base','vaso','cuchillas','mariposa','cestillo','tapa','cubilete','hondo','charola','cupula']; ESC = dict(mariposa=(5.05,6.95), cestillo=(5.05,6.95), cuchillas=(1.05,6.95))
mix = lambda a, b, q: a + (b - a)*q
def mz(a, b, q): return tuple(mz(x, y, q) if isinstance(x, tuple) else mix(x, y, q) for x, y in zip(a, b))
suave = lambda q: q*q*(3 - 2*q)
def arma():
    s = limpia(); M = materiales(); P = carga(M)
    losa('muro', cal('muro', (.46,.030,.115)), (60,.4,40), (0,4.6,14)); pi = cal('piso', (.40,.030,.105), 1.2, .22); pi.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .62
    losa('piso', pi, (60,40,.4), (0,-13,-.2), bisel=0)
    P['_sol'] = sol(5, (0,1,-1)); P['_cielo'] = cielo((.5,.6,.85), .2); g = mat('gobo', (.02,.02,.02), 1); P['_g'] = []
    for i in range(4): o = losa('g', g, (60,60,.1), (0,0,0), bisel=0); o.visible_camera = False; o.visible_glossy = False; P['_g'].append(o)
    P['_pan'] = [panel(300, (.8,8), (-6.5,2.4,3.6), (0,0,1.8), (.74,.86,1)), panel(210, (.9,8), (6.2,1.6,3.8), (0,0,1.8), (.84,.90,1)), panel(420, (6,5), (0,-1.5,10.5), (0,0,1.2), (.80,.89,1)), panel(60, (4,5), (-4,-12,6), (0,0,1.5), (.92,.94,1))]
    # Los paneles alumbran solo a la máquina; al muro y al piso les toca nada más sol y cielo.
    solo = bpy.data.collections.new('maquina'); todo = bpy.data.collections.new('sin gobo'); quien = [o for k in PZ for o in [P[k]] + list(P[k].children_recursive)]
    for o in quien: solo.objects.link(o); todo.objects.link(o)
    for n in ('muro', 'piso'): todo.objects.link(bpy.data.objects[n])
    for l in P['_pan']: l.light_linking.receiver_collection = solo; l.light_linking.blocker_collection = solo
    c = panel(1, (34,20), (-9,-20,17), (0,3,3)); c.light_linking.blocker_collection = todo; c.visible_glossy = False; P['_aire'] = c
    v = bpy.context.scene.world.cycles_visibility; v.diffuse = False; v.camera = False
    P['_en'] = [l.data.energy for l in P['_pan']]; P['_scr'] = [M['_pantalla'][1].image, bpy.data.images.load(B + '/peso.png')]; P['_M'] = M
    return s, P
def momento(P, i, q):
    A, Z = E[i], E[min(i + 1, 7)]; t = i + q; c = mz(A['c'], Z['c'], suave(q)*.35 + q*.65)
    for k, n in enumerate(PZ):
        a, b = A['p'].get(n, N0), Z['p'].get(n, N0); r = min(1, max(0, q*1.1 - k*.01)); m = [mix(x, y, r) for x, y in zip(a, b)]
        if n in ESC: r2 = r**4 if abs(b[0]) > abs(a[0]) else 1 - (1 - r)**4; m[0] = mix(a[0], b[0], r2)
        pon(P, n, *m); e = ESC.get(n); hid = m[1] > LEJOS - .3 or bool(e and not e[0] < t < e[1])
        for o in [P[n]] + list(P[n].children_recursive): o.hide_render = hid
    az, el, fz, col = mz(A['s'], Z['s'], q); az, el = math.radians(az), math.radians(el); d = Vector((math.sin(az)*math.cos(el), math.cos(az)*math.cos(el), -math.sin(el)))
    S = P['_sol']; S.data.energy = fz; S.data.color = col; Q = d.to_track_quat('-Z','Y'); S.rotation_euler = Q.to_euler(); w, ar, ab = mz(A['v'], Z['v'], q); C = Vector((0,.4,1.0)) - d*22; R = Q.to_matrix().to_4x4()
    for o, (x, y) in zip(P['_g'], ((-w-30,0),(w+30,0),(0,ar*math.cos(el)+30),(0,ab*math.cos(el)-30))): o.matrix_world = Matrix.Translation(C) @ R @ Matrix.Translation((x,y,0))
    kf, kc = mz(A['k'], Z['k'], q); P['_cielo'].inputs[1].default_value = kf*.7; P['_aire'].data.energy = kf*22000; P['_aire'].data.color = kc; P['_cielo'].inputs[0].default_value = (*kc, 1); n = mix(1, .42, q) if i == 6 else (.42 if i == 7 else 1)
    for l, en in zip(P['_pan'], P['_en']): l.data.energy = en*n
    P['_M']['_pantalla'][1].image = P['_scr'][1 if 4.5 < t < 5.6 else 0]; P['_M']['_pantalla'][0].inputs['Emission Strength'].default_value = mix(1.7, .85, q) if i == 6 else (.85 if i == 7 else 1.7)
    camara(c[0], c[1], c[2], c[3:6], 26, (-.27, 0))
if __name__ == '__main__':
    sal, w, h, m, *ts = sys.argv[1:]; s, P = arma()
    if int(m) <= 16: s.cycles.adaptive_threshold = float(os.environ.get('UMBRAL', '.03')); s.cycles.adaptive_min_samples = 6; s.cycles.denoising_prefilter = os.environ.get('PRE', 'ACCURATE')
    for t in map(float, ts): i = min(7, int(t + 1e-6)); momento(P, i, max(0, t - i)); toma(f'{B}/out/{sal}-{t:.4f}.png', int(w), int(h), int(m))
