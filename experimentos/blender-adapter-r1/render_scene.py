InvalidOperation: Cannot create type. Only core types are supported in this language mode.
"""Blender 4.5 LTS authored procedural material fixture. No external scene or scripts loaded."""
import bpy, math, json, sys, random
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index("--")+1:]
root,out,level,light_mode,resolution,samples=args[:6]
camera_mode=args[6] if len(args)>6 else "overview"
if camera_mode not in ("overview","wet","wood","metal"):raise ValueError("camera")
root=Path(root);out=Path(out);level=int(level);resolution=int(resolution);samples=int(samples)
if level not in (4,5,6,7,8) or light_mode not in ("base","studio") or resolution not in (256,384,512) or not 1<=samples<=16:raise ValueError("bounded fixture")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=samples;scene.cycles.seed=1337;scene.cycles.use_denoising=True
scene.render.threads_mode='FIXED';scene.render.threads=2;scene.render.resolution_x=resolution;scene.render.resolution_y=resolution;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.render.filepath=str(out)
scene.view_settings.view_transform='AgX'
scene.world=bpy.data.worlds.new('Authored studio world');scene.world.use_nodes=True;bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.19,.22,.26,1);bg.inputs['Strength'].default_value=.28
hdr=root/'environment.hdr'
if hdr.is_file() and light_mode=='studio':
    tex=scene.world.node_tree.nodes.new('ShaderNodeTexEnvironment');tex.image=bpy.data.images.load(str(hdr));scene.world.node_tree.links.new(tex.outputs['Color'],bg.inputs['Color']);bg.inputs['Strength'].default_value=.32
