InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
p=Path(__file__).parent
s=(p/'render_corridor_r2.py').read_text()
s=s.replace("camera_mode=args[6] if len(args)>6 else \"overview\"","camera_mode=args[6] if len(args)>6 else \"overview\"\nwet_mode=args[7] if len(args)>7 else 'wet'\nif wet_mode not in ('wet','dry'):raise ValueError('wet_mode')")
s=s.replace("relief=[];height_cache={}","relief=[];height_cache={};floor_surface=[]\nbasins=[(.50,-2.3,.37,.85),(-.33,.1,.25,.62),(.72,3,.4,1.1)]\ndef basin_depth(x,y):\n    return max([.044*max(0,1-((x-a)/rx)**2-((y-b)/ry)**2)**2 for a,b,rx,ry in basins])")
s=s.replace("vertices.append(tuple(p));uvs.append(t)","\n            if name=='Cobble floor':p.z=.021+d-basin_depth(p.x,p.y)\n            vertices.append(tuple(p));uvs.append(t)")
s=s.replace("faces.append((q,q+1,q+nu+2,q+nu+1))","faces.extend([(q,q+1,q+nu+2),(q,q+nu+2,q+nu+1)])")
s=s.replace("mesh=bpy.data.meshes.new(name);mesh.from_pydata","if name=='Cobble floor':floor_surface.extend([[vertices[k] for k in face] for face in faces])\n    mesh=bpy.data.meshes.new(name);mesh.from_pydata")
s=s.replace("grid('Cobble floor',66,200","grid('Cobble floor',100,260").replace("floor,'StudioCobblestone',.065","floor,'StudioCobblestone',.045")
# documented same UV scales but aged brick texture is 2m source; reduce repeat slightly for bricks larger.
s=s.replace(")*.52,(z0+(z1-z0)*v)*.52",")*.40,(z0+(z1-z0)*v)*.40")
i=s.index("rust,n,l,b=");j=s.index("def pipe",i)
s=s[:i]+"""rust,n,l,b=node_mat('Authored oxidized iron')
noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=7.5;noise.inputs['Detail'].default_value=5
coord=n.new('ShaderNodeTexCoord');l.new(coord.outputs['Object'],noise.inputs['Vector'])
ramp=n.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position=.13;ramp.color_ramp.elements[0].color=(.024,.026,.025,1)
ramp.color_ramp.elements[1].position=.82;ramp.color_ramp.elements[1].color=(.20,.062,.019,1)
e=ramp.color_ramp.elements.new(.60);e.color=(.045,.040,.035,1)
l.new(noise.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs['Color'],b.inputs['Base Color'])
l.new(map_range(n,l,noise.outputs['Fac'],.92,.05),b.inputs['Metallic'])
l.new(map_range(n,l,noise.outputs['Fac'],.35,.88),b.inputs['Roughness'])
bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.009;bu.inputs['Strength'].default_value=.65;l.new(noise.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs['Normal'],b.inputs['Normal'])
""" +s[j:]
s=s.replace("o.data.materials.append(mat)\nfor z", "o.data.materials.append(mat)\n    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4\nfor z")
s=s.replace("frame=plain('Window iron'","for y in (-3,1,5):\n    for z in (1.93,2.13):pipe((-1.47,y-.055,z),(-1.47,y+.055,z),.079,rust)\nframe=plain('Window iron'")
i=s.index("water,n,l,b=");j=s.index("# Dirt blend",i)
s=s[:i]+"""# Clip each floor triangle against the common hydrostatic plane; no solidify or fake elevated polygons.
# Only selected depressed zones are eligible; N5 and N8 differ in roughness/normal and displacement.
water,n,l,b=node_mat('Clear water-air boundary');b.inputs['Base Color'].default_value=(1,1,1,1);b.inputs['Transmission Weight'].default_value=1;b.inputs['IOR'].default_value=1.333;b.inputs['Roughness'].default_value=.08 if level<8 else .025
water_level=.008
wet_area=0.0;max_depth=0.0;water_faces=[];water_vertices=[];unbounded_edges=0
def inside_basin(x,y):
    return any(((x-a)/rx)**2+((y-b)/ry)**2<.90 for a,b,rx,ry in basins)
for tri in floor_surface:
    if not all(inside_basin(v[0],v[1]) for v in tri):continue
    poly=[]
    for i,a in enumerate(tri):
        b=tri[(i+1)%3];inside=a[2]<water_level;inside_next=b[2]<water_level
        if inside:poly.append((a[0],a[1],water_level));max_depth=max(max_depth,water_level-a[2])
        if inside!=inside_next:
            t=(water_level-a[2])/(b[2]-a[2]);poly.append((a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),water_level))
    if len(poly)<3:continue
    a=abs(sum(poly[k][0]*poly[(k+1)%len(poly)][1]-poly[(k+1)%len(poly)][0]*poly[k][1] for k in range(len(poly))))/2
    if a<1e-10:continue
    wet_area+=a;idx=len(water_vertices);water_vertices.extend(poly);water_faces.append(tuple(range(idx,idx+len(poly))))
if wet_mode=='wet' and water_faces:
    mesh=bpy.data.meshes.new('Clipped shallow surface');mesh.from_pydata(water_vertices,[],water_faces);mesh.update()
    o=bpy.data.objects.new('Hydrostatic water-air surface',mesh);scene.collection.objects.link(o);o.data.materials.append(water)
water_proof={'mode':wet_mode,'level_z_m':water_level,'candidate_wet_area_m2':wet_area,'max_depth_m':max_depth,'water_faces':len(water_faces) if wet_mode=='wet' else 0,'surface_thickness_m':0,'method':'clip floor triangles at common z inside authored basins; no thickness; flat water surface','transmission':1.0,'ior':1.333,'roughness':.08 if level<8 else .025}
""" +s[j:]
s=s.replace("area('Window soft bounce',(1.79,y+1.65,1.65),28","area('Window soft bounce',(1.79,y+1.65,1.65),54")
# sun direction shallower so rays cross opening and reach floor; use multiple matched spot lights outside openings
s=s.replace("so.location=(6,-3,7);aim(so,(-1,1,0))","so.location=(8,-3,4.5);aim(so,(-1,1,0))\nfor j in range(4):\n    y=-5+3.25*j;d=bpy.data.lights.new('Window directed beam','SPOT');d.energy=240;d.color=(1,.82,.55);d.spot_size=math.radians(40);d.spot_blend=.16;d.shadow_soft_size=.08;o=bpy.data.objects.new('Window directed beam',d);scene.collection.objects.link(o);o.location=(1.85,y+1.8,1.85);aim(o,(-.9,y+2.4,.2))")
s=s.replace("default_value=.012;v.inputs['Anisotropy']","default_value=.025;v.inputs['Anisotropy']")
# actual fixture: cylinder capped housing with emitted lamp while keeping same fixture centers
s=s.replace("bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.12,location=(0,y,2.93));bpy.context.object.data.materials.append(lamp)","pipe((0,y,2.84),(0,y,3.04),.075,lamp);pipe((0,y,2.80),(0,y,2.83),.125,frame);pipe((0,y,3.04),(0,y,3.10),.145,frame)")
s=s.replace('"geometry":"authored corridor","environment":True','"geometry":"authored corridor R3","environment":True,"water":water_proof')
(p/'render_corridor_r3.py').write_text(s)
