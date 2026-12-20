from pathlib import Path
for f in ['Library','Collections','CollectionDetail']:
 p=Path(f'frontend/src/pages/{f}.tsx');s=p.read_text(encoding='utf8').replace('import { useEffect, useState }','import { useCallback, useEffect, useState }');s=s.replace('const load = () => {','const load = useCallback(() => {',1)
 deps='[user, slug]'if f=='CollectionDetail'else'[user]'
 s=s.replace('  };\n  useEffect(() => {\n    Promise.resolve().then(load);\n  }, '+deps+');','  }, '+deps+');\n  useEffect(() => {\n    Promise.resolve().then(load);\n  }, [load]);',1)
 p.write_text(s,encoding='utf8')
