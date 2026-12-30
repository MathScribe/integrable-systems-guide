'use strict';

// Keep the existing keys for saved items, papers, searches and chapter anchors.
// Only the public sections get real directory URLs. No server rewrite is needed.
const siteNav=(()=>{
  const hosted=['http:','https:'].includes(location.protocol)&&!!document.documentElement.dataset.root;
  const root=hosted?new URL(document.documentElement.dataset.root,location.href).pathname:'';
  const dirs=window.GUIDE_PATHS||{};
  const names=new Map(Object.entries(dirs).map(([path,key])=>[key,path]));

  function address(key){
    if(!hosted)return key;
    if(names.has(key))return root+names.get(key);
    const q=key.indexOf('?');
    if(q>0&&key.slice(0,q)!=='#home'&&names.has(key.slice(0,q))){
      return root+names.get(key.slice(0,q))+key.slice(q);
    }
    return root+key;
  }

  function read(){
    if(!hosted){
      const entry=document.documentElement.dataset.entry||'#home';
      const id=location.hash.slice(1);
      if(entry==='#problems'&&id&&!id.includes('?')&&!P.has(id)&&!problemsByID.has(id)&&
         !Object.values(dirs).includes(location.hash)&&!['saved','search','topics'].includes(id))return entry;
      return location.hash||entry;
    }
    const dir=location.pathname.slice(root.length).replace(/index\.html$/,'');
    const query=new URLSearchParams(location.search);
    query.delete('verify');
    const hash=location.hash;
    if(dir==='topics/'&&hash){
      const id=hash.slice(1);
      if(problemsByID.has(id))return problemPath(id);
      // An old topic that no longer has a public page returns to the list.
      if(!hash.startsWith('#problem?'))return '#problems';
    }
    if(hash)return hash;
    const key=dirs[dir]||'#home';
    if(!dir||!query.size||key.includes('?'))return key;
    return key+'?'+query.toString();
  }

  function decorate(container){
    if(!hosted)return;
    for(const a of container.querySelectorAll('a[href^="#"]:not(.skip)')){
      a.dataset.route=a.getAttribute('href');
      a.setAttribute('href',address(a.dataset.route));
    }
  }

  function canonical(key){
    if(hosted){
      const path=address(key);
      if(path!==location.pathname+location.search+location.hash)history.replaceState(null,'',path);
    }else if(!location.hash&&key===document.documentElement.dataset.entry){
      return;
    }else if(key!==(location.hash||'#home'))history.replaceState(null,'',key);
  }

  function goTo(key){
    if(!hosted){location.hash=key;return}
    if(key!==lastPath){
      capture();
      history.pushState(null,'',address(key));
      render();
    }else if(!focusPart())window.scrollTo(0,0);
  }

  function follow(e,a){
    if(!hosted||!a?.dataset.route||e.defaultPrevented||e.button!==0||
      e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||a.target||a.hasAttribute('download'))return false;
    e.preventDefault();
    goTo(a.dataset.route);
    return true;
  }

  function listen(){
    if(hosted)decorate(document);
    const back=()=>{if(read()!==lastPath){capture();render()}};
    if(hosted)window.addEventListener('popstate',back);
    window.addEventListener('hashchange',back);
  }
  return {hosted,address,read,decorate,canonical,follow,goTo,listen};
})();
