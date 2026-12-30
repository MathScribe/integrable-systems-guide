// Public sources only. Bibliography entries correspond to the editions cited in the text.
window.WAVE_QUESTIONS=[
  {
    id:'catastrophe-spikes',title:'半经典聚焦 NLS 的奇数倍峰高猜想',
    question:'在梯度灾变点附近，尖峰的渐近幅值是否总是局部背景幅值的奇数倍？',
    finding:'普通梯度灾变下的三倍律已获证明。两条新主弧同时产生时，首批尖峰的五倍律仍是猜想。',
    name:'M. Bertola · A. Tovbis',year:'2010',ref:'预印本猜想 6.1 · 期刊版猜想 6.5',
    kind:'普通灾变的三倍律已证',tags:['nls','semiclassical','pain','rogue-wave'],checked:'2026-12-30',origin:'bt',
    origins:[
      ['bt','Bertola、Tovbis（2013）','期刊版','Comm. Pure Appl. Math. 66，猜想 6.5，第 731 页。'],
      ['btpre','Bertola、Tovbis（2010）','预印本','猜想 6.1，初稿第 46 页。','预印本（2010）']
    ],
    scope:'Bertola 和 Tovbis 证明了普通梯度灾变附近的三倍律。对于两条新主弧同时产生的退化情形，作者预期出现五倍峰高，这一预期仍待证明。',
    scopeCitations:['bt'],opening:'研究背景与猜想',
    text:String.raw`考虑实线上的半经典聚焦非线性薛定谔方程
$$i\varepsilon q_t+\varepsilon^2q_{xx}+2|q|^2q=0,\qquad 0<\varepsilon\ll1.$$
在第一次梯度灾变以前，解的主项可写成 $b(x,t)e^{iS(x,t)/\varepsilon}$，其中振幅 $b$ 和局部波数 $S_x$ 满足零亏格 Whitham 调制方程。当 $(x,t)$ 趋近灾变点 $(x_0,t_0)$ 时，调制变量的导数发散，振幅却仍趋于一个有限的正值 $b_0$。在灾变点附近，原方程的解呈现出一系列窄而高的尖峰。[[bt]]

尖峰的位置依赖于初值，峰高与局部背景幅值之比却表现出普适性。Bertola 和 Tovbis 证明，在他们所研究的普通梯度灾变情形下，这一比值趋于 3。他们在 2010 年的预印本中进一步提出了以下猜想，将这一现象推广到退化情形。[[btpre]]`,
    conjecture:String.raw`**奇数倍峰高猜想（Bertola–Tovbis）**[[bt]]　设 $(x_p,t_p)$ 为梯度灾变点附近一个尖峰的峰心，则对某个非负整数 $m$ 有
$$\lim_{\varepsilon\to0^+}\frac{|q(x_p,t_p;\varepsilon)|}{b_0}=2m+1.$$`,
    aliases:{history:'statement',equation:'statement',original:'statement',scales:'timeline',progress:'timeline',comparison:'open',status:'open'},
    sections:[
      {
        key:'timeline',title:'普通梯度灾变下的三倍律',
        body:String.raw`2007 年，Dubrovin、Grava 和 Klein 提出，在普通梯度灾变点附近，调制近似的首项修正由 Painlevé I 方程的三截断解（tritronquée）给出。[[dgk]] 这支特殊解在复平面上有极点。远离极点时，修正项相对于背景很小。随着自变量趋近极点，修正项迅速增大，原有的渐近展开便失去了一致性。

Bertola 和 Tovbis 用 Riemann–Hilbert 方法研究了一类具有容许反射系数的无孤子解。他们发现，在灾变点附近 $O(\varepsilon^{4/5})$ 的时空尺度上，尖峰与相应区域内的极点一一对应。进一步将坐标原点移至峰心，在 $O(\varepsilon)$ 的尺度上放大波形，便可看清单个尖峰的结构。除去相位因子并以 $b_0$ 归一化后，解的首项为 Peregrine 有理呼吸子 [[bt]]
$$P(X,T)=1-\frac{4(1+4iT)}{1+4X^2+16T^2}.$$
在峰心有 $P(0,0)=-3$。取模并恢复背景幅值，结合局部近似的误差估计，便得到三倍律
$$|q(x_p,t_p;\varepsilon)|=3b_0+O(\varepsilon^{1/5}).$$
在光纤实验中，通常测量的是光强 $|q|^2$，三倍的幅值对应九倍的强度。2017 年，Tikan 等在光纤脉冲首次压缩附近测得的强度和相位均与 Peregrine 轮廓相符。[[fiber]]`,
        demo:'peregrine',
        supplement:{
          key:'profile',title:'Peregrine 呼吸子的局部坐标与峰高计算',
          body:String.raw`普通灾变附近的第一重缩放将时空坐标映到 Painlevé I 的复变量平面。Dubrovin 等猜想三截断解在指定的扇区内无极点，这一点后来由 Costin、Huang 和 Tanveer 证明。[[dgk]][[cht]]

固定一个极点及与它对应的峰心 $(x_p,t_p)$。设灾变点的上半平面谱端点为 $a_0+ib_0$。按 Bertola 和 Tovbis 的归一化，令 $\xi=(x-x_p)/\varepsilon$、$\tau=(t-t_p)/\varepsilon$，则 $X=b_0(\xi+4a_0\tau)$，$T=b_0^2\tau$。[[bt]]

记 $D=1+4X^2+16T^2$。由 $D\ge1+16T^2$，
$$|P|^2=1-\frac8D+\frac{16(1+16T^2)}{D^2}\le 1+\frac8D\le9.$$
等号只在原点成立。沿 $T=0$ 的截面，两个零点位于 $X=\pm\sqrt3/2$，远处的幅值趋于 1。`
        }
      },
      {
        key:'open',title:'退化情形与五倍峰高',
        body:String.raw`在上述渐近分析中，梯度灾变对应着谱平面上主弧结构的改变。普通情形下，一条新主弧从原有主弧的端点生出。若有 $k>1$ 条新主弧同时从该端点生出，Bertola 和 Tovbis 预期最先出现的尖峰将达到背景幅值的 $2k+1$ 倍。按这一预期，最简单的退化情形 $k=2$ 对应五倍峰高。[[bt]]

同样的奇数序列也出现在聚焦 NLS 的高阶有理怪波中。[[aca]] 在幅值为 $c$ 的平面波背景上，$n$ 阶基本型怪波的中心幅值恰为 $(2n+1)c$。[[height]] 但同一阶的有理解可以有很不相同的峰形。以 Ohta 和 Yang 给出的二阶解族为例，适当选取参数可以得到高度为 $5c$ 的单个主峰，改变参数后也可以得到三个彼此分离的峰。[[oy]]`,
        demo:'second',
        supplement:{
          key:'second',title:'二阶有理解的参数与峰形',
          body:String.raw`取单位背景，在 Ohta 和 Yang 的式 (34) 中令 $a_3$ 为实数。固定 $t=0$ 和 $x=1/2$，由 $u=1+\phi/\psi$ 得到 [[oy]]
$$\phi=9,\qquad \psi=\frac94+144\left(a_3+\frac{1}{12}\right)^2.$$
因此
$$\left|u\left(\tfrac12,0;a_3\right)\right|
=1+\frac{4}{1+64(a_3+1/12)^2}.$$
当 $a_3=-1/12$ 时，这一点正是基本型的峰心，幅值为 5。取 $a_3=0$，同一点的幅值变为 $49/13$。改变参数时，图中的圆点始终标示同一位置的幅值，峰心可以移到别处。更高阶有理解的递推构造可参见 Conte 的工作。[[conte]]`
        },
        after:String.raw`对于半经典初值问题，谱弧的数目和局部波形的参数都由初值决定。即使给定了谱曲线，峰高仍与相位有关。例如，Bertola 和 Tovbis 在有限隙解的研究中证明，振幅在整个相位环面上的最大值等于上半平面各谱端点虚部之和。对给定的解，还要考察它在相位环面上的轨道能否到达取最大值的位置。[[gap]]

两条主弧同时产生时，关键在于确定峰心附近究竟出现二阶解族中的哪一种波形。Bertola 和 Tovbis 预期，这里的局部渐近将涉及 Painlevé I 层级的高阶成员。[[bt]][[seminar]] 若能从初值的散射数据出发，证明归一化的波形在峰顶附近一致趋于二阶基本型，便可推出峰高为 $5b_0+o(1)$。目前，这一五倍律仍有待证明。对于一般的退化灾变，峰高是否总为局部背景幅值的奇数倍也尚无定论。`
      }
    ],
    refs:[
      {key:'bt',label:'M. Bertola and A. Tovbis. Universality for the Focusing Nonlinear Schrödinger Equation at the Gradient Catastrophe Point: Rational Breathers and Poles of the Tritronquée Solution to Painlevé I.',url:'https://doi.org/10.1002/cpa.21445',location:'Comm. Pure Appl. Math. 66 (2013), 678–752。定理 6.4（第 730 页），猜想 6.5（第 731 页），定理 6.7（第 734 页）。退化情形见第 690 页和注 6.12。'},
      {key:'btpre',label:'M. Bertola and A. Tovbis. 同文预印本，arXiv:1004.1828.',url:'https://arxiv.org/abs/1004.1828v1',extra:'https://arxiv.org/abs/1004.1828v2',extraLabel:'修订版',location:'2010 年初稿第 46 页，猜想 6.1。2012 年修订版第 51 页，猜想 6.1。'},
      {key:'dgk',label:'B. Dubrovin, T. Grava and C. Klein. On universality of critical behavior in the focusing nonlinear Schrödinger equation, elliptic umbilic catastrophe and the tritronquée solution to the Painlevé-I equation.',url:'https://arxiv.org/abs/0704.0501v3',doi:'10.1007/s00332-008-9025-y',location:'J. Nonlinear Sci. 19 (2009), 57–94。主猜想见预印本第 5 节。',page:17},
      {key:'cht',label:'O. Costin, M. Huang and S. Tanveer. Proof of the Dubrovin conjecture and analysis of the tritronquée solutions of Painlevé-I.',url:'https://arxiv.org/abs/1209.1009v2',doi:'10.1215/00127094-2429589',location:'Duke Math. J. 163 (2014), 665–704。定理 1 及推论 1。'},
      {key:'fiber',label:'A. Tikan et al. Universality of the Peregrine Soliton in the Focusing Dynamics of the Cubic Nonlinear Schrödinger Equation.',url:'https://arxiv.org/abs/1701.08527v1',doi:'10.1103/PhysRevLett.119.033901',location:'Phys. Rev. Lett. 119 (2017), 033901。'},
      {key:'aca',label:'A. Ankiewicz, P. A. Clarkson and N. Akhmediev. Rogue waves, rational solutions, the patterns of their zeros and integral relations.',url:'https://doi.org/10.1088/1751-8113/43/12/122002',location:'J. Phys. A: Math. Theor. 43 (2010), 122002。'},
      {key:'height',label:'L. Wang, C. Yang, J. Wang and J. He. The height of an nth-order fundamental rogue wave for the nonlinear Schrödinger equation.',url:'https://arxiv.org/abs/1703.09624v1',doi:'10.1016/j.physleta.2017.03.023',location:'Phys. Lett. A 381 (2017), 1714–1718。定理 1。',page:5},
      {key:'oy',label:'Y. Ohta and J. Yang. General high-order rogue waves and their dynamics in the nonlinear Schrödinger equation.',url:'https://arxiv.org/abs/1110.5873v1',doi:'10.1098/rspa.2011.0640',location:'Proc. R. Soc. A 468 (2012), 1716–1740。预印本式 (34)–(35) 及图 1。',page:14},
      {key:'conte',paper:'2607.23151v1',location:'arXiv 预印本，2026 年。'},
      {key:'gap',label:'M. Bertola and A. Tovbis. Maximal amplitudes of finite-gap solutions for the focusing nonlinear Schrödinger equation.',url:'https://arxiv.org/abs/1601.00875v1',doi:'10.1007/s00220-017-2895-9',location:'Commun. Math. Phys. 354 (2017), 525–547。预印本式 (1-3) 及定理 1.2。'},
      {key:'seminar',label:'M. Bertola. The Focusing Nonlinear Schrödinger Equation in the semiclassical regime: Peregrine breathers near the gradient catastrophe.',url:'https://math.bnu.edu.cn/xzbg/ztbg/741d910665d74e97a37f5d4f46099c3e.htm',location:'北京师范大学，2024 年 3 月 27 日，报告摘要。'}
    ]
  },
  {
    id:'dubrovin-universality',title:'Hamilton 扰动的梯度灾变普适性猜想',
    question:'在普通梯度灾变点附近，不同方程的解经缩放后是否趋于同一轮廓？',
    finding:'KdV 及其层级的一类解具有相同的 Painlevé 轮廓。一般标量 Hamilton 扰动的情形仍待证明。',
    name:'B. Dubrovin',year:'2005',ref:'Main Conjecture · Part 3 · 式 (7.17)',kind:'KdV 及其层级的临界渐近',
    tags:['kdv','hamilton','semiclassical','pain','asym'],checked:'2026-12-30',origin:'dub',
    origins:[['dub','Dubrovin（2005）','原始猜想','预印本第 7 节，Main Conjecture 第三部分，式 (7.17)。2006 年刊行。']],
    opening:'无色散极限与梯度灾变',
    scope:'Claeys 和 Grava 对一类解析、衰减的单阱初值证明了 KdV 的临界展开，并推广到 KdV 层级。对一般的标量 Hamilton 扰动，尚需证明解在灾变时刻前后有同样的首项和误差估计。',
    scopeCitations:['cg','hier','dub'],
    text:String.raw`考虑实线上的 KdV 方程
$$u_t+6uu_x+\varepsilon^2u_{xxx}=0,\qquad 0<\varepsilon\ll1.$$
略去色散项，就得到 Hopf 方程 $v_t+6vv_x=0$。沿特征线，$v$ 的值保持不变，波高较大的部分传播得较快。因此，即使初始波形很光滑，下降的一侧也会越来越陡。当时间趋近某个有限时刻 $t_c$ 时，波高仍然有限，斜率的绝对值却趋于无穷。这一现象称为梯度灾变。[[dub]][[cg]]

保留色散项时，KdV 方程的解在这一带仍然光滑，却会在很小的时空尺度上迅速变化。2005 年，Dubrovin 对标量守恒律 $v_t+a(v)v_x=0$ 的一类 Hamilton 扰动提出猜想。尽管灾变发生的时间、位置和波高依赖于方程与初值，经过适当的平移和缩放，临界区域内应当出现同一个波形。[[dub]]

设灾变点为 $(x_c,t_c)$，该点的波高为 $v_c$。随特征速度 $a(v_c)$ 移动，记 $y=x-x_c-a(v_c)(t-t_c)$。普通灾变时，特征线方程在临界点的最低阶非线性项为三次项。若三阶色散项在此处的系数也非零，Dubrovin 的猜想给出了如下临界展开。`,
    conjecture:String.raw`**Dubrovin 普适性猜想**[[dub]]　存在由方程和初值确定的非零常数 $A,B,C$，使得当 $X=y/(B\varepsilon^{6/7})$、$T=(t-t_c)/(C\varepsilon^{4/7})$ 保持有界时，
$$u(x,t;\varepsilon)=v_c+A\varepsilon^{2/7}U(X,T)+O(\varepsilon^{4/7}).$$
其中 $U$ 是 Painlevé I 层级第二个成员 $\mathrm P_{\mathrm I}^{\,2}$ 的同一个实无极点解。`,
    aliases:{history:'statement',formulation:'statement',geometry:'balance',profile:'timeline',kdv:'timeline',scope:'open'},
    sections:[
      {
        key:'timeline',title:'KdV 方程的临界渐近',
        body:String.raw`在灾变时刻，Hopf 方程的解在 $x_c$ 附近呈立方根形状。临界轮廓在远离中心时应与这一形状相接。按 Dubrovin 的归一化，$U$ 满足关于 $X$ 的四阶常微分方程
$$X=TU-\left(\frac{U^3}{6}+\frac{U_X^2+2UU_{XX}}{24}+\frac{U_{XXXX}}{240}\right).$$
固定 $T$，当 $X\to\pm\infty$ 时，$U$ 的首项为 $-\operatorname{sgn}(X)(6|X|)^{1/3}$。2007 年，Claeys 和 Vanlessen 构造了具有这两端渐近、在实轴上无极点的解。[[cv]]

为证明 KdV 的解在灾变点附近确有这一轮廓，Claeys 和 Grava 考察了在无穷远衰减、只有一个非退化极小点的负初值，并要求初值在指定的复区域内解析。他们用这个特殊函数描述临界谱点附近的解，再与远离临界点的渐近式匹配。2009 年发表的定理给出了猜想中的展开，计算中可能出现的 $\varepsilon^{3/7}$ 项恰好相消，因而余项达到 $O(\varepsilon^{4/7})$。[[cg]]

2012 年，两位作者将这一结果推广到 KdV 层级。层级中各个方程的特征速度不同，经过相应的缩放后，首项修正仍由同一个 $U$ 给出。[[hier]]`,
        supplement:{
          key:'balance',title:'三个缩放指数的由来与 KdV 的归一化',
          body:String.raw`在初值的单调分支上记其反函数为 $b$。令 $F(v,t)=a(v)t+b(v)$，则 $x=F(v,t)$。在普通灾变点有 $F_v=F_{vv}=0$，$\kappa=-F_{vvv}\ne0$。令 $w=v-v_c$、$\tau=t-t_c$，展开得 [[dub]]
$$y=a'(v_c)\tau w-\frac{\kappa}{6}w^3+O(|\tau|\,|w|^2+|w|^4).$$
当 $a'(v_c)\ne0$ 时，若 $w$ 与 $\varepsilon^\alpha$ 同阶，保留两个主项便要求 $\tau$ 和 $y$ 分别与 $\varepsilon^{2\alpha}$ 和 $\varepsilon^{3\alpha}$ 同阶。在这些尺度下，时间导数和二次非线性项均为 $\varepsilon^{-\alpha}$ 量级，三阶色散项则为 $\varepsilon^{2-8\alpha}$ 量级。令 $-\alpha=2-8\alpha$，得到 $\alpha=2/7$。

记 $c_c=c(v_c)$ 为 Dubrovin 规范形中的色散系数。原文式 (7.17) 中的常数为 [[dub]]
$$A=(c_c/\kappa^2)^{1/7},\quad B=(\kappa c_c^3)^{1/7},\quad C=\frac{(\kappa^3 c_c^2)^{1/7}}{a'(v_c)}.$$
对上面的 KdV 方程，$a'(v_c)=6$，$c_c=2$，$\kappa=-b'''(v_c)>0$。代入即得 Claeys 和 Grava 定理 1.2 中的归一化。[[cg]]`
        }
      },
      {
        key:'open',title:'一般 Hamilton 扰动下的普适性',
        body:String.raw`临界轮廓与灾变点的退化程度、色散项的形式都有关系。对于 KdV 方程，如果特征线方程的三次项也消失，首个非零项为 $m+1$ 次（$m>2$ 为偶数），Claeys 得到的振幅尺度就变为 $\varepsilon^{2/(2m+3)}$，相应的轮廓由 Painlevé I 层级的更高成员给出。[[deg]] 而在具有非局部色散的 Benjamin–Ono 方程中，即使是普通灾变，对一类有理初值所得的临界渐近也涉及另一种特殊函数，即 Pearcey 积分。[[bo]]

Dubrovin 猜想中尚未解决的一般情形，仍是普通灾变和非零的三阶色散。困难在于，当 $t$ 接近 $t_c$ 时，无色散解的高阶导数发散，原有小色散展开中的系数也随之增大。Masoero 和 Raimondo 对广义 KdV 方程的研究给出了灾变前的收敛结果，但估计所在的时间区间与 $t_c$ 保持正距离。[[mr]]

在形式展开的层面，一类 Hamilton 层级可以用 Miura 变换加以分类。[[hodge]] 对于实际的演化方程，一般的 Hamilton 扰动未必具有 KdV 的反散射表示。如何证明解能延续到 $t_c$ 之后，并在有界的 $(X,T)$ 区域内将临界展开的余项一致控制到 $O(\varepsilon^{4/7})$，仍是原猜想第三部分的核心问题。[[dub]]`
      }
    ],
    refs:[
      {key:'dub',role:'原始表述',label:'B. Dubrovin · On Hamiltonian perturbations of hyperbolic systems of conservation laws, II: universality of critical behaviour',url:'https://arxiv.org/abs/math-ph/0510032v2',doi:'10.1007/s00220-006-0021-5',location:'2005 年预印本第 2 版，2006 年刊行。第 3、6、7 节，式 (6.1)、(7.4)–(7.7)、(7.16)–(7.17)。'},
      {key:'cv',role:'特殊函数与 KdV',label:'T. Claeys · M. Vanlessen · The existence of a real pole-free solution of the fourth order analogue of the Painlevé I equation',url:'https://arxiv.org/abs/math-ph/0604046v1',doi:'10.1088/0951-7715/20/5/006',location:'2007 年。定理 1.1、式 (1.5)–(1.6) 与注 1.3。实无极点解的存在与渐近。'},
      {key:'cg',role:'特殊函数与 KdV',label:'T. Claeys · T. Grava · Universality of the break-up profile for the KdV equation in the small dispersion limit using the Riemann–Hilbert approach',url:'https://arxiv.org/abs/0801.2326v1',doi:'10.1007/s00220-008-0680-5',location:'Comm. Math. Phys. 286 (2009), 979–1009。假设 1.1、定理 1.2、注 1.3 及第 4 节。'},
      {key:'hier',role:'层级与不同临界机制',label:'T. Claeys · T. Grava · The KdV hierarchy: universality and a Painlevé transcendent',url:'https://arxiv.org/abs/1101.2602v1',doi:'10.1093/imrn/rnr220',location:'Int. Math. Res. Not. 2012, 5063–5099。定理 1.4、式 (1.25)–(1.32)。'},
      {key:'deg',role:'层级与不同临界机制',label:'T. Claeys · Pole-free solutions of the first Painlevé hierarchy and non-generic critical behavior for the KdV equation',url:'https://arxiv.org/abs/1107.0214v1',doi:'10.1016/j.physd.2011.07.013',location:'2011 年，定理 1.1、1.5 及式 (1.16)、(1.19)–(1.22)。'},
      {key:'bo',role:'层级与不同临界机制',label:'E. Blackstone · P. D. Miller · M. D. Mitchell · Universality in the Small-Dispersion Limit of the Benjamin–Ono Equation',url:'https://arxiv.org/abs/2410.21581v1',location:'2024 年预印本，定理 1.7。不同色散机制下的比较结果。'},
      {key:'hodge',role:'层级与不同临界机制',paper:'2609.11469v1',location:'2026 年预印本。形式层级的分类问题，与临界渐近的命题区分。'},
      {key:'mr',role:'灾变前的收敛',label:'D. Masoero · A. Raimondo · Semiclassical limit for generalized KdV equations before the gradient catastrophe',url:'https://arxiv.org/abs/1107.0461v2',doi:'10.1007/s11005-013-0605-x',location:'Lett. Math. Phys. 103 (2013), 559–583。预印本第 2 版，定理 7、8 与 11，注 5。文中的小参数约定与式 (7.17) 不同。',page:13}
    ]
  },
  {
    id:'half-line-nls',title:'周期 Dirichlet 边界下半直线聚焦 NLS 的长时间行为',
    question:'给定初值和单频边界值，怎样确定向半直线内部传播的波形？',
    finding:'假定边界导数与驱动同频，在相应谱条件下已有分区渐近。中间频段的边界响应仍待确定。',
    name:'P. Deift',year:'2017',ref:'SIGMA 13 · Problem 5',kind:'单频驱动下的边界响应与长时间渐近',
    tags:['nls','halfline','boundary','long','rh'],checked:'2026-12-30',origin:'deift',
    origins:[
      ['deift','Deift（2017）','问题表述','SIGMA 13，Problem 5，第 12–13 页。'],
      ['bks','Boutet de Monvel 等（2008）','早期工作','预印本第 8 节末，关于 Neumann 数据长时间行为的提问。']
    ],
    opening:'单频边界驱动',
    scope:String.raw`在边界导数与给定边界值同频、余项足够快衰减且满足相应谱条件时，已有衰减振荡、平面波和椭圆波等渐近公式。在 Deift 的记号下，$-1<\omega<6$ 时这种同频形式不成立，边界导数的主项仍待确定。`,
    scopeCitations:['bks','bik','exact'],
    text:String.raw`在半直线的端点持续施加一个单频振荡，会有怎样的波向内部传播？2017 年，Deift 在问题集的第 5 题中，以聚焦非线性薛定谔方程为例，要求由初值 $f$ 和频率 $\omega$ 确定解的长时间渐近。沿用他的符号，初边值问题为 [[deift]]
$$\begin{aligned}
i u_t&=u_{xx}+2|u|^2u,\qquad x>0,\quad t>0,\\
u(x,0)&=f(x),\qquad u(0,t)=e^{i\omega t}.
\end{aligned}$$
若解在角点连续，则 $f(0)=1$。在一些半直线问题中，例如散焦 NLS 的衰减 Dirichlet 问题，边界驱动随时间逐渐消失。[[decay]] 这里的边界值始终保持单位振幅。

在 Fokas 的统一变换方法中，沿边界的谱方程同时含有 $u(0,t)$ 和 $u_x(0,t)$，由它们确定的谱函数与初值的谱函数满足一个全局关系。[[unified]] 对齐次 Robin 条件，边界值与导数之间有已知的线性关系。[[robin]] 在这里，仅给出了边界值。要确定内部的波形，首先要了解边界导数 $u_x(0,t)$ 的长时间行为，尤其是它是否也只含驱动频率。[[deift]]`,
    aliases:{data:'statement',frequency:'timeline',sectors:'timeline',later:'open'},
    sections:[
      {
        key:'timeline',title:'边界导数与长时间渐近',
        body:String.raw`一个自然的设想是，经过一段时间后，边界导数也趋于同频振荡，即
$$u_x(0,t)=d\,e^{i\omega t}+r(t),\qquad r(t)\to0.$$
Boutet de Monvel 等的工作表明，若余项满足文中的快速衰减条件，这种形式只在两个频率区间内可能成立。[[bks]][[bik]] 文献中常用共轭方程 $iq_t+q_{xx}+2|q|^2q=0$。令 $q=\overline u$，则边界频率为 $\Omega=-\omega$，导数的同频系数为 $\overline d$。将 Lenells 和 Fokas 式 (1.4) 换回原题的记号，得到下列限制。[[exact]]`,
        compare:[
          ['驱动频率','同频系数','相容条件'],
          [String.raw`$\omega\le-1$`,String.raw`$d=\pm\sqrt{-\omega-1}$`,'两支都能由驻孤子实现，在端点处重合。'],
          [String.raw`$-1<\omega<6$`,'无','在上述余项条件下，边界导数不能渐近于同频单指数。'],
          [String.raw`$\omega\ge6$`,String.raw`$d=-i\sqrt{\omega+2}$`,'若同频渐近成立，其系数唯一。']
        ],
        demo:'boundary',
        supplement:{
          key:'standing',title:'同一边界值下的两支驻孤子',
          body:String.raw`取 $\omega=-\kappa^2$，$\kappa>1$，令 $u(x,t)=Q(x)e^{-i\kappa^2t}$，其中 $Q$ 为实函数。将方程 $Q''=\kappa^2Q-2Q^3$ 乘以 $2Q'$ 并积分，利用 $Q,Q'$ 在无穷远的衰减，得到
$$(Q')^2=\kappa^2Q^2-Q^4.$$
由 $Q(0)=1$ 知 $Q'(0)=\pm\sqrt{\kappa^2-1}$。令 $s=\operatorname{arcosh}\kappa$，两支解分别为 [[bks]]
$$Q_\pm(x)=\kappa\,\operatorname{sech}(\kappa x\mp s).$$
峰心位于半直线内部时，端点处的导数为正。把峰心移到原点左侧，端点处的导数变为负值。两支解的初值分别为 $Q_+$ 和 $Q_-$。`
        },
        after:String.raw`在边界导数具有相应渐近、谱函数满足各自定理的假设下，2009 年的两篇论文给出了不同的长时间行为。当 $\omega\le-1$ 时，Boutet de Monvel、Kotlyarov 和 Shepelsky 在无相关谱零点的条件下，得到 $x/t>\delta>0$ 区域内的衰减振荡。这个区域与边界保持距离。[[bks]]

当 $\omega>6$ 时，Boutet de Monvel、Its 和 Kotlyarov 得到了三个区域。令 $\xi=x/(4t)$，$b=\sqrt{\omega+2}/2$。从边界向外，$0\le\xi<b-\sqrt2$ 时主项为平面波，$b-\sqrt2<\xi<b$ 时为参数随 $\xi$ 变化的椭圆波，$\xi>b$ 时解呈色散衰减。这些公式适用于远离过渡线的射线。在 $\xi=b$ 附近一个对数宽度的区域内，还可能出现渐近孤子列。[[bik]]`
      },
      {
        key:'open',title:'中间频段的边界响应',
        body:String.raw`上述两类结果都用到了边界导数的信息。Deift 的问题只给定 $f$ 和 $u(0,t)$。即便在 $\omega<-1$ 的情形，两个中心位置不同的驻孤子也可以有完全相同的边界值，而在端点的导数恰好相反。要判定给定初值会产生哪一支，单凭驱动频率还不够。[[bks]]

在中间频段 $-1<\omega<6$，连边界导数主项的形式都需要另行确定。2010 年，Boutet de Monvel、Kotlyarov、Shepelsky 和 Zheng 根据数值实验提出，这一主项可能由单隙或更一般的有限隙解给出。这里排除同频单指数的结论，仍允许边界导数中出现多个频率。[[bkz]][[exact]]

Lenells 和 Fokas 在 2015 年的工作中给出了渐近周期边界数据的谱相容条件，并在小振幅展开下逐阶求出 Neumann 数据的 Fourier 系数。[[exact]][[pert]] 对原题的单位振幅驱动，尚需从给定的初值与边界值求出边界导数的长时间主项。特别是在中间频段，若上述有限隙猜想成立，还须确定出现多少个频率、它们如何依赖于初值，以及相应的波形在哪些区域出现。[[bkz]][[deift]]`
      }
    ],
    refs:[
      {key:'deift',role:'问题出处',label:'P. Deift · Some Open Problems in Random Matrix Theory and the Theory of Integrable Systems. II',url:'https://arxiv.org/abs/1703.04931v1',doi:'10.3842/SIGMA.2017.016',location:'SIGMA 13 (2017), 016。Problem 5，第 12–13 页。聚焦 NLS 的持续单频驱动与受驱晶格的类比。'},
      {key:'bks',role:'单频相容条件与分区渐近',label:'A. Boutet de Monvel · V. P. Kotlyarov · D. Shepelsky · Decaying Long-Time Asymptotics for the Focusing NLS Equation with Periodic Boundary Condition',url:'https://doi.org/10.1093/imrn/rnn139',extra:'https://bibos.math.uni-bielefeld.de/preprints/08-09-300.pdf',extraLabel:'2008 年预印本',location:'Int. Math. Res. Not. 2009, 547–577。预印本题名有别。第 7 节定理 3 及第 8 节式 (8.1)–(8.3)，条件性衰减与驻孤子。'},
      {key:'bik',role:'单频相容条件与分区渐近',label:'A. Boutet de Monvel · A. Its · V. Kotlyarov · Long-time asymptotics for the focusing NLS equation with time-periodic boundary condition on the half-line',url:'https://doi.org/10.1007/s00220-009-0848-7',extra:'https://bibos.math.uni-bielefeld.de/preprints/08-04-287.pdf',extraLabel:'2008 年预印本',location:'Comm. Math. Phys. 290 (2009), 479–522。预印本式 (1.5)、全局关系 (2.19) 及第 5 节定理 2–5。'},
      {key:'unified',role:'周期边界对的分析',label:'J. Lenells · A. S. Fokas · The Unified Method: II NLS on the Half-Line with t-Periodic Boundary Conditions',url:'https://arxiv.org/abs/1109.4936v1',doi:'10.1088/1751-8113/45/19/195202',location:'2012 年。半直线问题的谱函数、全局关系和周期边界值。'},
      {key:'exact',role:'周期边界对的分析',label:'J. Lenells · A. S. Fokas · The nonlinear Schrödinger equation with t-periodic data: I. Exact results',url:'https://arxiv.org/abs/1412.0304v2',doi:'10.1098/rspa.2014.0925',location:'2015 年修订。式 (1.1)–(1.4) 给出聚焦方程的频率约定与两族参数。定理 3.2、5.2 给出必要条件。'},
      {key:'pert',role:'周期边界对的分析',label:'J. Lenells · A. S. Fokas · The nonlinear Schrödinger equation with t-periodic data: II. Perturbative results',url:'https://arxiv.org/abs/1412.0306v2',doi:'10.1098/rspa.2014.0926',location:'2015 年修订。定理 3.2、例 3.3、注 3.4 及例 3.5，扰动展开和单频分支。'},
      {key:'decay',role:'其他边界条件下的比较',paper:'2612.43889v1',location:'2026 年预印本。散焦方程，零初值与衰减的 Dirichlet 数据。'},
      {key:'robin',role:'其他边界条件下的比较',paper:'2611.11230v2',location:'2026 年预印本第 2 版。聚焦方程的齐次 Robin 显式解与非齐次扰动的数值结果。'},
      {key:'bkz',role:'中间频段与有限隙猜想',label:'A. Boutet de Monvel · V. P. Kotlyarov · D. Shepelsky · C. Zheng · Initial boundary value problems for integrable systems: towards the long time asymptotics',url:'https://doi.org/10.1088/0951-7715/23/10/007',extra:'https://bibos.math.uni-bielefeld.de/preprints/08-09-299.pdf',extraLabel:'公开预印本',location:'Nonlinearity 23 (2010), 2483–2499。预印本第 3.5.3 节的猜想、第 4 节的数值实验及结语。'}
    ]
  }
];
