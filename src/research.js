'use strict';

// Editorial order groups related results. Dates belong to the cited version or DOI.
const areas={wave:'非线性演化',ist:'散射与孤子分解',structure:'可积结构',random:'概率与统计物理'};
const tiers={focus:'重点进展',reading:'论文选读'};
const oldBriefTitles={scattering:'Benjamin–Ono 方程的孤子分解','local-time':'格子气体的局部时间',
  'half-line-data':'半直线 NLS 的边界条件','oscillating-steps':'阶跃型 NLS 初值','ap-flows':'概周期解'};
const homeBriefs=['almost-periodic','bo-weight','half-wave','spin-test','hirota','ballistic'];
// Keep bookmarks for retired selections useful, without duplicating them in the feed.
const formerBriefs={
  scattering:'#brief?item=bo-weight',stability:'#paper-arxiv-2612-44195','dnls-floquet':'#paper-arxiv-2612-21559',
  'cnls-solitons':'#paper-arxiv-2609-16480',rogue:'#paper-arxiv-2612-35928','dnls-mass':'#paper-arxiv-2611-05330',
  'local-time':'#radar?q=局部时间','half-line-data':'#radar?model=nls&background=boundary',
  'oscillating-steps':'#radar?model=nls&background=step','ap-flows':'#radar?topic=ap',
  'toda-random':'#paper-arxiv-2611-12748','half-kpz':'#paper-arxiv-2506-07939',
  'ilw-direct':'#paper-arxiv-2609-32598','nls-nondecay':'#paper-arxiv-2609-23324',
  'cs-fourier':'#paper-arxiv-2609-23625',hodge:'#paper-arxiv-2609-11469','kp-gaps':'#paper-arxiv-2608-20721',
  'rogue-recurrence':'#paper-arxiv-2607-23151','mkdv-amplitude':'#paper-arxiv-2607-01348',
  'dnls-gas':'#paper-arxiv-2606-24435','dark-gas':'#paper-arxiv-2606-22438'
};
const issueMonths=dates=>unique(dates.map(d=>d.slice(0,7))).sort().reverse();
const issueLabel=months=>months.map(m=>Number(m.slice(5))).reverse().join('、')+' 月';
const isDate=d=>/^\d{4}-\d\d-\d\d$/.test(d);
// The index uses a short summary. A topic and its optional calculations share
// the same section names, references and deep links in every view.
function topicParts(q){
  return [{key:'statement',title:q.opening,supplement:q.supplement},...q.sections,{key:'references',title:'参考文献'}];
}
function articleContent(q){
  const blocks=[q.supplement,...q.sections.flatMap(s=>[s,s.supplement])].filter(Boolean);
  return [q.text,q.conjecture,...blocks.flatMap(s=>[s.title,s.body,...(s.compare||[]).flat(),s.after])].filter(Boolean);
}
function prepareResearch(problems,records){
  const problemsByID=new Map(problems.map(q=>[q.id,q]));
  const briefs=records.map(item=>{
    const sources=item.rows.map(([code])=>code);
    const works=sources.map(pinned);
    const dates=item.rows.map(([,date])=>date);
    const results=item.rows.map(([,,result])=>result||item.text);
    if(!tiers[item.tier]||!areas[item.area]||!item.title||!item.background||!isDate(item.updated)||
      dates.some((d,i)=>!isDate(d)||d!==sourceDate(works[i],sources[i])||
        d>item.updated||d>db.date||(i&&d>dates[i-1]))||
       !works.length||results.some(s=>!s)||item.tags.some(k=>!labels[k])||
       (item.problems||[]).some(id=>!problemsByID.has(id)))throw new Error('Check brief '+item.id);
    const linked=(item.problems||[]).map(id=>problemsByID.get(id));
    const earlier=(item.earlier||[]).map(([who,ref,summary])=>{
      const url=ref.startsWith('@')?linked[0]?.refs.find(r=>r.key===ref.slice(1))?.url:ref;
      if(!who||!summary||!url?.startsWith('https://'))throw new Error('Check background source '+item.id);
      return {who,url,summary};
    });
    const overview=idx(['研究简报',tiers[item.tier],areas[item.area],item.title,item.short,item.background,
      ...item.tags.map(k=>labels[k]),...linked.map(q=>q.title)]);
    const publications=works.map((p,i)=>idx([results[i],sources[i],p.title,p.cn,p.ax,p.doi,p.journal,p.byline]));
    return {...item,works,dates,results,sources,earlier,overview,publications,months:issueMonths(dates),
      linked,path:briefPath(item.id),idx:idx([overview,...publications,...earlier.map(r=>[r.who,r.summary])])};
  });
  const order=Object.keys(areas);
  briefs.sort((a,b)=>a.tier.localeCompare(b.tier)||order.indexOf(a.area)-order.indexOf(b.area));
  const briefByID=new Map(briefs.map(b=>[b.id,b]));
  if(briefByID.size!==records.length||problemsByID.size!==problems.length)throw new Error('Repeated research ID');
  const selected=briefs.flatMap(b=>b.works);
  if(selected.length!==new Set(selected).size||homeBriefs.some(id=>!briefByID.has(id)))throw new Error('Check brief selection');
  for(const q of problems){
    if(!isDate(q.checked)||!q.question||!q.finding||!q.refs?.length||q.tags.some(k=>!labels[k]))
      throw new Error('Check public problem '+q.id);
    q.sections=q.sections||[];
    q.refs=q.refs.map((s,i)=>{
      const work=s.paper?pinned(s.paper):null;
      const ref={...s,key:s.key||'src'+(i+1),number:i+1};
      if(work)Object.assign(ref,{label:work.authors.join(' · ')+' · '+plainTitle(work.title),
        url:'https://arxiv.org/abs/'+s.paper,id:work.id});
      if(s.page){
        if(!ref.url.startsWith('https://arxiv.org/abs/')||!Number.isInteger(s.page)||s.page<1)
          throw new Error('Check page reference '+q.id);
        ref.extra=ref.url.replace('/abs/','/pdf/')+'#page='+s.page;
        ref.extraLabel='PDF 第 '+s.page+' 页';
      }
      if(!/^https:\/\//.test(ref.url)||!ref.label||!ref.location||
         (ref.extra&&(!/^https:\/\//.test(ref.extra)||!ref.extraLabel))||
         (ref.doi&&!/^10\.\d{4,9}\/\S+$/.test(ref.doi)))throw new Error('Incomplete citation '+q.id);
      return ref;
    });
    q.sources=new Map(q.refs.map(ref=>[ref.key,ref]));
    q.basis=q.origins.map(([key,by,role,where,short=by])=>{
      const ref=q.sources.get(key);
      if(!ref||!by||!role||!where)throw new Error('Check topic source '+q.id+' / '+key);
      return {key,by,role,where,short,ref};
    });
    q.originRef=q.origin?q.sources.get(q.origin):q.refs[0];
    q.updates=briefs.filter(b=>b.linked.includes(q)).map(b=>b.id);
    q.footnotes=(q.scopeCitations||[]).map(key=>'[['+key+']]').join('');
    const body=articleContent(q);
    const targets=topicParts(q).flatMap(s=>[s.key,s.supplement?.key].filter(Boolean));
    if(!q.opening||new Set(targets).size!==targets.length||
      Object.entries(q.aliases||{}).some(([key,to])=>targets.includes(key)||!targets.includes(to))||
      q.scopeCitations.some(key=>!q.sources.has(key)))throw new Error('Check topic links '+q.id);
    const used=new Set(Array.from(body.join(' ').matchAll(/\[\[([\w-]+)\]\]/g),m=>m[1]));
    if(!q.originRef||q.sources.size!==q.refs.length||[...used].some(k=>!q.sources.has(k))||
       (q.sections.length&&used.size!==q.refs.length))throw new Error('Check references '+q.id);
    q.idx=idx([q.name,q.title,q.ref,q.year,q.question,q.finding,q.scope,q.opening,...q.origins.flat(),...body,...q.tags.map(k=>labels[canon(k)]),
      ...q.refs.flatMap(r=>[r.label,r.location,r.paper,r.doi,r.url])]);
  }
  return {briefs,briefByID,problemsByID};
}
// Match author, date and publication constraints on one and the same paper.
function digestMatch(b,words){
  const specific=words.filter(w=>!has(b.overview,w));
  const matching=b.works.map((p,i)=>specific.every(w=>has(b.publications[i],w)));
  if(!matching.some(Boolean)){
    if(!param.prior||!specific.every(w=>has(idx(b.earlier.map(r=>[r.who,r.summary])),w)))return [];
    matching.fill(true);
  }
  return matching.map((hit,i)=>hit&&(!param.period||b.dates[i].startsWith(param.period))&&
    (!param.kind||param.kind===b.works[i].kind));
}
function digestRow(b,hits,band){
  const indices=b.works.map((_,i)=>i).filter(i=>hits[i]||param.only!=='1');
  const id='brief-'+b.id,wide=indices.length;
  const selected=param.item===b.id?' target':'';
  const topic=b.linked[0];
  const title=esc(b.short||b.title);
  const subjectTitle=topic
    ?`<a class="digest-title brief-jump" title="研究专题 · ${esc(topic.title)}" href="${problemPath(topic.id)}">${title} ${icon('arrow',14)}</a>`
    :`<span class="digest-title" title="${esc(b.title)}">${title}</span>`;
  const tools=`<div class="digest-actions"><span class="tier-${b.tier}">${tiers[b.tier]}</span>
    <button class="copy" data-copy="${b.path}" title="复制简报链接" aria-label="复制简报链接">${icon('link',15)}</button>${star(b.path)}</div>`;
  const subject=`<th scope="rowgroup" class="digest-subject" rowspan="${wide}">
      ${subjectTitle}${tools}</th><td class="digest-background" rowspan="${wide}">${rich(b.background)}</td>`;
  const history=b.earlier.map(r=>`<div>${ext(r.who,r.url)}<span>${rich(r.summary)}</span></div>`).join('');
  const body=indices.map((i,n)=>{
    const p=b.works[i],code=b.sources[i],key=esc(p.id),version=code.startsWith('10.')?'':code;
    const name=originalTitles()?plain(p.title):p.cn;
    const showTitle=param.titles==='1'||originalTitles();
    return `<tr class="digest-record${hits[i]?'':' unpicked'}" data-id="${key}">${n?'':subject}
      <td class="digest-date"><time title="${esc(dateText(p,code))}" datetime="${b.dates[i]}">${b.dates[i]}</time></td>
      <td class="authors">${shortAuthors(p)}</td>
      <td class="digest-result"><button class="brief-result" type="button" aria-expanded="false" aria-controls="digest-${key}" data-work="${key}" title="${esc(p.cn+' · '+plain(p.title))}">
        ${icon('next',13)}<span>${showTitle?`<strong class="digest-paper-title">${rich(name)}</strong>`:''}${rich(b.results[i])}</span></button></td>
      <td class="brief-source">${sourceCell(p,version)}</td></tr>
      <tr class="digest-detail" id="digest-${key}" hidden><td colspan="4"></td></tr>`;
  }).join('');
  return `<tbody class="brief-entry${band%2?' alternate':''}${selected}" id="${id}" data-brief="${b.id}" data-tier="${b.tier}" tabindex="-1">
    ${body}
    ${history?`<tr class="digest-prior"${param.prior==='1'?'':' hidden'}><td colspan="6">
      <div class="digest-info"><strong>前期工作</strong><div class="prior-list">${history}</div></div></td></tr>`:''}</tbody>`;
}
function briefPage(){
  const tier=Object.hasOwn(tiers,param.tier)?param.tier:'';
  const months=issueMonths(briefs.flatMap(b=>b.dates));
  const words=norm(clean(param.q)).split(' ').filter(Boolean);
  const pool=briefs.filter(b=>!param.area||b.area===param.area).map(b=>({b,hits:digestMatch(b,words)})).filter(x=>x.hits.some(Boolean));
  const shown=pool.filter(({b})=>!tier||tier===b.tier);
  const periods=months.map(m=>[m,m.slice(0,4)+' 年 '+Number(m.slice(5))+' 月']);
  const options=Object.entries({'':'全部',...tiers}).map(([key,label])=>
    lnk(esc(label)+' '+pool.filter(({b})=>!key||b.tier===key).length,replace({tier:key,item:''}),tier===key?'on':'')).join('');
  const checkbox=(key,text)=>`<label><input type="checkbox" data-key="${key}"${param[key]==='1'||key==='titles'&&originalTitles()?' checked':''}>${text}</label>`;
  const updated=briefs.map(b=>b.updated).sort().at(-1);
  const filters=`<div class="controls brief-tools">${filter('检索主题、作者、论文、期刊或 DOI')}
    ${choose('area','全部方向',Object.entries(areas))}${choose('period','全部月份',periods)}
    ${choose('kind','全部类型',[['preprint','预印本'],['journal','期刊论文']])}${lnk('重置','#brief')}</div>`;
  const switcher=`<div class="digest-options">${checkbox('titles','显示论文题名') }${checkbox('prior','显示前期工作')}
    ${checkbox('only','只显示匹配论文')}<span class="digest-more">
    ${lnk(originalTitles()?'中文题名':'英文原题',replace({lang:originalTitles()?'':'en',titles:'1'}),'toggle-lang')}
    <button type="button" id="all-briefs" aria-expanded="false">展开全部论文</button></span></div>`;
  return heading('研究简报','整理于 '+updated,lnk('选题说明'+icon('next',14),'#about','more'))+
    `<div class="digest-switch"><nav class="tabs" aria-label="简报分栏">${options}</nav></div>`+filters+
    (shown.length?switcher+`<table class="digest-table" aria-label="研究主题与论文进展">
      <thead><tr><th>研究主题</th><th>研究背景</th><th>日期</th><th>作者</th><th>主要进展</th><th>来源与原文</th></tr></thead>
      ${shown.map(({b,hits},i)=>digestRow(b,hits,i)).join('')}</table>
      <div class="bottomline">${go('研究论文检索','#radar')}<button data-act="top">回到页首 ↑</button></div>`:empty('没有符合条件的简报。','#brief'));
}
function openDigest(button,open){
  const tr=document.getElementById(button.getAttribute('aria-controls'));
  const p=P.get(button.dataset.work);
  if(open&&!tr.cells[0].hasChildNodes()){
    const show=originalTitles()||param.titles==='1';
    const b=briefByID.get(button.closest('tbody').dataset.brief);
    tr.cells[0].innerHTML=(show?'':lnk(rich(p.cn),'#'+p.id,'expanded-caption'))+detail(p,false,originalTitles(),b.sources[b.works.indexOf(p)]);
    siteNav.decorate(tr.cells[0]);
  }
  button.setAttribute('aria-expanded',String(open));tr.hidden=!open;
  const section=button.closest('tbody');
  const span=$$('.digest-record,.digest-detail:not([hidden])',section).length;
  for(const cell of $$('.digest-subject,.digest-background',section))cell.rowSpan=span;
}
function syncDigest(){
  const all=$('#all-briefs');
  if(!all)return;
  const opened=!$('.brief-entry [aria-expanded="false"]');
  all.textContent=opened?'收起全部论文':'展开全部论文';
  all.setAttribute('aria-expanded',String(opened));
}
document.addEventListener('click',e=>{
  if(current!=='brief')return;
  const all=e.target.closest('#all-briefs'),button=e.target.closest('[data-work]');
  if(!all&&!button)return;
  const open=(all||button).getAttribute('aria-expanded')!=='true';
  for(const b of all?$$('.brief-entry [data-work]'):[button])openDigest(b,open);
  syncDigest();
});
function topicSources(q,compact=false){
  const links=q.basis.map(({ref,key,by,role,where,short})=>{
    if(compact)return `<a href="${esc(questionLink(q,'ref-'+key))}" title="${esc(by+' · '+role+' · '+where)}">${esc(short)}</a>`;
    const cite=lnk('['+ref.number+']',questionLink(q,'ref-'+key),'basis-ref');
    return `<div class="basis-item"><span>${ext(by,ref.url)} ${cite}</span><span><b>${esc(role)}</b>　${esc(where)}</span></div>`;
  }).join('');
  return compact?links:`<div class="topic-basis"><b>问题出处</b><div>${links}</div></div>`;
}
let topicIndex='#problems';
function problemsPage(){
  const expanded=param.view==='detail';
  topicIndex=expanded?'#problems?view=detail':'#problems';
  const modes=[['紧凑','#problems'],['详细','#problems?view=detail']].map(([label,path])=>
    `<a href="${path}"${path===topicIndex?' aria-current="page"':''}>${label}</a>`).join('');
  const head=heading('研究专题','',`<nav class="topic-switch" aria-label="专题列表显示方式">${modes}</nav>`);
  if(!expanded)return head+`<table class="topic-index"><thead><tr>
    <th>研究专题</th><th>问题出处</th><th>主要问题</th><th>研究进展</th><th>参考文献</th></tr></thead>
    <tbody>${problems.map(q=>`<tr><th scope="row">${lnk(esc(q.title),problemPath(q.id))}</th>
      <td class="index-basis">${topicSources(q,true)}</td><td class="index-question">${rich(q.question)}</td><td class="index-finding">${rich(q.finding)}</td>
      <td>${lnk(q.refs.length+' 条',questionLink(q,'references'))}</td></tr>`).join('')}</tbody></table>`;
  return head+problems.map(q=>`<article class="question-block"><div class="question-title">
      ${lnk(esc(q.title),problemPath(q.id))}</div>
      ${topicSources(q)}
      <p><b>主要问题</b>　${rich(q.question)}</p><p><b>研究进展</b>　${rich(q.scope)}${cited(q,q.footnotes)}</p>
      <div class="rowActions">${topicParts(q).flatMap(s=>s.supplement?.index?[s,s.supplement]:[s]).map(s=>
        lnk(esc(s.title)+(s.key==='references'?'（'+q.refs.length+'）':''),questionLink(q,s.key))).join('')}
      ${q.updates.map(id=>lnk('相关简报',briefPath(id))).join('')}${star(problemPath(q.id))}</div></article>`).join('');
}

function questionLink(q,part){return href('problem',{id:q.id,part})}
function cited(q,html){
  return html.replace(/\[\[([\w-]+)\]\]/g,(_,key)=>{
    const r=q.sources.get(key);
    const name=r.paper?P.get(r.id).authors.join(' · ')+' · arXiv:'+r.paper:r.label;
    return `<sup><a href="${esc(questionLink(q,'ref-'+key))}" title="${esc(name+' · '+r.location)}" aria-label="文献 ${r.number}">[${r.number}]</a></sup>`;
  });
}
function compareStatements(q,section){
  const {compare:rows,revisions}=section;
  const firstCell=s=>{
    if(!revisions)return cited(q,rich(s));
    const first=revisions[s];
    return `<time datetime="${s}">${s}</time><small>${first?'v2 · 初稿 <time datetime="'+first+'">'+first+'</time>':'v1'}</small>`;
  };
  return `<div class="compare-wrap"><table class="theorems${revisions?' dated-results':''}">
    <thead><tr>${rows[0].map(s=>`<th scope="col">${rich(s)}</th>`).join('')}</tr></thead>
    <tbody>${rows.slice(1).map(row=>`<tr>${row.map((s,i)=>i?`<td data-heading="${esc(rows[0][i])}">${cited(q,rich(s))}</td>`:
      `<th scope="row">${firstCell(s)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function bibliography(q){
  return '<ol class="references">'+q.refs.map(r=>
      `<li id="ref-${r.key}" tabindex="-1" value="${r.number}">
        <a class="ref-title" href="${esc(r.url)}" target="_blank" rel="noreferrer">${rich(r.label)} ${icon('out',12)}</a>
        <p class="muted">${esc(r.location)} ${r.doi?ext('期刊版','https://doi.org/'+r.doi):''}
        ${r.extra?ext(r.extraLabel,r.extra):''}
        ${r.series?lnk('系列论文 I–IV',href('resources',{section:'review',q:r.series})):''}
        ${r.first?ext('初稿','https://arxiv.org/abs/'+r.first):''}
        ${r.paper?ext('arXiv:'+r.paper,r.url)+' '+lnk('站内论文','#'+r.id):''}</p></li>`).join('')+'</ol>';
}
function supplementHTML(q,block){
  const s=block.supplement;
  if(!s)return '';
  const content=cited(q,prose(s.body))+(s.compare?compareStatements(q,s):'')+
    (s.after?cited(q,prose(s.after)):'');
  if(typeof block.demo==='string')return waveFigures.panel(block.demo,{id:s.key,title:s.title,content});
  return `<details class="calculation" id="${s.key}" tabindex="-1"${param.part===s.key?' open':''}>
    <summary>${esc(s.title)}</summary>${content}${block.demo===true?solitonCheck():''}</details>`;
}
function problemPage(q){
  const path=problemPath(q.id);
  const parts=topicParts(q);
  const active=parts.find(s=>s.supplement&&s.supplement.key===param.part)?.key||param.part||'statement';
  const toc=`<nav class="question-toc" aria-label="本页目录">${parts.map(({key,title},i)=>lnk(`<span>${String(i+1).padStart(2,'0')}</span>${esc(title)}`,questionLink(q,key),key===active?'here':'')).join('')}</nav>`;
  const chapters=q.sections.map(s=>`<section class="chapter" id="${s.key}" tabindex="-1">
    ${sectionBar(s.title)}${cited(q,prose(s.body))}
    ${s.compare?compareStatements(q,s):''}${supplementHTML(q,s)}
    ${s.after?cited(q,prose(s.after)):''}</section>`).join('');
  const recent=q.updates.length?sectionBar(q.updates.every(id=>briefByID.get(id).comparison)?'对照阅读':'相关简报')+q.updates.map(id=>briefByID.get(id)).map(b=>
    lnk(`<strong>${esc(b.title)}</strong><span>${b.dates[0].slice(0,4)} 年 ${issueLabel(b.months)}　·　${b.works.length} 篇文献</span>`,b.path,'issue')).join(''):'';
  return crumb('研究专题',topicIndex)+
    heading(q.title,'',toolsFor(path))+topicSources(q)+
    `<div class="layout problem-layout"><article class="statement">
      <section class="chapter" id="statement" tabindex="-1">
        ${sectionBar(q.opening,copy('tex:'+q.id,'复制 LaTeX'))}
        ${cited(q,prose(q.text))}
        ${q.conjecture?`<div class="answer conjecture">${cited(q,rich(q.conjecture))}</div>`:''}
        ${supplementHTML(q,q)}
      </section>
      ${chapters}
      <section class="chapter" id="references" tabindex="-1">${sectionBar('参考文献')}\n${bibliography(q)}</section>
      ${muted('文献核对至 '+q.checked+'。')}\n<div class="bottomline">${lnk('返回研究专题',topicIndex)}<button data-act="top">回到页首 ↑</button></div>
    </article>
    <aside>${q.sections.length?sectionBar('本页目录')+toc:''}${recent}
      ${sectionBar('相关主题检索')}<div class="quick">${topicsHTML(q.tags)}</div>
      ${sectionBar('其他专题')}${problems.filter(d=>d!==q).map(issueRow).join('')}
    </aside></div>`;
}
function questionText(q){
  const sectionText=s=>[s.title,s.body,...(s.compare||[]).map(row=>row.map((value,i)=>
    i===0&&s.revisions&&isDate(value)?value+(s.revisions[value]?' v2（初稿 '+s.revisions[value]+'）':' v1'):value).join('　')),
    ...(s.supplement?sectionText(s.supplement):[]),s.after];
  const text=[q.title,...q.basis.map(b=>b.role+'　'+b.by+'　'+b.where+' ['+b.ref.number+']'),q.text,q.conjecture,
    ...(q.supplement?sectionText(q.supplement):[]),...q.sections.flatMap(sectionText),
    ...q.refs.map(r=>'['+r.number+'] '+[r.label,r.location,r.url].join('\n'))];
  return text.filter(Boolean).join('\n\n').replace(/\[\[([\w-]+)\]\]/g,(_,k)=>'['+q.sources.get(k).number+']');
}

// R_N is the coefficient of the product of the N independent exponential
// variables. Keep a common positive denominator for all 2^N allocations.
function coefficient(ks,m){
  const n=ks.length,k=ks.map(BigInt),a=BigInt(m+1);
  let num=0n,den=1n;
  for(let i=0;i<n;i++)for(let j=0;j<i;j++)den*=(k[i]+k[j])**a;
  for(let bits=0;bits<(1<<n);bits++){
    const q=k.map((v,i)=>bits&(1<<i)?-v:v);
    const sum=q.reduce((t,v)=>t+v,0n),cube=q.reduce((t,v)=>t+v**3n,0n);
    let term=sum*(sum**3n-cube)**BigInt(m);
    for(let i=0;i<n;i++)for(let j=0;j<i;j++)term*=(q[i]-q[j])**a;
    num+=term;
  }
  let d=den,r=num<0n?-num:num;
  while(r)[d,r]=[r,d%r];
  return den===d?String(num/d):String(num/d)+'/'+String(den/d);
}
function exampleOutput(ks,m){
  const value=coefficient(ks,m);
  const [num,den]=value.split('/');
  const tex=den?(num.startsWith('-')?'-':'')+'\\frac{'+num.replace('-','')+'}{'+den+'}':num;
  return rich('$R_{'+ks.length+'}='+tex+'$')+
    `<span>${value==='0'?'这组参数的系数为零。':'系数非零，恒等式不成立。'}</span>`;
}
function solitonCheck(){
  return `<div class="calc-options">
    <label>重数 <select name="power">${[1,3,5].map(x=>opt(x,'m = '+x,3)).join('')}</select></label>
    <label>波数 <select name="momentum">${[[1,2,3,4],[1,3,5,7],[2,3,4,5]].map(ks=>opt(ks.join(','),'('+ks.join(', ')+')','1,2,3,4')).join('')}</select></label></div>
    <div class="coefficients" aria-live="polite">
      <output>${exampleOutput([1,2,3],3)}</output><output>${exampleOutput([1,2,3,4],3)}</output>
    </div>${muted('三相取前三个波数，四相取全部四个。每个系数均用有理数精确计算。')}`;
}
document.addEventListener('change',e=>{
  const box=e.target.closest('.calc-options')?.closest('.calculation');
  if(!box)return;
  const ks=$('[name=momentum]',box).value.split(',').map(Number),m=Number($('[name=power]',box).value);
  $$('output',box).forEach((field,i)=>{field.innerHTML=exampleOutput(ks.slice(0,i+3),m)});
});
