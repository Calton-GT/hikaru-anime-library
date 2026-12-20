from pathlib import Path
from copy import deepcopy
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from lxml import etree
import json, zipfile, hashlib, re, textwrap

ROOT = Path.cwd()
REF = Path(r"C:\Users\Calton\Downloads\Telegram Desktop\Курсовая работа РПИ.docx")
OUT = ROOT / "docs/Курсовая_Hikaru.docx"
doc = Document(REF)
source = [deepcopy(p._p) for p in doc.paragraphs]
tables = [deepcopy(t._tbl) for t in doc.tables]
body = doc._element.body
last = deepcopy(body.sectPr)
for el in list(body):
    body.remove(el)
body.append(last)


def append(el):
    body.insert(len(body) - 1, el)
    return el


def paragraph(text="", pattern=59):
    p = deepcopy(source[pattern])
    ppr = p.find(qn("w:pPr"))
    rpr = None
    for r in p.findall(qn("w:r")):
        rp = r.find(qn("w:rPr"))
        if rp is not None:
            rpr = deepcopy(rp)
            break
    for c in list(p):
        if c is not ppr:
            p.remove(c)
    r = OxmlElement("w:r")
    if rpr is not None:
        r.append(rpr)
    for j, line in enumerate(str(text).split("\n")):
        if j:
            r.append(OxmlElement("w:br"))
        t = OxmlElement("w:t")
        t.set(qn("xml:space"), "preserve")
        t.text = line
        r.append(t)
    p.append(r)
    return p


# Copy title layout, not the peer's identity or unsupported institution.
replacements = {
    2: "________________________________________",
    3: "________________________________________",
    4: "________________________________________",
    5: "________________________________________",
    6: "________________________________________",
    7: "________________________________________",
    10: "Кафедра _____________________________________________________",
    11: "Направление (специальность) ___________________________________",
    12: "Направленность (профиль, специализация) _________________________",
    13: "Группа ______________________________________________________",
    18: "на тему «Разработка веб-платформы для ведения личной аниме-библиотеки с отзывами, рейтингами и тематическими подборками на базе React»",
    20: "Исполнитель______________\t____________________",
}
for i in range(34):
    if i == 1:  # Institution-specific logo: blank as requested.
        append(paragraph("", i))
    elif i in replacements:
        append(paragraph(replacements[i], i))
    elif "Казань" in "".join(source[i].itertext()):
        append(paragraph("________________, ______ г.", i))
    else:
        append(deepcopy(source[i]))

append(paragraph("ОГЛАВЛЕНИЕ", 34))
toc_anchor = OxmlElement("w:p")
append(toc_anchor)
headings = []
bookmark_id = 100


def heading(text, level=1, newpage=True):
    global bookmark_id
    p = paragraph(text, 58 if newpage else 64)
    pr = p.find(qn("w:pPr"))
    ol = OxmlElement("w:outlineLvl")
    ol.set(qn("w:val"), str(level - 1))
    pr.append(ol)
    keep = pr.find(qn("w:keepNext"))
    if keep is not None:
        keep.set(qn("w:val"), "1")
    name = f"Hikaru_{bookmark_id}"
    bs = OxmlElement("w:bookmarkStart")
    bs.set(qn("w:id"), str(bookmark_id))
    bs.set(qn("w:name"), name)
    be = OxmlElement("w:bookmarkEnd")
    be.set(qn("w:id"), str(bookmark_id))
    p.insert(1, bs)
    p.append(be)
    bookmark_id += 1
    headings.append((text, name))
    append(p)


def p(t):
    append(paragraph(t))


def cap(t):
    pp = paragraph(t, 66)
    keep = pp.find(qn("w:pPr")).find(qn("w:keepNext"))
    if keep is not None:
        keep.set(qn("w:val"), "1")
    append(pp)


