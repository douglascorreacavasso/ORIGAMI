"""Windows shared launcher for Studio and Mini; no auto-install/network."""
import os,sys,json,traceback
from pathlib import Path
HERE=Path(getattr(sys,"_MEIPASS",Path(__file__).resolve().parent))
def main():
    args=sys.argv[1:]
    mode="mini" if "mini" in Path(sys.executable).stem.lower() else "studio"
    if "--mode" in args:
        i=args.index("--mode");mode=args[i+1];del args[i:i+2]
    receipt=None
    if "--receipt" in args:
        i=args.index("--receipt");receipt=Path(args[i+1]);del args[i:i+2]
    if not args:
        renderer=HERE/"native"/"render_r13.py"
        cache=Path(os.environ.get("LOCALAPPDATA",str(Path.home())))/"RenderKitR1"/"cache"
        args=["--renderer",str(renderer),"--cache",str(cache)]
    sys.argv=[sys.argv[0]]+args
    try:
        if mode=="mini":
            import mini_ui;mini_ui.main()
        elif mode=="studio":
            import studio;studio.main()
        else:raise ValueError("mode")
        if receipt:receipt.write_text(json.dumps({"mode":mode,"status":"PASS"}),encoding="utf-8")
    except BaseException as e:
        if receipt:receipt.write_text(json.dumps({"mode":mode,"status":"FAIL","error":str(e),"trace":traceback.format_exc()}),encoding="utf-8")
        raise
if __name__=="__main__":main()
