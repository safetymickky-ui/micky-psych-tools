// Render \( … \) and \[ … \] with KaTeX at build time, so the page needs only the KaTeX CSS.
// usage: node render_math.js page_src.html index.html   (macros \cD{…} etc. map to \htmlClass)
const fs = require("fs");
// KaTeX is resolved from the folder you run in: `npm i katex@0.16.11` there first.
const katex = require(require.resolve("katex", { paths: [process.cwd()] }));
const [, , src, dst] = process.argv;
const page = fs.readFileSync(src, "utf8");
const cut = page.indexOf("<script>");
let head = page.slice(0, cut), tail = page.slice(cut);
const macros = {
  "\\cD": "\\htmlClass{cd}{#1}", "\\cE": "\\htmlClass{ce}{#1}", "\\cM": "\\htmlClass{cm}{#1}",
  "\\cP": "\\htmlClass{cp}{#1}", "\\cB": "\\htmlClass{cb}{#1}",
};
let n = 0;
const render = (tex, display) => {
  n++;
  return katex.renderToString(tex, { displayMode: display, trust: true, strict: false, macros: { ...macros }, throwOnError: true, output: "htmlAndMathml" });
};
head = head.replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => render(t, true));
head = head.replace(/\\\(([\s\S]+?)\\\)([.,;:!?)]?)/g, (_, t, pn) => pn ? `<span style="white-space:nowrap">${render(t, false)}${pn}</span>` : render(t, false));
fs.writeFileSync(dst, head + tail);
console.log("rendered", n, "formulas");
