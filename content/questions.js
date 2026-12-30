// Question statements, not the rolling list of paper announcements.
// [[key]] refers to a source on the same page. The locator follows the linked edition.
window.GUIDE_QUESTIONS=[
  {
    id:'kdv-ap',title:'Deift 的 KdV 概周期问题',short:'KdV 解的时间概周期性',
    question:'若初值在空间上概周期，固定一个位置后，解在时间上是否也概周期？',
    finding:'Shuo Zhang 的预印本给出了反例。解始终保持空间概周期性，时间概周期性在每个位置都不成立。',
    name:'P. Deift',year:'2007',ref:'Problem 1 · 2008 年刊行',kind:'时间概周期性的反例',
    tags:['kdv','ap','well'],checked:'2026-12-30',origin:'deift',
    origins:[
      ['deift','Deift（2007）','原始问题','预印本第 1 页，Problem 1。2008 年刊行。'],
      ['again','Deift（2017）','问题重述','SIGMA 13，Problem 1，第 1–2 页。','问题重述（2017）']
    ],
    opening:'从周期初值到概周期初值',
    scope:'Shuo Zhang 在预印本第 2 版中构造了光滑的极限周期初值。解在任一固定时刻都保持空间概周期性，但在任一固定位置都不具有时间概周期性。对满足丢番图频率条件的小解析拟周期初值，时间概周期性仍然成立。',
    scopeCitations:['zhang','bdgl'],
    text:String.raw`考虑实线上的 KdV 方程
$$u_t+uu_x+u_{xxx}=0,\qquad u(x,0)=u_0(x).$$
若初值在空间上具有周期，解在每一时刻都保持这个空间周期。固定一个位置 $x_0$，解却未必按某个时间周期重复。McKean 和 Trubowitz 在 1976 年的工作表明，对光滑周期初值，$t\mapsto u(x_0,t)$ 具有概周期性。[[mt]][[deift]]

这里的概周期性取 Bohr 意义。对有界连续函数 $f$，它等价于平移族 $\{f(\cdot+h):h\in\mathbb R\}$ 在一致范数下相对紧。也就是说，任取一列平移，总能选出一个在整条实线上一致收敛的子列。周期函数的一致极限称为极限周期函数，它是概周期函数的一个重要子类。[[bdgl]]

2007 年，Deift 提出，若将初值的空间周期性放宽为空间概周期性，固定 $x_0$ 后，解是否仍然随时间概周期？在 2017 年的重述中，他还讨论了相应初值类中整体解的存在性与唯一性。[[deift]][[again]]`,
    aliases:{origin:'statement',translations:'statement',known:'timeline',loss:'open',scope:'open'},
    sections:[
      {
        key:'timeline',title:'时间概周期性成立的初值类',
        body:String.raw`极限周期初值可以用周期函数一致逼近。由此得到的一列周期初值解，若能在整条时间轴上一致逼近所求的解，时间概周期性便可传到极限。困难在于，随着逼近精度提高，空间周期通常也越来越长。1994 年，Egorova 对一类极限周期初值证明了时间概周期性。她所用的条件将逼近误差与下一个周期的长度联系起来，要求误差随周期长度的增长呈超指数衰减。[[eg]][[bdgl]]

对频率满足丢番图条件的拟周期初值，Damanik 和 Goldstein 证明，若初值解析且充分小，则在相应的拟周期函数类中存在唯一的整体解。[[dg]] Binder、Damanik、Goldstein 和 Lukić 随后证明了这类解的时间概周期性，并给出了适用于更一般概周期初值的谱条件。[[bdgl]]

这一结果的关键在于，满足相应谱条件时，可以把 KdV 演化写成紧环面上的平移
$$v(\cdot,t)=M(\alpha+\zeta t),\qquad v=-u/6.$$
这里 $M$ 连续，$\alpha$ 是初始相位，$\zeta$ 是固定的频率向量。对任意一列时间平移 $s_n$，可取子列使 $\alpha+\zeta s_n$ 在环面上收敛。由于再平移 $\zeta t$ 不改变相位间的距离，$M$ 的一致连续性便给出关于所有 $t$ 的一致收敛。[[bdgl]]`
      },
      {
        key:'open',title:'光滑极限周期初值的反例',
        body:String.raw`2021 年，Damanik 等人提出了利用无反射势构造反例的方案。[[plan]] 次年，Chapouto、Killip 和 Vişan 构造了一个有界解，其初值连续且概周期，后来某一时刻的空间剖面却不再连续。这个例子说明空间概周期性可以丧失，固定位置处的时间轨道仍需单独考察。[[ckv]]

2026 年 12 月 11 日，Shuo Zhang 在预印本第 2 版中给出了直接回答 Deift 原题的反例。初值是光滑的极限周期函数，函数本身及各阶导数都有界。所得整体经典解满足 [[zhang]]
$$\begin{aligned}
u(\cdot,t)&\in AP(\mathbb R) &&\text{对每个 }t\in\mathbb R,\\
u(x,\cdot)&\notin AP(\mathbb R) &&\text{对每个 }x\in\mathbb R.
\end{aligned}$$
构造中，周期初值解在每个有限时间区间上一致收敛，因而极限解在每一时刻仍是空间极限周期的。但在越来越晚的时刻，这些解之间很小的速度差会积累成显著的相位差。利用这一点，可以在同一位置找到任意多条彼此分离的时间平移，使整个平移族失去相对紧性。[[zhang]]`,
        supplement:{
          key:'construction',title:'反例中时间平移的分离估计',
          body:String.raw`采用 $v_t-6vv_x+v_{xxx}=0$ 的归一化。先用一个长周期解 $W$ 在相距 $D$ 的若干空间区间上逼近不同的周期解。利用伽利略不变性，对任意常数 $d$，
$$V(x,t)=d+W(x+6dt,t)$$
仍是解。取 $W$ 的一个充分大的时间概周期 $B$，令 $d=D/(6B)$。时间增加 $B$ 时，$W$ 在时间方向几乎重复，空间自变量却恰好增加 $D$。这样便能在同一个空间点、不同的时刻观测各段波形的差别。取 $B$ 充分大，可使这次变换在先前给定的有限时间区间内只引起很小的变化。[[zhang]]

将构造逐次延续到更长的时间区间，所得极限解对每个固定的 $x_0$ 和任意 $m\ge2$，都存在平移量 $a_1,\ldots,a_m$，使得 [[zhang]]
$$\min_{i<j}\sup_{t\in\mathbb R}|v(x_0,t+a_i)-v(x_0,t+a_j)|>\tfrac14.$$
一致范数下半径为 $1/8$ 的球至多包含其中一个平移。由于 $m$ 任意，有限个这样的球无法覆盖平移族。`
        },
        after:String.raw`同一反例也否定了 Damanik、Li 和 Strungaru 提出的时空 Stepanov 概周期性问题。[[dls]][[zhang]] 另一方面，Yubo Wang 在同年 12 月的预印本中证明，对光滑有界且各阶导数有界的初值，空间概周期性在 KdV 演化下保持。[[wang]] 两个结果合起来说明，即使空间剖面始终保持概周期性，对整条时间轴上的平移仍可能没有一致控制。

因此，Deift 原题在一般情形下已有否定答案。对极限周期初值，仍可进一步研究周期逼近需要多快才能保证时间概周期性。Deift 在 2017 年还提出过一个扰动问题，即对适当的概周期初值，扰动 KdV 方程后，在什么条件下仍有唯一的整体解，并保持时间概周期性。[[again]]`
      }
    ],
    refs:[
      {key:'deift',role:'问题出处',label:'P. Deift · Some open problems in random matrix theory and the theory of integrable systems',url:'https://arxiv.org/abs/0712.0849v1',doi:'10.1090/conm/458/08951',location:'2007 年文稿第 1 页，Problem 1。Contemp. Math. 458 (2008), 419–430。'},
      {key:'again',role:'问题出处',label:'P. Deift · Some Open Problems in Random Matrix Theory and the Theory of Integrable Systems. II',url:'https://arxiv.org/abs/1703.04931v1',doi:'10.3842/SIGMA.2017.016',location:'SIGMA 13 (2017), 016，第 1–2 页，Problem 1。问题的重述。'},
      {key:'mt',role:'周期与概周期初值',label:'H. P. McKean · E. Trubowitz · Hill’s operator and hyperelliptic function theory in the presence of infinitely many branch points',url:'https://doi.org/10.1002/cpa.3160290203',location:'Comm. Pure Appl. Math. 29 (1976), 143–226。周期情形的背景，见 Deift 两版 Problem 1 的引述。'},
      {key:'eg',role:'周期与概周期初值',label:'I. E. Egorova · The Cauchy problem for the KdV equation with almost periodic initial data whose spectrum is nowhere dense',url:'https://doi.org/10.1090/advsov/019/07',location:'Adv. Soviet Math. 19 (1994), 181–208。上文的周期逼近条件据 Binder 等人预印本第 5 页的说明。'},
      {key:'bdgl',role:'周期与概周期初值',label:'I. Binder · D. Damanik · M. Goldstein · M. Lukić · Almost Periodicity in Time of Solutions of the KdV Equation',url:'https://arxiv.org/abs/1509.07373v1',doi:'10.1215/00127094-2018-0015',location:'Duke Math. J. 167 (2018), 2633–2678。预印本定理 1、2，分别给出小拟周期初值和一般谱条件下的结果。'},
      {key:'plan',role:'空间与时间的区分',label:'D. Damanik · M. Lukić · A. Volberg · P. Yuditskii · The Deift Conjecture: A Program to Construct a Counterexample',url:'https://arxiv.org/abs/2111.09345v1',location:'2021 年预印本第 1 节。利用无反射势研究反例的构造方案。'},
      {key:'ckv',role:'空间与时间的区分',label:'A. Chapouto · R. Killip · M. Vişan · Bounded solutions of KdV: uniqueness and the loss of almost periodicity',url:'https://arxiv.org/abs/2209.07501v1',doi:'10.1215/00127094-2023-0035',location:'Duke Math. J. 173 (2024), 1227–1267。预印本定理 1.2、1.3，有界解的唯一性和空间概周期性失效。'},
      {key:'dls',role:'空间与时间的区分',label:'D. Damanik · L. Li · N. Strungaru · Almost Periodicity Properties Arising From the Sodin–Yuditskii Theory',url:'https://arxiv.org/abs/2610.36403v1',location:'2026 年预印本，命题 2.7 及第 4.3 节。Stepanov 概周期性与时空平移。'},
      {key:'zhang',role:'空间与时间的区分',paper:'2612.10534v2',location:'2026 年 12 月 11 日修订稿，定理 1、引理 5、式 (16)。12 月 7 日初版仅讨论 NLS。',first:'2612.10534v1',page:2},
      {key:'wang',role:'空间与时间的区分',paper:'2612.41665v1',location:'2026 年 12 月 25 日预印本，定理 1.1、1.2 和推论 1.3。光滑整体流、连续性与空间概周期性。',page:3},
      {key:'dg',role:'小拟周期初值的整体流',label:'D. Damanik · M. Goldstein · On the existence and uniqueness of global solutions for the KdV equation with quasi-periodic initial data',url:'https://arxiv.org/abs/1212.2674v3',location:'J. Amer. Math. Soc. 29 (2016), 825–856。2012 年初稿，2015 年修订。定理 A 和 B 分别处理局部与整体结论。',page:4}
    ]
  },
  {
    id:'three-soliton',title:'Hirota 三孤子条件与多孤子解的存在性',short:'Hirota 三孤子条件与多孤子解',
    question:'在同一色散分支上通过三孤子检验，能否推出任意阶的孤子条件？',
    finding:'在单重分支 $v=u^3$ 上已有证明。若因子重复或分支为超平面，四孤子条件可能失效。',
    name:'Hietarinta 的三孤子检验',year:'1987',ref:'Shi Zhenhua 的单分支猜想（2026）',kind:'三孤子检验的充分条件与反例',
    tags:['bilinear','integrability','multi'],checked:'2026-12-30',origin:'hiet',
    origins:[
      ['hiet','Hietarinta（1987）','早期检验','J. Math. Phys. 28，KdV 型双线性方程的三孤子检验与分类。'],
      ['part1','Shi Zhenhua（2026）','单分支猜想','预印本第 1.3 节，猜想 1.1。']
    ],
    opening:'三孤子检验与单分支猜想',
    scope:'Shi Zhenhua 的预印本证明了三次图像上单重分支的猜想。对不含一次因子的二元偶多项式，若允许三个波参数取自不同分支，并在整个色散簇上通过检验，则所有高阶条件均成立。只在一条分支上检验的一般情形仍未解决。',
    scopeCitations:['part2','part3'],
    text:String.raw`1971 年，Hirota 构造了 KdV 方程的任意多孤子解。在他的构造中，给定各个孤子的相位后，只需知道每一对孤子的相互作用因子，就能确定所有高阶指数项的系数。[[hiro71]][[hiro80]]

考虑 KdV 型双线性方程 $P(D)f\cdot f=0$，其中 $P$ 为偶多项式，$P(0)=0$。记 $E_i=\exp(p_i\cdot z+\delta_i)$。将单孤子表达式 $1+E_i$ 代入方程，得到色散关系 $P(p_i)=0$。再代入二孤子表达式 $1+E_i+E_j+A_{ij}E_iE_j$，得到
$$A_{ij}=-\frac{P(p_i-p_j)}{P(p_i+p_j)}.$$
在三孤子表达式中，$E_1E_2E_3$ 的系数取为 $A_{12}A_{13}A_{23}$。要使这个表达式满足方程，还须验证一个含三个波参数的恒等式。一般地，把双线性式中 $E_1\cdots E_N$ 的系数清去分母，所得多项式记为 $S_N[P]$，略去无关的整体符号。[[newell]][[part1]]

1987 年，Hietarinta 用三孤子条件筛选容许多孤子解的双线性方程。[[hiet]] 由此引出的问题是，一旦 $S_3[P]$ 对自由选取的波参数恒为零，是否还需要逐一检验更高阶的条件？[[zhang]] 当色散簇 $V(P)=\{p:P(p)=0\}$ 有几个不可约分支时，还要指明波参数取自哪些分支。例如 KdV 的 $P(k,\omega)=k(k^3+\omega)$ 同时含有直线 $k=0$ 和三次曲线 $\omega=-k^3$，通常的 KdV 孤子取自后者。`,
    conjecture:String.raw`**单分支猜想（Shi Zhenhua，2026）**[[part1]]　设 $P=CK$，其中 $C$ 是非线性不可约多项式，且 $C\nmid K$。若 $S_3[P]$ 在 $V(C)^3$ 上恒为零，则对每个 $N\ge3$，$S_N[P]$ 在 $V(C)^N$ 上恒为零。`,
    aliases:{history:'statement',identity:'statement',components:'statement',hyperplane:'timeline',results:'open'},
    sections:[
      {
        key:'timeline',title:'同一条三次曲线上的孤子条件',
        body:String.raw`条件 $C\nmid K$ 意味着 $C$ 在 $P$ 中只出现一次。以 Gürses 和 Pekcan 研究的一族方程为例，取正奇数 $m$，令 [[gp]]
$$P_m(k,\omega)=k(k^3+\omega)^m,\qquad p_i=(k_i,-k_i^3).$$
无论 $m$ 取何值，波参数都在同一条三次曲线上。然而相互作用因子随重数改变，
$$A_{ij}=\left(\frac{k_i-k_j}{k_i+k_j}\right)^{m+1}.$$
$m=1$ 时回到 KdV 方程。2026 年 11 月，Shi Zhenhua 证明，当 $m=3,5,\ldots$ 时，三孤子条件在这条曲线上依然成立，四孤子条件却已失效。[[part1]]`,
        demo:true,
        supplement:{
          key:'example',title:'三孤子恒等式与四孤子反例的计算',
          body:String.raw`标准的 Hirota 表达式为
$$f_N=\sum_{I\subseteq\{1,\ldots,N\}}\ \prod_{i\in I}E_i\!\!\prod_{\substack{i<j\\i,j\in I}}\!\!A_{ij}.$$
记 $R_N$ 为 $P_m(D)f_N\cdot f_N$ 中 $E_1\cdots E_N$ 的系数。对非退化波参数，$R_N$ 与清去分母后的 $S_N[P_m]$ 同时为零。[[gp]][[part1]]

用 $\sigma_i=\pm1$ 标记 $E_i$ 取自左侧还是右侧的因子。只有位于同一侧的两个指数项才贡献 $A_{ij}$，因而
$$R_N=\sum_{\sigma\in\{\pm1\}^N} P_m\!\left(\sum_i\sigma_i p_i\right)
\prod_{\substack{i<j\\\sigma_i=\sigma_j}} A_{ij}.$$
令 $q_i=\sigma_i k_i$。三个参数满足
$$(q_1+q_2+q_3)^3-\sum_{i=1}^3 q_i^3=3(q_1+q_2)(q_1+q_3)(q_2+q_3).$$
将 $R_3$ 乘以 $\prod_{i<j}(k_i+k_j)^{m+1}$。由于 $m+1$ 为偶数，同侧的一对留下的分子和异侧的一对留下的分母都可写成 $(q_i-q_j)^{m+1}$。用上式提出公因子 $3^m\prod_{i<j}(k_i^2-k_j^2)^m$，剩下
$$\sum_{\sigma\in\{\pm1\}^3}(q_1+q_2+q_3)\prod_{i<j}(q_i-q_j).$$
这个和关于各 $k_i$ 是偶的，交换两个波数又会变号，因而是关于 $k_1^2,k_2^2,k_3^2$ 的二次交错多项式。非零交错多项式至少为三次，故该和恒为零。

对四个参数，取 $m=3$ 及 $(k_1,k_2,k_3,k_4)=(1,2,3,4)$，直接计算得 $R_4=-248832/6125$。这个非零值已经足以否定四孤子恒等式。`
        },
        after:String.raw`在同月的第二篇预印本中，Shi 对三次图像 $v=u^3$ 上通过三孤子检验的偶多项式作了分类。定理 D 表明，在这一类中，四孤子条件成立当且仅当三次因子是单重的。此时任意 $N$ 的孤子条件也都成立。[[part2]]

猜想对分支形状的限制同样重要。取 $P=(k^2+\omega^2)(\omega^2-1)(\omega^2-9)$，直线 $\omega=1$ 是单重分支。在这条直线上，三个波参数的带符号和在第二个分量上只能取 $\pm1$ 或 $\pm3$，三孤子条件逐项成立。四个波参数的带符号和在这一分量上却是偶数。取 $p_j=(j,1)$，$j=1,2,3,4$，便有 $S_4[P]\ne0$。[[part1]]`
      },
      {
        key:'open',title:'单个分支与整个色散簇',
        body:String.raw`若 $P$ 本身不可约，选定的分支就是整个色散簇。2026 年 12 月，Shi 在第三篇预印本中证明，对至少含两个变量的不可约偶多项式，三孤子条件蕴含所有高阶条件。对没有一次因子的非常数二元偶多项式，定理 1.7(b) 也给出了这一推论，但要求 $S_3[P]$ 在整个 $V(P)^3$ 上恒为零。[[part3]]

在一条分支上验证三孤子条件时，三个参数都取自这一支。若两个参数取自这一支，第三个取自另一支，便得到新的混合恒等式。整簇上的定理已经把这些恒等式列入假设。事实上，Shi 在第 9.4 节给出了一个例子，一条分支满足所有阶的孤子条件，另一条分支却连三孤子条件也不满足。[[part3]]

当 $P=\ell C$，其中 $\ell$ 是非零线性型，$C$ 是非线性不可约奇多项式时，定理 1.6 只要求在 $V(C)$ 上检验，结论却对整个 $V(P)$ 成立。对于一般的余因子 $K$，原猜想只要求推出同一分支上的高阶条件，这一步仍未解决。该文第 10 节进一步讨论了在简单共振和一般位置假设下能否推出混合恒等式，另一个未决情形是一般的不经过原点的分支。[[part3]]`
      }
    ],
    refs:[
      {key:'hiro71',role:'多孤子构造与早期检验',label:'R. Hirota · Exact Solution of the Korteweg–de Vries Equation for Multiple Collisions of Solitons',url:'https://doi.org/10.1103/PhysRevLett.27.1192',location:'Phys. Rev. Lett. 27 (1971), 1192–1194。KdV 多孤子解的直接构造。'},
      {key:'hiro80',role:'多孤子构造与早期检验',label:'R. Hirota · Direct Methods in Soliton Theory',url:'https://link.springer.com/chapter/10.1007/978-3-642-81448-8_5',location:'收于 Solitons, Topics in Current Physics 17 (1980), 157–176。双线性方法的背景。'},
      {key:'newell',role:'多孤子构造与早期检验',label:'A. C. Newell · Y. Zeng · The Hirota conditions',url:'https://doi.org/10.1063/1.527020',location:'J. Math. Phys. 27 (1986), 2016–2021。关于任意孤子数的多项式条件。'},
      {key:'hiet',role:'多孤子构造与早期检验',label:'J. Hietarinta · A search for bilinear equations passing Hirota’s three-soliton condition. I. KdV-type bilinear equations',url:'https://doi.org/10.1063/1.527815',location:'J. Math. Phys. 28 (1987), 1732–1742。三孤子检验在 KdV 型方程分类中的应用。',extra:'https://users.utu.fi/hietarin/home/hirotas-bilinear-method/',extraLabel:'系列论文 I–IV'},
      {key:'gp',role:'重因子与猜想的表述',label:'M. Gürses · A. Pekcan · Higher order Hirota bilinear forms',url:'https://arxiv.org/abs/2511.18466v1',doi:'10.1088/1742-6596/3264/1/012016',location:'J. Phys. Conf. Ser. 3264 (2026), 012016。2025 年预印本第 10 页，式 (2.43) 后的文字及 Lemma 2.3。原文将一般情形列为猜测。'},
      {key:'zhang',role:'重因子与猜想的表述',label:'张大军 · Integrability and transformations in the bilinear method: An introduction',url:'https://arxiv.org/abs/2606.16205v3',doi:'10.46298/ocnmp.18521',location:'Open Commun. Nonlinear Math. Phys. (2026), 198–239。第 3.2 节，KdV 型双线性方程的三孤子条件及一般猜想的综述。'},
      {key:'part1',role:'单分支猜想与近期进展',paper:'2611.04953v1',location:'2026 年预印本。第 1.3 节猜想 1.1、定义 2.1、式 (2.2)–(2.3)、定理 5.1 和 6.10、命题 10.1。'},
      {key:'part2',role:'单分支猜想与近期进展',paper:'2611.22194v1',location:'2026 年预印本。定理 D 和第 6 节，三次图像上的分类与四孤子条件。定理 E、G 讨论其他多项式图像。'},
      {key:'part3',role:'单分支猜想与近期进展',paper:'2612.20393v1',location:'2026 年 12 月 13 日预印本。定理 1.2、1.6、1.7(b)，第 9.4 节的例子。第 10.1、10.3、10.4 节讨论尚待解决的问题。',page:76}
    ]
  }
];
