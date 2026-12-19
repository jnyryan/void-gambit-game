#!/usr/bin/env python3
"""Join src/ back into one standalone page: dist/index.html.

No dependencies. Run:  python3 build.py

How the pieces fit:
  src/index.html   page template with {{CSS}} and {{JS}} slots
  src/style.css    goes into {{CSS}}
  src/js/00-engine.js
                   chess rules + AI. Plain top-level code, so Node can load it too (tests/perft.js).
  src/js/10-*.js .. 90-*.js
                   the game itself, joined in filename order inside one closure
                   (see BROWSER_OPEN / BROWSER_CLOSE). They are fragments of one
                   script, not modules: they share variables, and order matters
                   for top-level `const`/`let` that run at load time.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
SRC, DIST = ROOT / "src", ROOT / "dist"

BROWSER_OPEN = "if(typeof document!=='undefined'){ (function(){\n"
BROWSER_CLOSE = "})(); }\n"


def build() -> pathlib.Path:
    js_files = sorted((SRC / "js").glob("*.js"))
    engine, game = js_files[0], js_files[1:]
    assert engine.name.startswith("00-"), "engine must be the first file"
    js = engine.read_text(encoding="utf-8") + BROWSER_OPEN
    js += "".join(f.read_text(encoding="utf-8") for f in game) + BROWSER_CLOSE
    page = (SRC / "index.html").read_text(encoding="utf-8")
    page = page.replace("{{CSS}}", (SRC / "style.css").read_text(encoding="utf-8"), 1)
    page = page.replace("{{JS}}", js, 1)
    DIST.mkdir(exist_ok=True)
    out = DIST / "index.html"
    out.write_text(page, encoding="utf-8")
    return out


if __name__ == "__main__":
    out = build()
    print(f"built {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")
