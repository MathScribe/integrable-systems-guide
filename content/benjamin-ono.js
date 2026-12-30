'use strict';

// References in this chapter point to public versions. Page and theorem numbers
// follow the linked version, which can differ from the subsequent journal article.
window.BO_TOPIC={
  id:'bo-resolution',title:'Benjamin–Ono 方程的孤子分解',
  name:'Ifrim、Tataru 与 Saut',ref:'小初值猜想与一般孤子分解',
  kind:'一般平方可积初值的相位修正',checked:'2026-12-30',
  tags:['bo','resolution','long','ist','spectrum','rough'],
  question:'长时间后会分离出哪些孤子？余下的辐射能否由自由演化描述？',
  finding:'对任意实值 $L^2$ 初值，已有带相位修正的分解。空间衰减不足时，辐射未必渐近于自由波。',
  origin:'saut',opening:'孤子与色散波',
  origins:[
    ['it','Ifrim、Tataru（2017）','小初值猜想','预印本第 5 页，式 (1.3) 与猜想 4。2019 年刊行。'],
    ['saut','Saut（2018）','一般初值','综述第 5.4 节及图 1，孤子分解猜想与数值观察。2019 年刊行。']
  ],
  scope:String.raw`对有足够空间衰减的初值，孤子分离后余下的是自由辐射。Frank 和 Read 的预印本对任意实值 $L^2$ 初值给出了带空间相位的分解。零速度附近的自相似渐近能否推广到非有理初值，仍待研究。`,
  scopeCitations:['ggm','fr','self'],
  text:String.raw`Benjamin 和 Ono 在研究深水内波时发现了一类具有代数衰减的孤立波。[[ben]][[ono]] 考虑实线上的 Benjamin–Ono 方程
$$u_t-\partial_x|D|u+\partial_x(u^2)=0,\qquad D=-i\partial_x.$$
对任意 $c>0$，方程有向右传播的行波解
$$u(t,x)=Q_c(x-ct),\qquad Q_c(y)=\frac{2c}{1+c^2y^2}.$$
Case 和 Matsuno 在 20 世纪 70 年代末构造了多孤子解。[[case]][[mat]] 经过相互作用，各个孤子重新分离，速度较大的孤子振幅也较大。对一般的局域初值，数值计算还显示，在向右传播的孤子之外，有一列向左传播、逐渐散开的振荡波。[[saut]]

初值的符号就能影响孤子的产生。以 $Q_1(x)=2/(1+x^2)$ 为初值，解恰是速度为 1 的孤子。若将初值换成 $-Q_1$，Blackstone 等证明，解在 $t\to+\infty$ 时渐近于自由波，没有孤子留下。[[bgm]]

早期的渐近稳定性结果从一个已知孤子出发。Kenig 和 Martel 证明，初值在 $H^{1/2}$ 中充分接近孤子时，解在向右移动的半直线上趋近一个孤子。[[km]] 2017 年，Ifrim 和 Tataru 对 $\|u_0\|_2+\|xu_0\|_2$ 充分小的初值提出猜想，预期长时间后至多有一个孤子，余下的是色散波。[[it]] 一般的孤子分解问题则要从初值确定全部孤子的速度和位置，并在整条实线上描述剩余的辐射。`,
  aliases:{history:'statement',formulation:'statement',spectral:'progress',decay:'progress',windows:'progress',weights:'progress',infinite:'progress',phase:'progress'},
  demo:'bo',
  supplement:{
    key:'example',title:'二孤子解与两个独立行波的比较',
    body:String.raw`取速度为 2 和 1、渐近中心参数均为零的两个孤子。有限多孤子解可由作用角变量描述。[[sun]] 将 Badreddine、Killip 和 Vişan 的行列式公式展开，精确解为 [[bkv]]
$$\begin{aligned}
F(t,x)&=\big(\tfrac12-i(x-2t)\big)\big(1-i(x-t)\big)+4,\\
u(t,x)&=-2\operatorname{Im}\frac{\partial_x F(t,x)}{F(t,x)}.
\end{aligned}$$
在 $t=x=0$ 处，精确解的值为 $2/3$，而两个行波 $Q_2(x-2t)+Q_1(x-t)$ 之和为 6。固定 $x-2t$ 令 $|t|\to\infty$，第二个因子的模趋于无穷，常数项 4 对对数导数的贡献趋于零，留下速度为 2 的孤子。固定 $x-t$ 则得到另一支。`
  },
  sections:[
    {
      key:'progress',title:'从自由辐射到相位修正',
      body:String.raw`在反散射方法中，孤子与辐射分别对应初始 Lax 算子的离散谱和连续谱。[[nak]][[bk]][[fa]] 设 $\Pi_+$ 为非负频率投影。对光滑衰减的初值，算子在正频空间上写成
$$L_{u_0}f=Df-\Pi_+(u_0 f).$$
当 $u_0\in L^1\cap L^\infty$ 且 $xu_0\in L^2$ 时，Wu 证明了负本征值只有有限多个，且都是单重的。[[wu]] 每个负本征值 $\lambda_j$ 对应一个速度为 $c_j=-2\lambda_j$ 的孤子。由 Gérard 的显式公式也可以看出这一联系，沿着 $x=-2\lambda_jt+x_0$ 观察时，预解式中随 $t$ 增大的项正比于 $t(L_{u_0}-\lambda_j)$。[[gf]]

2026 年 1 月，Gassot、Gérard 和 Miller 对满足 $u_0,xu_0\in H^1$、$x^2u_0-c_0\in L^2$ 的实初值给出了全空间分解，这里 $c_0$ 为实常数。记 $S(t)=e^{t\partial_x|D|}$ 为自由演化，则当 $t\to\pm\infty$ 时，[[ggm]]
$$u(t)=\sum_{j=1}^N Q_{c_j}(\,\cdot-c_jt-x_j)+S(t)v_\pm+o_{H^1}(1).$$
正负两个时间方向的孤子参数相同，辐射轮廓 $v_\pm$ 则可以不同。仅在一个随孤子移动的有限区间内观察，辐射会逐渐消失，但它在整条实线上的 $L^2$ 范数可以保持不变。Badreddine、Killip 和 Vişan 在 6 月证明，对任意实值 $L^2$ 初值，这种移动区间内的极限都可以确定。沿孤子速度得到相应的孤子，沿其他速度则得到零。[[bkv]]

要在全空间中用自由波逼近辐射，初值在无穷远的衰减起着关键作用。Pan 和田守富将带权分解推广到 $s>-1/2$、$\langle x\rangle^\beta u_0\in H^s$、$\beta>1/2$ 的情形。他们还构造了 $\beta=1/2$ 时的反例。即使初值很光滑，且只有一个负本征值，减去孤子后的余项也未必趋于自由波。[[pt]]

同年 12 月，Frank 和 Read 在预印本中对任意实值 $u_0\in H^s$、$s\ge0$ 证明了修正分解。令 $u_{\rm sol}$ 为具有相同离散散射数据的无反射解，则存在正频轮廓 $w_\pm$，使得 [[fr]]
$$\begin{aligned}
u(t)&=u_{\rm sol}(t)+2\operatorname{Re}\!\left[a_{u_0}(x)(e^{itD^2}w_\pm)(x)\right]+o_{H^s}(1),\qquad t\to\pm\infty,\\
a_{u_0}(x)&=\exp\!\left(i\int_0^x u_0(y)\,dy\right).
\end{aligned}$$
这里相位因子乘在自由演化之后。当 $u_0\in L^1$ 时，它在空间两端各有极限，因而可以恢复自由辐射的形式。对一般的平方可积初值，这两个极限未必存在。[[fr]]

使用无反射解还有一个原因。负本征值有无穷多个时，固定时刻的孤子级数甚至可能不属于 $L^2$。[[fr]]Gassot 和 Gérard 对无穷阶多孤子证明了先取长时间极限、再让截断项数趋于无穷的分解。[[gg]] 在 $u_0\in H^s\cap L^1$、$s>-1/2$ 且负本征值无穷多的情形，Pan 和田守富则证明可直接使用完整的孤子级数，并且辐射非零。[[pti]]`,
      supplement:{
        key:'comparison',title:'主要定理对照',index:true,
        body:String.raw`表中日期为所引预印本版本的提交日期，修订稿另列初稿日期。记 $\langle x\rangle=(1+x^2)^{1/2}$。除另有说明外，分解同时适用于正、负两个时间方向。`,
        compare:[
          ['提交日期','文献','初值与离散谱','渐近形式','收敛意义'],
          ['2025-02-19','Blackstone 等 [[bgm]]','$u_0=-2/(1+x^2)$','纯自由辐射',String.raw`$t\to+\infty$，全空间 $H^s$，$s\ge0$`],
          ['2026-06-02','Gassot、Gérard、Miller [[self]]',String.raw`有理初值，仅有单极点，$xu_0\in L^2$， $\Delta\ne0$`,String.raw`$x=2\sqrt t\,\xi$ 处的普适主项`,String.raw`$t\to+\infty$，缩放后对 $\xi$ 局部一致`],
          ['2026-06-11','Badreddine、Killip、Vişan [[bkv]]',String.raw`任意实值 $u_0\in L^2$`,'给定速度下为单孤子或零','固定长度移动窗口内的 $L^2$ 收敛'],
          ['2026-08-06','Gassot、Gérard、Miller [[ggm]]',String.raw`$u_0,xu_0\in H^1$，$x^2u_0-c_0\in L^2$，$c_0$ 为实常数`,'有限个孤子与自由辐射','全空间 $H^1$ 强收敛'],
          ['2026-08-07','Gassot、Gérard [[gg]]','定义 1.1 的无穷阶多孤子初值','无辐射，行波数无穷',String.raw`$t\to+\infty$，$L^2$ 取两重极限。$L^\infty$ 与 $\dot H^s$（$s\ge1/2$）可用全级数`],
          ['2026-09-28','Pan、田守富 [[pt]]',String.raw`$u_0,\langle x\rangle^\beta u_0\in H^s$，$s>-1/2$，$\beta>1/2$`,'孤子与自由辐射。负谱无穷时先截断','全空间 $H^s$，无穷情形取两重极限'],
          ['2026-09-30','Gassot、Gérard、Miller [[ray]]',String.raw`实有理初值，仅有单极点，$u_0,xu_0\in L^2$`,'孤子射线、其他正速度及负速度射线',String.raw`$t\to+\infty$，固定非零速度下逐点估计`],
          ['2026-10-28','Pan、田守富 [[pti]]',String.raw`$u_0\in H^s\cap L^1$，$s>-1/2$，无穷多个负本征值`,'完整孤子级数与非零自由辐射','全空间 $H^s$ 强收敛'],
          ['2026-12-24','Frank、Read [[fr]]',String.raw`任意实值 $u_0\in H^s$，$s\ge0$，无权重假设`,'无反射解与带空间相位的辐射','全空间 $H^s$ 强收敛']
        ],
        revisions:{
          '2025-02-19':'2024-10-18','2026-08-06':'2026-01-15','2026-08-07':'2026-03-16','2026-09-28':'2026-05-25'
        },
        after:String.raw`Killip、Laurens 和 Vişan 已在 $s>-1/2$ 时建立 $H^s$ 整体流。[[klv]] 上表中，$-1/2<s<0$ 时的全空间分解还要求额外的空间衰减。Frank 和 Read 的无权重定理适用于 $s\ge0$。[[pt]][[fr]]`
      }
    },
    {
      key:'open',title:'零速度附近的自相似渐近',
      body:String.raw`全空间分解给出了趋于零的范数误差。若要确定辐射在某一位置的衰减速度，还需要更精细的估计。自由波的相位为 $x\xi+t\xi|\xi|$。沿固定的负速度射线，驻相点满足 $x/t=-2|\xi|$。当 $x=O(\sqrt t)$ 时，驻相点趋近谱原点，固定非零速度下的渐近式便不能直接沿用。[[ray]]

对只有单极点、在无穷远按 $O(|x|^{-2})$ 衰减的实有理初值，Gassot、Gérard 和 Miller 给出了这一带的主项。若由极点和留数确定的行列式组合 $\Delta$ 非零，则在 $\xi$ 的任一紧集上一致地有 [[self]]
$$\sqrt t\,\log t\,u(t,2\sqrt t\,\xi)\longrightarrow U(\xi),\qquad t\to+\infty.$$
极限轮廓 $U$ 与这类初值的具体选取无关。它满足线性方程 $-\xi U=\tfrac12|D|U$。与负速度射线上的 $t^{-1/2}$ 量级相比，这里的主项多了一个 $1/\log t$ 因子。[[ray]]

这个对数因子与零能附近的散射行为有关。上述 $\Delta\ne0$ 保证反射系数满足
$$\beta(\lambda)\sim\frac{2\pi i}{\log\lambda},\qquad\lambda\downarrow0.$$
作者在原文第 10 页提出，若只要求 $u_0,xu_0\in L^2$，并假定反射系数具有这一渐近行为，能否去掉有理性假设，仍得到同一个 $U$？即使在有理初值类内，由这一低能渐近能否反推出 $\Delta\ne0$，在一般多极点情形下也尚未解决。[[self]]`
    }
  ],
  refs:[
    {key:'ben',role:'方程与多孤子解',label:'T. B. Benjamin · Internal waves of permanent form in fluids of great depth',url:'https://doi.org/10.1017/S002211206700103X',location:'J. Fluid Mech. 29 (1967), 559–592。深水中的定形内波。'},
    {key:'ono',role:'方程与多孤子解',label:'H. Ono · Algebraic Solitary Waves in Stratified Fluids',url:'https://doi.org/10.1143/JPSJ.39.1082',location:'J. Phys. Soc. Japan 39 (1975), 1082–1091。演化方程与代数孤波。'},
    {key:'case',role:'方程与多孤子解',label:'K. M. Case · The N-soliton solution of the Benjamin-Ono equation',url:'https://doi.org/10.1073/pnas.75.8.3562',location:'Proc. Natl. Acad. Sci. USA 75 (1978), 3562–3563。'},
    {key:'mat',role:'方程与多孤子解',label:'Y. Matsuno · Exact multi-soliton solution of the Benjamin-Ono equation',url:'https://doi.org/10.1088/0305-4470/12/4/019',location:'J. Phys. A 12 (1979), 619–621。'},
    {key:'sun',role:'方程与多孤子解',label:'R. Sun · Complete integrability of the Benjamin–Ono equation on the multi-soliton manifolds',url:'https://arxiv.org/abs/2004.10007v1',doi:'10.1007/s00220-021-03996-1',location:'Commun. Math. Phys. 383 (2021), 1051–1092。预印本定理 1，有限多孤子流形上的作用角坐标。'},
    {key:'nak',role:'谱理论与演化公式',label:'A. Nakamura · Bäcklund Transform and Conservation Laws of the Benjamin-Ono Equation',url:'https://doi.org/10.1143/JPSJ.47.1335',location:'J. Phys. Soc. Japan 47 (1979), 1335–1340。'},
    {key:'bk',role:'谱理论与演化公式',label:'T. L. Bock、M. D. Kruskal · A two-parameter Miura transformation of the Benjamin-Ono equation',url:'https://doi.org/10.1016/0375-9601(79)90762-X',location:'Phys. Lett. A 74 (1979), 173–176。'},
    {key:'fa',role:'谱理论与演化公式',label:'A. S. Fokas、M. J. Ablowitz · The inverse scattering transform for the Benjamin–Ono equation—a pivot to multidimensional problems',url:'https://doi.org/10.1002/sapm19836811',location:'Stud. Appl. Math. 68 (1983), 1–10。早期反散射方案。'},
    {key:'wu',role:'谱理论与演化公式',label:'Y. Wu · Simplicity and finiteness of discrete spectrum of the Benjamin–Ono scattering operator',url:'https://arxiv.org/abs/1506.06110v2',doi:'10.1137/15M1030649',location:'SIAM J. Math. Anal. 48 (2016), 1348–1367。预印本定理 1.2。'},
    {key:'gf',role:'谱理论与演化公式',label:'P. Gérard · An explicit formula for the Benjamin–Ono equation',url:'https://arxiv.org/abs/2212.03139v1',doi:'10.2140/tunis.2023.5.593',location:'Tunis. J. Math. 5 (2023), 593–603。预印本定理 4 给出实线上的公式。'},
    {key:'klv',role:'谱理论与演化公式',label:'R. Killip、T. Laurens、M. Vişan · Sharp well-posedness for the Benjamin–Ono equation',url:'https://arxiv.org/abs/2304.00124v1',doi:'10.1007/s00222-024-01250-8',location:'Invent. Math. 236 (2024), 999–1054。预印本定理 1.1。'},
    {key:'bgm',role:'谱理论与演化公式',label:'E. Blackstone、L. Gassot、P. Gérard、P. D. Miller · The Benjamin–Ono initial-value problem for rational data with application to long-time asymptotics and scattering',url:'https://arxiv.org/abs/2410.14870v2',doi:'10.4171/AIHPC/169',location:'Ann. Inst. H. Poincaré C，2025 年在线发表。2024 年初稿引言讨论空间矩，修订稿定理 1.3、1.11 和推论 1.12 处理有理初值与负孤子初值。',extra:'https://arxiv.org/abs/2410.14870v1',extraLabel:'初稿引言'},
    {key:'km',role:'孤子分解的表述与进展',label:'C. E. Kenig、Y. Martel · Asymptotic stability of solitons for the Benjamin-Ono equation',url:'https://arxiv.org/abs/0803.3683v2',doi:'10.4171/RMI/586',location:'Rev. Mat. Iberoam. 25 (2009), 909–970。2008 年预印本定理 1，式 (7)–(8) 及注 1。',page:2},
    {key:'saut',role:'孤子分解的表述与进展',label:'J.-C. Saut · Benjamin-Ono and Intermediate Long Wave Equation: Modeling, IST and PDE',url:'https://arxiv.org/abs/1811.08652v1',doi:'10.1007/978-1-4939-9806-7_3',location:'Fields Inst. Commun. (2019), 95–160。2018 年预印本第 5.4 节、图 1，分解猜想与数值观察。',page:36},
    {key:'it',role:'孤子分解的表述与进展',label:'M. Ifrim、D. Tataru · Well-posedness and dispersive decay of small data solutions for the Benjamin-Ono equation',url:'https://arxiv.org/abs/1701.08476v2',doi:'10.24033/asens.2388',location:'Ann. Sci. Éc. Norm. Supér. 52 (2019), 297–335。2017 年预印本第 5 页，式 (1.3) 及猜想 4。',page:5},
    {key:'ggm',role:'孤子分解的表述与进展',label:'L. Gassot、P. Gérard、P. D. Miller · A proof of the soliton resolution conjecture for the Benjamin–Ono equation',url:'https://arxiv.org/abs/2601.10488v2',location:'2026 年预印本第 2 版。定理 1.1、2.1，推论 2.2，式 (2.1)–(2.7)，引理 3.3 及式 (3.8)–(3.15)。',page:2},
    {key:'gg',role:'孤子分解的表述与进展',label:'L. Gassot、P. Gérard · Infinite-order multisoliton solutions to the Benjamin–Ono equation and soliton resolution',url:'https://arxiv.org/abs/2603.15419v2',doi:'10.1007/s42985-026-00418-6',location:'Partial Differ. Equ. Appl. 7 (2026), 52。预印本第 2 版定义 1.1、定理 1.3，式 (1.5)–(1.7)。',page:2},
    {key:'bkv',role:'孤子分解的表述与进展',label:'R. Badreddine、R. Killip、M. Vişan · Asymptotic stability of Benjamin–Ono multisolitons in $L^2(\\mathbb R)$',url:'https://arxiv.org/abs/2606.12951v1',location:'2026 年预印本。定义 1.1 及式 (1.2)–(1.4) 给出行列式公式，定理 1.5 给出移动窗口中的极限。',page:4},
    {key:'pt',role:'孤子分解的表述与进展',paper:'2605.25327v2',location:'2026 年预印本第 2 版。定理 1.9 的加权假设及式 (1.14)–(1.15)，定理 1.11 的端点反例。',page:11,first:'2605.25327v1'},
    {key:'ray',role:'孤子分解的表述与进展',paper:'2610.00770v1',location:'2026 年预印本。定理 4.4 与式 (4.12)–(4.15)。固定速度的逐点结论。',page:32},
    {key:'pti',role:'孤子分解的表述与进展',paper:'2610.38198v1',location:'2026 年预印本。定理 1.1、1.3，注 1.2、1.4–1.5，引理 5.8 及命题 5.10。',page:6},
    {key:'fr',role:'孤子分解的表述与进展',paper:'2612.41256v1',location:'2026 年预印本。式 (2.1)，定理 A、B，注 14.4 的式 (14.23) 及其后反例，推论 14.5。',page:7},
    {key:'self',role:'孤子分解的表述与进展',label:'L. Gassot、P. Gérard、P. D. Miller · The Benjamin-Ono Equation in the Long-Time Limit: Linearized Self-Similar Universality',url:'https://arxiv.org/abs/2606.02989v1',location:'2026 年 6 月 2 日预印本。式 (1.10)、(1.12)–(1.13)、(1.17)，定理 1.1、1.3。第 5 页讨论判据的必要性，第 10 页提出非有理初值的推广。',page:10}
  ]
};
