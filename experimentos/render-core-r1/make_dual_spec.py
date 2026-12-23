"""Generate a single Analysis, two independently branded executables, shared COLLECT."""
import argparse
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument("--core",required=True);p.add_argument("--studio",required=True);p.add_argument("--mini",required=True);p.add_argument("--native",required=True);p.add_argument("--out",required=True);a=p.parse_args()
core,studio,mini,native=map(lambda x:Path(x).resolve(),(a.core,a.studio,a.mini,a.native))
paths=[str(core),str(studio),str(mini)]
datas=[(str(core/"render_core.py"),"."),(str(native),"native"),(str(studio/"studio.ico"),"."),(str(mini/"mini.ico"),".")]
text=f"""# -*- mode: python ; coding: utf-8 -*-
a=Analysis([{str(core/'launcher.py')!r}],pathex={paths!r},binaries=[],datas={datas!r},hiddenimports=[],hookspath=[],hooksconfig={{}},runtime_hooks=[],excludes=['numba','torch','scipy','matplotlib','pandas'],noarchive=False,optimize=0)
pyz=PYZ(a.pure)
studio=EXE(pyz,a.scripts,[],exclude_binaries=True,name='RenderStudio',debug=False,bootloader_ignore_signals=False,strip=False,upx=True,console=False,icon=[{str(studio/'studio.ico')!r}])
mini=EXE(pyz,a.scripts,[],exclude_binaries=True,name='MiniRender',debug=False,bootloader_ignore_signals=False,strip=False,upx=True,console=False,icon=[{str(mini/'mini.ico')!r}])
coll=COLLECT(studio,mini,a.binaries,a.datas,strip=False,upx=True,upx_exclude=[],name='RenderKit')
"""
Path(a.out).write_text(text,encoding="utf-8")
