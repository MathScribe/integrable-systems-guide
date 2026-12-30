'use strict';
const db=window.GUIDE,groups=db.facets,{problems}=window.CATALOG;
const $=(q,el=document)=>el.querySelector(q),$$=(q,el=document)=>Array.from(el.querySelectorAll(q));
const papers=db.papers,radar=papers.filter(p=>p.event),P=new Map(papers.map(p=>[p.id,p]));
const lingIDs=new Set(db.author.ids),LING=db.author.name;
const types={journal:'期刊论文',preprint:'预印本',reply:'评论答复',chapter:'书籍章节'};
const events={'new-preprint':'预印本首发','major-revision':'实质修订','journal-publication':'期刊发表'};
const models=groups.flatMap(g=>g[1]);
const facets=['model','question','wave','method','background'];
const facetGroup=new Map(groups.flatMap(([,tags],i)=>tags.map(([id])=>[id,i])));
const labels=Object.fromEntries(models.map(([id,name])=>[id,name]));
const unique=rows=>[...new Set(rows.filter(Boolean))];
const biblio=new Map();
const authors=new Map();
const bookmarks=createBookmarks();
let current='',param={},timer=0,activeList=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const rich=s=>{
  const pattern=/\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$([^$\n]+?)\$/g;
  const txt=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');
  let out='',pos=0;
  for(const m of String(s||'').matchAll(pattern)){
    out+=txt(s.slice(pos,m.index));
    const display=!!(m[1]||m[2]),tex=m.slice(1).find(Boolean)||'';
    try{ out+=katex.renderToString(tex,{displayMode:display,throwOnError:true,strict:'ignore',trust:false,macros:{'\\ceff':'c_{\\mathrm{eff}}'}}); }
    catch{out+=`<code class="tex-fallback">${esc(tex)}</code>`}
    pos=m.index+m[0].length;
  }
  return out+txt(String(s||'').slice(pos));
};
const prose=s=>s.trim().split(/\n\s*\n/).map(t=>`<p>${rich(t)}</p>`).join('');
const paths={
  search:'<circle cx="10.5" cy="10.5" r="7.1"/><path d="m16 16 5 5"/>',
  bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
  next:'<path d="m9 6 6 6-6 6"/>',prev:'<path d="m15 6-6 6 6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  out:'<path d="M5 19 19 5M7 5h12v12"/>',
  book:'<path d="M3 5q4-2 9 1 5-3 9-1v15q-4-2-9 1-5-3-9-1ZM12 6v15"/>',
  activity:'<path d="M2 13h5l3-9 4 16 3-9h5"/>',
  compass:'<circle cx="12" cy="12" r="9.3"/><path d="m16.5 7.5-3 6-6 3 3-6Z"/>',
  users:'<circle cx="9" cy="8" r="3.3"/><path d="M2 20c0-8 14-8 14 0m-1-15q6 2 0 6m2 3q5 1 5 6"/>',
  problem:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.7 2.7 0 1 1 4.5 2c-1.2 1-1.9 1-1.9 3m0 3v.1"/>',
  expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  link:'<path d="m10 14 4-4m-6 1-3 3a4 4 0 0 0 5.7 5.7l3-3M16 13l3-3a4 4 0 0 0-5.7-5.7l-3 3"/>',
  paper:'<path d="M5 3h9l5 5v13H5ZM14 3v6h5M8 13h8M8 17h6"/>'
};
function icon(k,n=18){return `<svg class="ico" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k]||''}</svg>`}
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon,20));
$('.ribbon').innerHTML=Array.from({length:34},(_,i)=>{let t=i/33;return `<path d="M0 74C180 74 177 ${40+65*t} 305 ${23+53*t}S422 ${-56+62*t} 520 ${-5+56*t}S690 ${83-50*t} 813 ${38-54*t}S984 ${9+75*t} 1120 66"/>`}).join('');

const norm=v=>String(v??'').replace(/∂[\u0304\u0305]/g,'dbar').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
const flat=s=>norm(s).replaceAll(' ','');

function href(route,params={}){
  const ps=new URLSearchParams();
  for(const [k,v] of Object.entries(params)) if(v!==undefined&&v!==null&&v!==''&&v!==false) ps.set(k,v);
  return '#'+route+(ps.size?'?'+ps.toString():'');
}
const lnk=(label,path,cls='')=>`<a class="${cls}" href="${esc(path)}">${label}</a>`;
const ext=(label,url,cls='')=>/^https?:\/\//.test(url)?`<a class="ext ${cls}" href="${esc(url)}" target="_blank" rel="noreferrer">${esc(label)}${icon('out',12)}</a>`:esc(label);
const go=(label,path)=>lnk(label+icon('arrow',16),path,'more');
const muted=t=>`<p class="muted">${t}</p>`;
const block=(title,body,link='',cls='')=>`<section class="block ${cls}"><div class="bar"><h2>${title}</h2>${link}</div>${body}</section>`;
const heading=(title,info='',tools='')=>`<div class="titlebar"><div><h1>${title}</h1>${info?muted(info):''}</div>${tools}</div>`;
const crumb=(label,route,extra='')=>`<div class="crumb">${lnk('首页','#home')}${icon('next',14)}${lnk(label,route)}${extra?icon('next',14)+extra:''}</div>`;
const empty=(what='没有符合条件的结果',path)=>`<div class="empty">${what} ${path?lnk('清除筛选',path):''}</div>`;
const query=$('#query'),root=$('#content');
const replace=(obj)=>href(current,{...param,page:'',...obj});
const tabs=(items,active,key,other={})=>`<div class="tabs">${Object.entries(items).map(([k,v])=>lnk(v,replace({...other,[key]:k}),active===k?'on':'')).join('')}</div>`;
const opt=(k,v,s)=>`<option value="${esc(k)}"${k===s?' selected':''}>${esc(v)}</option>`;
function filter(label='搜索'){
  return `<div class="filter">${icon('search',18)}<input type="search" id="filter" aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(param.q)}" maxlength="200" autocomplete="off"></div>`;
}
function pageOf(rows,size=20){
  const total=Math.max(1,Math.ceil(rows.length/size)),page=Math.min(total,Math.max(1,parseInt(param.page,10)||1));
  const nav=total===1?'':`<nav class="pager" aria-label="分页">${page>1?lnk(icon('prev')+'上一页',replace({page:page-1})):''}${Array.from({length:total},(_,i)=>i+1).filter(i=>i===1||i===total||Math.abs(i-page)<3).map((n,i,all)=>(n>all[i-1]+1?'<span>…</span>':'')+lnk(n,replace({page:n}),n===page?'on':'')).join('')}${page<total?lnk('下一页'+icon('next'),replace({page:page+1})):''}</nav>`;
  return {nav,rows:rows.slice((page-1)*size,page*size)};
}
function notice(s){const m=$('#message');m.textContent=s;m.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>m.classList.remove('show'),2200)}
const STORE='is-guide-saved-v2';
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem(STORE)||'[]'))}catch{}
function star(path){
  const has=saved.has(path),text=has?'取消收藏':'收藏';
  return `<button class="star" type="button" data-save="${esc(path)}" aria-pressed="${has}" title="${text}" aria-label="${text}">${icon('bookmark',18)}</button>`;
}
const copy=(what,text='复制链接')=>`<button data-copy="${esc(what)}" class="copy">${icon('link',16)}${text}</button>`;
const toolsFor=path=>`<div class="tools">${copy(path)}${star(path)}</div>`;


