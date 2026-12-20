from pathlib import Path
import json
j=json.loads(Path('docs/reference-structure.json').read_text(encoding='utf8'))
print('hash',j['sha256'])
print('source paragraphs',len(j['paragraphs']))
