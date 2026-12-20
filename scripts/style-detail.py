from docx import Document
from lxml import etree
D=Document(r'C:\Users\Calton\Downloads\Telegram Desktop\Курсовая работа РПИ.docx');W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
for i in [33,34,35,58,59,60,64,65,66,70,78,84,90,91,132,170,175,176,177]:
 p=D.paragraphs[i];print(i,p.text[:80]);print(etree.tostring(p._p.pPr,encoding='unicode').split('>')[1:] if p._p.pPr is not None else 'none');print('run',[(r.text[:25],r.font.size.pt if r.font.size else None,r.font.name) for r in p.runs[:2]])
