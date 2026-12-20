import sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
import pypdfium2 as pdfium
from PIL import Image,ImageDraw
from pathlib import Path
from pypdf import PdfReader
out=Path('docs/final-render');out.mkdir(exist_ok=True)
pdf=pdfium.PdfDocument('docs/evidence/coursework.pdf')
for i,page in enumerate(pdf):page.render(scale=1.35).to_pil().save(out/f'page-{i+1}.png')
for start in range(0,len(pdf),4):
 ims=[Image.open(out/f'page-{j+1}.png') for j in range(start,min(start+4,len(pdf)))];sheet=Image.new('RGB',(sum(x.width for x in ims),max(x.height for x in ims)+30),'#ddd');x=0
 for k,im in enumerate(ims):sheet.paste(im,(x,30));ImageDraw.Draw(sheet).text((x+10,8),str(start+k+1),fill='black');x+=im.width
 sheet.save(out/f'sheet-{start//4+1}.png')
r=PdfReader('docs/evidence/coursework.pdf')
for i,page in enumerate(r.pages):
 text=page.extract_text();print(i+1,len(text),text[:85].replace('\n',' / '),text[-70:].replace('\n',' / '))
Path('docs/final-render/extracted.txt').write_text('\n\f\n'.join(p.extract_text()for p in r.pages),encoding='utf8')
