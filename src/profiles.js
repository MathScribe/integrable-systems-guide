'use strict';

// Exact profiles at the displayed parameters, sampled only for drawing the graph.
const waveFigures=(()=>{
  const blue='#164db6',ochre='#ac501a',line='#d8e3f2';
  function peak(x,t){
    const d=1+4*x*x+16*t*t;
    return Math.hypot(1-4/d,16*t/d);
  }
  function stationary(x,k,sign){return k/Math.cosh(k*x-sign*Math.acosh(k))}
  // -2 Im (F_x / F) for the two eigenvalues -1, -1/2 and zero shifts.
  function boPair(x,t){
    const u=x-2*t,v=x-t,real=4.5-u*v,imag=-u-v/2;
    return (3*real-2*imag*(u+v))/(real*real+imag*imag);
  }
  function boSum(x,t){return 4/(1+4*(x-2*t)**2)+2/(1+(x-t)**2)}
  // Ohta–Yang (34), at t=0 with real a3. Center y=x-1/2, d=a3+1/12.
  function second(y,a3){
    const d=a3+1/12,z=y*y;
    const phi=9-72*z-48*z*z-288*d*y;
    const psi=9/4+27*z+12*z*z+16*z*z*z+24*d*y*(3-4*z)+144*d*d;
    return Math.abs(1+phi/psi);
  }
  const tidy=v=>Number(v.toFixed(3)).toString();
  function graph(type,arg,mode){
    const profile=type==='peregrine',bo=type==='bo',order2=type==='second',intensity=mode==='intensity';
    const width=window.innerWidth<=640?342:700,height=208;
    const left=28,right=width-14,floor=178,top=14;
    const center=1.5*arg,span=Math.max(10,Math.abs(arg)/2+4);
    const start=bo?center-span:profile||order2?-4:0,end=bo?center+span:4,ymax=bo?6.25:order2?5.35:intensity?9.5:3.25;
    const x=v=>left+(right-left)*(v-start)/(end-start),y=v=>floor-(floor-top)*v/ymax;
    const path=(points,c,extra='')=>`<path d="${points}" fill="none" stroke="${c}" ${extra}/>`;
    const label=(x,y,t,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
    const dot=(a,b,c)=>`<circle cx="${x(a)}" cy="${y(b)}" r="3.4" fill="${c}" stroke="white" stroke-width="1"/>`;
    const curve=(fn,c,extras=[],dash='')=>{
      const xs=Array.from({length:601},(_,j)=>start+(end-start)*j/600).concat(extras).sort((a,b)=>a-b);
      const d=xs.map((v,j)=>(j?'L':'M')+x(v).toFixed(2)+' '+y(fn(v)).toFixed(2)).join('');
      return path(d,c,'stroke-width="2.2" stroke-linejoin="round" '+dash);
    };
    let content='';
    for(const v of (bo?[0,2,4,6]:order2?[0,1,2,3,4,5]:intensity?[0,1,3,6,9]:[0,1,2,3])){
      content+=path(`M${left} ${y(v)}H${right}`,v===0?'#8298b9':line)+label(left-8,y(v)+4,v,'end');
    }
    const grid=bo?Math.ceil(span/5)*(width<400?2:1):1;
    for(let v=Math.ceil(start/grid)*grid;v<=end;v+=grid){
      content+=path(`M${x(v)} ${floor}V${top}`,v===0?'#9ab0d0':line)+label(x(v),floor+17,v);
    }
    let value,alt,key;
    if(order2){
      const a=arg/12,centerValue=second(0,a);
      alt='二阶有理怪波的零时刻截面';
      content+=curve(y=>second(y,-1/12),ochre,[],'stroke-dasharray="6 4"');
      content+=curve(y=>second(y,a),blue)+dot(0,centerValue,blue);
      key='<span class="curve-blue">当前截面</span><span class="curve-warm">基本型</span><span>横轴 x − 1/2</span>';
      value='a₃ = '+(arg===-1?'−1/12':arg===20?'5/3':tidy(a))+'　|u(1/2, 0)| = '+tidy(centerValue);
    }else if(bo){
      alt='Benjamin–Ono 二孤子解与独立行波之和';
      const t=arg,peaks=[t,2*t];
      content+=curve(v=>boPair(v,t),blue,peaks);
      content+=curve(v=>boSum(v,t),ochre,peaks,'stroke-dasharray="6 4"');
      value='x = 2t 处　精确解 '+tidy(boPair(2*t,t))+'　行波之和 '+tidy(boSum(2*t,t));
      key='<span class="curve-blue">二孤子解</span><span class="curve-warm">两个行波之和</span><span>横轴 x</span>';
      content+=dot(2*t,boPair(2*t,t),blue)+dot(2*t,boSum(2*t,t),ochre);
    }else if(profile){
      const fn=t=>peak(t,arg)**(intensity?2:1);
      alt=intensity?'归一化强度':'归一化幅值';
      value=(intensity?'|P(0,T)|²':'|P(0,T)|')+' = '+tidy(fn(0));
      content+=path(`M${left} ${y(1)}H${right}`,'#738aac','stroke-dasharray="4 4"');
      content+=curve(fn,blue,[-Math.sqrt(3)/2,Math.sqrt(3)/2])+dot(0,fn(0),blue);
      key=`<span class="curve-blue">${alt}</span><span>虚线为单位背景</span><span>横轴 X</span>`;
    }else{
      const slope=Math.sqrt(Math.max(0,arg*arg-1)),pos=Math.acosh(arg)/arg;
      value=`ω = ${tidy(-arg*arg)}　Q₊′(0) = ${tidy(slope)}　Q₋′(0) = ${tidy(-slope)}`;
      alt='满足同一边界值的两个驻孤子剖面';
      content+=curve(v=>stationary(v,arg,1),blue,[pos]);
      content+=curve(v=>stationary(v,arg,-1),ochre,[],'stroke-dasharray="6 4"');
      content+=dot(0,1,blue)+dot(pos,arg,blue);
      key='<span class="curve-blue">Q₊ 实线</span><span class="curve-warm">Q₋ 虚线</span><span>横轴 x ≥ 0</span>';
    }
    return `<div class="profile-data"><div class="curve-key">${key}</div><output>${value}</output></div>
      <svg role="img" aria-label="${alt}。${value}" viewBox="0 0 ${width} ${height}" width="100%">${content}</svg>`;
  }
  const specs={
    second:{title:'二阶有理解在 t = 0 的幅值',key:'12a₃',name:'二阶解参数的十二倍',min:-20,max:20,step:.25,start:0,
      note:'取 12a₃ = −1 时两条曲线重合，圆点高度为 5。拖动滑块改变参数，圆点保持在 x = 1/2。'},
    bo:{title:'相互作用与长时间分离',key:'t',name:'二孤子演化时间',min:-48,max:48,step:0.1,start:0,
      note:'拖动时间，比较两条曲线。横轴随行波移动，圆点标出 x = 2t 处的值。'},
    peregrine:{title:'Peregrine 模型的空间截面',key:'T',name:'归一化时间',min:-1,max:1,step:0.01,start:0,
      note:'拖动 T 比较峰心与两侧的剖面。曲线按上式计算，只显示局部模型。'},
    boundary:{title:'单位边界幅值下的两支驻孤子',key:'κ',name:'驻孤子参数',min:1,max:3,step:.01,start:1.5,
      note:'两支在 x = 0 处的值都为 1。取 κ = 1 时，两支重合，边界导数均为零。'}
  };
  function panel(type,supplement){
    const s=specs[type];
    const target=supplement?`id="${esc(supplement.id)}" tabindex="-1"${param.part===supplement.id?' open':''}`:'open';
    return `<details class="calculation wave-demo" data-fig="${type}" ${target}>
      <summary>${esc(supplement?.title||s.title)}</summary>${supplement?.content||''}<div class="profile-controls"><label>${s.key}
      <input aria-label="${s.name}" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.start}">
      <output>${s.start.toFixed(2)}</output></label>
      ${type==='peregrine'?'<select aria-label="纵轴"><option value="amplitude">幅值 |P|</option><option value="intensity">强度 |P|²</option></select>':''}
      <button type="button" data-reset-profile>复位</button></div>
      <div class="profile-plot">${graph(type,s.start,'amplitude')}</div>${muted(s.note)}</details>`;
  }
  function update(panel){
    const val=Number($('input',panel).value);
    $('.profile-controls output',panel).textContent=val.toFixed(2);
    $('.profile-plot',panel).innerHTML=graph(panel.dataset.fig,val,$('select',panel)?.value);
  }
  document.addEventListener('input',e=>{const box=e.target.closest('.wave-demo');if(box)update(box)});
  document.addEventListener('change',e=>{const box=e.target.closest('.wave-demo');if(box)update(box)});
  document.addEventListener('click',e=>{
    const box=e.target.closest('[data-reset-profile]')?.closest('.wave-demo');
    if(!box)return;
    $('input',box).value=specs[box.dataset.fig].start;
    const mode=$('select',box);if(mode)mode.selectedIndex=0;
    update(box);
  });
  window.addEventListener('resize',()=>$$('.wave-demo').forEach(update));
  return {panel,peak,stationary,boPair,boSum,second};
})();
