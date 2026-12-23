InvalidOperation: Cannot create type. Only core types are supported in this language mode.
"""Blender 4.5 LTS authored procedural material fixture. No external scene or scripts loaded."""
import bpy, math, json, sys, random
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index("--")+1:]
root,out,level,light_mode,resolution,samples=args[:6]
camera_mode=args[6] if len(args)>6 else "overview"
if camera_mode not in ("overview","macro-wall","macro-floor"):raise ValueError("camera")
root=Path(root);out=Path(out);level=int(level);resolution=int(resolution);samples=int(samples)
if level not in (4,5,6,7,8) or light_mode not in ("base","studio") or resolution not in (256,384,512) or not 1<=samples<=16:raise ValueError("bounded fixture")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=samples;scene.cycles.seed=1337;scene.cycles.use_denoising=True
scene.render.threads_mode='FIXED';scene.render.threads=2;scene.render.resolution_x=resolution;scene.render.resolution_y=resolution;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.render.filepath=str(out)
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.35
scene.world=bpy.data.worlds.new('Authored studio world');scene.world.use_nodes=True;bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.19,.22,.26,1);bg.inputs['Strength'].default_value=.28
hdr=root/'environment.hdr'
if hdr.is_file() and light_mode=='studio':
    tex=scene.world.node_tree.nodes.new('ShaderNodeTexEnvironment');tex.image=bpy.data.images.load(str(hdr));scene.world.node_tree.links.new(tex.outputs['Color'],bg.inputs['Color']);bg.inputs['Strength'].default_value=.035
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
# Authored corridor: same layout, light and camera for both material sources.
from array import array
brick=material('StudioRedBrick','concrete');floor=material('StudioCobblestone','clay')
concrete=material('StudioConcrete','concrete');metal=material('StudioDiamondPlate','metal')
relief=[];height_cache={}
def grid(name,nu,nv,position,normal,uv,mat,asset,strength):
    vertices=[];faces=[];uvs=[];lo=1e9;hi=-1e9
    if level>=8 and asset not in height_cache:
        im=bpy.data.images.load(str(root/(asset+'-height.png')),check_existing=True);im.colorspace_settings.name='Non-Color'
        w,h=im.size;data=array('f',[0])*(w*h*4);im.pixels.foreach_get(data);height_cache[asset]=(w,h,data)
    for j in range(nv+1):
        for i in range(nu+1):
            u=i/nu;v=j/nv;t=uv(u,v);d=0
            if level>=8:
                w,h,data=height_cache[asset];x=int((t[0]%1)*(w-1));y=int((t[1]%1)*(h-1));d=(data[(y*w+x)*4]-.35)*strength + .003*math.sin(32*u+17*v)*math.sin(45*v)
            lo=min(lo,d);hi=max(hi,d);p=Vector(position(u,v))+d*Vector(normal(u,v));vertices.append(tuple(p));uvs.append(t)
    for j in range(nv):
        for i in range(nu):
            q=j*(nu+1)+i;faces.append((q,q+1,q+nu+2,q+nu+1))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
    layer=mesh.uv_layers.new(name='Authored repeat')
    for poly in mesh.polygons:
        poly.use_smooth=True
        for k in poly.loop_indices:layer.data[k].uv=uvs[mesh.loops[k].vertex_index]
    o=bpy.data.objects.new(name,mesh);scene.collection.objects.link(o);o.data.materials.append(mat)
    relief.append({'name':name,'vertices':len(vertices),'range_mm':[round(lo*1000,3),round(hi*1000,3)]})
grid('Cobble floor',66,200,lambda u,v:(-1.65+3.3*u,-5+13*v,0),lambda u,v:(0,0,1),lambda u,v:(u*2.2,v*8),floor,'StudioCobblestone',.065)
def wall(name,x,y0,y1,z0,z1):
    grid(name,max(4,int((y1-y0)*16)),max(3,int((z1-z0)*18)),lambda u,v:(x,y0+(y1-y0)*u,z0+(z1-z0)*v),lambda u,v:(-1 if x>0 else 1,0,0),lambda u,v:((y0+(y1-y0)*u)*.52,(z0+(z1-z0)*v)*.52),brick,'StudioRedBrick',.052)
