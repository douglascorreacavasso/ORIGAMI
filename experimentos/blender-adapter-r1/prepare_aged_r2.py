InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
import json,shutil
p=Path(__file__).parent
src=p/'corridor-cc0';dst=p/'corridor-aged';dst.mkdir(exist_ok=True)
base=json.loads((src/'manifest.json').read_text());new=p/'polyhaven/maps_cc0_aged';aged=json.loads((new/'manifest.json').read_text());replace={m['file']:m for m in aged['maps']}
for m in base['maps']:shutil.copyfile((new if m['file'] in replace else src)/m['file'],dst/m['file'])
shutil.copyfile(src/'environment.hdr',dst/'environment.hdr')
base['source']='CC0 aged';base['maps']=[replace.get(m['file'],m)for m in base['maps']];(dst/'manifest.json').write_text(json.dumps(base,indent=2))
s=(p/'render_corridor.py').read_text()
s=s.replace("default_value=.32","default_value=.035").replace("scene.view_settings.view_transform='AgX'","scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.35")
s=s.replace("d=(data[(y*w+x)*4]-.5)*strength","d=(data[(y*w+x)*4]-.35)*strength + .003*math.sin(32*u+17*v)*math.sin(45*v)")
s=s.replace("floor,'StudioCobblestone',.048","floor,'StudioCobblestone',.065").replace("brick,'StudioRedBrick',.032","brick,'StudioRedBrick',.052").replace("brick,'StudioRedBrick',.026","brick,'StudioRedBrick',.045")
s=s.replace("b.inputs['Roughness'].default_value=.045","b.inputs['Roughness'].default_value=.018").replace("b.inputs['Base Color'].default_value=(.7,.83,.87,1)","b.inputs['Base Color'].default_value=(.85,.94,.98,1)")
s=s.replace("b.inputs['Metallic'].default_value=.57;b.inputs['Roughness'].default_value=.57","b.inputs['Metallic'].default_value=.67;b.inputs['Roughness'].default_value=.62;bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.021;bu.inputs['Strength'].default_value=.6;l.new(noise.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs['Normal'],b.inputs['Normal'])")
s=s.replace("area('Window shaft',(1.79,y+1.65,1.65),180,(.83,.90,1),1.7,(-.8,y+2,.3),.9)","area('Window soft bounce',(1.79,y+1.65,1.65),28,(.80,.90,1),1.7,(-.8,y+2,.3),.9)")
s=s.replace("area('Warm pool',(0,y,2.8),65","area('Warm pool',(0,y,2.8),35").replace("area('Camera fill',(0,-4.7,2),70","area('Camera fill',(0,-4.7,2),9")
needle="bpy.ops.object.camera_add(location=(0,-4.5,1.4))"
extra="""# Real directional rays through window openings; low-density visible atmosphere.
sun=bpy.data.lights.new('Angled afternoon light','SUN');sun.energy=2.25;sun.angle=math.radians(2.2);sun.color=(1,.75,.47);so=bpy.data.objects.new('Angled daylight',sun);scene.collection.objects.link(so);so.location=(6,-3,7);aim(so,(-1,1,0))
vol=bpy.data.materials.new('Thin dust');vol.use_nodes=True;vn=vol.node_tree.nodes;vn.clear();outn=vn.new('ShaderNodeOutputMaterial');v=vn.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=.012;v.inputs['Anisotropy'].default_value=.4;vol.node_tree.links.new(v.outputs['Volume'],outn.inputs['Volume'])
box('Atmospheric dust volume',(0,1.5,1.95),(3.25,12.8,3.85),vol,0)
# Window and fixture bars shade the light. Authored patches from procedural dirt blend.
for y in (-2.5,1.0,4.5,7.0):
    for x in (-.13,.13):
        for d in (-.11,.11):pipe((x,y+d,2.79),(x*.75,y+d*.75,3.08),.016,frame)
    pipe((-.17,y,2.79),(.17,y,2.79),.012,frame)
"""
s=s.replace(needle,extra+needle).replace("'geometry':'authored corridor'","'geometry':'authored corridor R2'")
(p/'render_corridor_r2.py').write_text(s)
