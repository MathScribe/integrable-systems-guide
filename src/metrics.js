// Injected only into the GitHub Pages artifact. No tracking in offline copies.
// https://www.goatcounter.com/help/pixel
(()=>{
  'use strict';
  const base='/integrable-systems-guide/';
  if(location.origin!=='https://mathscribe.github.io'||
     !location.pathname.startsWith(base)||window.top!==window||
     new URLSearchParams(location.search).has('verify'))return;
  const sections=new Set(['home','radar','brief','problems','resources','about']);
  const locked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
  let disabled=true,last='';
  try{disabled=localStorage.getItem('skipgc')==='t'}catch{}
  function label(){
    if(locked)return '已遵循浏览器的隐私设置，统计已关闭';
    return disabled?'允许本浏览器参与访问统计':'关闭本浏览器的访问统计';
  }
  function toggle(){
    if(locked)return label();
    try{
      if(disabled)localStorage.removeItem('skipgc');
      else localStorage.setItem('skipgc','t');
      disabled=!disabled;
    }catch{disabled=true;return '浏览器无法保存此设置，当前已关闭统计'}
    return label();
  }
  function visit(area){
    // Ignore search, personal bookmarks, filters and repeated navigation within a section.
    if(!sections.has(area)||last===area||locked||disabled||
      document.visibilityState==='prerender')return;
    last=area;
    const path=base+(area==='home'?'':area+'/');
    const url='https://nono6.goatcounter.com/count?p='+encodeURIComponent(path);
    fetch(url,{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',
      cache:'no-store'}).catch(()=>{});
  }
  window.guideMetrics={visit,label,toggle};
})();
