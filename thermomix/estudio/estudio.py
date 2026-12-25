import bpy, bmesh, math, sys, os, json, random
from mathutils import Matrix, Vector, Euler
B = os.path.dirname(os.path.abspath(__file__))
C3 = Matrix(((1,0,0),(0,0,-1),(0,1,0)))           # de los ejes de three a los de Blender
C4 = C3.to_4x4(); C4i = C4.inverted()
EJE = 0.75; SIMPLE = os.environ.get('SIMPLE', '1') == '1'

def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'
    c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 4; c.volume_bounces = 0; c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.threads_mode = 'AUTO'; s.render.use_persistent_data = True
    return s

def nodo(m): 
    m.use_nodes = True; t = m.node_tree; return t, t.nodes, t.links, next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
def mat(nombre, color, rug, metal=0, coat=0, **k):
    m = bpy.data.materials.new(nombre); t, N, L, p = nodo(m)
    p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rug; p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = 0.08
    for a, v in k.items(): p.inputs[a.replace('_', ' ')].default_value = v
    return m
def grano(m, escala, fuerza, dist=0.002, estira=None, rug=None):
    """Textura fina de superficie: relieve y, si se pide, variación de brillo."""
    t, N, L, p = nodo(m); co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); no = N.new('ShaderNodeTexNoise'); bu = N.new('ShaderNodeBump')
    mp.inputs['Scale'].default_value = estira or (1,1,1); no.inputs['Scale'].default_value = escala; no.inputs['Detail'].default_value = 4; bu.inputs['Strength'].default_value = fuerza; bu.inputs['Distance'].default_value = dist
    L.new(co.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], no.inputs['Vector']); L.new(no.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs[0], p.inputs['Normal'])
    if rug: r = N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = rug; r.inputs['From Min'].default_value = 0.3; r.inputs['From Max'].default_value = 0.7; L.new(no.outputs['Fac'], r.inputs['Value']); L.new(r.outputs[0], p.inputs['Roughness'])
    return m

def materiales():
    M = dict(
        negro=grano(mat('negro', (.0095,.009,.0098), .33), 260, .10, .0016),
        mate=grano(mat('mate', (.012,.0115,.0122), .42), 300, .12, .0016),
        vidrio=mat('vidrio', (.002,.002,.0022), .045, coat=1),
        acero=grano(mat('acero', (.60,.59,.57), .22, 1, Anisotropic=.6), 5, .012, .001, (1,1,30), (.17,.26)),
        filo=grano(mat('filo', (.62,.615,.61), .2, 1), 30, .008, .001, (12,1,1), (.15,.24)),
        asa=grano(mat('asa', (.58,.565,.54), .3, 1, Anisotropic=.75), 24, .006, .001, (10,.4,.4), (.24,.34)),
    ); M['matePiel'] = M['mate']
    l = bpy.data.materials.new('luz'); t, N, L, p = nodo(l); p.inputs['Emission Color'].default_value = (.05,1,.38,1); p.inputs['Emission Strength'].default_value = 9; M['luz'] = l
    v = bpy.data.materials.new('vista'); t, N, L, p = nodo(v); i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(B + '/pantalla.png'); i.extension = 'EXTEND'; uv = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1,-1,1); mp.inputs['Location'].default_value = (0,1,0); L.new(uv.outputs['UV'], mp.inputs[0]); L.new(mp.outputs[0], i.inputs['Vector'])
    p.inputs['Base Color'].default_value = (0,0,0,1); p.inputs['Roughness'].default_value = .12; p.inputs['Specular IOR Level'].default_value = .16; L.new(i.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1.6; M['vista'] = v; M['_pantalla'] = (p, i)
    return M

def filo(me, grados=32):
    for q in me.polygons: q.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(grados))
def objeto(nombre, me, m, padre=None, pos=(0,0,0)):
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if padre: o.parent = padre
    o.location = pos; return o

