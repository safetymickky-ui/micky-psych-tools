"""Worked example: build the Markov study page (template + figures + real code runs + KaTeX).

    cd examples/markov/page && npm i katex@0.16.11 && pip install numpy hmmlearn && python3 build.py
"""
import html, re, subprocess, sys, pathlib
from figures import ALL

ROOT = pathlib.Path(__file__).parent
KW = r"\b(import|from|as|for|in|def|return|while|if|else|not|and|or|True|False|None|lambda|with)\b"
TOK = re.compile(r"(?P<com>#[^\n]*)|(?P<str>f?\"[^\"\n]*\")|(?P<kw>" + KW + r")|(?P<num>\b\d[\d_]*\.?\d*\b)")


def highlight(src):
    out, pos = [], 0
    for m in TOK.finditer(src):
        out.append(html.escape(src[pos:m.start()]))
        kind = m.lastgroup if m.lastgroup in ("com", "str", "kw", "num") else "kw"
        out.append(f'<span class="t-{kind}">{html.escape(m.group(0))}</span>')
        pos = m.end()
    out.append(html.escape(src[pos:]))
    return "".join(out)


CODE_CSS = """<style>
.codeb{margin:14px 0 8px;border:1px solid var(--rule);border-radius:10px;overflow:hidden;background:var(--code)}
.cbar{display:flex;justify-content:space-between;align-items:center;padding:6px 8px 6px 14px;border-bottom:1px solid var(--rule);font-size:14px;color:var(--mute)}
.cbar .btn{font:600 14px/1 Literata,Georgia,serif;min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--rule);background:var(--bg);color:var(--ink);cursor:pointer}
.codeb pre{margin:0;padding:12px 14px;overflow-x:auto;font:13px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.codeb pre.out{border-top:1px dashed var(--rule);color:var(--mute);background:var(--bg)}
.outl{font-size:13px;color:var(--mute);padding:8px 14px 0;background:var(--bg);border-top:1px solid var(--rule)}
.t-com{color:var(--mute);font-style:italic}.t-str{color:var(--e)}.t-kw{color:var(--b);font-weight:600}.t-num{color:var(--p)}
</style>"""


def code_block(fname, first):
    src = (ROOT / "code" / fname).read_text().rstrip() + "\n"
    run = subprocess.run([sys.executable, "-W", "ignore", fname], cwd=ROOT / "code",
                         capture_output=True, text=True, check=True)
    out = run.stdout.rstrip()
    block = (f'<div class="codeb"><div class="cbar"><span>{fname}</span><button class="btn copy">Copy</button></div>'
             f'<pre><code>{highlight(src)}</code></pre><div class="outl">Output</div>'
             f'<pre class="out">{html.escape(out)}</pre></div>')
    return (CODE_CSS if first else "") + block


page = (ROOT / "template.html").read_text()
for k, fn in ALL.items():
    page = page.replace("{{" + k + "}}", fn())
page = page.replace("{{code1}}", code_block("part1_chain.py", True))
page = page.replace("{{code2}}", code_block("part2_hmm.py", False))
page = page.replace("{{code3}}", code_block("part3_mdp.py", False))
page = page.replace("{{labs}}", (ROOT / "labs.html").read_text())
page = page.replace("{{script}}", "<script>\n" + (ROOT / "app.js").read_text() + "</script>")
assert "{{" not in page, re.findall(r"\{\{\w+\}\}", page)
(ROOT / "page_src.html").write_text(page)
RENDER = ROOT.parents[2] / "skills" / "study-series" / "assets" / "page" / "render_math.js"
subprocess.run(["node", str(RENDER), "page_src.html", "index.html"], cwd=ROOT, check=True)
print("built", len((ROOT / "index.html").read_text()) // 1024, "KB")
