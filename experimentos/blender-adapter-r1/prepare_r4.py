InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
p=Path(__file__).parent
s=(p/'render_corridor_r3.py').read_text()
s=s.replace("floor=material('StudioCobblestone','clay')","floor=material('StudioCobblestone','concrete')")
# reduce source polygon intensity; not disabling reflections or altering IOR
s=s.replace("area('Window soft bounce',(1.79,y+1.65,1.65),54","area('Window soft bounce',(1.79,y+1.65,1.65),16")
s=s.replace("d.energy=240;d.color=(1,.82,.55)","d.energy=170;d.color=(1,.82,.55)")
s=s.replace("sun.energy=2.25","sun.energy=2.8")
s=s.replace("b.inputs['Roughness'].default_value=.08 if level<8 else .025","b.inputs['Roughness'].default_value=.08 if level<8 else .06")
s=s.replace("'roughness':.08 if level<8 else .025","'roughness':.08 if level<8 else .06")
s=s.replace('"geometry":"authored corridor R3"','"geometry":"authored corridor R4","dry_floor_roughness_range":[.42,.86],"dry_floor_coat_weight":0')
(p/'render_corridor_r4.py').write_text(s)
