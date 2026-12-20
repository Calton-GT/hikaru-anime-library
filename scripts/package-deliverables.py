from pathlib import Path
import zipfile,json,hashlib
root=Path.cwd();out=root/'Hikaru_проект_и_материалы.zip'
allowed_roots=['frontend','backend','api','.github','figma-plugin']
files=[]
for r in allowed_roots:
 for p in (root/r).rglob('*'):
  if not p.is_file():continue
  parts=p.relative_to(root).parts
  if any(x in {'node_modules','dist','test-results','playwright-report'}for x in parts):continue
  if (p.name.startswith('.env') and p.name!='.env.example') or '.db' in p.name or p.suffix=='.tsbuildinfo':continue
  files.append(p)
for name in ['README.md','package.json','package-lock.json','docker-compose.yml','vercel.json','.gitignore','.vercelignore']:
 files.append(root/name)
for p in (root/'docs').iterdir():
 if p.suffix in {'.md','.csv','.docx','.fig'}and not p.name in {'artifact.md','coursework-content.md'}:files.append(p)
for p in (root/'docs/evidence').iterdir():
 if p.is_file()and p.suffix in {'.json','.html','.txt','.png'}and not p.name in {'page-scan.txt'}:files.append(p)
for p in (root/'docs/evidence/baseline-source').iterdir():
 if p.is_file():files.append(p)
for name in ['fetch-catalog.mjs','measure.mjs','measure-production.mjs','measure-renders.mjs','metrics-table.py','screenshots.mjs','check-sources.mjs','check-figma-plugin.mjs']:
 files.append(root/'scripts'/name)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED)as z:
 for p in sorted(set(files)):z.write(p,p.relative_to(root))
with zipfile.ZipFile(out)as z:
 assert z.testzip()is None
 assert not any('/node_modules/'in n or '/.vercel/'in '/'+n or '.db'in Path(n).name or (Path(n).name.startswith('.env') and Path(n).name!='.env.example')for n in z.namelist())
 print('ARCHIVE',out,'files',len(z.namelist()),'bytes',out.stat().st_size)
print('DOCX', (root/'docs/Курсовая_Hikaru.docx').stat().st_size)
