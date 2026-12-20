from docx import Document
from lxml import etree
from pathlib import Path
import json,hashlib,pypdfium2 as pdfium
ref=Path(r'C:\Users\Calton\Downloads\Telegram Desktop\Курсовая работа РПИ.docx')
d=Document(ref)
items=[]
for i,p in enumerate(d.paragraphs):
 if p.text.strip():
  items.append({'i':i,'text':p.text,'style':p.style.name,'pPr':etree.tostring(p._p.pPr,encoding='unicode') if p._p.pPr is not None else '', 'runs':[{'text':r.text,'rPr':etree.tostring(r._r.rPr,encoding='unicode') if r._r.rPr is not None else ''} for r in p.runs]})
Path('docs/reference-structure.json').write_text(json.dumps({'sha256':hashlib.sha256(ref.read_bytes()).hexdigest(),'paragraphs':items,'tables':[[[c.text for c in row.cells]for row in t.rows]for t in d.tables]},ensure_ascii=False,indent=2),encoding='utf8')
for item in items[:80]:print(item['i'],item['style'],item['text'][:130],item['pPr'][:700], item['runs'][:1])
pdf=pdfium.PdfDocument('docs/reference-render/reference.pdf')
for i,page in enumerate(pdf):page.render(scale=1).to_pil().save(f'docs/reference-render/page-{i+1}.png')
from PIL import Image,ImageOps,ImageDraw
for start in range(0,len(pdf),5):
 ims=[Image.open(f'docs/reference-render/page-{j+1}.png') for j in range(start,min(start+5,len(pdf)))];sheet=Image.new('RGB',(sum(x.width for x in ims),max(x.height for x in ims)+30),'#ddd');x=0
 for k,im in enumerate(ims):sheet.paste(im,(x,30));ImageDraw.Draw(sheet).text((x+10,8),str(start+k+1),fill='black');x+=im.width
 sheet.save(f'docs/reference-render/sheet-{start//5+1}.png')