def cuerpo(M, padre):
    """La base en una sola pieza: atrás redonda, adelante baja en rampa hacia la pantalla."""
    R, r, F, H = 1.24, .3, 2.02, .84; p = []
    p += [(R*math.cos(a), EJE + R*math.sin(a)) for a in [math.pi*i/56 for i in range(57)]]
    p += [(-R + r - r*math.cos(a), -F + r - r*math.sin(a)) for a in [math.pi/2*i/12 for i in range(13)]]
    p += [(R - r + r*math.sin(a), -F + r - r*math.cos(a)) for a in [math.pi/2*i/12 for i in range(13)]]
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in p]; f = bm.faces.new(vs); e = bmesh.ops.extrude_face_region(bm, geom=[f]); up = [v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.translate(bm, verts=up, vec=(0,0,H)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    borde = [x for x in bm.edges if abs(x.verts[0].co.z - x.verts[1].co.z) < 1e-6]; bmesh.ops.bevel(bm, geom=borde, offset=.115, segments=7, profile=.5, affect='EDGES')
    for k in range(40): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, .35 - k*.06, 0), plane_no=(0,1,0))
    rampa = lambda z: .8 - (z - .3)/1.72*.5
    for v in bm.verts:
        z = -v.co.y; a, b = H, rampa(z); k = .16; h = max(k - abs(a - b), 0)/k; tope = min(a, b) - h*h*k*.25; v.co.z *= tope/H
    me = bpy.data.meshes.new('cuerpo'); bm.to_mesh(me); bm.free(); filo(me, 28); return objeto('cuerpo', me, M['negro'], padre)

def plano_con_hoyos(nombre, fuera, hoyos, grueso, m, padre, pos):
    c = bpy.data.curves.new(nombre, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = grueso; c.bevel_depth = .006; c.bevel_resolution = 2
    for pts in [fuera] + hoyos:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, pts): q.co = (x, y, 0, 1)
    o = bpy.data.objects.new(nombre, c); bpy.context.collection.objects.link(o); c.materials.append(m); o.parent = padre; o.location = pos; return o
def ovalo(w, d, e, n=120): return [(math.copysign(abs(math.cos(a))**(2/e), math.cos(a))*w, math.copysign(abs(math.sin(a))**(2/e), math.sin(a))*d) for a in [2*math.pi*i/n for i in range(n)]]
def ranura(x, y, w, h, n=6): return [(x + (w-h)/2*s + h/2*math.cos(a), y + h/2*math.sin(a)) for s, a0 in ((1,-math.pi/2),(-1,math.pi/2)) for a in [a0 + math.pi*i/n for i in range(n+1)]]

def carga(M):
    bpy.ops.import_scene.gltf(filepath=B + '/maquina.glb'); P = {}
    for n in ['base','vaso','cuchillas','mariposa','cestillo','tapa','cubilete','hondo','charola','cupula']: P[n] = bpy.data.objects[n]
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        k = o.data.materials[0].name.split('.')[0] if o.data.materials else 'otro'; d = o.dimensions
        if k in ('otro',) or k not in M:
            if abs(max(d) - 2.2) < .02 and abs(sorted(d)[1] - 1.4) < .02: k = 'vista'
            else: bpy.data.objects.remove(o); continue
        if k == 'negro' and o.parent and o.parent.name == 'base' and d.x > 2.3: bpy.data.objects.remove(o); continue
        if o.parent and o.parent.name == 'cestillo' and k == 'otro': bpy.data.objects.remove(o); continue
        o.data.materials.clear(); o.data.materials.append(M[k])
        if k == 'vista': P['_vista'] = o
    cuerpo(M, P['base'])
    # Charola del Varoma con ranuras de verdad
    W, D = 1.56*.945, 1.08*.93; hoyos = [ranura(-1.2 + i*.24 + (j % 2)*.12, -.78 + j*.13, .15, .045) for j in range(13) for i in range(11) if abs(-1.2 + i*.24 + (j % 2)*.12) < 1.3]
    plano_con_hoyos('rejilla', ovalo(W, D, 4.6), hoyos, .012, M['mate'], P['charola'], (0,0,-.13))
    # Cestillo: varillas verticales entre dos aros
    bm = bmesh.new()
    for i in range(84):
        a = 2*math.pi*i/84; bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.69, 0, .52)) @ Matrix.Rotation(math.radians(8), 4, 'Y') @ Matrix.Diagonal((.03, .024, .96, 1)))
    me = bpy.data.meshes.new('varillas'); bm.to_mesh(me); bm.free(); o = objeto('varillas', me, M['mate'], P['cestillo']); o.modifiers.new('b', 'BEVEL').width = .006
    for h, r in ((.36, .672), (.68, .717)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.017, major_segments=120, minor_segments=10); t = bpy.context.object; t.data.materials.append(M['mate']); bpy.ops.object.shade_smooth(); t.parent = P['cestillo']; t.location = (0,0,h)
    for k, o in P.items():
        if k[0] != '_': o.rotation_mode = 'XYZ'; o['sitio'] = [o.location.x, o.location.y, o.location.z]
    gira = [c for c in P['cuchillas'].children if c.type == 'EMPTY' or len(c.children)]; P['_gira'] = gira[0] if gira else None
    return P
