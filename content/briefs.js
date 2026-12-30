// Sources are versioned arXiv records or published DOIs in the 952-paper catalogue.
// Date is the cited arXiv version’s UTC date or the journal’s online publication date.
// Earlier work provides context and is excluded from the selection and date counts.
window.GUIDE_BRIEFS=[
  {
    id:'almost-periodic',tier:'focus',area:'wave',updated:'2026-12-30',
    title:'KdV 的空间概周期性与时间概周期性',short:'KdV 的时间概周期性',
    tags:['kdv','ap','well'],problems:['kdv-ap'],
    background:'Deift 于 2007 年提出，空间概周期初值能否保证解随时间概周期。',
    earlier:[['Deift（2007）','https://arxiv.org/abs/0712.0849v1','原始问题 1。由周期初值转向概周期初值。']],
    rows:[
      ['2612.41665v1','2026-12-25','初值光滑有界、各阶导数有界且在空间上 Bohr 概周期时，解在每个时刻保持空间概周期性。'],
      ['2612.10534v2','2026-12-11','构造光滑极限周期初值，使解在每个固定位置都不具有时间概周期性。']
    ]
  },
  {
    id:'kdv-mixing',tier:'focus',area:'wave',updated:'2026-12-30',
    title:'白噪声初值下 KdV 流的混合性',short:'白噪声与 KdV 流的混合性',tags:['kdv','random','long'],
    background:'KdV 流保持白噪声测度。混合性还要求相隔很久的观测渐近不相关。',
    earlier:[['Killip、Murphy、Vişan（2019）','https://arxiv.org/abs/1904.11910v1','实线上的测度不变性与混合性猜想 7.6。']],
    text:'时间间隔趋于无穷时，任意两个平方可积观测量的相关趋于各自均值的乘积。',
    rows:[['2612.17147v1','2026-12-10']]
  },
  {
    id:'bo-weight',tier:'focus',area:'ist',updated:'2026-12-30',
    title:'Benjamin–Ono 方程的孤子分解与辐射项',short:'Benjamin–Ono 的孤子分解',
    tags:['bo','ist','resolution','rough'],problems:['bo-resolution'],
    background:'空间衰减影响辐射项的形式。负本征值有无穷多个时，还需说明孤子级数如何收敛。',
    earlier:[
      ['Ifrim、Tataru（2017）','@it','猜想 4 针对局域小初值，讨论纯色散与单孤子加色散两种情形。'],
      ['Gassot、Gérard、Miller（2026）','@ggm','在加权及尾部条件下得到有限孤子与自由辐射的全空间分解。'],
      ['Gassot、Gérard（2026）','@gg','无穷阶多孤子在平方可积范数下的两重极限。'],
      ['Badreddine、Killip、Vişan（2026）','@bkv','任意实值平方可积初值，在固定长度的移动窗口中趋于零或一个孤子。']
    ],
    rows:[
      ['2612.41256v1','2026-12-24',String.raw`对任意实值 $L^2$ 初值建立正反散射变换，对 $H^s$ 初值（$s\ge0$）得到修正孤子分解。`],
      ['2610.38198v1','2026-10-28',String.raw`对 $H^s\cap L^1$ 初值（$s>-1/2$），若负本征值有无穷多个，得到完整孤子级数与自由辐射的分解。`],
      ['2610.00770v1','2026-09-30',String.raw`对仅含单极点且 $u_0,xu_0\in L^2$ 的有理初值，给出固定非零速度射线上的逐点渐近。`],
      ['2605.25327v2','2026-09-28',String.raw`若 $u_0,\langle x\rangle^\beta u_0\in H^s$，$s>-1/2$ 且 $\beta>1/2$，在全空间的 $H^s$ 范数下得到孤子与自由辐射的分解。`]
    ]
  },
  {
    id:'half-wave',tier:'focus',area:'ist',updated:'2026-12-30',
    title:'实线半波映射的无辐射孤子分解',short:'半波映射的孤子分解',
    tags:['resolution','well','soliton'],
    background:'有理初值对应有限秩结构。一般有限能量初值可能产生无穷多个孤波。',
    earlier:[['Gérard、Lenzmann（2024）','https://arxiv.org/abs/2412.03351v3','有理初值的整体适定性及稠密子集上的孤子分解。']],
    rows:[
      ['2612.31120v1','2026-12-18',String.raw`在整个能量空间建立整体适定性，对 $H^{1/2}_\bullet$ 中的所有初值证明双向无辐射孤子分解。`],
      ['2610.36676v1','2026-10-27',String.raw`对 $S^2$ 值非有理初值，当 Toeplitz 算子离散谱单重且满足求和条件时，证明无穷孤子分解。`]
    ]
  },
  {
    id:'spin-test',tier:'focus',area:'structure',updated:'2026-12-30',
    title:'量子自旋链的 Reshetikhin 条件',short:'量子自旋链的可积性判据',
    tags:['spin','quantum','integrability','yang-baxter'],
    background:'从一个低阶守恒律出发，判断近邻量子自旋链的可积性。',
    earlier:[['Grabowski、Mathieu（1994）','https://arxiv.org/abs/hep-th/9412039','第 2.3 节猜想 2。用 boost 算子构造低阶守恒量。']],
    rows:[
      ['2607.29660v2','2026-10-26',String.raw`若局部空间有限维，且充分长的周期链的 Hamilton 量均可对角化，则可构造生成该 Hamilton 量的正则 $R$ 矩阵。`],
      ['10.1103/y66t-t8zw','2026-07-08',String.raw`若由标准 boost 算子生成的三阶荷 $Q^{(3)}$ 守恒，则递推得到的各阶局域荷都守恒且两两对易。`]
    ]
  },
  {
    id:'nakamura',tier:'reading',area:'structure',updated:'2026-12-30',
    title:'Nakamura 猜想与二维 Toda 分子',short:'Nakamura 猜想',
    tags:['toda','determinant','bilinear'],
    background:'Tomimatsu–Sato 解中的 Ernst 势与二维 Toda 分子行列式的关系。',
    earlier:[['Nakamura（1993）','https://doi.org/10.1143/JPSJ.62.368','在定常轴对称引力中提出与半无限 Toda 格的对应。']],
    rows:[
      ['2611.19558v1','2026-11-14','从 Ernst 方程解的 Pfaffian 表示出发，给出一般旋转情形下该猜想的证明。'],
      ['2609.16414v2','2026-09-19','利用行列式的权分次，把一般旋转情形归结为子式之间的恒等式。'],
      ['2606.29103v1','2026-06-27','将方程中的 Hirota 双线性导数和普通一阶导数统一写成约化三线性算子。']
    ]
  },
  {
    id:'kpii-scattering',tier:'reading',area:'ist',updated:'2026-12-30',
    title:'KP-II 散射中的空间局域性',tags:['kp2','scattering'],
    background:'空间局域性与初值大小在 KP-II 散射中的作用。',
    earlier:[['Hadac、Herr、Koch（2007）','https://arxiv.org/abs/0708.2011','在临界各向异性齐次 Sobolev 空间中证明小初值整体适定性与散射。']],
    text:'任意实值 Schwartz 初值都产生散射解。也存在 $L^2$ 范数任意小的光滑实初值，其解在两个时间方向都不散射。',
    rows:[['2610.13753v3','2026-11-09']]
  },
  {
    id:'nls-scattering',tier:'reading',area:'ist',updated:'2026-12-30',
    title:'散焦三次 NLS 的修正散射',tags:['nls','modified-scattering','long'],
    background:'一维三次 NLS 的长程相互作用会修正散射相位。',
    earlier:[['Deift、Zhou（2002）','https://arxiv.org/abs/math/0206222','由加权 Sobolev 初值求解的长时间渐近。']],
    text:String.raw`存在初值 $u_0\in L^1\cap\bigcap_{m\ge1}H^m$、$xu_0\notin L^2$，其修正后的 Fourier 轮廓没有强 $L^2$ 极限。对任意 $L^2$ 初值，沿射线 $x=2tz$ 仍可得到广义修正散射表示。`,
    rows:[['2608.02534v2','2026-10-14']]
  },
  {
    id:'cm-threshold',tier:'reading',area:'ist',updated:'2026-12-30',
    title:'Calogero–Moser 型导数 NLS 的散射阈值',short:'CM-DNLS 的散射质量阈值',
    tags:['cm-dnls','scattering','soliton'],
    background:'聚焦情形的临界质量与行波的质量相同。',
    earlier:[['Killip、Laurens、Vişan（2023）','https://arxiv.org/abs/2311.12334','在聚焦情形处理孤子质量以下的临界空间适定性。']],
    text:String.raw`对实线上 Hardy 空间 $L^2_+$ 中的初值，质量小于 $2\pi$ 时解向两个时间方向散射。质量等于 $2\pi$ 时，若 Lax 算子无本征值，解仍散射。若有本征值，解为单个行波，允许波速为零。`,
    rows:[['2612.22176v1','2026-12-14']]
  },
  {
    id:'wave-breaking',tier:'reading',area:'wave',updated:'2026-12-30',
    title:'Camassa–Holm 与 Novikov 方程的波破裂判据',short:'初始动量与波破裂',
    tags:['ch','breaking'],
    background:String.raw`对 $s>5/2$ 的 $H^s$ 初值，比较初始动量 $m_0=u_0-u_0''$ 的变号条件。`,
    rows:[
      ['2612.12294v1','2026-12-08',String.raw`Novikov 方程发生有限时间波破裂，当且仅当 $m_0$ 既取正值又取负值。`],
      ['2612.09972v1','2026-12-06',String.raw`Camassa–Holm 方程发生有限时间波破裂，当且仅当存在 $a<b$ 使 $m_0(a)>0>m_0(b)$。`]
    ]
  },
  {
    id:'hirota',tier:'reading',area:'structure',updated:'2026-12-30',
    title:'Hirota 三孤子条件与多孤子条件',short:'Hirota 三孤子条件',
    tags:['bilinear','integrability','multi'],problems:['three-soliton'],
    background:'双线性方程通过三孤子检验后，能否推出更高阶的孤子条件。',
    earlier:[['Hietarinta（1987）','@hiet','将三孤子检验用于 KdV 型双线性方程的分类。'],
      ['Gürses、Pekcan（2025）','@gp','对带重因子的高阶双线性方程给出算例并提出猜测。']],
    rows:[
      ['2612.20393v1','2026-12-13','在整个色散簇上检验时，对不可约偶多项式和无一次因子的二元偶多项式，推论成立。'],
      ['2611.22194v1','2026-11-17','对三次曲线 $v=u^3$ 上满足三孤子条件的情形，四孤子条件成立当且仅当该分支为单重。'],
      ['2611.04953v1','2026-11-03','给出重分支上的反例，三孤子条件成立，四孤子条件失效。']
    ]
  },
  {
    id:'airy',tier:'focus',area:'random',updated:'2026-12-30',
    title:'Airy 线系综与 KP-II 的零色散极限',short:'KP-II 的零色散极限',
    tags:['kp2','random','semiclassical'],
    background:'零色散极限下，快速振荡使解的弱极限不能完全描述其平方的弱极限。',
    earlier:[['Quastel、Remenik（2019）','https://arxiv.org/abs/1908.10353','从 KPZ 不动点的分布公式导出 KP 方程。']],
    rows:[
      ['2612.23660v1','2026-12-15','由 Airy 线系综占据测度的大偏差原理，得到光滑紧支撑初值下解及其平方的弱极限。'],
      ['2611.31500v1','2026-11-23','将 KP-II 解表示为 Airy 线系综上的路径积分，初值以势函数的形式进入积分。']
    ]
  },
  {
    id:'nls-gibbs',tier:'reading',area:'random',updated:'2026-12-30',
    title:'聚焦 NLS 中孤子凝聚的两个观测尺度',short:'聚焦 NLS 中的孤子凝聚',
    tags:['nls','limit','random','soliton'],
    background:'聚焦三次 NLS 的 Gibbs 测度带有质量截断。耦合参数超过临界阈值时，部分质量凝聚成单个孤子。',
    rows:[
      ['2612.23113v1','2026-12-14','把环面缩放至单位长度，极限为白噪声与一个位置、相位随机的 Dirac 点质量之和。'],
      ['2612.22922v1','2026-12-14','在固定空间尺度上，孤子移向无穷远。阈值两侧的局部极限是参数不同的 Ornstein–Uhlenbeck 测度。']
    ]
  },
  {
    id:'toda-hydro',tier:'focus',area:'random',updated:'2026-12-30',
    title:'Toda 格的广义流体动力学极限',tags:['toda','transport','limit','random'],
    background:'广义流体动力学用谱密度描述宏观尺度上的守恒量输运。',
    earlier:[['Doyon（2019）','https://arxiv.org/abs/1902.07624','从散射与热力学 Bethe 拟设出发写出 Toda 系统的 Euler 流体方程。'],
      ['Spohn（2019）','https://arxiv.org/abs/1902.07751','在广义 Gibbs 系综下研究 Toda 格的局部态密度。']],
    text:'对低正密度、初始动量和间距相互独立且分布沿空间缓慢变化的 Toda 格，证明 Euler 标度下的流体动力学极限。',
    rows:[['2611.23805v1','2026-11-18']]
  },
  {
    id:'ballistic',tier:'reading',area:'random',updated:'2026-12-30',
    title:'可积湍流中的弹道关联',tags:['nls','turbulence','correlation','experiment'],
    background:'广义流体动力学对可积波系统中的双时关联给出了定量预测。',
    earlier:[['Doyon（2017）','https://arxiv.org/abs/1711.04568','广义流体动力学中的 Euler 尺度两点关联。']],
    text:'聚焦 NLS 光纤实验中的强度关联经弹道标度变换后落在同一条曲线上，与由实测谱数据给出的无拟合参数预测吻合。',
    rows:[['10.1103/sz13-9shg','2026-08-27']]
  },
  {
    id:'near-integrable',tier:'reading',area:'random',updated:'2026-12-30',
    title:'近可积系统中不同阶关联的弛豫',short:'近可积系统的弛豫',tags:['transport','correlation','dynamics'],
    background:'可积接触相互作用叠加长程两体势后，不同阶关联的热化时间可能不同。',
    text:'在关联流体单元系综假设下导出广义 BBGKY 层级。单粒子分布趋向热平衡时，高阶关联仍可保持非热特征。',
    rows:[['10.1103/sx1x-pyl1','2026-10-21']]
  }
];
