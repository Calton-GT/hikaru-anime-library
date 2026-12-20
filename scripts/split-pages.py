from pathlib import Path
import re
p=Path('frontend/src/pages/pages.tsx');s=p.read_text(encoding='utf-8-sig')
header=s[:s.index('export function Home')]
helper_start=s.index('function requireAuth');helper_end=s.index('export function Library',helper_start)
helper=s[helper_start:helper_end]
Path('frontend/src/components/PrivateGate.tsx').write_text("import {Link} from 'react-router-dom';import{Lock}from'lucide-react';\nexport "+helper,encoding='utf8')
s=s[:helper_start]+s[helper_end:]
header=header.replace("import { ReviewForm }", "import {requireAuth} from '../components/PrivateGate';import { ReviewForm }")
starts=list(re.finditer(r'export (?:function|const) (\w+)',s))
for i,m in enumerate(starts):
 name=m.group(1);body=s[m.start():starts[i+1].start() if i+1<len(starts) else len(s)]
 imports=''
 for im in re.finditer(r"import\s*\{([^}]+)\}\s*from\s*(['\"][^'\"]+['\"]);?",header):
  names=[]
  for item in im.group(1).split(','):
   item=item.strip(); ident=item.replace('type ','').split(' as ')[-1]
   if re.search(r'\b'+ident+r'\b',body):names.append(item)
  if names:imports+='import {'+', '.join(names)+'} from '+im.group(2)+';\n'
 Path(f'frontend/src/pages/{name}.tsx').write_text(imports+body+f'\nexport default {name};\n',encoding='utf8')
# Keep old combined source only in evidence, not build
p.unlink()
p=Path('frontend/src/components/ui.tsx');s=p.read_text(encoding='utf-8-sig');s="import {memo} from 'react';\n"+s
s=s.replace('export function AnimeCard(', 'export const AnimeCard = memo(function AnimeCard(')
a=s.index('export function RatingStars');s=s[:a].rstrip() + ');\n'+s[a:]
s=s.replace('onAdd}:{anime:Anime;onAdd?:()=>void}', 'onAdd}:{anime:Anime;onAdd?:()=>void}')
s=s.replace('<button className="ghost-button" onClick={onAdd}><Plus size={15}/>В библиотеку</button>', '<Link className="ghost-button" to={`/anime/${anime.id}`} onClick={onAdd}><Plus size={15}/>В библиотеку</Link>')
p.write_text(s,encoding='utf8')
p=Path('frontend/src/pages/Catalog.tsx');s=p.read_text(encoding='utf8').replace(' onAdd={()=>nav(`/anime/${a.id}`)}','');p.write_text(s,encoding='utf8')