def table(headers, rows, widths=None):
    n = len(headers)
    base = tables[0 if n == 2 else 1 if n == 3 else 7]
    t = deepcopy(base)
    for tr in list(t.findall(qn("w:tr"))):
        t.remove(tr)
    grid = t.find(qn("w:tblGrid"))
    for c in list(grid):
        grid.remove(c)
    ws = widths or [int(8950 / n)] * n
    for width in ws:
        c = OxmlElement("w:gridCol")
        c.set(qn("w:w"), str(width))
        grid.append(c)
    templ = base.findall(qn("w:tr"))
    for ri, row in enumerate([headers] + rows):
        tr = deepcopy(templ[0 if ri == 0 else 1 + (ri - 1) % (len(templ) - 1)])
        cells = tr.findall(qn("w:tc"))
        while len(cells) < n:
            tr.append(deepcopy(cells[-1]))
            cells = tr.findall(qn("w:tc"))
        for cell in cells[n:]:
            tr.remove(cell)
        trpr = tr.find(qn("w:trPr"))
        if trpr is None:
            trpr = OxmlElement("w:trPr")
            tr.insert(0, trpr)
        trpr.append(OxmlElement("w:cantSplit"))
        if ri == 0:
            trpr.append(OxmlElement("w:tblHeader"))
        for ci, value in enumerate(row):
            cell = tr.findall(qn("w:tc"))[ci]
            tcp = cell.find(qn("w:tcPr"))
            cp = cell.find(qn("w:p"))
            newp = deepcopy(cp)
            ppr = newp.find(qn("w:pPr"))
            rpr = next(iter(newp.xpath(".//w:rPr")), None)
            rpr = deepcopy(rpr) if rpr is not None else None
            for ch in list(newp):
                if ch is not ppr:
                    newp.remove(ch)
            r = OxmlElement("w:r")
            if rpr is not None:
                r.append(rpr)
            tt = OxmlElement("w:t")
            tt.text = str(value)
            r.append(tt)
            newp.append(r)
            for ch in list(cell):
                if ch is not tcp:
                    cell.remove(ch)
            cell.append(newp)
            tcw = tcp.find(qn("w:tcW"))
            if tcw is not None:
                tcw.set(qn("w:w"), str(ws[ci]))
        t.append(tr)
    append(t)


def picture(path, title):
    pp = doc.add_paragraph()
    pp._p.getparent().remove(pp._p)
    append(pp._p)
    pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pp.paragraph_format.space_after = Pt(3)
    pp.paragraph_format.keep_with_next = True
    pp.add_run().add_picture(str(ROOT / path), width=Inches(4.8))
    caption = paragraph(title, 66)
    keep = caption.find(qn("w:pPr")).find(qn("w:keepNext"))
    if keep is not None:
        keep.set(qn("w:val"), "0")
    append(caption)


def code(text):
    # Listings use the reference's 12 pt contents role, not a generic style pack.
    for line in text.strip("\n").splitlines():
        for wrapped in textwrap.wrap(
            line, width=92, replace_whitespace=False, drop_whitespace=False
        ) or [""]:
            el = paragraph(wrapped, 35)
            sp = el.find(qn("w:pPr")).find(qn("w:spacing"))
            sp.set(qn("w:after"), "0")
            sp.set(qn("w:line"), "220")
            append(el)
    p("")


def filecode(path):
    code((ROOT / path).read_text(encoding="utf-8-sig"))


def metrics():
    rows = []
    for stage, label in [
        ("baseline", "Монолит"),
        ("optimized", "memo/lazy"),
        ("final", "Развитие"),
    ]:
        m = json.loads((ROOT / f"docs/evidence/metrics-{stage}.json").read_text())
        r = json.loads((ROOT / f"docs/evidence/renders-{stage}.json").read_text())
        rows.append(
            [
                label,
                f"{m['initialJsBytes']/1024:.2f}",
                f"{m['FCP_ms']/1000:.3f}",
                f"{m['LCP_ms']/1000:.3f}",
                str(r["additionalCardCommits"]),
            ]
        )
    table(
        ["Этап", "JS, KiB", "FCP, с", "LCP, с", "Обновления"],
        rows,
        [2600, 1500, 1500, 1500, 1850],
    )


