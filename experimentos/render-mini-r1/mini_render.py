"""Mini Render CLI: one scene, one PNG, compact shared core."""
import argparse,json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"render-core-r1"))
from render_core import MiniRenderer,atomic
def main():
    p=argparse.ArgumentParser();p.add_argument("--renderer",required=True);p.add_argument("--cache",required=True);p.add_argument("--scene",required=True);p.add_argument("--proof");p.add_argument("--out",required=True);p.add_argument("--size",type=int,default=384);p.add_argument("--angle",type=float,default=0);p.add_argument("--fresh",action="store_true");a=p.parse_args()
    scene=json.loads(Path(a.scene).read_text(encoding="utf-8"));proof=json.loads(Path(a.proof).read_text(encoding="utf-8")) if a.proof else None
    r=MiniRenderer(a.renderer,a.cache);b,meta=r.render(scene,{"size":a.size,"angle":a.angle},proof,use_cache=not a.fresh);atomic(Path(a.out),b);print(json.dumps(meta,indent=2))
if __name__=="__main__":main()