def pon(P, n, x=0, y=0, z=0, rx=0, ry=0, rz=0, abs_=None):
    """Mueve una pieza con los mismos ejes de la página: x derecha, y arriba, z hacia ti."""
    o = P[n]; s = Vector(o['sitio']); e = C3 @ Euler((rx, ry, rz), 'XYZ').to_matrix() @ C3.inverted(); o.rotation_euler = e.to_euler(); o.location = (s + C3 @ Vector((x, y, z))) if abs_ is None else Vector(abs_)

def cal(nombre, color, escala=1, fuerza=.5):
    """Muro aplanado a mano y pintado a la cal."""
    m = mat(nombre, color, .92); t, N, L, p = nodo(m); co = N.new('ShaderNodeTexCoord'); p.inputs['Specular IOR Level'].default_value = .18
    def ruido(e, d, est=(1,1,1), dis=0): mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = est; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e*escala; n.inputs['Detail'].default_value = d; n.inputs['Distortion'].default_value = dis; L.new(co.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); return n.outputs['Fac']
    g, onda, llana, f = ruido(.5, 3), ruido(.42, 2), ruido(2.6, 4, (1,1,1.5), .25), ruido(38, 6); ant = None
    for h_, dist, fz in ((onda, .30, .35*fuerza), (llana, .055, .75*fuerza), (f, .012, .6)):
        b1 = N.new('ShaderNodeBump'); b1.inputs['Distance'].default_value = dist; b1.inputs['Strength'].default_value = fz; L.new(h_, b1.inputs['Height'])
        if ant: L.new(ant, b1.inputs['Normal'])
        ant = b1.outputs[0]
    L.new(ant, p.inputs['Normal'])
    h = N.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*color, 1); r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = .82; r.inputs['To Max'].default_value = 1.14; L.new(g, r.inputs['Value']); L.new(r.outputs[0], h.inputs['Value']); L.new(h.outputs[0], p.inputs['Base Color'])
    # El relieve solo se calcula donde lo ve la cámara; en los rebotes de luz basta el color.
    lp = N.new('ShaderNodeLightPath'); d = N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (*color, 1); mx = N.new('ShaderNodeMixShader'); sal = next(n for n in N if n.type == 'OUTPUT_MATERIAL')
    if SIMPLE: L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(d.outputs[0], mx.inputs[1]); L.new(p.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], sal.inputs['Surface'])
    return m
def losa(nombre, m, tam, pos, rot=(0,0,0), bisel=.04):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*tam, 1))); me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free(); o = objeto(nombre, me, m, None, pos); o.rotation_euler = rot
    if bisel: b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 4; b.harden_normals = False
    return o
def sol(fuerza, dire, color=(1,.86,.68), angulo=.9):
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = fuerza; l.angle = math.radians(angulo); l.color = color; o = bpy.data.objects.new('sol', l); bpy.context.collection.objects.link(o); o.rotation_euler = Vector(dire).to_track_quat('-Z', 'Y').to_euler(); return o
def panel(fuerza, tam, pos, mira, color=(1,1,1)):
    l = bpy.data.lights.new('panel', 'AREA'); l.energy = fuerza; l.shape = 'RECTANGLE'; l.size, l.size_y = tam; l.color = color; o = bpy.data.objects.new('panel', l); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
def cielo(color, fuerza):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = fuerza; return b
def camara(giro, alto, dist, mira, fov=26, corre=(0,0), foco=None, f=None):
    s = bpy.context.scene; o = s.camera
    if not o: d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o); s.camera = o
    d = o.data; d.sensor_fit = 'VERTICAL'; d.angle = math.radians(fov); az, el = math.radians(giro), math.radians(alto); v = Vector(mira); o.location = C3 @ (v + Vector((math.sin(az)*math.cos(el), math.sin(el), math.cos(az)*math.cos(el)))*dist)
    o.rotation_euler = ((C3 @ v) - o.location).to_track_quat('-Z', 'Y').to_euler(); d.shift_x, d.shift_y = corre; d.clip_end = 200
    if f: d.dof.use_dof = True; d.dof.aperture_fstop = f; d.dof.focus_distance = (Vector(o.location) - (C3 @ Vector(foco))).length
    else: d.dof.use_dof = False
    return o
def toma(archivo, w, h, muestras):
    import time; s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100; s.cycles.samples = muestras; s.render.image_settings.file_format = 'PNG'; s.render.filepath = archivo; t = time.time(); bpy.ops.render.render(write_still=True); print('TOMA', os.path.basename(archivo), round(time.time() - t, 1), 's', flush=True)
