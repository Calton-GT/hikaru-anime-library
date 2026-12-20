from pathlib import Path
from docx import Document
from lxml import etree
from pypdf import PdfReader
import zipfile,json,hashlib
ref=Path(r'C:\Users\Calton\Downloads\Telegram Desktop\Курсовая работа РПИ.docx');out=Path('docs/Курсовая_Hikaru.docx');r=Document(ref);d=Document(out)
assert len(r.sections)==len(d.sections)==2
for a,b in zip(r.sections,d.sections):
 for key in ['page_width','page_height','top_margin','bottom_margin','left_margin','right_margin','header_distance','footer_distance']:
  assert getattr(a,key)==getattr(b,key),(key,getattr(a,key),getattr(b,key))
text='\n'.join(p.text for p in d.paragraphs)+'\n'+'\n'.join(c.text for t in d.tables for row in t.rows for c in row.cells)
for word in ['Казаков','Казань','холдем','Фишка','MaxWoden','six participants','КНИТУ','831-73']:
 assert word.lower()not in text.lower(),word
assert '[ССЫЛКА НА FIGMA]'in text and 'https://hikaru-anime-library.vercel.app'in text
assert len(d.tables)==13
with zipfile.ZipFile(out)as z:
 x=etree.fromstring(z.read('word/document.xml'));ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
 bookmarks=[n for n in x.xpath('//w:bookmarkStart/@w:name',namespaces=ns) if n.startswith('Hikaru_')];fields=x.xpath('//w:fldSimple/@w:instr',namespaces=ns)+x.xpath('//w:instrText/text()',namespaces=ns)
 assert len([f for f in fields if 'PAGEREF'in f])==len(bookmarks)
 rel=etree.fromstring(z.read('word/_rels/document.xml.rels'))
 links=[e.get('Target')for e in rel if e.get('Type','').endswith('/hyperlink')]
 assert len(links)==14
result={'sections':len(d.sections),'tables':len(d.tables),'bookmark_count':len(bookmarks),'bibliography_links':len(links),'reference_sha256':hashlib.sha256(ref.read_bytes()).hexdigest(),'page_count':len(PdfReader('docs/evidence/coursework.pdf').pages),'geometry_matches_reference':True,'peer_content_scan':'passed','limitations':'Figma, remote CI and real UX are explicitly incomplete; public deployment and production measurements verified'}
Path('docs/evidence/document-qa.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(result)

