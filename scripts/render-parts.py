"""
Renders the marketplace product images (transparent background, soft contact shadow).

  /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/render-parts.py -- <tmp dir> [name ...]
  node scripts/finish-parts.mjs <tmp dir>      # lightens the shadow, writes public/market/*.webp

Most parts are modelled here; wheels, exhausts and aero come from public/models.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
OUT, ONLY = os.path.abspath(args[0]), args[1:]
MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models')
TAU = math.tau


# ---------------------------------------------------------------- Helpers
def mat(name, color, metal=0.0, rough=0.5, coat=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    return m


def steel(): return mat('steel', (.62, .63, .65), 1, .28)
def cast(): return mat('cast', (.2, .2, .21), 1, .5)
def rubber(): return mat('rubber', (.018, .018, .02), 0, .62)
def black(): return mat('black', (.02, .021, .024), 0, .35)
def friction(): return mat('friction', (.11, .105, .1), .1, .9)
def orange(): return mat('orange', (.8, .1, .012), 0, .32, .6)
def white(): return mat('white', (.82, .82, .8), 0, .22, .6)
def brass(): return mat('brass', (.75, .5, .2), 1, .3)


def add(name, data, material):
    o = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(o)
    data.materials.append(material)
    return o


def lathe(profile, material, segs=128, smooth=True):
    """Spins (radius, z) points around Z."""
    n = len(profile)
    verts = [(r * math.cos(TAU * i / segs), r * math.sin(TAU * i / segs), z) for i in range(segs) for r, z in profile]
    faces = [(i * n + k, ((i + 1) % segs) * n + k, ((i + 1) % segs) * n + k + 1, i * n + k + 1) for i in range(segs) for k in range(n - 1)]
    me = bpy.data.meshes.new('lathe')
    me.from_pydata(verts, [], faces)
    me.validate()
    o = add('lathe', me, material)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=1e-5)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    if smooth:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    o.select_set(False)
    return o


def circle(r, cx=0, cy=0, n=64):
    return [(cx + r * math.cos(TAU * i / n), cy + r * math.sin(TAU * i / n)) for i in range(n)]


def sector(r0, r1, a0, a1, n=32):
    arc = lambda r, s, e: [(r * math.cos(s + (e - s) * i / n), r * math.sin(s + (e - s) * i / n)) for i in range(n + 1)]
    return arc(r1, a0, a1) + arc(r0, a1, a0)


def plate(loops, thickness, material, z=0.0, bevel=.008):
    """Flat part from closed 2D loops; inner loops become holes."""
    cu = bpy.data.curves.new('plate', 'CURVE')
    cu.dimensions, cu.fill_mode = '2D', 'BOTH'
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = max(thickness / 2 - bevel, .001), bevel, 3
    for loop in loops:
        s = cu.splines.new('POLY')
        s.points.add(len(loop) - 1)
        for p, (x, y) in zip(s.points, loop):
            p.co = (x, y, 0, 1)
        s.use_cyclic_u = True
    o = add('plate', cu, material)
    o.location.z = z
    return o


def tube(points, radius, material):
    cu = bpy.data.curves.new('tube', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', radius, 8, True
    s = cu.splines.new('POLY')
    s.points.add(len(points) - 1)
    for p, co in zip(s.points, points):
        p.co = (*co, 1)
    s.use_smooth = True
    return add('tube', cu, material)


def helix(r, z0, z1, turns, wire, material, flat=.7):
    pts, n = [], int(turns * 64)
    for i in range(n + 1):
        t = i / n * turns
        # Closed, ground ends: the pitch eases in over the first and last coil.
        u = min(max((t - flat) / (turns - 2 * flat), 0), 1)
        pts.append((r * math.cos(TAU * t), r * math.sin(TAU * t), z0 + (z1 - z0) * u + wire * 2 * (min(t, flat) + max(t - turns + flat, 0)) / flat * .5))
    return tube(pts, wire, material)


def box(size, loc, material, bevel=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments = bevel, 4
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    o.select_set(False)
    return o


def group(objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new('group', None)
    bpy.context.collection.objects.link(e)
    for o in objs:
        o.parent = e
    e.location, e.rotation_euler = loc, [math.radians(a) for a in rot]
    return e


# ---------------------------------------------------------------- Parts
def disc(drilled=True):
    holes = [circle(.028, r * math.cos(a), r * math.sin(a), 20)
             for k in range(16) for j, r in enumerate((.66, .77, .88)) for a in [TAU * (k + j * .33) / 16]] if drilled else []
    o = [plate([circle(1, n=160), circle(.54, n=128), *holes], .055, steel(), z) for z in (0, .13)]
    o += [plate([sector(.57, .97, a, a + .05, 4)], .09, cast(), .065, .002) for a in (TAU * i / 40 for i in range(40))]
    bolts = [circle(.045, .37 * math.cos(TAU * i / 5), .37 * math.sin(TAU * i / 5), 24) for i in range(5)]
    o.append(lathe([(.56, .1), (.56, .16), (.53, .2), (.52, .4), (.5, .43), (.48, .43), (.48, .1)], cast()))
    o.append(plate([circle(.505, n=128), circle(.22), *bolts], .05, cast(), .41))
    return o


def brake_disc(): group(disc(), rot=(68, 0, 18))
def brake_disc_plain():
    group(disc(False), rot=(68, 0, 18))
    group(disc(False), loc=(.45, .75, 0), rot=(68, 0, 18))


def pad(material):
    a = math.radians(27)
    mid = math.pi / 2
    back = sector(.78, 1.22, mid - a, mid + a)
    o = [plate([back], .05, material)]
    for s in (-1, 1):
        o.append(plate([circle(.07, s * .47, .86, 32), circle(.025, s * .47, .86, 16)], .05, material))
    o += [plate([sector(.82, 1.18, mid + .02, mid + a * .86)], .13, friction(), .085, .015),
          plate([sector(.82, 1.18, mid - a * .86, mid - .02)], .13, friction(), .085, .015)]
    return o


def brake_pads(material=None):
    for i in range(4):
        group(pad(material or orange()), loc=((i % 2) * 1.12, (i // 2) * .55, 0), rot=(72, 0, 14))


def brake_pads_black(): brake_pads(black())


def brake_shoes():
    a = math.radians(58)
    for i, (x, rot) in enumerate(((0, 0), (-.18, 180))):
        web = sector(.68, .93, -a, a)
        holes = [circle(.04, .8 * math.cos(t), .8 * math.sin(t), 20) for t in (-.7, -.25, .25, .7)]
        o = [plate([web, *holes], .05, black()),
             plate([sector(.92, .95, -a, a)], .42, black()),
             plate([sector(.952, 1.02, -a * .88, a * .88)], .42, friction(), 0, .01)]
        group(o, loc=(x, 0, .21), rot=(0, 0, rot))


def coilover():
    o = [lathe([(0, 0), (.15, 0), (.17, .03), (.17, 1.15), (.15, 1.2), (.06, 1.2)], black()),
         lathe([(.0, 1.1), (.05, 1.1), (.05, 2.35), (0, 2.37)], steel()),
         lathe([(.17, .72), (.36, .74), (.38, .78), (.36, .82), (.17, .82)], steel()),
         lathe([(.06, 2.08), (.36, 2.1), (.38, 2.14), (.34, 2.2), (.16, 2.24), (.06, 2.24)], black()),
         helix(.3, .86, 2.0, 7.5, .036, orange())]
    eye = lathe([(.06, -.08), (.15, -.08), (.16, 0), (.15, .08), (.06, .08), (.06, -.08)], black())
    eye.rotation_euler.x = math.pi / 2
    eye.location.z = -.12
    return o + [eye]


def shock():
    group(coilover(), rot=(0, 0, 0))
    group(coilover(), loc=(.72, .35, 0), rot=(0, 0, 60))


def springs():
    group([helix(.38, 0, 1.25, 6, .055, black())])
    group([helix(.38, 0, 1.25, 6, .055, black())], loc=(1, .4, 0), rot=(0, 0, 80))


def oil_filter():
    group([lathe([(0, 1.06), (.14, 1.06), (.3, 1.04), (.38, .98), (.4, .9), (.4, .06), (.43, .04), (.43, 0), (0, 0)], white()),
           lathe([(.402, .22), (.404, .23), (.404, .72), (.402, .73)], orange()),
           *[box((.03, .03, .2), (.405 * math.cos(a), .405 * math.sin(a), .88), white(), .012) for a in (TAU * i / 18 for i in range(18))]])
    lying = [lathe([(0, 1.06), (.3, 1.04), (.38, .98), (.4, .9), (.4, .06), (.43, .04), (.43, 0), (.4, -.01)], white()),
             lathe([(.402, .22), (.404, .23), (.404, .72), (.402, .73)], orange()),
             plate([circle(.405), circle(.13), *[circle(.04, .25 * math.cos(TAU * i / 8), .25 * math.sin(TAU * i / 8), 20) for i in range(8)]], .03, steel()),
             lathe([(.31, -.01), (.32, -.05), (.37, -.05), (.38, -.01)], rubber())]
    group(lying, loc=(.75, -.35, .43), rot=(90, 0, 35))


def air_filter():
    w, d, n = 1.5, 1.0, 46
    verts = [(-w / 2 + w * i / n, y, .2 * (i % 2)) for i in range(n + 1) for y in (-d / 2, d / 2)]
    me = bpy.data.meshes.new('pleats')
    me.from_pydata(verts, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)])
    o = [add('pleats', me, mat('paper', (.78, .66, .42), 0, .85))]
    R = lambda a, b: [(-a, -b), (a, -b), (a, b), (-a, b)]
    o.append(plate([R(w / 2 + .1, d / 2 + .1), R(w / 2 - .02, d / 2 - .02)], .28, rubber(), .1, .03))
    group(o, rot=(52, 0, 22))


def spark_plug():
    rings = [p for i in range(5) for p in ((.075, 1.02 + i * .05), (.088, 1.035 + i * .05), (.075, 1.05 + i * .05))]
    thread = [p for i in range(11) for p in ((.1, .12 + i * .03), (.115, .135 + i * .03))]
    return [lathe([(0, 1.5), (.04, 1.49), (.05, 1.45), (.035, 1.41), (.05, 1.37), (.05, 1.33)], steel()),
            lathe([(.05, 1.34), (.07, 1.31), *rings[::-1], (.1, .95), (.1, .75)], white()),
            lathe([(.1, .8), (.15, .78), (.15, .72), (.2, .7), (.2, .56), (.15, .54)], steel(), 6, False),
            lathe([(.16, .56), (.16, .5), (.1, .47), *thread[::-1], (.085, .1), (.06, .1)], steel()),
            lathe([(.06, .12), (.035, .05), (0, .05)], white()),
            lathe([(.018, .06), (.018, .0), (0, .0)], brass()),
            tube([(.095, 0, .1), (.095, 0, -.03), (.06, 0, -.055), (-.02, 0, -.055)], .018, steel())]


def spark_plugs():
    for i in range(4):
        group(spark_plug(), loc=(i * .42, i * .12, .2), rot=(-78, 0, -24))


def battery():
    o = [box((1.5, .95, .95), (0, 0, .475), black(), .04), box((1.54, .99, .2), (0, 0, 1.0), black(), .04),
         box((1.1, .012, .5), (0, -.478, .47), orange(), .004), box((.7, .012, .07), (-.2, -.486, .55), white(), .004),
         box((.45, .012, .07), (-.325, -.486, .4), white(), .004)]
    for x, m in ((-.55, orange()), (.55, black())):
        o.append(lathe([(0, .2), (.075, .2), (.085, .18), (.095, 0)], steel()))
        o[-1].location = (x, -.28, 1.1)
        o.append(lathe([(.1, .04), (.15, .03), (.16, 0)], m))
        o[-1].location = (x, -.28, 1.1)
    o += [box((.9, .05, .05), (0, .1, 1.16), black(), .02)]
    group(o, rot=(0, 0, 28))


def tyre_parts():
    prof = [(.64, -.2), (.68, -.27), (.8, -.31), (.92, -.29), (.975, -.24)]
    for c in (-.13, 0, .13):
        prof += [(.985, c - .05), (.985, c - .018), (.955, c - .014), (.955, c + .014), (.985, c + .018), (.985, c + .05)]
    prof += [(.975, .24), (.92, .29), (.8, .31), (.68, .27), (.64, .2), (.64, -.2)]
    o = [lathe(prof, rubber(), 180)]
    for i in range(64):
        a = TAU * i / 64
        for z, skew in ((-.205, .35), (.205, -.35), (-.065, -.5), (.065, .5)):
            b = box((.03, .062, .1), (.985 * math.cos(a), .985 * math.sin(a), z), rubber(), .006)
            b.rotation_euler = (skew, 0, a)
            o.append(b)
    return o


def tyre(): group(tyre_parts(), rot=(90, 0, 50))


def clutch():
    o = [plate([circle(.62, n=96), circle(.2), *[circle(.11, .42 * math.cos(TAU * i / 6), .42 * math.sin(TAU * i / 6), 24) for i in range(6)]], .04, steel())]
    for i in range(18):
        a = TAU * i / 18
        o += [plate([sector(.62, 1, a + .015, a + TAU / 18 - .015, 8)], .05, mat('facing', (.2, .12, .07), .2, .8), z, .006) for z in (-.04, .04)]
    o.append(plate([circle(.99, n=96), circle(.6, n=96)], .03, steel()))
    for i in range(6):
        a = TAU * i / 6
        s = helix(.075, -.12, .09, 5, .018, orange(), .3)
        s.rotation_euler, s.location = (math.pi / 2, 0, a), (.42 * math.cos(a), .42 * math.sin(a), 0)
        o.append(s)
    o.append(lathe([(.1, -.14), (.17, -.14), (.18, 0), (.17, .16), (.1, .16), (.1, -.14)], cast()))
    group(o, rot=(66, 0, 20))


def radiator():
    o = [box((1.7, .07, 1.0), (0, 0, .5), mat('fins', (.16, .165, .17), 1, .55), .005)]
    o += [box((1.72, .1, .011), (0, 0, .02 + i * .03), steel(), .003) for i in range(33)]
    o += [box((.011, .085, 1.0), (-.84 + i * .024, 0, .5), steel(), .002) for i in range(71)]
    o += [box((.16, .2, 1.1), (x, 0, .5), black(), .04) for x in (-.92, .92)]
    o += [box((1.84, .13, .05), (0, 0, z), steel(), .01) for z in (-.02, 1.02)]
    for x, z in ((-.92, .88), (.92, .14)):
        p = lathe([(.06, 0), (.085, 0), (.095, .03), (.08, .06), (.08, .3), (.06, .3)], black())
        p.rotation_euler, p.location = (-math.pi / 2, 0, 0), (x, -.36, z)
        o.append(p)
    group(o, rot=(0, 0, 24))


def glb(path, rot=(0, 0, 0), color=None):
    def build():
        bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, path))
        objs = [o for o in bpy.context.scene.objects if o.parent is None and o.type in {'MESH', 'EMPTY'}]
        for o in bpy.context.scene.objects:
            o.select_set(False)
        for m in bpy.data.materials:
            b = next((n for n in (m.node_tree.nodes if m.node_tree else []) if n.type == 'BSDF_PRINCIPLED'), None)
            if b and color and 'tire' not in m.name.lower() and 'tyre' not in m.name.lower():
                b.inputs['Base Color'].default_value = (*color, 1)
        group(objs, rot=rot)
    return build


def car(paint=(.62, .64, .67), rim=None):
    """The web model has rough normals: satin paint keeps the reflections soft enough to hide them."""
    glb('vehicles/bmw-m4-g82.glb', (0, 0, 62))()
    rims = [('chrome_2', rim, .9, .3)] if rim else []
    for name, color, metal, rough in (*rims, ('025_0_25', paint, .35, .42), ('black', (.02, .02, .022), 0, .4), ('glass', (.03, .035, .04), 0, .22)):
        m = bpy.data.materials.get(name)
        b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        for key, value in (('Base Color', (*color, 1)), ('Metallic', metal), ('Roughness', rough), ('Coat Weight', 0), ('Transmission Weight', 0), ('Alpha', 1)):
            for link in list(b.inputs[key].links):
                m.node_tree.links.remove(link)
            b.inputs[key].default_value = value


PARTS = {
    'brake-disc': (brake_disc, 10), 'brake-disc-plain': (brake_disc_plain, 12),
    'brake-pads': (brake_pads, 24), 'brake-pads-black': (brake_pads_black, 24), 'brake-shoes': (brake_shoes, 42),
    'shock': (shock, 10), 'springs': (springs, 16), 'oil-filter': (oil_filter, 20), 'air-filter': (air_filter, 14),
    'spark-plugs': (spark_plugs, 38), 'battery': (battery, 24), 'tyre': (tyre, 10), 'clutch': (clutch, 12), 'radiator': (radiator, 14),
    'wheel-y': (glb('wheels/sport-y.glb', (0, 0, 215), (.6, .62, .65)), 8), 'wheel-mesh': (glb('wheels/racing-mesh.glb', (0, 0, 215), (.42, .23, .07)), 8),
    'wheel-multi': (glb('wheels/multi-spoke.glb', (0, 0, 215), (.09, .095, .105)), 8),
    'exhaust': (glb('accessories/exhaust-titanium-dual.glb', (0, 0, 30)), 16),
    'wing': (glb('spoilers/gt-wing.glb', (0, 0, 30)), 18), 'bumper': (glb('bumpers/front-aggressive.glb', (0, 0, 30)), 18),
    'roof-box': (glb('accessories/roof-roof-box.glb', (0, 0, 35)), 20),
    # Landing page art. "BMW M4 Competition 2021" by 3DCars4U (Sketchfab, CC BY 4.0): keep the credit on the page.
    'car': (car, 9, {'size': (1800, 900)}),
    'car-modified': (lambda: car((.72, .075, .008), (.5, .3, .1)), 9, {'size': (1800, 900)}),
    # Front-on and without a floor, so the page can spin it.
    'disc-front': (lambda: group(disc(), rot=(90, 0, 0)), 0, {'floor': False}),
}


# Every product also gets a second angle (-2) and a close-up (-3) for its gallery.
for key in [k for k in PARTS if k not in ('car', 'car-modified', 'disc-front')]:
    fn, elev = PARTS[key][:2]
    PARTS[key + '-2'] = (fn, elev + 6, {'turn': 48})
    PARTS[key + '-3'] = (fn, elev + 20, {'turn': -28, 'zoom': 1.7})


# ---------------------------------------------------------------- Scene
def area(loc, size, power):
    li = bpy.data.lights.new('area', 'AREA')
    li.size, li.energy = size, power
    o = bpy.data.objects.new('area', li)
    o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)


def render(name, build, elevation, size=(900, 900), floor=True, turn=0, zoom=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    build()
    if turn:
        group([o for o in sc.objects if o.parent is None], rot=(0, 0, turn))
        bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for inst in dg.object_instances:
        if inst.object.type in {'MESH', 'CURVE'}:
            me = inst.object.to_mesh()
            if me:
                step = max(1, len(me.vertices) // 3000)
                pts += [inst.matrix_world @ me.vertices[i].co for i in range(0, len(me.vertices), step)]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    scale, mid = 2 / (hi - lo).length, (lo + hi) / 2
    root = bpy.data.objects.new('root', None)
    sc.collection.objects.link(root)
    for o in list(sc.objects):
        if o.parent is None and o is not root:
            o.parent = root
    root.scale = (scale,) * 3
    root.location = (-mid.x * scale, -mid.y * scale, -lo.z * scale)
    pts = [(p - Vector((mid.x, mid.y, lo.z))) * scale for p in pts]

    if floor:
        bpy.ops.mesh.primitive_plane_add(size=30)
        bpy.context.object.is_shadow_catcher = True
    area((-3, -3, 4.5), 3, 260)
    area((4, -1.5, 2.5), 2.5, 120)
    area((1, 4, 3.5), 3, 200)
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    bg = next((n for n in w.node_tree.nodes if n.type == 'BACKGROUND'), None)
    bg.inputs[0].default_value, bg.inputs[1].default_value = (.9, .93, 1, 1), .55

    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.data.lens = 90
    e = math.radians(elevation)
    direction = Vector((0, -math.cos(e), math.sin(e)))
    cam.rotation_euler = direction.to_track_quat('Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = size
    bpy.context.view_layer.update()
    loc, _ = cam.camera_fit_coords(bpy.context.evaluated_depsgraph_get(), [c for p in pts for c in p])
    cam.location = loc + direction * (loc.length * .14)

    cam.data.lens *= zoom

    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = 'GPU', 96, True
    sc.view_settings.view_transform, sc.view_settings.exposure = 'Standard', -.75
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)


for key, (fn, elev, *opts) in PARTS.items():
    if not ONLY or key in ONLY:
        try:
            render(key, fn, elev, **(opts[0] if opts else {}))
            print('RENDERED', key)
        except Exception as err:  # keep going: one bad part should not stop the batch
            print('FAILED', key, repr(err))
