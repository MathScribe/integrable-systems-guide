// Display the same assigned topics used by the search and filter controls.
const lit = (() => {
  function assign(p){
    const titles=indices=>p.tags.filter(t=>indices.includes(facetGroup.get(t))).map(t=>labels[t]).slice(0,2).join('、');
    return {model:titles([0])||titles([2]),question:titles([1]),method:titles([3]),units:p.units||''};
  }
  const fields=[
    ['model','研究对象','minmax(94px,.77fr)'],['question','研究问题','minmax(98px,.83fr)'],
    ['method','数学方法','minmax(112px,.86fr)'],['units','署名单位','minmax(130px,1fr)'],
    ['kind','文献类型','78px']
  ];
  const defaults=[], storageKey='guide-columns-v2';
  let columns=defaults;
  try{
    const stored=JSON.parse(localStorage.getItem(storageKey));
    const old=stored===null?JSON.parse(localStorage.getItem('guide-columns-v1')):null;
    const choice=stored??(Array.isArray(old)&&old.join(',')!=='model,question'?old:null);
    if(Array.isArray(choice))columns=choice.filter(k=>fields.some(f=>f[0]===k));
  }catch{}
  const enabled=()=>fields.filter(([k])=>columns.includes(k));
  function settings(){
    return `<details class="columns"><summary>显示列 ${icon('down',14)}</summary><div>
      ${fields.map(([k,n])=>`<label><input type="checkbox" data-column="${k}" ${columns.includes(k)?'checked':''}>${n}</label>`).join('')}
      <p>各列最多列出两个主题。完整标签见展开项，部分论文附署名单位。</p>
      <button data-reset-cols>恢复默认列</button></div></details>`;
  }
  function setCols(items){
    columns=items;
    try{localStorage.setItem(storageKey,JSON.stringify(columns))}catch{}
    const expanded=$$('.pub [aria-expanded=true]').map(b=>b.dataset.toggle);
    render(true);
    $$('.pub').filter(row=>expanded.includes(row.dataset.id)).forEach(r=>expandRow(r,true));
  }
  document.addEventListener('change',e=>{
    if(!e.target.hasAttribute('data-column'))return;
    const key=e.target.dataset.column;
    setCols($$('[data-column]:checked').map(b=>b.dataset.column));
    const box=$('details.columns');
    if(box){box.open=true;$(`[data-column="${key}"]`,box)?.focus({preventScroll:true})}
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-reset-cols]'))setCols(defaults);
    if(!e.target.closest('.columns'))$$('.columns[open]').forEach(b=>b.open=false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')$$('.columns[open]').forEach(b=>b.open=false);
  });
  function start(dates,who){
    const cols=enabled();
    if(!cols.length)return `<div class="lit-table basic${dates?' dated':''}"><div class="lit-head">
      <span>${dates?'日期':'年份'}</span><span>题名</span><span>${who?'合作者':'作者'}</span><span>来源与原文</span></div>`;
    const layout=[dates?'86px':'53px','minmax(245px,3.1fr)',...cols.map(v=>v[2]),'minmax(142px,1.3fr)','minmax(124px,1.12fr)'].join(' ');
    return `<div class="lit-table wide" style="--layout:${layout};--limit:${632+cols.length*110}px"><div class="lit-head">
    <span>${dates?'日期':'年份'}</span><span>题名</span>${cols.map(([,name])=>`<span>${name}</span>`).join('')}<span>${who?'合作者':'作者'}</span><span>来源与原文</span></div>`;
  }
  function cells(p){
    const cols=enabled();
    if(!cols.length)return '';
    return `<div class="classify">${cols.map(([k,n])=>{
      const v=k==='kind'?types[p.kind]:p.catalog[k];
      const title=n+' · '+(v||'未标注');
      return `<span class="col-${k}${v?'':' absent'}" title="${esc(title)}">${esc(v||'—')}</span>`;
    }).join('')}</div>`;
  }
  return {assign,settings,start,cells};

})();
