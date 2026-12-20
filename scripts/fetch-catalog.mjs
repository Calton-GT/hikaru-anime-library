import {writeFile} from 'node:fs/promises';
import {normalize} from '../backend/src/catalog.js';
const r=await fetch('https://shikimori.one/api/animes?limit=24&order=ranked&censored=true',{headers:{'User-Agent':'AnimeLibraryCoursework/1.0'},signal:AbortSignal.timeout(20000)});
if(!r.ok)throw Error(r.status);
const raw=await r.json();
await writeFile('backend/data/catalog-snapshot.json',JSON.stringify({fetchedAt:new Date().toISOString(),url:r.url,items:raw.map(normalize)},null,2));
console.log('Saved verified external snapshot:',raw.length);