wall('West wall',-1.65,-5,8,0,2.45)
for j in range(4):
    y=-5+3.25*j;wall('East column '+str(j),1.65,y,y+.55,0,2.45);wall('East sill '+str(j),1.65,y+.55,y+2.75,0,.8);wall('East lintel '+str(j),1.65,y+.55,y+2.75,2.1,2.45);wall('East pier '+str(j),1.65,y+2.75,y+3.25,0,2.45)
grid('Barrel arch',64,180,lambda u,v:(1.65*math.cos(math.pi*u),-5+13*v,2.45+1.65*math.sin(math.pi*u)),lambda u,v:(-math.cos(math.pi*u),0,-math.sin(math.pi*u)),lambda u,v:(u*2.8,v*6.5),brick,'StudioRedBrick',.045)
wall('Far end',-1.65,7.85,8,0,2.45)
box('End masonry',(0,8,1.7),(3.4,.18,3.4),concrete,.015)
for y in (-3,0,3,6):
    grid('Arch rib '+str(y),48,5,lambda u,v:(1.57*math.cos(math.pi*u),y-.12+.24*v,2.42+1.57*math.sin(math.pi*u)),lambda u,v:(-math.cos(math.pi*u),0,-math.sin(math.pi*u)),lambda u,v:(u*3,v*.12),concrete,'StudioConcrete',.015)
    for x in (-1.59,1.59):box('Rib pier',(x,y,1.22),(.17,.24,2.45),concrete,.02)
rust,n,l,b=node_mat('Authored iron rust');noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=7;noise.inputs['Detail'].default_value=5
ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.22;ramp.color_ramp.elements[0].color=(.045,.039,.032,1);ramp.color_ramp.elements[1].position=.69;ramp.color_ramp.elements[1].color=(.42,.103,.025,1);l.new(noise.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs['Color'],b.inputs['Base Color']);b.inputs['Metallic'].default_value=.67;b.inputs['Roughness'].default_value=.62;bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.021;bu.inputs['Strength'].default_value=.6;l.new(noise.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs['Normal'],b.inputs['Normal'])
def pipe(a,c,r,mat):
    delta=Vector(c)-Vector(a);bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=delta.length,location=(Vector(a)+Vector(c))/2);o=bpy.context.object;o.rotation_euler=delta.to_track_quat('Z','Y').to_euler();o.data.materials.append(mat)
for z in (1.93,2.13):pipe((-1.47,-5,z),(-1.47,7.8,z),.058,rust)
for y in (-3,1,5):pipe((-1.47,y,.1),(-1.47,y,2.15),.065,rust)
frame=plain('Window iron',(.045,.035,.028),.47,.6)
for j in range(4):
    y=-5+3.25*j
    for d in (.61,1.65,2.69):box('Window mullion',(1.62,y+d,1.45),(.10,.075,1.3),frame,.007)
    for z in (.82,2.08):box('Window frame',(1.62,y+1.65,z),(.10,2.15,.075),frame,.007)
water,n,l,b=node_mat('Shallow water');b.inputs['Base Color'].default_value=(.10,.095,.08,1);b.inputs['Roughness'].default_value=.75
if level>=8:
    b.inputs['Base Color'].default_value=(.85,.94,.98,1);b.inputs['Transmission Weight'].default_value=.92;b.inputs['IOR'].default_value=1.333;b.inputs['Roughness'].default_value=.018
