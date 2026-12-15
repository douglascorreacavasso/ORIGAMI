"""Apply the reviewed classroom module without modifying other embedded scripts."""
import argparse
from pathlib import Path
import os
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MARK = "<script>/* js/modo_aula.js */"

def fingerprint(text):
    h = 2166136261
    b = text.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h = ((h ^ int.from_bytes(b[i:i+2], "little")) * 16777619) & 0xffffffff
    return len(b) // 2, h

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--apply", action="store_true")
    args = p.parse_args()
    index = ROOT / "index.html"
    raw = index.read_bytes()
    page = raw.decode("utf-8")
    candidate = (ROOT / "js/modo_aula.v1.js").read_bytes().decode("utf-8")
    if page.count(MARK) != 1 or not candidate.startswith("/* js/modo_aula.js */") or "</script>" in candidate.lower():
        raise SystemExit("Unexpected module boundary. No changes made.")
    a = page.index(MARK) + len("<script>")
    b = page.index("</script>", a)
    previous = page[a:b]
    if previous == candidate:
        print("Already applied.")
        return
    if fingerprint(previous) != (77716, 922096245):
        raise SystemExit("Classroom module changed since review. Rebase manually; no changes made.")
    if not args.apply:
        print("Compatible source. Run again with --apply to replace only the classroom module.")
        return
    output = (page[:a] + candidate + page[b:]).encode("utf-8")
    with tempfile.NamedTemporaryFile(dir=ROOT, delete=False) as fh:
        fh.write(output)
        temp = Path(fh.name)
    try:
        os.chmod(temp, index.stat().st_mode)
        os.replace(temp, index)
    finally:
        temp.unlink(missing_ok=True)
    print("Applied. Review git diff and test browser before publishing.")

if __name__ == "__main__":
    main()
