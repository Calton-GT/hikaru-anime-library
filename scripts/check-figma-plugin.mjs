// Structural dry run only; NOT evidence that Figma has executed/synced the file.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
let id = 0;
const nodes = [];
class MockNode {
  constructor(type) { this.type=type;this.id=`mock:${++id}`;this.name=type;this.x=0;this.y=0;this.width=100;this.height=100;this.children=[];this.data={};if(['FRAME','COMPONENT','INSTANCE'].includes(type))this.reactions=[];nodes.push(this); }
  appendChild(n) { if(n.parent) n.parent.children.splice(n.parent.children.indexOf(n),1); this.children.push(n);n.parent=this; }
  resize(w,h) { assert(w>0&&h>0);this.width=w;this.height=h; }
  resizeWithoutConstraints(w,h) { this.resize(w,h); }
  setPluginData(k,v) { this.data[k]=v; }
  getPluginData(k) { return this.data[k]||''; }
  findOne(fn) { for(const n of this.children) { if(fn(n)) return n;const found=n.findOne(fn);if(found)return found; }return null; }
  findAll(fn) { return this.children.flatMap(n=>[...(fn(n)?[n]:[]),...n.findAll(fn)]); }
  cloneTree() {
    const n=new MockNode(this.type);
    for(const [key,val]of Object.entries(this))if(!['id','parent','children'].includes(key))n[key]=structuredClone(val);
    for(const child of this.children)n.appendChild(child.cloneTree());
    return n;
  }
  createInstance() { const n=this.cloneTree();n.type='INSTANCE';return n; }
  async setReactionsAsync(value) {
    let p=this;while(p&&!p.getPluginData('hikaru-screen'))p=p.parent;
    for(const r of value)for(const a of r.actions)assert.notEqual(a.destinationId,p?.id,'Figma disallows self-navigation');
    this.reactions=value;
  }
}
const page=new MockNode('PAGE');page.flowStartingPoints=[{nodeId:'previous-flow',name:'Existing flow'}];
const oldNode=new MockNode('FRAME');oldNode.name='Existing user frame';oldNode.y=1000;oldNode.height=1000;page.appendChild(oldNode);
const original=JSON.stringify({name:oldNode.name,x:oldNode.x,y:oldNode.y,width:oldNode.width,height:oldNode.height});
let message='';
const figma={currentPage:page,createFrame:()=>new MockNode('FRAME'),createText:()=>new MockNode('TEXT'),createComponent:()=>new MockNode('COMPONENT'),createSection:()=>{const n=new MockNode('SECTION');page.appendChild(n);return n;},createComponentFromNode:n=>{n.type='COMPONENT';return n;},loadFontAsync:async()=>{},viewport:{scrollAndZoomIntoView:()=>{}},closePlugin:m=>{message=m;}};
const source=fs.readFileSync('figma-plugin/code.js','utf8');
assert(!/\bfetch\s*\(|\bXMLHttpRequest\b|\bshowUI\s*\(/.test(source));
await vm.runInNewContext(source,{figma,console,structuredClone});
assert(!message.startsWith('Остановлено'),message);
const section=page.children.find(n=>n.type==='SECTION');
const result=JSON.parse(section.getPluginData('hikaru-result'));
assert.equal(Object.keys(result.frames).length,24);
assert.equal(page.flowStartingPoints.length,4);
assert.equal(original,JSON.stringify({name:oldNode.name,x:oldNode.x,y:oldNode.y,width:oldNode.width,height:oldNode.height}));
const destinations=new Set(Object.values(result.frames));
for(const n of nodes)for(const reaction of n.reactions||[])for(const action of reaction.actions)assert(destinations.has(action.destinationId));
const firstNodes=nodes.length;
await vm.runInNewContext(source,{figma,console,structuredClone});
assert.equal(nodes.length,firstNodes,'Repeat should not add layers');
const report={checkedAt:new Date().toISOString(),kind:'local API mock / structural check only',frames:24,transitions:result.links,components:nodes.filter(n=>n.type==='COMPONENT').map(n=>n.name),existingMockNodeUnchanged:true,repeatedRunAddsNothing:true,figmaExecutionVerified:false,limitations:'Does not verify Figma rendering, real API behavior, Present or cloud sync.'};
fs.mkdirSync('docs/evidence',{recursive:true});
fs.writeFileSync('docs/evidence/figma-plugin-dry-run.json',JSON.stringify(report,null,2));
console.log(report);
