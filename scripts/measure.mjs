import { writeFile, readdir, readFile, mkdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import {pathToFileURL} from 'node:url';
const require=createRequire(new URL('../frontend/package.json',import.meta.url));
const { chromium }=require('@playwright/test');
const {default:lighthouse}=await import(pathToFileURL(require.resolve('lighthouse')));
const {launch}=await import(pathToFileURL(require.resolve('chrome-launcher')));
const stage=process.argv[2]||'baseline';
await mkdir('docs/evidence',{recursive:true});
const files=await readdir('frontend/dist/assets');
let js=0,css=0,gzipJs=0;for(const f of files){const b=await readFile('frontend/dist/assets/'+f);if(f.endsWith('.js')){js+=b.length;gzipJs+=gzipSync(b).length}if(f.endsWith('.css'))css+=b.length}
const chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless=new','--disable-gpu','--no-sandbox']});
try{
 const result=await lighthouse('http://127.0.0.1:5173/',{port:chrome.port,output:['json','html'],onlyCategories:['performance'],formFactor:'desktop',screenEmulation:{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false},throttlingMethod:'simulate',logLevel:'error'});
 await writeFile(`docs/evidence/lighthouse-${stage}.json`,result.report[0]);await writeFile(`docs/evidence/lighthouse-${stage}.html`,result.report[1]);
 const row={stage,measuredAt:new Date().toISOString(),url:'http://127.0.0.1:5173/',mode:'local production preview, desktop, simulated throttling, single run',totalJsBytes:js,totalCssBytes:css,totalGzipJsBytes:gzipJs,FCP_ms:result.lhr.audits['first-contentful-paint'].numericValue,LCP_ms:result.lhr.audits['largest-contentful-paint'].numericValue,performance:result.lhr.categories.performance.score,chrome:result.lhr.environment.hostUserAgent};
 await writeFile(`docs/evidence/metrics-${stage}.json`,JSON.stringify(row,null,2));console.log(row);
}finally{await chrome.kill()}