# Simple authoring syntax; all formatting is cloned from the peer reference.
lines = (ROOT / "docs/coursework-content.md").read_text(encoding="utf-8-sig").splitlines()
i = 0
previous_major = False
while i < len(lines):
    line = lines[i]
    if not line.strip():
        i += 1
        continue
    if line.startswith("## "):
        heading(line[3:], 2, not previous_major)
        previous_major = False
    elif line.startswith("# "):
        heading(line[2:], 1)
        previous_major = True
    elif line.startswith("@caption "):
        cap(line[9:])
    elif line.startswith("@file "):
        filecode(Path(line[6:]))
    elif line == "@metrics":
        metrics()
    elif line.startswith("@image "):
        path, title = line[7:].split(" | ", 1)
        picture(Path(path), title)
    elif line.startswith("@link "):
        label, url = line[6:].split(" | ", 1)
        el = paragraph("", 59)
        relationship = doc.part.relate_to(
            url,
            "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
            is_external=True,
        )
        hyperlink = OxmlElement("w:hyperlink")
        hyperlink.set(qn("r:id"), relationship)
        run = OxmlElement("w:r")
        props = deepcopy(el.find(qn("w:r")).find(qn("w:rPr")))
        underline = OxmlElement("w:u")
        underline.set(qn("w:val"), "single")
        props.append(underline)
        run.append(props)
        text = OxmlElement("w:t")
        text.text = label
        run.append(text)
        hyperlink.append(run)
        el.append(hyperlink)
        append(el)
    elif line.startswith("|"):
        rows = []
        while i < len(lines) and lines[i].startswith("|"):
            rows.append([c.strip() for c in lines[i].strip("|").split("|")])
            i += 1
        table(rows[0], rows[1:])
        continue
    elif line.startswith("```"):
        block = []
        i += 1
        while i < len(lines) and not lines[i].startswith("```"):
            block.append(lines[i])
            i += 1
        code("\n".join(block))
    elif line.startswith("@ref "):
        title, url = line[5:].split(" | ", 1)
        item = paragraph(title, 176)
        # Match the source's two-part bibliographic record, keeping it together.
        pr = item.find(qn("w:pPr"))
        keep = pr.find(qn("w:keepNext"))
        if keep is None:
            keep = OxmlElement("w:keepNext")
            pr.append(keep)
        keep.set(qn("w:val"), "1")
        append(item)
        link = paragraph("", 176)
        pr = link.find(qn("w:pPr"))
        pr.find(qn("w:spacing")).set(qn("w:after"), "160")
        relationship = doc.part.relate_to(
            url,
            "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
            is_external=True,
        )
        hyperlink = OxmlElement("w:hyperlink")
        hyperlink.set(qn("r:id"), relationship)
        run = OxmlElement("w:r")
        props = deepcopy(item.find(qn("w:r")).find(qn("w:rPr")))
        underline = OxmlElement("w:u")
        underline.set(qn("w:val"), "single")
        props.append(underline)
        run.append(props)
        text = OxmlElement("w:t")
        text.text = url
        run.append(text)
        hyperlink.append(run)
        link.append(hyperlink)
        append(link)
    else:
        p(line)
        previous_major = False
    i += 1

for text, name in headings:
    entry = paragraph(text.capitalize() if text.isupper() else text, 35)
    r = OxmlElement("w:r")
    rpr = entry.find(qn("w:r")).find(qn("w:rPr"))
    if rpr is not None:
        r.append(deepcopy(rpr))
    r.append(OxmlElement("w:tab"))
    entry.append(r)
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), f" PAGEREF {name} \\h ")
    rr = OxmlElement("w:r")
    tt = OxmlElement("w:t")
    tt.text = ""
    rr.append(tt)
    field.append(rr)
    entry.append(field)
    toc_anchor.addprevious(entry)
body.remove(toc_anchor)
settings = doc.settings.element
uf = settings.find(qn("w:updateFields"))
if uf is None:
    uf = OxmlElement("w:updateFields")
    settings.append(uf)
uf.set(qn("w:val"), "true")
doc.core_properties.author = ""
doc.core_properties.last_modified_by = ""
doc.core_properties.title = "Личная аниме-библиотека на React"
doc.core_properties.subject = "Курсовая работа по РПИ"
doc.core_properties.comments = ""
doc.save(OUT)

# Remove unused peer-specific media; keep images actually used by this work.
with zipfile.ZipFile(OUT) as z:
    parts = {n: z.read(n) for n in z.namelist()}
x = etree.fromstring(parts["word/document.xml"])
used = set(
    x.xpath(
        "//@r:embed",
        namespaces={
            "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
        },
    )
)
used_links = set(
    x.xpath(
        "//@r:id",
        namespaces={
            "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
        },
    )
)
rels = etree.fromstring(parts["word/_rels/document.xml.rels"])
for rel in list(rels):
    if rel.get("Type", "").endswith("/image") and rel.get("Id") not in used:
        parts.pop("word/" + rel.get("Target"), None)
        rels.remove(rel)
    elif rel.get("Type", "").endswith("/hyperlink") and rel.get("Id") not in used_links:
        rels.remove(rel)
parts["word/_rels/document.xml.rels"] = etree.tostring(
    rels, xml_declaration=True, encoding="UTF-8", standalone=True
)
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
    for n, b in parts.items():
        z.writestr(n, b)
print("CREATED", OUT, "sections", len(doc.sections), "tables", len(doc.tables))
print("REFERENCE HASH", hashlib.sha256(REF.read_bytes()).hexdigest())
