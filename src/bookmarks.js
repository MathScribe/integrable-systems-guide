'use strict';

// Personal entries never enter the public catalogue or the address bar.
function createBookmarks(){
  const catalogue={search:'文献检索',latest:'论文动态',sites:'专业网站',learn:'课程与讲义',review:'综述与问题集',talks:'会议与讨论班',tools:'计算与公式'};
  const sections={...catalogue,notes:'个人学习笔记',research:'研究者主页',mine:'个人书签'};
  const families={integrable:['soliton-gas'],'nls-atlas':['nls-proof'],dlmf:['theta','weierstrass','painleve','saddles'],'ling-scut':['ling'],
    hietarinta:['hietarinta-i','hietarinta-ii','hietarinta-iii','hietarinta-iv']};
  const feed=['si','ps','ap','mp','pr','optics'];
  const key='is-guide-private-links-v1';
  const path=id=>'#link-'+id;
  const builtIn=new Map(db.resources.map(r=>[r.id,r]));
  const custom=new Map();
  function urlOf(s){
    try{
      const url=new URL(s);
      return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password?url.href:'';
    }catch{return ''}
  }
  try{
    const loaded=JSON.parse(localStorage.getItem(key)||'[]');
    for(const r of loaded){
      if(!/^local-[a-z0-9-]+$/.test(r.id)||!urlOf(r.url)||typeof r.name!=='string')continue;
      custom.set(r.id,{id:r.id,name:r.name,url:urlOf(r.url),section:'mine',desc:new URL(r.url).hostname});
    }
  }catch{}
  function persist(){
    try{localStorage.setItem(key,JSON.stringify([...custom.values()]));return true}catch{return false}
  }
  function byId(id){return builtIn.get(id)||custom.get(id)}
  function resolve(value){return value.startsWith('#link-')?byId(value.slice(6)):null}
  function isSaved(r){return saved.has(path(r.id))}
  function link(r,label=r.name){
    return r.url==='#group-work'?lnk(esc(label),r.url,'local-link'):ext(label,r.url);
  }
  function quickLinks(){
    return [['si','arXiv · nlin.SI'],['ps','nlin.PS'],['mathscinet','MathSciNet'],['zbmath','zbMATH'],['nls-atlas','NLS 文献地图'],['dlmf','DLMF']]
      .map(([id,name])=>link(byId(id),name)).join('');
  }
  function match(r,q){
    if((r.id==='ling'||r.id==='ling-scut')&&authorKeys.get(flat(q))===LING)return true;
    return has(idx([r.name,sections[r.section],r.desc,r.id,r.url]),norm(q));
  }
  function smallLink(r,label){
    return `<span class="site-short" data-resource="${esc(r.id)}" title="${esc(r.desc)}">${link(r,label)}${star(path(r.id))}</span>`;
  }
  function row(r,children=[]){
    const more=children.map(id=>smallLink(byId(id),id==='ling'?'本站论文目录 · '+groupWorks.length+' 条':undefined)).join('');
    const pdf=r.id==='hietarinta'?'　'+ext('讲义 PDF',r.url.replace('/abs/','/pdf/')):'';
    return `<div class="link-row" data-resource="${esc(r.id)}"><div>${link(r)}${pdf}<p>${esc(r.desc)}</p>
      ${more?`<div class="site-children">${more}</div>`:''}</div>
      <div class="tools">${custom.has(r.id)?`<button class="edit-link" data-edit="${esc(r.id)}">编辑</button>`:''}${star(path(r.id))}</div></div>`;
  }
  function publicSection(key,title,list){
    const ids=new Set(list.map(r=>r.id));
    let content='';
    if(key==='search'){
      content=`<div class="site-rail">${list.map(r=>smallLink(r)).join('')}</div>`;
    }else if(key==='latest'){
      const ax=list.filter(r=>feed.includes(r.id));
      content=`<div class="site-rail">${ax.length?'<b>arXiv</b>':''}
        ${ax.map(r=>smallLink(r,r.name.replace('arXiv · ',''))).join('')}
        ${list.filter(r=>!feed.includes(r.id)).map(r=>smallLink(r)).join('')}</div>`;
    }else{
      const embedded=new Set(Object.entries(families).filter(([parent])=>ids.has(parent)).flatMap(([,kids])=>kids));
      content=`<div class="bookmark-grid">${list.filter(r=>!embedded.has(r.id)).map(r=>
        row(r,(families[r.id]||[]).filter(id=>ids.has(id)))).join('')}</div>`;
    }
    return `<section class="resource-block sec-${key}"><h2>${title}</h2>${content}</section>`;
  }
  function page(){
    const sec=Object.hasOwn(sections,param.section)?param.section:'all';
    const only=param.star==='1';
    const searching=!!norm(param.q);
    const rows=sec==='mine'?[...custom.values()]:[...builtIn.values()];
    const groups=sec!=='all'?[[sec,sections[sec]]]:Object.entries(only||searching?sections:catalogue);
    const lines=groups.map(([id,title])=>{
      const matches=rows.filter(r=>r.section===id&&(!only||isSaved(r))&&match(r,param.q));
      return matches.length?publicSection(id,title,matches):'';
    }).join('');
    const mine=sec==='mine';
    const local=`<div class="display">${lnk('个人书签','#resources?section=mine',mine?'on':'')}<button data-new-link>＋ 添加书签</button></div>`;
    return heading('学术资源','',local)+
      `<div class="controls book-tools">${filter(mine?'检索个人书签':'检索网站、作者、课程或工具')}
        <div class="tabs">${lnk(icon('bookmark',15)+' 只看收藏',replace({star:only?'':'1'}),only?'on':'')}</div>
        <div class="other-links">${lnk('研究者主页','#resources?section=research',sec==='research'?'on':'')}
        ${lnk('个人学习笔记','#resources?section=notes',sec==='notes'?'on':'')}</div></div>`+
      tabs({all:'公共资源',...catalogue},sec,'section',{q:'',star:''})+
      `<div class="resource-lines">${lines||empty(searching?'没有匹配的资源。':mine?'暂无个人书签。':'暂无已收藏的资源。',mine?'#resources?section=mine':'#resources')}</div>`+
      `<p class="muted bookmark-help">${mine?'个人书签只保存在当前浏览器。':sec==='notes'?'这里收录个人听课笔记，内容由记录者整理。':'外部资料在新标签页打开。点击书签图标可加入我的收藏。'}</p>`;
  }
  function edit(id){
    const r=custom.get(id);
    const dialog=document.createElement('dialog');
    dialog.className='edit-dialog';
    dialog.setAttribute('aria-labelledby','dialog-title');
    dialog.innerHTML=`<form><h2 id="dialog-title">${r?'编辑':'添加'}个人书签</h2>
      <label>名称<input name="label" required autofocus maxlength="90" autocomplete="off" placeholder="网站或资料名称"></label>
      <label>网址<input name="link" type="url" required maxlength="2048" autocomplete="off" placeholder="https://"></label>
      <p class="muted" role="status">仅保存在当前浏览器。</p>
      <div class="buttons">${r?'<button type="button" data-remove>删除书签</button>':''}
        <button type="button" data-dismiss>取消</button><button class="save-site" type="submit">保存</button></div></form>`;
    document.body.append(dialog);
    dialog.onclose=()=>dialog.remove();
    const form=dialog.querySelector('form'),status=form.querySelector('[role=status]');
    const name=form.elements.label,url=form.elements.link;
    if(r){
      name.value=r.name;url.value=r.url;
      form.querySelector('[data-remove]').onclick=e=>{
        if(!e.target.dataset.confirm){
          e.target.dataset.confirm='1';e.target.textContent='确认删除';return;
        }
        custom.delete(id);
        if(!persist()){custom.set(id,r);status.textContent='浏览器未允许保存修改。';return}
        setSaved(path(id),false);
        dialog.close();render(true);notice('书签已删除');
      };
    }
    form.querySelector('[data-dismiss]').onclick=()=>dialog.close();
    form.onsubmit=e=>{
      e.preventDefault();
      const label=name.value.trim(),value=urlOf(url.value.trim());
      if(!label){status.textContent='请填写书签名称。';name.focus();return}
      if(!value){status.textContent='请填写有效的 HTTPS 或 HTTP 网址。';url.focus();return}
      const existing=[...builtIn.values(),...custom.values()].find(v=>v.id!==id&&urlOf(v.url)===value);
      if(existing){
        if(r){status.textContent='资源中已有这个网址。';return}
        setSaved(path(existing.id),true);
        dialog.close();siteNav.goTo(href('resources',{section:existing.section,star:'1'}));
        render(true);notice('已收藏现有资源');return;
      }
      const uid=r?id:'local-'+Date.now().toString(36);
      custom.set(uid,{id:uid,section:'mine',name:label,url:value,desc:new URL(value).hostname});
      if(!persist()){
        if(r)custom.set(uid,r);else custom.delete(uid);
        status.textContent='浏览器未允许保存本地书签。';return;
      }
      if(!r)setSaved(path(uid),true);
      dialog.close();
      if(!r)siteNav.goTo(href('resources',{section:'mine'}));
      render(true);notice('已保存书签');
    };
    dialog.showModal();
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(btn?.hasAttribute('data-new-link'))edit();
    if(btn?.dataset.edit&&custom.has(btn.dataset.edit))edit(btn.dataset.edit);
  });
  return {page,resolve,link,quickLinks,sections,find:q=>db.resources.filter(r=>match(r,q))};
}