def node_mat(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;return m,n,m.node_tree.links,n.get('Principled BSDF')
def image_node(n,mat,ch):
    p=root/(mat+'-'+ch+'.png')
    img=bpy.data.images.load(str(p),check_existing=True)
    img.colorspace_settings.name='sRGB' if ch=='albedo' else 'Non-Color'
    tex=n.new('ShaderNodeTexImage');tex.image=img;tex.extension='REPEAT';return tex
def map_range(n,l,socket,lo,hi):
    x=n.new('ShaderNodeMapRange');x.inputs['To Min'].default_value=lo;x.inputs['To Max'].default_value=hi;l.new(socket,x.inputs['Value']);return x.outputs['Result']
def material(mat,kind):
    m,n,l,b=node_mat(mat);alb=image_node(n,mat,'albedo');normal=image_node(n,mat,'normal')
    l.new(alb.outputs['Color'],b.inputs['Base Color'])
    nm=n.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.65;l.new(normal.outputs['Color'],nm.inputs['Color']);l.new(nm.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.73;b.inputs['Metallic'].default_value=0
    if level>=5:
        rough=image_node(n,mat,'roughness')
        limits={'wood':(.42,.85),'concrete':(.42,.86),'clay':(.09,.48),'metal':(.13,.42),'tile':(.10,.31)}
        l.new(map_range(n,l,rough.outputs['Color'],*limits[kind]),b.inputs['Roughness'])
        metal=image_node(n,mat,'metallic')
        if kind=='metal':l.new(map_range(n,l,metal.outputs['Color'],.58,.94),b.inputs['Metallic'])
    if level>=6:
        h=image_node(n,mat,'height');bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.5;bump.inputs['Distance'].default_value=.035;l.new(h.outputs['Color'],bump.inputs['Height']);l.new(nm.outputs['Normal'],bump.inputs['Normal']);l.new(bump.outputs['Normal'],b.inputs['Normal'])
        noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=105;noise.inputs['Detail'].default_value=3;micro=n.new('ShaderNodeBump');micro.inputs['Strength'].default_value=.22;micro.inputs['Distance'].default_value=.009;l.new(noise.outputs['Fac'],micro.inputs['Height']);l.new(bump.outputs['Normal'],micro.inputs['Normal']);l.new(micro.outputs['Normal'],b.inputs['Normal'])
    if level>=7 and kind in ('wood','concrete','clay'):
        grain=n.new('ShaderNodeTexNoise');grain.inputs['Scale'].default_value=5.2;grain.inputs['Detail'].default_value=5;grain.inputs['Roughness'].default_value=.78
        ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.23;ramp.color_ramp.elements[0].color=(.55,.51,.46,1);ramp.color_ramp.elements[1].position=.82;ramp.color_ramp.elements[1].color=(1,.97,.93,1);l.new(grain.outputs['Fac'],ramp.inputs[0])
        mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.26;l.new(alb.outputs['Color'],mix.inputs[1]);l.new(ramp.outputs['Color'],mix.inputs[2]);l.new(mix.outputs['Color'],b.inputs['Base Color'])
    if level>=8 and kind in ('clay','tile','metal'):
        b.inputs['Coat Weight'].default_value={'clay':.38,'tile':.75,'metal':.16}[kind]
        b.inputs['Coat Roughness'].default_value={'clay':.09,'tile':.10,'metal':.23}[kind]
    return m
def plain(name,color,rough=.65,metal=0):
    m,n,l,b=node_mat(name);b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m
def box(name,loc,dim,mat,bevel=.055):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
    if bevel:
        md=o.modifiers.new('Soft manufactured edge','BEVEL');md.width=bevel;md.segments=3
        md=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return o
deck=plain('Matte dark display',(.035,.044,.055),.66);box('Display floor',(0,0,-.16),(8,7,.25),deck,.08)
items=[('StudioWeatheredWood','wood',(-1.48,.87,.10)),('StudioConcrete','concrete',(0,.87,.10)),('StudioClayWet','clay',(1.48,.87,.10)),('StudioDiamondPlate','metal',(-.75,-.70,.10)),('StudioCeramicTile','tile',(.75,-.70,.10))]
for name,kind,loc in items:
    box(name,loc,(1.24,1.24,.22),material(name,kind),.065)
# Puddle geometry is authored and same in all passes; only wet optics change.
water,n,l,b=node_mat('Water optics candidate')
b.inputs['Base Color'].default_value=(.09,.085,.075,1);b.inputs['Metallic'].default_value=0;b.inputs['Roughness'].default_value=.74
if level>=8:
    b.inputs['Base Color'].default_value=(.72,.83,.88,1);b.inputs['Transmission Weight'].default_value=.94;b.inputs['IOR'].default_value=1.333;b.inputs['Roughness'].default_value=.075;b.inputs['Coat Weight'].default_value=.25
    noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=31;noise.inputs['Detail'].default_value=2.5;micro=n.new('ShaderNodeBump');micro.inputs['Strength'].default_value=.12;micro.inputs['Distance'].default_value=.004;l.new(noise.outputs['Fac'],micro.inputs['Height']);l.new(micro.outputs['Normal'],b.inputs['Normal'])
rng=random.Random(43)
def puddle(cx,cy,rx,ry):
    N=36;v=[(cx,cy,.218)]
    for i in range(N):
        a=i*math.tau/N;r=1+.115*math.sin(3*a+.4)+.067*math.sin(7*a)+rng.uniform(-.035,.035);v.append((cx+rx*r*math.cos(a),cy+ry*r*math.sin(a),.218))
    mesh=bpy.data.meshes.new('Irregular puddle');mesh.from_pydata(v,[],[(0,i+1,(i+1)%N+1) for i in range(N)]);mesh.update();o=bpy.data.objects.new('Puddle',mesh);scene.collection.objects.link(o);o.data.materials.append(water)
    s=o.modifiers.new('Shallow film','SOLIDIFY');s.thickness=.003
puddle(1.34,.83,.32,.24);puddle(1.77,1.13,.13,.14)
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,power,color,size,target=(0,0,0),shape='DISK',sy=None):
    d=bpy.data.lights.new(name,'AREA');d.energy=power*(.48 if hdr.is_file() and light_mode=='studio' else 1);d.color=color;d.shape=shape;d.size=size
    if sy is not None:d.size_y=sy
    o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;aim(o,target);return o
area('Key',(1,-4,5),720,(1,.91,.79),4.5)
area('Fill',(-4,-1,3),260,(.78,.87,1),4)
if light_mode=='studio':
    area('Reflective warm strip',(1.5,3.6,3.7),1000,(1,.86,.67),3.1,(0,0,0),'RECTANGLE',.65)
    area('Cool rim',(-3,2.4,2.7),680,(.55,.75,1),2.2,(0,0,0),'RECTANGLE',.55)
bpy.ops.object.camera_add(location=(3.4,-5.2,5.8));cam=bpy.context.object;aim(cam,(0,.12,0));cam.data.type='ORTHO';cam.data.ortho_scale=5.85;scene.camera=cam
if camera_mode!='overview':
    target={'wet':(1.48,.87,.12),'wood':(-1.48,.87,.12),'metal':(-.75,-.70,.12)}[camera_mode];cam.location=Vector(target)+Vector((1.6,-2.5,2.8));aim(cam,target);cam.data.ortho_scale=1.8
bpy.ops.render.render(write_still=True)
print("RENDER_PROOF",json.dumps({"blender":bpy.app.version_string,"engine":scene.render.engine,"device":scene.cycles.device,"threads":scene.render.threads,"level":level,"light_mode":light_mode,"resolution":resolution,"samples":samples,"materials":5,"camera":camera_mode,"environment":bool(hdr.is_file() and light_mode=="studio")}))
