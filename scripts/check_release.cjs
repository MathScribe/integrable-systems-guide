// Offline checks run against the compiled script, including the real catalogue.
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const dir=__dirname+'/../src/';
const source=name=>fs.readFileSync(dir+name,'utf8');
const html=source('index.html');
assert(!html.match(/<footer[\s\S]*?group-work[\s\S]*?<\/footer>/),'Personal archive in global footer');
assert(html.includes('href="https://github.com/MathScribe/integrable-systems-guide"'),'Missing GitHub project link');
const sandbox={URL,URLSearchParams,console,innerWidth:1360,history:{},location:{hash:'#home'},
  document:{compatMode:'CSS1Compat',querySelector:()=>({addEventListener(){}}),querySelectorAll:()=>[],addEventListener(){}},
  addEventListener(){},katex:require('../src/vendor/katex/katex.min.js')};
sandbox.window=sandbox;
const vmGuide=vm.createContext(sandbox);
const program=fs.readFileSync(0,'utf8'), boot=program.lastIndexOf('render();');
assert(boot>0);
vm.runInContext(program.slice(0,boot),vmGuide,{filename:'guide.js'});
const run=code=>vm.runInContext(code,vmGuide);
assert(run('papers.length>0&&radar.length>0&&groupWorks.length>0'));
assert(run('papers.every(p=>p.auth.length===p.authors.length&&p.auth.every(a=>authors.has(a)))'));
assert(run('groupWorks.every(p=>p.auth.includes(LING))&&papers.every(p=>p.auth.includes(LING)===lingIDs.has(p.id))'));
assert(run('db.names.every(r=>r.refs.every(([id,k,raw])=>P.get(id).authors[k-1]===raw&&P.get(id).auth[k-1]===r.en))'));
assert(run(`db.names.every(r=>{
  const parts=fullNames.get(r.en).split(' '), reversed=parts.pop()+parts.join('');
  return [r.zh,r.en,reversed].every(q=>signatures.get(flat(q))?.has(r.en))
})`));
assert(run(`!papers.some(p=>[p.cn,p.title,p.lead,p.detail,p.method].some(s=>s&&rich(s).includes('tex-fallback')))`));
assert(run(`['home','radar','brief','problems','problems?view=detail','resources','group-work','about',
 ...problems.map(q=>'problem?id='+q.id),...briefs.map(b=>b.path.slice(1))].every(path=>{
 [current,param]=split('#'+path);
 const body=view();
 return !['tex-fallback','>undefined<','>NaN<','[[','没有找到这条记录'].some(t=>body.includes(t))
})`));
assert(run("problems.every(q=>!questionText(q).includes('[['))"));
assert(run("radar.every(p=>P.has(p.id)) && !db.people && !db.study"));
assert(run(`radar.every((p,i)=>p.paperDate&&(!i||p.paperDate<=radar[i-1].paperDate)&&
  (p.version?p.versions[p.version]===p.paperDate:p.paperDate===(p.online||p.added)))`),
  'Publication and version dates must match the displayed order');
assert(run(`briefs.every(b=>b.dates.every((d,i)=>d===sourceDate(b.works[i],b.sources[i])))`));
assert(run(`db.resources.find(r=>r.id==='hietarinta')?.url==='https://arxiv.org/abs/solv-int/9708006'&&
  db.resources.filter(r=>r.id.startsWith('hietarinta-')).length===4`));
// Exercise the exact production script without any connection to GoatCounter.
const origin='https://mathscribe.github.io';
function stats(host,settings={}){
  const requests=[], storage=new Map();
  const env={location:{origin:host,pathname:'/integrable-systems-guide/',search:'?paper=PRIVATE'},
    navigator:settings,document:{visibilityState:'visible'},URLSearchParams,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    fetch:async (url,options)=>{requests.push({url,options})}};
  env.window=env.top=env;
  vm.runInNewContext(source('metrics.js'),env);
  const api=env.guideMetrics;
  for(const area of ['home','radar','radar','search','saved','PRIVATE'])api?.visit(area);
  api?.toggle();api?.visit('brief');
  return requests;
}
for(const host of ['null','http://localhost:8000','https://example.org'])assert.equal(stats(host).length,0);
assert.equal(stats(origin,{doNotTrack:'1'}).length,0);
assert.equal(stats(origin,{globalPrivacyControl:true}).length,0);
const reqs=stats(origin);
assert.equal(reqs.length,2);
for(const {url,options} of reqs){
  assert.match(url,/^https:\/\/nono6\.goatcounter\.com\/count\?p=%2Fintegrable-systems-guide%2F(?:radar%2F)?$/);
  assert.equal(options.referrerPolicy,'no-referrer');
  assert.equal(options.credentials,'omit');
  assert.equal(options.redirect||'follow','follow');
}
console.log('Guide views, signatures, bibliography, equations and isolated analytics checks passed.');