function split(path){
  const [r,q]=path.slice(1).split('?');
  return [r||'home',Object.fromEntries(new URLSearchParams(q||''))];
}
const clean=q=>String(q||'').trim().replace(/^https?:\/\/(?:www\.)?(?:(?:dx\.)?doi\.org\/|arxiv\.org\/(?:abs|pdf|html)\/)/i,'').replace(/^(arxiv|doi)\s*:\s*/i,'').replace(/^(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?(?:[#?].*)?$/,'$1');
const idx=items=>norm(items.flat().filter(Boolean).join(' '));
const has=(str,key)=>!key||str.includes(key)||str.replaceAll(' ','').includes(key.replaceAll(' ',''))||key.split(' ').every(k=>str.includes(k));
const compare=(a,b)=>a.localeCompare(b,'en',{sensitivity:'base'});
const names=Object.create(null),variants=new Map(),bylineNames=new Map(),fullNames=new Map();
// Only verified records here follow given-name / family-name order. Alternate
// orders are search keys, never evidence for a new byline or an author merge.
function pinyinForms(form){
  const parts=form.trim().split(/\s+/);
  if(parts.length<2)return [form];
  const family=parts.pop();
  return [form,family+' '+parts.join(' ')];
}
for(const {zh,en,other,refs} of db.names){
  names[en]=zh;
  const forms=unique([en,...other,...refs.map(s=>s[2])]);
  variants.set(en,unique(forms.flatMap(pinyinForms)));
  fullNames.set(en,forms.find(s=>!s.includes('.')&&s.split(/\s+/)[0].length>1)||en);
  for(const [id,position,original] of refs){
    if(P.get(id)?.authors[position-1]===original)bylineNames.set(id+'#'+position,en);
  }
}
function alias(p,a,i){
  const checked=bylineNames.get(p.id+'#'+(i+1));
  if(checked)return checked;
  // Withhold the Chinese name from unverified homonyms, including future additions.
  const raw=a.replaceAll('‐','-');
  return names[raw]?raw+'（仅按署名）':raw;
}
const authorPath=name=>authors.get(name)?.radar?.length===0?href('group-work',{co:name}):href('author',{name});
const au=(name,label=name)=>lnk(esc(label),authorPath(name));
const topicPath=id=>href('radar',{topic:id});
const topicLink=id=>lnk(esc(labels[id]),topicPath(id));
const briefPath=item=>href('brief',{item});
const problemPath=id=>href('problem',{id});
const topicsHTML=ids=>unique(ids.map(canon)).filter(id=>Object.hasOwn(labels,id)||Object.hasOwn(db.tags,id)).map(id=>
  Object.hasOwn(db.tags,id)?lnk(esc(db.tags[id]),href('radar',{dir:id})):topicLink(id)).join('');
const terms=new Map();
for(const [id,name,aliases] of models){
  for(const word of [name,...aliases.split('|')])if(flat(word))terms.set(flat(word),id);
}
const directions=new Map(Object.entries(db.tags).map(([k,v])=>[flat(v),k]));
for(const term of ['反散射与谱理论','反散射与谱方法','散射与谱理论'])directions.set(flat(term),'spectral');
const topicByWord=q=>terms.get(flat(q));
const directionByWord=q=>directions.get(flat(q));
const children={stability:['spectral-stability','orbital','asym-stability','modulation'],asym:['long'],
  soliton:['multi','gas'],kp:['kp1','kp2','mkp'],ch:['mch'],scattering:['modified-scattering'],ist:['direct','inverse-scattering']};
const legacyTopic={structure:'structures',wave:'waves',rogue:'rogue-wave',discrete:'discretization'};
const canon=k=>Object.hasOwn(legacyTopic,k)?legacyTopic[k]:k;
for(const p of papers){
  p.catalog=lit.assign(p);
  p.tags=unique([...p.tags,...Object.entries(children).filter(([,list])=>list.some(k=>p.tags.includes(k))).map(([key])=>key)]);
  p.auth=p.authors.map((a,i)=>alias(p,a,i));
  for(const code of [p.ax,p.doi?.toLowerCase()])if(code)biblio.set(code,p);
  for(const a of unique(p.auth)){
    if(!authors.has(a))authors.set(a,{name:a,works:[],forms:new Set()});
    const record=authors.get(a);
    record.works.push(p);
    record.forms.add(p.authors[p.auth.indexOf(a)]);
  }
  p.byline=idx([p.authors,p.auth.map(a=>names[a]),...p.auth.map(a=>variants.get(a)||[])]);
  p.titles=idx([p.title,p.cn]);
  p.titleKeys=[flat(p.title),flat(p.cn)];
  p.literal=idx([p.titles,p.words,p.lead,p.detail,p.method,p.byline,p.catalog.units,p.doi,p.ax,p.year,p.journal,abbr(p.journal),CATALOG.remarks[p.ax]]);
  p.idx=idx([p.literal,p.tags.map(t=>labels[t]),(p.dirs||[]).map(t=>db.tags[t])]);
}
const groupWorks=papers.filter(p=>lingIDs.has(p.id));
for(const r of authors.values()){
  r.radar=r.works.filter(p=>p.event);
  r.archive=r.works.filter(p=>lingIDs.has(p.id));
}
const authorList=[...authors.values()].sort((a,b)=>compare(a.name,b.name));
const authorKeys=new Map(),signatures=new Map();
const verifiedSpellings=new Set(db.names.flatMap(r=>[r.en,...r.other,...r.refs.map(v=>v[2])]).map(flat));
for(const r of authorList){
  // A surname-first query should reveal unresolved homonyms too.
  const rawForms=[...r.forms].flatMap(v=>verifiedSpellings.has(flat(v))?pinyinForms(v):[v]);
  const forms=unique([r.name,names[r.name],...rawForms,...variants.get(r.name)||[]]);
  r.idx=idx(forms);
  for(const form of forms){
    const k=flat(form);
    authorKeys.set(k,authorKeys.has(k)&&authorKeys.get(k)!==r.name?null:r.name);
    if(!signatures.has(k))signatures.set(k,new Set());
    signatures.get(k).add(r.name);
  }
}
function pinned(code){
  const doi=code.startsWith('10.');
  const p=biblio.get(doi?code.toLowerCase():code.replace(/v\d+$/,''));
  if(!p?.event||!(doi?p.journal&&p.doi.toLowerCase()===code.toLowerCase():/^\d{4}\.\d{4,5}v[1-9]\d*$/.test(code)))throw new Error('Unknown brief source '+code);
  return p;
}
const {briefs,briefByID,problemsByID}=prepareResearch(problems,CATALOG.briefs);
function plainTitle(t){return String(t||'').replace(/\s+/g,' ').replace(/--/g,'–').trim()}
function abbr(journal){
  const short={
    'Journal of Differential Equations':'JDE','Advances in Mathematics':'Adv. Math.',
    'Journal of Mathematical Physics':'J. Math. Phys.','Journal of Physics A: Mathematical and Theoretical':'J. Phys. A',
    'Physical Review E':'Phys. Rev. E','Physical Review A':'Phys. Rev. A','Physics Letters A':'Phys. Lett. A',
    'Chinese Physics Letters':'Chin. Phys. Lett.','Chinese Physics B':'Chin. Phys. B',
    'Chaos, Solitons & Fractals':'Chaos Solitons Fractals','Physica D: Nonlinear Phenomena':'Physica D',
    'Communications in Nonlinear Science and Numerical Simulation':'CNSNS',
    'Journal of the Physical Society of Japan':'J. Phys. Soc. Jpn.','Studies in Applied Mathematics':'Stud. Appl. Math.',
    'Journal of Nonlinear Science':'J. Nonlinear Sci.','Duke Mathematical Journal':'Duke Math. J.',
    'Computers & Mathematics with Applications':'Comput. Math. Appl.','Applied Mathematics Letters':'Appl. Math. Lett.',
    'Nonlinear Dynamics':'Nonlinear Dyn.','Journal of Nonlinear Mathematical Physics':'J. Nonlinear Math. Phys.',
    'Acta Mathematica Scientia':'Acta Math. Sci.','Proceedings of the Royal Society A':'Proc. R. Soc. A',
    'Discrete and Continuous Dynamical Systems - S':'DCDS-S','Journal of the Optical Society of America B':'JOSA B',
    'Chaos: An Interdisciplinary Journal of Nonlinear Science':'Chaos','Communications in Theoretical Physics':'Commun. Theor. Phys.',
    'Nonlinear Analysis: Real World Applications':'Nonlinear Anal. RWA','Physica Scripta':'Phys. Scr.',
    'The European Physical Journal Plus':'Eur. Phys. J. Plus','Partial Differential Equations in Applied Mathematics':'PDE Appl. Math.',
    'Abstract and Applied Analysis':'Abstr. Appl. Anal.',
    'Communications on Pure and Applied Mathematics':'CPAM',
    'Communications in Mathematical Physics':'Comm. Math. Phys.',
    'Annals of Mathematics':'Ann. Math.',
    'Nonlinear Dispersive Partial Differential Equations and Inverse Scattering':'Fields Inst. Commun.',
    'Analysis & PDE':'Anal. PDE','Forum of Mathematics, Sigma':'Forum Math. Sigma',
    'Journal of Hyperbolic Differential Equations':'J. Hyperbolic Differ. Equ.',
    'Quarterly of Applied Mathematics':'Quart. Appl. Math.',
    'Mathematical Physics, Analysis and Geometry':'Math. Phys. Anal. Geom.',
    "Annales de l'Institut Henri Poincaré C, Analyse non linéaire":'Ann. Inst. H. Poincaré C'
  };
  return short[journal]||journal||'arXiv';
}
function searchPapers(base,q,scope=''){
  const raw=clean(q),word=norm(raw);
  if(!word)return base;
  const key=word.replaceAll(' ','');
  if(!scope||scope==='title'){
    const exactTitle=base.filter(p=>p.titleKeys.includes(key));
    if(exactTitle.length)return exactTitle;
  }
  if(scope==='title')return base.filter(p=>has(p.titles,word));
  if(scope==='text')return base.filter(p=>has(p.literal,word));
  const exact=signatures.get(key);
  if(exact)return base.filter(p=>p.auth.some(name=>exact.has(name)));
  if(scope==='author')return base.filter(p=>p.auth.some(name=>has(authors.get(name).idx,word)));
  const code=raw.toLowerCase();
  if(biblio.has(code))return base.filter(p=>p===biblio.get(code));
  const chunks=word.split(' '),tests=[];
  for(let i=0;i<chunks.length;){
    let end=Math.min(i+7,chunks.length),test;
    while(end>i){
      const part=chunks.slice(i,end).join(' '),term=topicByWord(part),dir=directionByWord(part),person=signatures.get(flat(part));
      if(dir)test=p=>p.dirs?.includes(dir);
      else if(term)test=p=>p.tags.includes(term);
      else if(person)test=p=>p.auth.some(name=>person.has(name));
      if(test)break;
      end--;
    }
    if(!test){
      const fragment=chunks[i];
      test=p=>has(p.idx,fragment);
      end=i+1;
    }
    tests.push(test);i=end;
  }
  return base.filter(p=>tests.every(test=>test(p)));
}
const asOptions=o=>Object.entries(o);
const choose=(key,title,opts)=>`<select aria-label="${esc(title)}" data-key="${key}" class="sel-${key}">${opt('',title,param[key])}${opts.map(([k,v])=>opt(k,v,param[key])).join('')}</select>`;
function themeSelect(pool,selected){
  return `<div class="facets">${groups.map(([title,items],i)=>{
    const counts=new Map();
    for(const p of pool){
      if(!selected.every((k,j)=>!k||i===j||p.tags.includes(k)))continue;
      for(const t of p.tags)counts.set(t,1+(counts.get(t)||0));
    }
    return `<select aria-label="${title}" class="sel-${facets[i]}${selected[i]?' picked':''}" data-key="${facets[i]}">
      ${opt('',title,selected[i])}${items.filter(([k])=>counts.has(k)||k===selected[i]).map(([k,label])=>opt(k,label+' ('+(counts.get(k)||0)+')',selected[i])).join('')}</select>`;
  }).join('')}</div>`;
}
const bilingual=(key,raw)=>names[key]?names[key]+' · '+raw:raw;
const rawAuthors=p=>p.authors.map((a,i)=>au(p.auth[i],bilingual(p.auth[i],a))).join('，');
function selectedVersion(p,source=''){
  return source ? (source===p.doi?'':source.slice(p.ax.length)) : p.version||'';
}
function sourceDate(p,source){
  return source===p.doi?p.online:p.versions[selectedVersion(p,source)];
}
function sources(p,source=''){
  const version=selectedVersion(p,source),code=p.ax+version;
  return `<span class="sources">${p.doi?ext('DOI','https://doi.org/'+p.doi):''}${p.ax?ext('arXiv'+(version?' '+version:''),'https://arxiv.org/abs/'+code)+ext('PDF','https://arxiv.org/pdf/'+code):''}</span>`;
}
function journal(p){
  if(!p.journal)return p.ax?'arXiv:'+p.ax:'';
  return p.journal+(p.volume?' '+p.volume:'')+(p.issue?'('+p.issue+')':'')+(p.pages?', '+p.pages:'')+' ('+p.year+')';
}
const plain=plainTitle;
function bibtex(p){
  const entries=[['author',p.authors.join(' and ')],['title','{'+p.title+'}'],['journal',p.journal],['year',p.year],
    ['volume',p.volume],['number',p.issue],['pages',String(p.pages||'').replace(/(\d)[-–](\d)/g,'$1--$2')],
    ['doi',p.doi],['eprint',p.ax],['archivePrefix',p.ax?'arXiv':''],['url',p.doi?'https://doi.org/'+p.doi:'https://arxiv.org/abs/'+p.ax]];
  if(p.kind==='chapter'){
    entries.find(e=>e[0]==='journal')[0]='booktitle';
    entries.push(['publisher','Springer'],['series','Fields Institute Communications'],['volume','83']);
  }
  return '@'+(p.kind==='chapter'?'incollection':p.journal?'article':'misc')+'{'+p.id.slice(6)+',\n'+entries.filter(([,v])=>v).map(([key,val])=>'  '+key+' = {'+String(val).replace(/(?<!\\)([&#%])/g,'\\$1')+'}').join(',\n')+'\n}';
}
function detail(p,full=false,english=false,source=''){
  const mentions=current==='brief'?[]:briefs.filter(item=>item.works.includes(p));
  const linked=problems.filter(q=>q.refs.some(s=>s.id===p.id));
  const url='#'+p.id;
  const aux=[dateText(p,source),p.kind==='reply'?'评论答复':''].filter(Boolean);
  return `<div class="detail">
    ${!full&&p.cn?lnk(rich(english?p.cn:plain(p.title)),url,'original'):''}
    <div class="authorline">${rawAuthors(p)}</div>
    <div class="citation">${esc(journal(p))} ${sources(p,source)}</div>
    ${aux.length?muted(esc(aux.join('　·　'))):''}
    ${p.catalog.units?muted('文献所列单位　'+esc(p.catalog.units)):''}
    ${!full?`<div class="subline paper-topics">${topicsHTML(p.tags)}</div>`:''}
    ${p.lead?`<div class="abstract"><p>${rich(p.lead)} ${rich(p.detail)}</p><p><b>方法与条件</b>　${rich(p.method)}</p></div>`:''}
    ${mentions.length?`<div class="subline">研究简报 ${mentions.map(m=>lnk(esc(m.title),m.path)).join('')}</div>`:''}
    ${linked.length?`<div class="subline">研究专题 ${linked.map(s=>lnk(esc(s.title),problemPath(s.id))).join('')}</div>`:''}
    <div class="rowActions">${!full?lnk('文献详情',url):''}${copy('bib:'+p.id,'复制 BibTeX')}${copy(url)}${star(url)}</div>
  </div>`;
}
function dateText(p,source=''){
  const v=selectedVersion(p,source);
  const fields=[];
  if(p.submitted)fields.push('arXiv v1 提交 '+p.submitted);
  if(v&&v!=='v1')fields.push(v+' 修订 '+p.versions[v]);
  if(v&&v===p.version&&p.announced)fields.push('arXiv 公告 '+p.announced);
  if(p.online)fields.push('期刊上线 '+p.online);
  if(p.event==='journal-publication'&&!p.date&&p.added)fields.push('本站收录 '+p.added);
  return fields.join('　·　');
}
function shortAuthors(p,except){
  const list=p.auth.map((name,i)=>[name,p.authors[i]]).filter(([n])=>n!==except);
  if(!list.length)return '—';
  const limit=list.length>3?2:3;
  const last=txt=>txt.trim().split(/\s+/).at(-1);
  const name=txt=>{
    if((except||current==='brief')&&list.length===1)return txt;
    const duplicated=list.some(([,v])=>v!==txt&&last(v)===last(txt));
    return (duplicated||(except&&list.length===2))?txt.charAt(0)+'. '+last(txt):last(txt);
  };
  return `<span title="${esc(list.map(([k,v])=>bilingual(k,v)).join(', '))}">${list.slice(0,limit).map(([k,v])=>{
    const label=names[k]||name(v);
    return except?lnk(esc(label),replace({co:k,view:''}),'co-filter'):au(k,label);
  }).join('、')}${list.length>limit?' 等':''}</span>`;
}
function sourceCell(p,version=''){
  const pinned=version||(p.version?p.ax+p.version:'');
  const code=pinned||p.ax;
  const link=!pinned&&p.doi?'https://doi.org/'+p.doi:'https://arxiv.org/abs/'+code;
  const versionLabel=pinned.match(/v\d+$/)?.[0];
  const arxiv=versionLabel&&versionLabel!=='v1'?'arXiv '+versionLabel:'arXiv';
  const pdf=code?`<a href="https://arxiv.org/pdf/${esc(code)}" target="_blank" rel="noreferrer" aria-label="arXiv 原文 PDF">PDF</a>`:'';
  const citation={'Physical Review Letters':'PRL','Physical Review B':'PRB','Physical Review X':'PRX'};
  const label=pinned||!p.doi?arxiv:citation[p.journal]||abbr(p.journal);
  const second=pinned&&p.doi&&!version?ext('DOI','https://doi.org/'+p.doi):pdf;
  return `<span class="journal" title="${esc(pinned||journal(p))}">${ext(label,link)}${second}</span>`;
}
const originalTitles=()=>param.lang==='en';
function table(rows,opts={}){
  const {who='',dates=false,mini=false}=opts;
  const eng=originalTitles(),expand=param.open==='1';
  const head=mini?`<div class="lit-table mini ${param.more==='1'?'extended':''} dated">
    <div class="lit-head"><span title="预印本按所列版本的提交日，期刊论文按上线日">日期</span><span>题名</span><span>作者</span><span>来源与原文</span></div>`:lit.start(dates,who);
  return `${head}
    ${rows.map((p,i)=>{
      const mid=esc(p.id);
      const eventDate=p.paperDate;
      const date=dates?(mini&&eventDate.slice(0,4)===db.date.slice(0,4)?eventDate.slice(5).replace('-','.'):eventDate):p.year;
      const title=eng||!p.cn?plain(p.title):p.cn;
      const note=current==='radar'&&CATALOG.remarks[p.ax];
      return `<article class="pub" data-id="${mid}"><div class="lit">
        <time datetime="${esc(dates?eventDate:p.year)}" title="${esc(dateText(p)||p.year)}">${esc(date)}${dates&&!p.date?'*':''}</time>
        <button class="paper-name" data-toggle="${mid}" aria-expanded="${expand}" aria-controls="info-${mid}" title="${esc(eng?p.cn:plain(p.title))}">${icon('next',13)}<span>${rich(title)}${note?`<small class="paper-note">${rich(note)}</small>`:''}</span></button>
        ${mini?'':lit.cells(p)}
        <span class="authors">${shortAuthors(p,who)}</span>
        ${sourceCell(p)}
      </div><div id="info-${mid}"${expand?'':' hidden'}>${expand?detail(p,false,eng):''}</div></article>`;
    }).join('')}
  </div>`;
}
function expandRow(article,open){
  const b=$('[data-toggle]',article),box=article.lastElementChild;
  if(open&&!box.hasChildNodes())box.innerHTML=detail(P.get(b.dataset.toggle),false,originalTitles());
  if(open)siteNav.decorate(box);
  b.setAttribute('aria-expanded',open);box.hidden=!open;
}
const toggleLanguage=()=>lnk(originalTitles()?'中文题名':'英文原题',replace({page:param.page,lang:originalTitles()?'':'en'}),'toggle-lang');
function displayTools(){
  return `<div class="display">${current!=='home'?lit.settings():''}${toggleLanguage()}
    ${lnk(param.open==='1'?'全部收起':'全部展开',replace({page:param.page,open:param.open==='1'?'':'1'}))}</div>`;
}


function issueRow(p){
  return lnk(`<strong>${p.title}</strong><span>${p.sections.length?p.kind:p.name+'　'+p.year+' · '+p.ref}</span>`,problemPath(p.id),'issue');
}
function sectionBar(name,more='',ico=''){
  return `<div class="bar"><h2>${ico?icon(ico,19):''}${name}</h2>${more}</div>`;
}
function topicsPage(){
  const selected=+param.group;
  const browse=(name,path,count)=>lnk(`<strong>${esc(name)}</strong><span>${count}</span>`,path,'facet-link');
  const options=`<div class="tabs">${['全部',...groups.map(g=>g[0])].map((name,k)=>lnk(name,href('topics',{group:k||''}),k===(selected||0)?'on':'')).join('')}</div>`;
  return heading('论文主题','数字为各主题的论文篇数，同一篇可涉及多个主题。',go('研究论文','#radar'))+options+
    (!selected?block('研究方向',`<div class="facet-list">${Object.entries(db.tags).map(([k,n])=>browse(n,href('radar',{dir:k}),radar.filter(p=>p.dirs.includes(k)).length)).join('')}</div>`):'')+
    groups.map(([name,items],i)=>!selected||selected===i+1?block(name,
      `<div class="facet-list">${items.map(([id,label])=>browse(label,topicPath(id),radar.filter(p=>p.tags.includes(id)).length)).join('')}</div>`):'').join('');
}
function home(){
  // CSS reveals more rows on taller screens without resetting open articles on resize.
  const page=radar.slice(0,param.more==='1'?26:19);
  return `<div class="homebody">
    <section class="main-pubs">
      ${sectionBar('近期研究论文',displayTools(),'paper')}
      ${table(page,{dates:true,mini:true})}
      <div class="bottomline">${lnk(param.more==='1'?'收起':'显示更多'+icon('down',14),replace({more:param.more?'':'1'}))}${go('研究论文检索','#radar')}</div>
    </section>
    <aside>
      ${sectionBar('研究简报',go('全部','#brief'),'book')}
      <div class="subjectlist brief-index">${homeBriefs.map(id=>briefByID.get(id)).map(item=>lnk(`<small class="${item.tier}">${tiers[item.tier]}</small><span>${esc(item.title)}</span>${icon('next',14)}`,item.path)).join('')}</div>
      ${sectionBar('研究专题',go('全部','#problems'),'book')}
      ${problems.slice(0,6).map(issueRow).join('')}
      ${sectionBar('常用学术资源',go('全部','#resources'),'compass')}
      <div class="quick favorite-links">${bookmarks.quickLinks()}</div>
    </aside>
  </div>`;
}
function paperPage(p){
  return (p.event?crumb('研究论文','#radar',types[p.kind]):crumb('凌黎明 · 论文目录','#group-work',types[p.kind]))+
    `<div class="layout"><div class="paper-page">
      <h1>${rich(p.cn)}</h1><h3>${rich(plain(p.title))}</h3>
      ${detail(p,true)}
      <details class="bib-code"><summary>BibTeX</summary><pre>${esc(bibtex(p))}</pre></details>
    </div>
    <aside>${sectionBar('书目信息') }${p.doi?ext(p.doi,'https://doi.org/'+p.doi):''}${p.ax?ext('arXiv:'+p.ax,'https://arxiv.org/abs/'+p.ax):''}
      ${p.tags.length?sectionBar('相关主题检索')+`<div class="quick">${topicsHTML(p.tags)}</div>`:''}
      ${sectionBar('按作者检索')}<div class="sideauthors">${p.auth.map((a,i)=>au(a,bilingual(a,p.authors[i]))).join('')}</div>
    </aside></div>`;
}
function matchesByAuthor(query){
  const k=norm(query);
  const exact=signatures.get(flat(k));
  if(exact)return [...exact].map(name=>authors.get(name));
  return authorList.filter(r=>has(r.idx,k)).sort((a,b)=>Number(b.idx.startsWith(k))-Number(a.idx.startsWith(k)));
}
function byCount(list){
  const count=new Map();
  for(const v of list)if(v)count.set(v,1+(count.get(v)||0));
  return [...count].sort((a,b)=>b[1]-a[1]||compare(a[0],b[0]));
}
const coauthors=(works,name)=>byCount(works.flatMap(p=>unique(p.auth).filter(a=>a!==name)));
function authorPage(r){
  const a=r.name,group=current==='group-work',pool=group?groupWorks:r.radar,co=coauthors(pool,a);
  const to=o=>group?href('group-work',o):href('author',{name:a,...o});
  const bio=group?`<span class="bio">${ext('个人主页',db.author.homepage)}${ext('ORCID','https://orcid.org/'+db.author.orcid)}${ext('arXiv','https://arxiv.org/search/?query=Ling%2C+Liming&searchtype=author')}${lnk('近期收录',authorPath(LING))}</span>`:
    '按本站研究论文中的署名检索。'+(a===LING?lnk('查看个人论文目录','#group-work'):'');
  const headingLabel=names[a]?`${names[a]}<small>${esc(fullNames.get(a))}</small>`:esc(a);
  const mode=param.view||'papers';
  const header=(group?crumb('研究者主页','#resources?section=research','个人书目'):crumb('研究论文','#radar','按作者检索'))+
    heading(group?'凌黎明 · 论文目录<small>Liming Ling</small>':headingLabel,bio,toolsFor(to({})))+
    `<div class="listline">
      ${tabs({papers:'研究论文',topics:'研究主题',co:'合作者'},mode,'view',{q:'',co:'',year:'',topic:'',journal:'',type:'',when:'',sort:'',scope:'',model:'',question:'',wave:'',method:'',background:''})}
      <span class="muted">${group?'个人书目':'近期收录'} ${pool.length} 条</span></div>`;
  if(mode==='co'){
    const selected=signatures.get(flat(param.q));
    const match=co.filter(([name])=>selected?selected.has(name):has(authors.get(name).idx,norm(param.q)));
    const {rows,nav}=pageOf(match,45);
    return header+`<div class="controls">${filter('检索合作者')}</div>`+
      (rows.length?`<div class="authorgrid">${rows.map(([name,n])=>lnk(`<span>${esc(name)}${names[name]?`<small>${names[name]}</small>`:''}</span><span>${n} 篇</span>`,to({co:name}))).join('')}</div>`+nav:empty('没有匹配的合作者',to({view:'co'})));
  }
  if(mode==='topics'){
    const facets=groups.map(([c,items])=>[c,items.map(([id,label])=>[id,label,pool.filter(p=>p.tags.includes(id)).length]).filter(v=>v[2])]);
    return header+muted('同一篇论文可涉及多个主题。')+
      facets.filter(([,list])=>list.length).map(([c,list])=>block(c,`<div class="authorgrid">${list.map(([k,label,n])=>lnk(`<span>${label}</span><span>${n} 篇</span>`,to({topic:k}))).join('')}</div>`)).join('');
  }
  return header+library(pool,a);
}


function downloadBtn(){return `<button data-act="export" title="导出全部筛选结果的 BibTeX 书目">导出 BibTeX</button>`}
const paperOrder=(a,b)=>b.year.localeCompare(a.year)||b.paperDate.localeCompare(a.paperDate)||compare(a.title,b.title);
function library(pool,who=''){
  const isRadar=pool===radar;
  const base=current==='group-work'?'#group-work':who?authorPath(who):'#radar';
  const {year,type,dir,when,from,to,journal:j,co,sort,q,scope}=param;
  const selected=facets.map((key,i)=>facetGroup.get(param[key])===i?param[key]:'');
  const tag=canon(param.topic);
  if(facetGroup.has(tag))selected[facetGroup.get(tag)]=tag;
  const topic=selected.filter(Boolean).length===1?selected.find(Boolean):'';
  const cutoff=['30','90'].includes(when)?new Date(Date.parse(db.date)-(Number(when)-1)*86400000).toISOString().slice(0,10):'';
  const batchKind=when?.startsWith('batch-')?when.slice(6):'';
  const found=searchPapers(pool,q,scope).filter(p=>
    (!year||p.year===year)&&(!j||p.journal===j)&&
    (!co||p.auth.includes(co))&&(!type||p.kind===type)&&
    (!isRadar||((when!=='batch'||p.batch)&&(!batchKind||p.batch&&p.event===batchKind)&&(!cutoff||p.paperDate>=cutoff)&&
      (when!=='range'||((!from||p.paperDate>=from)&&(!to||p.paperDate<=to))))));
  const primed=found.filter(p=>!isRadar||!dir||p.dirs.includes(dir));
  const matches=found.filter(p=>selected.every(k=>!k||p.tags.includes(k)));
  const hits=matches.filter(p=>!isRadar||!dir||p.dirs.includes(dir));
  if(sort==='title')hits.sort((a,b)=>originalTitles()?compare(a.title,b.title):a.cn.localeCompare(b.cn,'zh-CN'));
  else if(!isRadar)hits.sort((a,b)=>sort==='old'?paperOrder(b,a):paperOrder(a,b));
  else if(sort==='old')hits.reverse();
  activeList=hits;
  const page=pageOf(hits,25);
  const years=unique(pool.map(p=>p.year)).sort().reverse().map(y=>[y,y]);
  const journals=byCount(pool.map(p=>p.journal)).map(([n,c])=>[n,(n===j?abbr(n):n)+' ('+c+')']);
  const coOptions=who?coauthors(pool,who).map(([n,c])=>[n,bilingual(n,n)+' ('+c+')']):[];
  const subjectsHere=briefs.filter(f=>f.tags.map(canon).some(k=>k===topic||children[k]?.includes(topic))&&f.works.some(w=>hits.includes(w)));
  const problemsHere=problems.filter(p=>p.tags.map(canon).includes(topic));
  const related=who||!topic?'':(subjectsHere.length||problemsHere.length)?`<div class="context-links">
    ${subjectsHere.length?`<div><b>研究简报</b>${subjectsHere.map(f=>lnk(f.title,f.path)).join('')}</div>`:''}
    ${problemsHere.length?`<div><b>研究专题</b>${problemsHere.map(p=>lnk(p.title,problemPath(p.id))).join('')}</div>`:''}
    </div>`:'';
  const filters=`<div class="controls library">
    ${choose('scope','综合检索',[['title','中英文题名'],['author','作者署名'],['text','原词检索']])}
    ${filter(scope==='title'?'输入中文译名或英文原题':scope==='author'?'中文姓名或论文署名':scope==='text'?'题名、关键词与中文提要':'题名、作者、编号或组合词，如 NLS 阶跃')}
    ${isRadar?choose('when','全部日期',[['30','近 30 天'],['90','近 90 天'],['batch','最近一次收录'],
      ...(Object.hasOwn(events,batchKind)?[[when,'最近一次 · '+events[batchKind]]]:[]),['range','自定义日期']]):choose('year','全部年份',years)}
    ${choose('type','文献类型',asOptions(types).filter(([k])=>pool.some(p=>p.kind===k)))}
    ${who&&coOptions.length?choose('co','全部合作者',coOptions):''}
    ${journals.length?choose('journal','全部期刊',journals):''}
  </div>`;
  const note=who&&co?`<div class="focus-line">${au(who)} 与 ${au(co)} 的共同署名文献 ${lnk('清除合作者 ×',replace({co:''}))}</div>`:'';
  const time=when==='range'&&isRadar?`<div class="controls dates"><label>起始日期 <input type="date" data-key="from" value="${esc(from)}"></label><label>截止日期 <input type="date" data-key="to" value="${esc(to)}"></label></div>`:'';
  const personal=isRadar&&(!scope||scope==='author')&&authorKeys.get(flat(q))===LING?`<div class="focus-line">${go('凌黎明 · 论文目录','#group-work')}</div>`:'';
  const active=selected.map((id,i)=>id?lnk(esc(labels[id])+' ×',replace({[facets[i]]:'',topic:tag===id?'':param.topic}),'active-criterion'):'').join('');
  const tagBar=active?`<div class="applied">筛选条件 ${active}</div>`:'';
  const dirs=Object.fromEntries(Object.entries(db.tags).map(([k,v])=>[k,v+' '+matches.filter(p=>p.dirs?.includes(k)).length]));
  return filters+time+note+personal+
    (isRadar?tabs({'':'全部方向 '+matches.length,...dirs},dir||'','dir'):'')+
    themeSelect(primed,selected)+tagBar+related+
    `<div class="listline resultbar">
      <div><b>${hits.length}</b> 条　${lnk('重置',base)} ${hits.length?downloadBtn():''}</div>
      ${!isRadar?`<div class="year-note">期刊按卷年，预印本按首版年份</div>`:''}
      ${choose('sort',isRadar?'日期降序':'年份降序',[['old',isRadar?'日期升序':'年份升序'],['title','题名排序']])}
      ${displayTools()}
    </div>
    ${hits.length?table(page.rows,{who,dates:isRadar}):empty(when==='range'&&from>to?'起始日期应早于截止日期。':'没有符合条件的文献。',base)}
    ${page.nav}
    ${muted(isRadar?'展开题名可查看首版提交、所引修订版和期刊上线日期。':'期刊按卷年排列，已核实的上线日期在展开后列出。')}`;
}
function radarPage(){
  return heading('研究论文','收录至 '+db.date+'　·　日期按所列 arXiv 版本的提交日（UTC）或期刊上线日排列。',go('浏览论文主题','#topics'))+library(radar);
}
function about(){
  const stats=window.guideMetrics;
  return heading('收录范围与文献说明')+`<div class="about">
    <h2>研究论文</h2>
    <p>研究论文收录至 ${db.date}。选目侧重可积非线性波、反散射、谱方法及相关交叉研究，未覆盖这一领域的全部论文。${lnk('数据来源','#about?part=sources')} · ${lnk('筛选方法','#about?part=policy')} · ${lnk('访问统计','#about?part=privacy')}</p>
    <p>中文题名与内容提要供检索参考，部分条目含 AI 辅助翻译与整理。引用时请核对原文。题名可原位展开，原文链接在新标签页打开。</p>
    <p>方程、数学问题、解与现象、方法和背景可交叉筛选。各项篇数随其余条件变化。综合检索优先匹配编号、完整题名、署名和常用术语，多个检索词用空格分隔。选择“原词检索”可在题名、提要、关键词和书目信息中查找原词。</p>
    <h2>研究简报</h2>
    <p>“重点进展”侧重对长期问题给出答案、突破关键限制，或为一类问题建立新方法的工作。“论文选读”收录适用范围较具体的定理、反例、方法与实验结果。选题综合考虑问题的难度、相较已有工作的推进幅度和结论的适用范围。分栏反映本站的阅读判断。</p>
    <p>蓝色主题名直接进入研究专题。点主要进展可展开论文信息，勾选“显示前期工作”可查背景文献。研究专题可切换紧凑列表和详细介绍。</p>
    <p>同一问题的论文按简报所引版本的提交日期或期刊上线日期排列。按月份检索时保留整组，便于对照。预印本按所引版本叙述，核对了主要结论和适用条件，未逐步复核证明。</p>
    <h2>作者与书目</h2>
    <p>已核对的中文姓名支持姓在前、名在前的拼音检索，可省略空格与连字符。同一英文拼写可能对应不同作者，中文姓名只标在已核对的论文上。引用和导出保留原始署名。</p>
    <p>部分作者另有个人论文目录，可从${lnk('学术资源 · 研究者主页','#resources?section=research')}进入。目录中的早期文献单独检索。本站为独立整理的学术资料，内容不代表任何机构或课题组。</p>
    <h2 id="sources" tabindex="-1">数据来源</h2>
    <p>${ext('arXiv 公告','https://arxiv.org/catchup')}用于核对预印本和版本记录。${ext('Crossref','https://www.crossref.org/')}和${ext('zbMATH Open','https://zbmath.org/')}用于检索期刊文献和补查书目。正式发表信息依据出版商记录或原论文核对。个人目录随本站书目更新，浏览时不向外部数据库发送检索词。</p>
    <h2 id="policy" tabindex="-1">筛选方法与日期</h2>
    <p>首页与研究论文的日期对应所列文献。新预印本取 arXiv 首版提交日，实质修订取入选版本的提交日，均按 UTC 计。期刊发表取正式上线日。按日期排序和筛选使用同一日期，带 * 的日期仅表示本站收录日。</p>
    <p>arXiv 公告日可能晚于提交日，期刊上线日也可能早于卷期年份。展开题名可查已核对的不同日期。“最近一次收录”按本站更新批次筛选，同一批中的论文可以有不同的提交日期。</p>
    <p>用 DOI 和 arXiv 编号合并同一工作。已收录的预印本见刊后补充期刊信息。新增主要定理、方法、实验或改变主要结论的修订记为实质修订。文字、排版和书目更正不另列。更新次数和篇数取决于可核实的研究进展。</p>
    <h2>使用说明</h2>
    <p>按 / 搜索。收藏和个人书签只保存在当前浏览器。${location.protocol==='file:'?'本地版复制的链接指向本机文件。':''}本站原创内容采用 CC BY-SA 4.0 许可，代码和 KaTeX 采用 MIT 许可。外部资料的权利归原作者和出版机构所有。</p>
    <h2 id="privacy" tabindex="-1">访问统计</h2>
    <p>${stats?'本站通过 '+ext('GoatCounter','https://www.goatcounter.com/help/privacy')+' 统计各栏目的访问量。统计请求仅标明栏目，不包含搜索词、筛选条件、姓名、具体论文、来源页面或个人书签。服务方会接收网络请求所需的信息。':'本地预览和离线版不加载 GoatCounter，也不发送访问统计。'}</p>
    ${stats?'<p><button type="button" id="metric-toggle">'+stats.label()+'</button></p>':''}
  </div>`;
}
function setSaved(key,keep){
  if(keep)saved.add(key);else saved.delete(key);
  try{localStorage.setItem(STORE,JSON.stringify([...saved]));return true}catch{return false}
}
function savedPage(){
  const rows=[];
  for(const path of [...saved].reverse()){
    const [r,o]=split(path),resource=bookmarks.resolve(path);
    let type='',link='';
    if(resource){type='资源';link=bookmarks.link(resource)}
    else if(P.has(r)){
      const paper=P.get(r);
      type='论文';link=lnk(rich(paper.cn||paper.title),path);
    }else if(r==='problem'&&problemsByID.has(o.id)){
      type='专题';link=lnk(esc(problemsByID.get(o.id).title),path);
    }else if(r==='brief'&&briefByID.has(o.item)){
      type='简报';link=lnk(esc(briefByID.get(o.item).title),briefPath(o.item));
    }else if(r==='brief'&&Object.hasOwn(formerBriefs,o.item)){
      const dest=formerBriefs[o.item],paper=P.get(dest.slice(1));
      type='旧简报';link=lnk(paper?rich(paper.cn):esc(oldBriefTitles[o.item]),dest);
    }else if(r==='group-work'){
      type='书目';link=lnk('凌黎明 · 论文目录','#group-work');
    }else if(r==='author'&&authors.has(o.name)){
      type='署名';link=au(o.name,bilingual(o.name,o.name));
    }
    if(link)rows.push(`<div class="saved-row"><span>${type}</span>${link}${star(path)}</div>`);
  }
  return heading('我的收藏','仅保存在当前浏览器。',go('管理书签','#resources?section=mine'))+
    (rows.join('')||empty('暂无收藏。可在简报、论文详情或资源页点击收藏图标。')+go('研究论文','#radar'));
}
function searchFor(raw){
  const q=norm(clean(raw));
  if(!q)return [];
  const pool=searchPapers(radar,raw);
  function isExact(r){return signatures.get(flat(q))?.has(r.name)||false}
  const people=matchesByAuthor(q).filter(r=>r.radar.length).sort((a,b)=>Number(isExact(b))-Number(isExact(a)));
  const sections=[
    ['论文',pool.map(p=>[p.cn,'#'+p.id,p.year+'　'+p.auth.slice(0,3).map((a,i)=>names[a]||p.authors[i]).join(' · ')])],
    ['研究简报',briefs.filter(m=>has(m.idx,q)).map(m=>[m.title,has(idx([m.overview,...m.publications]),q)?m.path:href('brief',{item:m.id,prior:1}),tiers[m.tier]])],
    ['研究专题',problems.filter(p=>has(p.idx,q)).map(p=>[p.title,problemPath(p.id),p.basis.map(b=>b.by).join(' · ')])],
    ['研究主题',models.filter(([k,n,terms])=>has(idx([n,terms]),q)).sort(([a],[b])=>Number(b===topicByWord(q))-Number(a===topicByWord(q))).map(([k,n])=>[n,topicPath(k),'按主题查找研究论文'])],
    ['学术资源',bookmarks.find(q).map(r=>[r.name,r.url[0]==='#'?r.url:href('resources',{section:r.section,q:r.name}),r.desc])],
    ['作者',people.map(r=>[names[r.name]?names[r.name]+' · '+fullNames.get(r.name):r.name,authorPath(r.name),r.radar.length+' 条近期论文'])]
  ];
  if(people.length&&isExact(people[0]))sections.unshift(sections.pop());
  else if(topicByWord(q))sections.unshift(...sections.splice(3,1));
  return sections.filter(([,entries])=>entries.length);
}
function searchPage(){
  const items=searchFor(param.q),cat=items.find(a=>a[0]===param.cat);
  const top=heading('全站搜索')+`<div class="controls">${filter('题名、作者、关键词、DOI')}</div>`;
  if(!items.length)return top+empty('没有匹配结果。')+go('按主题浏览','#topics');
  return top+tabs(Object.fromEntries([['','全部'],...items.map(([k,v])=>[k,k+' '+v.length])]),cat?param.cat:'','cat')+
    (cat?[cat]:items).map(([label,list])=>{
      const {rows,nav}=cat?pageOf(list):{rows:list.slice(0,5),nav:''};
      return block(label,rows.map(([t,path,s])=>lnk(`<strong>${rich(t)}</strong><span>${esc(s)}</span>`,path,'hit')).join('')+nav,
        !cat&&list.length>5?go('全部 '+list.length+' 条',replace({cat:label})):label==='论文'?go('筛选论文',href('radar',{q:param.q})):'');
    }).join('');
}

let cursor=-1;
function hideSearch(){
  $('#suggest').hidden=true;cursor=-1;query.setAttribute('aria-expanded','false');query.removeAttribute('aria-activedescendant');
}
function suggestions(){
  const q=query.value.trim(),box=$('#suggest');
  const matches=q?searchFor(q).slice(0,4):[];
  box.innerHTML=q?(matches.length?matches.map(([label,rows])=>`<strong>${label}</strong>${rows.slice(0,2).map(([name,path])=>lnk(esc(name),path)).join('')}`).join('')+go('全部结果',href('search',{q})):'<p>没有匹配结果</p>'):
    '<strong>研究主题</strong>'+topicsHTML(['dnls','rh','rogue-wave'])+go('全部主题','#topics');
  siteNav.decorate(box);
  $$('a',box).forEach((a,i)=>{a.id='su'+i;a.setAttribute('role','option')});
  cursor=-1;box.hidden=false;query.setAttribute('aria-expanded','true');
}
query.oninput=query.onfocus=suggestions;
query.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();if($('#suggest').hidden)suggestions();
  const items=$$('#suggest a');if(!items.length)return;
  cursor=(cursor+(e.key==='ArrowUp'?-1:1)+items.length)%items.length;
  items.forEach((a,i)=>a.setAttribute('aria-selected',String(i===cursor)));
  query.setAttribute('aria-activedescendant','su'+cursor);items[cursor].scrollIntoView({block:'nearest'});
};
$('#global').onsubmit=e=>{
  e.preventDefault();const q=query.value.trim(),el=$('#su'+cursor);
  if(!q&&cursor<0){query.focus();suggestions();return}
  const path=cursor>=0&&el?(el.dataset.route||el.hash):href('search',{q});
  hideSearch();query.blur();siteNav.goTo(path);
};
function toggleMenu(show){
  $('#menu').setAttribute('aria-expanded',show);$('#menu').setAttribute('aria-label',show?'收起导航':'展开导航');
  $('#nav').classList.toggle('visible',show);$('#menu').innerHTML=icon(show?'close':'menu',20);
}
$('#menu').onclick=()=>toggleMenu(!$('#nav').classList.contains('visible'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){hideSearch();toggleMenu(false);query.blur()}
  if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k'))&&!e.isComposing&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){
    e.preventDefault();query.focus();query.select();suggestions();
  }
});
document.addEventListener('focusin',e=>{if(!$('#global').contains(e.target))hideSearch()});

function view(){
  const {id,name}=param;
  activeList=[];
  if(P.has(current))return paperPage(P.get(current));
  switch(current){
    case 'home':return home();
    case 'brief':return briefPage();
    case 'topics':return topicsPage();
    case 'group-work':return authorPage(authors.get(LING));
    case 'author':if(authors.has(name))return authorPage(authors.get(name));break;
    case 'radar':return radarPage();
    case 'problems':return problemsPage();
    case 'problem':if(problemsByID.has(id))return problemPage(problemsByID.get(id));break;
    case 'resources':return bookmarks.page();
    case 'saved':return savedPage();
    case 'search':return searchPage();
    case 'about':return about();
  }
  return empty('没有找到这条记录。')+go('返回首页','#home');
}
const states=new Map();
let lastPath='';
if('scrollRestoration' in history)history.scrollRestoration='manual';
function capture(){
  const expanded=$$('.pub').filter(row=>!row.lastElementChild.hidden).map(r=>r.dataset.id);
  const digest=$$('.brief-entry [aria-expanded=true]').map(b=>b.getAttribute('aria-controls'));
  states.set(lastPath,{y:window.scrollY,expanded,digest});
}
function focusPart(){
  if(current==='about'&&['policy','sources','privacy'].includes(param.part)){
    const section=document.getElementById(param.part);
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
    return true;
  }
  if(current==='brief'&&param.item){
    const item=document.getElementById('brief-'+param.item);
    if(!item?.classList.contains('brief-entry'))return false;
    item.focus({preventScroll:true});
    item.scrollIntoView({block:'start'});
    return true;
  }
  const el=current==='problem'&&param.part&&document.getElementById(param.part);
  if(!el||!el.matches('.chapter,.references li,details.calculation[id]'))return false;
  if(el.matches('details'))el.open=true;
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'start'});
  return true;
}
function resolveRoute(){
  const input=siteNav.read();
  const [route,p]=split(input);
  const aliases=route==='problem'&&problemsByID.get(p.id)?.aliases;
  if(aliases&&Object.hasOwn(aliases,p.part))return href('problem',{...p,part:aliases[p.part]});
  if(route==='brief'){
    if(Object.hasOwn(formerBriefs,p.item))return formerBriefs[p.item];
    if(p.view||p.month||p.open||p.area&&!Object.hasOwn(areas,p.area))
      return href('brief',{...p,view:'',month:'',open:'',area:Object.hasOwn(areas,p.area)?p.area:''});
  }
  if(route==='resources'&&p.section==='prob')return href('resources',{...p,section:'',q:p.q||'可积概率'});
  if(route==='resources'&&p.section==='directory')return href('resources',{...p,section:'research'});
  if(route==='authors')return href('radar',{q:p.q});
  if(p.topic&&['radar','author','group-work'].includes(route)&&Object.hasOwn(db.tags,canon(p.topic))){
    return href('radar',{...p,dir:canon(p.topic),topic:''});
  }
  if(route==='subject'){
    const oldTopics={'long-time':'long',cnls:'manakov',dnls:'dnls',gas:'gas',spin:'spin',pain:'pain',bo:'bo',elliptic:'elliptic',rogue:'rogue',al:'al'};
    return href('radar',{topic:Object.hasOwn(oldTopics,p.id)?oldTopics[p.id]:''});
  }
  if(route==='author'&&authors.get(p.name)?.radar.length===0)return authorPath(p.name);
  if(problemsByID.has(route))return problemPath(route);
  if((input==='#home'&&!location.hash||route==='research-radar')&&location.search){
    const old=new URLSearchParams(location.search),tag=canon(old.get('topic')||'');
    const dir=Object.hasOwn(db.tags,tag)?tag:'';
    const topic=Object.hasOwn(labels,tag)?tag:'';
    const q=[old.get('paper')||old.get('q'),!dir&&!topic&&tag].filter(Boolean).join(' ');
    const period=old.get('period');
    const batch=old.get('batch');
    const when=Object.hasOwn(events,batch)?'batch-'+batch:batch==='all'?'batch':period==='custom'?'range':['30','90'].includes(period)?period:'';
    // Preserve the first entry of an old 20-paper page in the new 25-paper page.
    const n=Number(old.get('page'));
    const page=Number.isSafeInteger(n)&&n>1?Math.floor((n-1)*20/25)+1:'';
    if(q||dir||topic||when||page)return href('radar',{q,dir,topic,when,from:old.get('from'),to:old.get('to'),page});
  }
  if(route==='research-radar')return '#radar';
  return input;
}
function render(editing=false){
  const path=resolveRoute(),next=split(path);
  const switching=next[0]===current&&param.lang!==next[1].lang&&
    href(current,{...param,lang:''})===href(current,{...next[1],lang:''});
  const digestChange=current==='brief'&&next[0]==='brief'&&(editing||param.lang!==next[1].lang);
  const prior=states.get(switching||digestChange?lastPath:path);
  siteNav.canonical(path);
  [current,param]=next;
  if(!editing){
    hideSearch();toggleMenu(false);query.blur();query.value=current==='search'?param.q||'':'';
  }
  lastPath=path;
  document.body.dataset.view=current;
  const area=P.has(current)?(P.get(current).event?'radar':'resources'):({topics:'radar',author:'radar','group-work':'resources',problem:'problems'})[current]||current;
  $$('#nav a,#saved').forEach(a=>(a.dataset.route||a.hash)==='#'+area?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  root.innerHTML=view();
  siteNav.decorate(root);
  document.title=current==='home'?'可积系统指南':(root.querySelector('h1')?.textContent||'文献详情')+' · 可积系统指南';
  if(!editing&&!(current==='resources'&&param.section==='mine'))window.guideMetrics?.visit(area);
  if(prior&&!editing){
    $$('.pub').forEach(d=>expandRow(d,prior.expanded.includes(d.dataset.id)));
  }
  if(current==='brief'){
    if(prior?.digest?.length)for(const b of $$('.brief-entry [aria-controls]')){
      if(prior.digest.includes(b.getAttribute('aria-controls')))openDigest(b,true);
    }
    syncDigest();
  }
  if(!editing){
    root.focus({preventScroll:true});
    if(!focusPart())window.scrollTo(0,prior?.y||0);
  }
}
siteNav.listen();
function updateFilter(e){
  const field=e.target,k=field.dataset.key||'q',search=field.id==='filter';
  if(!search&&!field.dataset.key||e.isComposing)return;
  const opts={[k]:field.type==='checkbox'?(field.checked?'1':''):field.value};
  if(current==='brief'){
    capture();
    if(k==='titles'&&!field.checked)opts.lang='';
    opts.item='';
  }
  if(facets.indexOf(k)===facetGroup.get(canon(param.topic)))opts.topic='';
  if(search){opts.cat='';opts.letter=''}
  const path=replace(opts);
  if(path===lastPath)return;
  const start=field.selectionStart;
  history.replaceState(null,'',siteNav.address(path));states.delete(path);
  render(true);
  const next=search?$('#filter'):root.querySelector(`[data-key="${k}"]`);
  if(next){next.focus({preventScroll:true});if(search)next.setSelectionRange(start,start)}
}
root.addEventListener('input',e=>{if(e.target.id==='filter')updateFilter(e)});
root.addEventListener('compositionend',updateFilter);
root.addEventListener('change',e=>{if(e.target.dataset.key)updateFilter(e)});
root.addEventListener('click',e=>{
  if(e.target.id==='metric-toggle'&&window.guideMetrics)e.target.textContent=window.guideMetrics.toggle();
});

async function copyValue(k){
  let text;
  if(k.startsWith('bib:'))text=bibtex(P.get(k.slice(4)));
  else if(k.startsWith('tex:')){
    const p=problemsByID.get(k.slice(4));
    text=questionText(p);
  }else text=new URL(siteNav.address(k),location.href.split(/[?#]/)[0]).href;
  try{await navigator.clipboard.writeText(text);notice('已复制')}
  catch{
    const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();
    const success=document.execCommand('copy');t.remove();notice(success?'已复制':'浏览器未允许复制，请手动复制');
  }
}
function exportList(){
  if(!activeList.length)return;
  const url=URL.createObjectURL(new Blob([activeList.map(bibtex).join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='integrable-systems-'+activeList.length+'.bib';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!$('#global').contains(e.target)||a)hideSearch();
  if(!e.composedPath().includes($('#menu'))&&!$('#nav').contains(e.target)||a)toggleMenu(false);
  if(a&&a.classList.contains('skip')){e.preventDefault();root.focus();return}
  if(siteNav.follow(e,a))return;
  if(a?.hash&&a.getAttribute('href')?.startsWith('#')&&a.hash===location.hash){query.blur();if(!focusPart())window.scrollTo(0,0)}
  const row=e.target.closest('.lit');
  if(row&&!a){
    const article=row.parentElement;
    expandRow(article,article.lastElementChild.hidden);
    return;
  }
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='export')exportList();
  if(b.dataset.act==='top')window.scrollTo(0,0);
  if(b.dataset.copy)copyValue(b.dataset.copy);
  if(b.dataset.save){
    const key=b.dataset.save;
    const persisted=setSaved(key,!saved.has(key));
    notice(persisted?(saved.has(key)?'已加入我的收藏':'已取消收藏'):'当前浏览器仅在本次打开时保留收藏');
    if(current==='saved'||(current==='resources'&&param.star==='1'))render(true);
    else $$('[data-save]').filter(s=>s.dataset.save===key).forEach(s=>s.outerHTML=star(key));
  }
});
render();
