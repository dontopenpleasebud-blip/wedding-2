"""Create the Vennela ceremony arch and bell as two independent 3D models.
Blender 4.3+    blender -b --factory-startup -t 3 -P models/portico.py
Optional arguments after -- : --preview, --save-blend, --output DIRECTORY.
The default render updates dist/assets. Camera units follow the arch width of
600. Functions below use (x, y down, depth toward viewer) for the front view.
"""
import argparse
import bpy
from math import sin, cos, pi, radians, atan2, hypot
from mathutils import Vector
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--output', type=Path, default=root / 'dist' / 'assets')
parser.add_argument('--save-blend', action='store_true')
parser.add_argument('--preview', action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
args.output.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 95
scene.cycles.samples = 5 if args.preview else 80
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = False
scene.cycles.sample_clamp_indirect = 4.0
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = .025
scene.view_settings.exposure = -.72
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
world = bpy.data.worlds.new('Sunlit courtyard')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.50, .40, .34, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = .46
scene.world = world

def material(name, rgb, metal, rough, grain=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    p = tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    if grain:
        n = tree.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = 1.42
        n.inputs['Detail'].default_value = 3
        tree.links.new(tree.nodes.new('ShaderNodeTexCoord').outputs['Object'],n.inputs['Vector'])
        bump = tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = grain
        bump.inputs['Distance'].default_value = .15
        tree.links.new(n.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'], p.inputs['Normal'])
    return m

gilt = material('Raised gilt',(.96,.59,.20),.82,.27,.25)
gold = material('Buffed gold',(.98,.605,.21),.88,.19)
brass = material('Cast brass',(.75,.34,.084),.77,.27,.42)
copper = material('Oxidized recesses',(.23,.084,.025),.64,.43,.5)
ivory = material('Champagne marble',(.86,.55,.27),.14,.32,.48)
stone = material('Sandstone',(.69,.405,.214),.18,.39,.51)
enamel = material('Wine enamel',(.192,.016,.025),.38,.22)
pearl = material('Pearl',(.99,.88,.66),.14,.18)
ruby = material('Rubies',(.54,.009,.033),.33,.13)
emerald = material('Green inlay',(.02,.198,.116),.34,.19)
tau = pi*2

# Combine repeated ornaments by metal or stone, keeping the main masses
# separate for editing in the optional Blender files.
parts = {}
def ring_mesh(mat, rows):
    v, f = parts.setdefault(mat, ([], []))
    k = len(v)
    n = len(rows[0])
    for row in rows:
        v.extend((x,-d,-y) for x,y,d in row)
    for q in range(len(rows)-1):
        j = k+q*n
        f.extend((j+i,j+(i+1)%n,j+n+(i+1)%n,j+n+i) for i in range(n))

def flush(label):
    for mat,(verts,faces) in parts.items():
        data = bpy.data.meshes.new(label+' '+mat.name)
        data.from_pydata(verts,[],faces)
        data.materials.append(mat)
        data.polygons.foreach_set("use_smooth",[True]*len(faces))
        data.update()
        obj = bpy.data.objects.new(data.name,data)
        scene.collection.objects.link(obj)
    parts.clear()

def lathe(x,d,profile,mat,flutes=0,ridge=0,seg=56):
    rings = []
    for y,r in profile:
        row = []
        for i in range(seg):
            a = tau*i/seg
            w = r*(1+ridge*(.45+.55*cos(flutes*a)))
            row.append((x+w*cos(a),y,d+w*sin(a)))
        rings.append(row)
    ring_mesh(mat,rings)

def band(x,y,d,r,h,mat=gold,seg=48):
    b = min(h*.36, r*.22)
    lathe(x,d,[(y-h/2,.01),(y-h/2,r-b),(y-h/2+b*.32,r-.2*b),
               (y-h/2+b,r),(y+h/2-b,r),(y+h/2-b*.25,r-.25*b),
               (y+h/2,r-b),(y+h/2,.01)],mat,seg=seg)

def ell(mat,x,y,d,w,h=None,z=None,angle=0,segs=10):
    h = h or w
    z = z or w
    ca,sa = cos(angle),sin(angle)
    rings = []
    for k in range(7):
        t = pi*(k+.005)/6.01
        row = []
        for i in range(segs):
            a = tau*i/segs
            u,v = w*cos(a)*sin(t),-h*cos(t)
            row.append((x+ca*u-sa*v,y+sa*u+ca*v,d+z*sin(a)*sin(t)))
        rings.append(row)
    ring_mesh(mat,rings)

def bead_ring(x,y,d,r,n,s,mat):
    for i in range(n):
        a=tau*i/n
        ell(mat,x+r*cos(a),y,d+r*sin(a),s)

def lotus(x,y,d,r,gem=ruby):
    ell(copper,x,y,d,r,r,.22*r,segs=20)
    for n,off,span,width,thickness,base,mat in [(12,0,.66,.41,.18,.15,gilt),(8,.18,.42,.32,.15,.31,gold)]:
        for i in range(n):
            a = i*tau/n+off
            ell(mat,x+r*span*cos(a),y+r*span*sin(a),d+r*base,r*width,r*thickness,r*.16,a)
    ell(brass,x,y,d+r*.47,.32*r,.32*r,.15*r,segs=16)
    ell(gem,x,y,d+r*.55,.238*r,.238*r,.176*r,segs=16)

def column(x):
    d=10
    # Fluted barrel and projecting acanthus capital.
    lathe(x,d,[(81,1),(83,21),(97,21),(111,18),(122,14),(137,13),
                (156,12.5),(172,15),(176,13),(178,.1)],stone)
    lathe(x,d,[(110,17.5),(113,17),(117,16),(120,14.8),(129,13.4),
                (148,13.1),(157,13.2),(161,14),(167,15)],ivory,18,.075,108)
    for y,r,h,m in [(87,22,5,gilt),(91,21.5,3,brass),(94,22,3,gold),
                     (103,20,6,enamel),(108,20.4,4,gilt),(111,20.9,2,gold),
                     (118,17.4,3,brass),(121,16.5,2,gold),(125,15.3,1.8,gilt),
                     (152,14.7,2,gold),(156,15.3,4,brass),(159,16,2,gold),
                     (163,16.3,4,copper),(167,17.1,4,gilt),(170,16,2,gold)]:
        band(x,y,d,r,h,m)
    for y,r,n,s,m in [(97,20.4,31,1.95,pearl),(115,17.9,33,1.65,gilt),
                      (124,15,38,1.18,gold),(163,16,28,1.65,pearl)]:
        bead_ring(x,y,d,r,n,s,m)
    for i in range(14):
        a=tau*i/14
        ell(gilt,x+13.2*cos(a),138,d+13.2*sin(a),1.45,11,1.45)
        ell(brass,x+14*cos(a),132,d+14*sin(a),1.8,4.2,1.8)
    for i in (-1,0,1):
        lotus(x+i*11,103,d+20-3*abs(i),5.5,emerald if i else ruby)
    # Inverted lotus with a central pendant under each suspended corbel.
    lathe(x,d,[(170,14),(175,13),(179,9),(183,6),(184,.1)],brass,13,.08,78)
    for i in range(15):
        a=tau*i/15
        ell(gilt,x+9*cos(a),176,d+9*sin(a),3.35,7.9,3.35)
    band(x,183,d,7,2.4,gold)
    lathe(x,d,[(183,1),(185,4.2),(189,4.9),(194,3.4),(201,.04)],gold,8,.09)
    ell(ruby,x,188,d+4.6,1.7,2.4,1.2)
    flush('Bracket '+str(x))

    # Open chhatri, stepped eaves, ribbed bulb dome and kalasha.
    for i in range(8):
        a=tau*(i+.5)/8
        xx,dd=x+15*cos(a),d+15*sin(a)
        lathe(xx,dd,[(54,3.5),(60,3.5),(63,2.3),(74,2.1),(77,3),(82,3.5)],ivory,8,.07,24)
        for y in (59,63,74,79):band(xx,y,dd,3.2,1.8,gold,24)
    for y,r,h,m in [(83,21,4,stone),(80,21.8,2.6,gilt),(56,21,3,stone),
                    (53,22.5,3,gold),(50,19,4,brass)]:
        band(x,y,d,r,h,m)
    bead_ring(x,56,d,19,27,1.55,gilt)
    lathe(x,d,[(15,1),(22,4),(26,9),(29,14),(33,17),(37,18.25),(41,18),
               (46,17),(49,18),(51,17)],gilt,16,.072,128)
    for i in range(16):
        a=tau*i/16
        ell(brass,x+17.35*cos(a),47,d+17.35*sin(a),2.05,3.65,2.05)
    bead_ring(x,48.1,d,18.8,31,1.16,gold)
    band(x,23,d,7,2.5,brass)
    lathe(x,d,[(1,.03),(8,1.3),(12,3.3),(15,2.1),(18,4),(21,3),(24,1)],gold)
    band(x,17,d,4.5,1.9,gilt)
    flush('Pavilion '+str(x))


def arch():
    # Each cusp is a separate cubic. Arclength spacing keeps the string
    # of pearls uniform across the curved parts of the arch.
    segments = [
        [(22,136),(22,108),(50,91),(78,95)],
        [(78,95),(90,72),(116,65),(145,72)],
        [(145,72),(166,51),(195,47),(222,53)],
        [(222,53),(253,50),(279,42),(300,22)]
    ]
    def sample(curve,t):
        u=1-t
        return Vector(tuple(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d for a,b,c,d in zip(*curve)))
    for k,curve in enumerate(segments):
        points = [sample(curve,i/100) for i in range(101)]
        s = [0.]
        for i in range(100):
            s.append(s[-1]+(points[i+1]-points[i]).length)
        def point(rate,offset):
            a = max(0,min(s[-1],s[-1]*rate))
            idx = next((i for i in range(100) if s[i+1]>=a),99)
            t = (idx+(a-s[idx])/(s[idx+1]-s[idx]))/100
            direction=sample(curve,t+.001)-sample(curve,t-.001)
            angle=atan2(direction.y,direction.x)
            p = sample(curve,t)
            return p.x-sin(angle)*offset,p.y+cos(angle)*offset,angle
        for side in [1,-1]:
            def loc(f,o=0):
                x,y,a=point(f,o)
                return (x if side==1 else 600-x,y,a if side==1 else pi-a)
            def sweep(mat,section):
                rows=[]
                for i in range(53):
                    row = []
                    for w,z in section:
                        px,py,a=loc(i/52,w)
                        row.append((px,py,z))
                    rows.append(row if side==1 else row[::-1])
                ring_mesh(mat,rows)
            sweep(stone,[(-11,-7),(-11,6),(-10,9),(-8,10.5),(8,10.5),
                         (10,9),(11,6),(11,-7),(-11,-7)])
            sweep(copper,[(-6,10),(-6,11),(6,11),(6,10)])
            for o,w,h,r,m in [(-11.4,1.25,8,1.55,gold),(-9,1.7,10,1.7,ivory),
                               (-6.4,1.1,11.2,1.5,brass),(-4.9,.38,11.5,.6,gold),
                               (4.9,.48,11.6,.9,gold),(6.35,1.1,11.2,1.5,gilt),
                               (8.8,1.55,10,1.8,ivory),(11,1.5,8,2,brass)]:
                sweep(m,[(o+w*cos(j*tau/10),h+r*sin(j*tau/10)) for j in range(11)])
            n=round(s[-1]/3.3)
            for i in range(n):
                x,y,a=loc((i+.5)/n,8.7)
                ell(gold,x,y,11.2,1.37,1.37,1.17)
            n=round(s[-1]/12)
            for i in range(n):
                for sign in [-1,1]:
                    x,y,a=loc((i+.5)/n,2.35*sign)
                    ell(gilt,x,y,11.25,5.1,1.67,1.78,a+.19*sign*side)
                x,y,a=loc(i/n)
                ell(gold,x,y,11.9,2.6,2.66,1.77,a)
                ell(emerald if i%2 else ruby,x,y,13.4,1.5,1.5,1.2)
            for i in range(1,7):
                x,y,a=loc(i/7,-12.7)
                ell(gilt,x,y,8.6,2.15,2.1,2.3)
                ell(gold,x+side*1.1*sin(a),y-side*1.1*cos(a),8.6,.9,3.2,.93,a)
            if k!=3 or side==1:
                x,y,a=loc(1)
                lotus(x,y,13,11 if k!=3 else 15)
                if k==3:
                    ell(gold,x,8,14,2.3,6.2,2)
            if k==1:
                x,y,a=loc(.085,10.4)
                band(x,y,11,3.5,2.6)
                ell(brass,x,y+2,11,2.1,2.5,1.8)
    flush('Scalloped torana')

def pendant():
    # Alternating interlocking chain links. Each link is its own torus.
    x = 22
    for k in range(12):
        a = .41+pi/2*(k%2)
        rings=[]
        for j in range(21):
            t = j*tau/20
            row=[]
            for i in range(8):
                u=i*tau/8
                r=(1.63+.55*cos(u))*cos(t)
                row.append((x+r*cos(a)-.55*sin(u)*sin(a),
                            k*4.37+(2.96+.55*cos(u))*sin(t),
                            r*sin(a)+.55*cos(a)*sin(u)))
            rings.append(row)
        ring_mesh(gold,rings)
    for y in (4,24,47):
        ell(brass,x,y,0,2.45,3,2.45)
        band(x,y,0,2.8,1.5,gold)
    lathe(x,0,[(48,.1),(50,2.2),(53,3),(56,5),(59,4),(60,1)],gilt,8,.18)
    band(x,60,0,4.7,2,gold)
    # Thick curved rim and recessed hollow throat.
    lathe(x,0,[(59,.01),(61,5),(63,8),(65,9.7),(68,10.2),(73,10.8),
               (78,12.6),(80,14.6),(82,16.9),(84,17.4),(86,16.75),
               (85,15.5),(83,15),(79,11),(75,9),(70,8.4),(67,5.3),(66,.01)],brass,seg=96)
    for y,r in [(64,9),(68,10.55),(71,10.95),(78,13.34),(80,14.9),(84,18.2)]:
        band(x,y,0,r,1.6 if y==84 else 1,gold)
    bead_ring(x,69.5,0,10.45,28,.83,gold)
    for i in range(18):
        a=tau*i/18
        ell(gilt,x+11.5*cos(a),75,11.5*sin(a),1.28,2.65,1.28)
    lathe(x,0,[(77,1),(86,1.6),(89,3.46),(91,3.35),(94,.04)],gold)
    flush('Ringing brass bell')

def shoot(name, w, h, scale):
    origin=Vector((w/2,0,-h/2))
    def light(label,loc,radius,power,temperature):
        data=bpy.data.lights.new(label,'AREA')
        data.shape='DISK'
        data.size=radius*w
        data.energy=power*w*w
        data.color=temperature
        obj=bpy.data.objects.new(label,data)
        scene.collection.objects.link(obj)
        obj.location=origin+Vector(loc)*w
        obj.rotation_euler=(origin-obj.location).to_track_quat('-Z','Y').to_euler()
    light('Soft window',(-.54,-.54,.54),.58,15,(1,.845,.69))
    light('Pearl fill',(.62,-.36,.12),.43,6,(1,.865,.725))
    light('Amber edge',(.11,.26,.36),.41,17,(1,.71,.35))
    light('Stone bounce',(-.24,-.40,-.41),.52,2.6,(1,.64,.38))
    camera_data=bpy.data.cameras.new('Arch elevation')
    camera_data.type='ORTHO'
    camera_data.ortho_scale=max(w,h)
    camera_data.clip_end=4000
    cam=bpy.data.objects.new('Front',camera_data)
    scene.collection.objects.link(cam)
    cam.location=origin+Vector((0,-900,-73 if w>100 else -128))
    cam.rotation_euler=(origin-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=cam
    scene.render.resolution_x=int(w*scale)
    scene.render.resolution_y=int(h*scale)
    scene.render.filepath=str((args.output / (name+'.webp')).resolve())
    if args.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=str((args.output / (name+'.blend')).resolve()))
    bpy.ops.render.render(write_still=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

arch()
column(23)
column(577)
shoot('portico',600,208,1.5 if args.preview else 3.5)
pendant()
shoot('pendant',44,96,3 if args.preview else 7)

