# Gera changelog.js (lista de alterações mostrada no site) a partir do CHANGELOG.md do OpenVI.
# Uso: python tools/gerar_changelog.py <caminho do CHANGELOG.md>
import io, json, re, sys, html

src = io.open(sys.argv[1], encoding="utf-8").read()
vers, cur, item = [], None, None

def clean(t):
    t = re.sub(r"\s*\((?:`[^`]*`(?:,\s*)?)+[^)]*\)", "", t)          # listas de ficheiros "(`src/...`, ...)"
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    return t.strip()

for line in src.splitlines():
    m = re.match(r"^## (\S+)(?:\s+[—-]\s+(.*))?$", line)
    if m:
        cur = {"v": m.group(1), "t": (m.group(2) or "").strip(), "items": []}
        if cur["v"] == "5.17": cur["v"] = "5.17 – 5.21"
        vers.append(cur); item = None; continue
    if cur is None: continue
    m = re.match(r"^[-*] (.*)$", line)
    if m:
        txt = m.group(1)
        b = re.match(r"^\*\*(.+?)\*\*\s*:?\s*(.*)$", txt)
        if b:
            title, body = b.group(1).rstrip(":"), b.group(2)
        else:
            title, body = txt, ""
        item = {"t": clean(title), "b": clean(body)}
        cur["items"].append(item); continue
    if line.strip() and not line.startswith(" ") and not line.startswith("#"):
        item = {"t": "", "b": clean(line.strip())}                       # versões antigas: parágrafos
        cur["items"].append(item); continue
    if item and line.startswith("  ") and line.strip():
        item["b"] = (item["b"] + " " + clean(line.strip())).strip()

vers = [v for v in vers if v["items"]]
out = "// Gerado por tools/gerar_changelog.py a partir do CHANGELOG.md do OpenVI. Não editar à mão.\nwindow.OPENVI_CHANGELOG = " + json.dumps(vers, ensure_ascii=False) + ";\n"
io.open("changelog.js", "w", encoding="utf-8").write(out)
print(len(vers), "versões,", sum(len(v["items"]) for v in vers), "entradas,", len(out.encode()), "bytes")
