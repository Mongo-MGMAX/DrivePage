const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const base=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const elements={},opened=[],downloads=[]; let exported;
const element=id=>elements[id]??={id, value:'',textContent:'',innerHTML:'',dataset:{},classList:{add(){},remove(){},toggle(){}},events:{},addEventListener(k,v){this.events[k]=v},focus(){}};
const document={querySelector:element,querySelectorAll(){return []},documentElement:element('root'),body:{appendChild(){}},addEventListener(k,f){if(k==='DOMContentLoaded')this.boot=f},createElement(){return {click(){downloads.push(this.href)},remove(){}}}};
const context={window:{open(u){opened.push(u)},addEventListener(){}},document,setTimeout(){},clearTimeout(){},URL:{createObjectURL(f){return f.webkitRelativePath}},Blob};
const result=vm.createContext(context);
const run=s=>vm.runInContext(s,result,{timeout:15000});
const app=read('assets/app.js');
run(read('assets/data.js'));
run(app.replace("document.addEventListener('DOMContentLoaded', boot);","window.api={MODELS,S,LIB,modelUrl,isExact,norm,compute,ingestStatic,ingestRuntime,renderLib,doDownload,showGuide,boot};"));
const {MODELS,S,LIB,modelUrl,isExact,norm,compute,ingestStatic,ingestRuntime,renderLib,doDownload,showGuide,boot}=context.window.api;
const mm=m=>m.brand+' '+m.model, local=()=>MODELS.filter(m=>m.local).map(m=>[mm(m),m.local.name]);
const toFile=(f)=>({name:f.split('/').at(-1),size:42,webkitRelativePath:f});
const fake=files=>ingestRuntime(files.map(toFile));
context.window.LOCAL_DRIVERS=[{file:'HP_LaserJet_1020_FullSolution.exe',rel:'HP/HP_LaserJet_1020_FullSolution.exe',size:99}];
boot()

const assert=require('node:assert/strict');
fake(['Win10/Epson L3251.zip','Win11/Epson L3251.zip','L3251.pdf','Epson L32510.exe']);
assert.equal(LIB.matched,2);
assert.equal(LIB.files.length,4);
assert.equal(LIB.files[3].hit,null);
const epson=MODELS.find(m=>m.model==='L3251');
doDownload(epson.id);
const rows=[...element('#libList').innerHTML.matchAll(/data-file="([^"]+)"/g)];
assert.equal(rows.length,2);
for(const r of rows) element('#libList').events.click({target:{closest(){return {dataset:{file:r[1]}}}}});
assert.deepEqual(downloads,['Win10/Epson L3251.zip','Win11/Epson L3251.zip']);
for(const name of ['HP 1020驱动.exe','HP LaserJet Pro M404dn 驱动.exe']){
  fake([name]);
  assert.ok(LIB.files.at(-1).hit, name);
}
for(const m of MODELS){
  fake([mm(m)+'.exe']);
  const f=LIB.files.at(-1);
  assert.equal(f.hit?.id,m.id,mm(m));
  renderLib(m);
  assert.ok(element('#libList').innerHTML.includes(mm(m)+' · '),mm(m));
}
element('#guide').showModal=()=>{};
for (const m of MODELS) {
  showGuide(m);
  assert.ok(element('#guideTitle').textContent.includes(m.model));
  assert.ok(element('#deviceAdvice').textContent.length>25);
}
console.log('Matched cards and labels:',MODELS.length);
if(process.argv[2]){
  context.URL.createObjectURL=blob=>{exported=blob;return 'blob:csv'};
  element('#btnExportList').onclick();
  exported.text().then(text=>fs.writeFileSync(process.argv[2],text));
}