rng=random.Random(31)
for cx,cy,rx,ry in [(.5,-2.3,.38,.95),(-.33,.1,.25,.62),(.72,3,.40,1.1)]:
    pts=[(cx,cy,.027)]
    for i in range(64):
        a=i*math.tau/64;r=1+.16*math.sin(3*a)+.09*math.sin(7*a)+rng.uniform(-.04,.04);pts.append((cx+rx*r*math.cos(a),cy+ry*r*math.sin(a),.027))
    mesh=bpy.data.meshes.new('Water surface');mesh.from_pydata(pts,[],[(0,i+1,(i+1)%64+1)for i in range(64)]);mesh.update();o=bpy.data.objects.new('Water film',mesh);scene.collection.objects.link(o);o.data.materials.append(water)
    sol=o.modifiers.new('Water thickness','SOLIDIFY');sol.thickness=.003
# Dirt blend is in material at N7; no reference-derived decals.
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,power,color,size,target,sy=None):
    d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='RECTANGLE' if sy else 'DISK';d.size=size
    if sy:d.size_y=sy
    o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;aim(o,target)
for j in range(4):
    y=-5+3.25*j;area('Window soft bounce',(1.79,y+1.65,1.65),28,(.80,.90,1),1.7,(-.8,y+2,.3),.9)
for y in (-2.5,1.0,4.5,7.0):
    pipe((0,y,3.95),(0,y,2.95),.025,frame);lamp,n,l,b=node_mat('Warm fixture');b.inputs['Base Color'].default_value=(1,.7,.3,1);b.inputs['Emission Color'].default_value=(1,.58,.18,1);b.inputs['Emission Strength'].default_value=3
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.12,location=(0,y,2.93));bpy.context.object.data.materials.append(lamp)
    area('Warm pool',(0,y,2.8),35,(1,.67,.34),.45,(0,y,0))
area('Camera fill',(0,-4.7,2),9,(.8,.88,1),1.4,(0,2,1))
# Real directional rays through window openings; low-density visible atmosphere.
sun=bpy.data.lights.new('Angled afternoon light','SUN');sun.energy=2.25;sun.angle=math.radians(2.2);sun.color=(1,.75,.47);so=bpy.data.objects.new('Angled daylight',sun);scene.collection.objects.link(so);so.location=(6,-3,7);aim(so,(-1,1,0))
vol=bpy.data.materials.new('Thin dust');vol.use_nodes=True;vn=vol.node_tree.nodes;vn.clear();outn=vn.new('ShaderNodeOutputMaterial');v=vn.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=.012;v.inputs['Anisotropy'].default_value=.4;vol.node_tree.links.new(v.outputs['Volume'],outn.inputs['Volume'])
box('Atmospheric dust volume',(0,1.5,1.95),(3.25,12.8,3.85),vol,0)
# Window and fixture bars shade the light. Authored patches from procedural dirt blend.
for y in (-2.5,1.0,4.5,7.0):
    for x in (-.13,.13):
        for d in (-.11,.11):pipe((x,y+d,2.79),(x*.75,y+d*.75,3.08),.016,frame)
    pipe((-.17,y,2.79),(.17,y,2.79),.012,frame)
bpy.ops.object.camera_add(location=(0,-4.5,1.4));cam=bpy.context.object;aim(cam,(0,7.0,1.55));cam.data.lens=22;scene.camera=cam
if camera_mode=='macro-wall':
    cam.location=(-.75,-2.8,1.17);aim(cam,(-1.65,-1.8,1.05));cam.data.lens=45
if camera_mode=='macro-floor':
    cam.location=(.15,-3.3,.7);aim(cam,(.50,-2.2,0));cam.data.lens=40
bpy.ops.render.render(write_still=True)
print("RENDER_PROOF",json.dumps({"blender":bpy.app.version_string,"device":scene.cycles.device,"threads":scene.render.threads,"level":level,"light_mode":light_mode,"camera":camera_mode,"resolution":resolution,"relief":relief,"geometry":"authored corridor","environment":True}))
