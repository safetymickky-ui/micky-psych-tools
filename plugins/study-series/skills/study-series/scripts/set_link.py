#!/usr/bin/env python3
"""After publishing part N+1, point part N's next-part link at it and rebuild part N.

    python3 set_link.py SERIES_DIR p12 https://claude.ai/artifact/...
Publish in reverse order (last part first), so each part is built with the real url.
"""
import json, pathlib, subprocess, sys
series, part, url = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3]
f = series / "links.json"
L = json.loads(f.read_text()) if f.exists() else {}
L.setdefault(part, {})["url"] = url
f.write_text(json.dumps(L, ensure_ascii=False, indent=1) + "\n")
subprocess.run([sys.executable, str(pathlib.Path(__file__).with_name("build_labs.py")), str(series), part], check=True, capture_output=True)
html = (series / "out" / f"{part}.html").read_text()
print(part, "->", url, "| link in page:", html.count(url))
