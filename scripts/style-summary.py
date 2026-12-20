from docx import Document
from lxml import etree
D=Document(r'C:\Users\Calton\Downloads\Telegram Desktop\Курсовая работа РПИ.docx')
for i,p in enumerate(D.paragraphs):
 if i<68 or p.text.startswith(('1.','2.','3.','ЗАКЛ','СПИСОК','Таблица')):
  print(i,repr(p.text[:105]),'ALIGN',p.alignment,'BEFORE',p.paragraph_format.space_before,'AFTER',p.paragraph_format.space_after,'LINE',p.paragraph_format.line_spacing,'INDENT',p.paragraph_format.first_line_indent,'BREAK',p.paragraph_format.page_break_before,'SECT',p._p.pPr is not None and p._p.pPr.find('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}sectPr') is not None)
  if p.runs:print(' RUN',p.runs[0].font.name,p.runs[0].font.size,p.runs[0].bold,p.runs[0].font.color.rgb)
print('TABLES',len(D.tables))
for i,t in enumerate(D.tables):print(i,len(t.columns),len(t.rows),[c.width for c in t.rows[0].cells],t.rows[0].cells[0].paragraphs[0].text)
