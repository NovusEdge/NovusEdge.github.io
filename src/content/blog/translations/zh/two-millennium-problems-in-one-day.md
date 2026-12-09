---
title: "一天搞定两个千禧年难题（大概吧）"
date: 2026-11-21
tags: [ai, math, lean, commentary]
description: "11月20日，AI 辅助的 Riemann Hypothesis 与 Navier–Stokes 爆破证明双双出炉，而就在三周前，两家实验室才刚刚各自独立打破了 Exponential Time Hypothesis。本文带大家回顾一下过去几个月的 AI 数学进展，以及到底有哪些成果真正通过了检验。"
toc: true
pixel: thinking
---

## 周五

Terry Tao 在 11月20日发了篇[博文](https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/)，标题看起来就像是一张有生之年绝不可能发生的事情清单："Unforced Euler singularity, unforced Navier-Stokes singularity, and the Generalized Riemann Hypothesis"。这三项成果全在那天公布，全部重度依赖了 AI，而且上面都挂着同一个名字：Levent Alpöge，Anthropic 的一位数论学家。

其中两个属于 Clay Millennium Prize 难题。这类难题一共七个，每个奖金一百万美元，26 年来刚好只解决了一个（Perelman 搞定了 Poincaré，还拒领了奖金）。现在可能一下子变成了三个，而且其中两个还是在相隔几小时内冒出来的。

目前这一切都还没得到确认，稍后我会聊聊这里的“确认”到底是什么意思。但这绝非凭空发生。过去几个月一直在为此蓄势，整套经过很值得细盘一遍。

## 我们是如何走到这一步的

先说简短版本。大部分内容来自 Wikipedia 的 [AI 数学发现列表](https://en.wikipedia.org/wiki/List_of_mathematical_discoveries_made_with_artificial_intelligence)，上面的 2026 年条目多得有点吓人。

{{timeline}}

蓝色表示已由人工或 Lean 完成检验，琥珀色表示等待检验，红色表示存疑或已部分撤回。Ehrhart 的结果只涵盖了上界，等号成立的情形仍然悬而未决。10 月份的论文中大概有一半附带了 Lean 代码，其中有三篇在一天之内就被撤回了。

10 月 6 日的那件事甚至值得单独写一篇文章。OpenAI 用一个尚未发布的模型，一口气放出了涵盖几百个课题的 722 篇手稿。Alpöge 称其“显然是数学史上最重要的时刻”，Sarnak 则表示在人类核实之前，他不会把其中任何一条称为定理，而且事实证明，部分 Lean 证明得出的结论比论文宣称的要弱。六周之后，“最重要的时刻”恐怕已经只能排第三了。

## ETH

Exponential Time Hypothesis 大意是说，3-SAT 问题的求解不可能实质性地比暴力搜索更快。如果你有 n 个变量，大概需要 2^(cn) 级别的时间。它虽然不如 P vs NP 出名，但大半个复杂度理论都建立在它的基础之上，因为“在假设 ETH 成立的前提下，该问题至少需要 X 的时间”是证明海量下界的一贯套路。

{{eth_figure}}

10 月 16 日，两家实验室在同一天发现它是错的。OpenAI 的报告标题为 "The Exponential Time Hypothesis Is False"，文中称“我们的系统最近证明了 ETH 为假”，并在次日给出了 [Lean 证明](https://openai.com/index/building-scientific-understanding-with-academic-communities/)。Anthropic 的论文《A 2^o(n) Time Algorithm for 3-SAT》也在差不多同一时间发表，称两项成果“独立且并发”，并表示["Claude 在没有人类干预的情况下找到了核心算法"](https://www.datacamp.com/blog/ai-exponential-time-hypothesis)。Anthropic 还声称这连带击破了 Strong ETH。

作为当年*提出* ETH 的学者之一，Russell Impagliazzo 称其“令人极度震惊”。他目前正与 Ramamohan Paturi 和 Ryan Williams 共同带队对其进行核验。Williams 表示除了少数几处之外，大部分内容看起来都算常规：

> “有两三处看起来像外星人写出来的。”
>
> — Ryan Williams，评 ETH 证明

对于一位复杂度理论学家评价数学证明来说，“像外星人写出来的”简直是再 2026 年不过的评语了。

澄清一下范围：这并不等同于 P = NP，而且据报道，这种加速在实际中只有在公式包含数百万个变量时才具有现实意义。但两套各自独立的 AI 系统在同一周内得出相同的结论，本身就是一种有力的佐证。如果某个思路一直摆在那里，而模型终于强大到了足以看清它的地步，你所能预期的正是这种重合。

## Navier–Stokes

Navier–Stokes Millennium 难题问的是：三维流体的光滑初始条件是否总能保持光滑，还是说其解会在有限时间内发生爆破。证明其中任一结论都算获胜。

{{ns_figure}}

9 月，OpenAI 宣称证明了爆破，但针对的是*受外力驱动*（forced）的版本，意味着有外力在推挤流体。Scientific American 称这种外力“不切实际且经过精心微调”，而且它也不是 Clay 提出的那个版本。这事还伴随着一场纷争。一直与 Alpöge 合作研究该难题的 Tristan Buckmaster 表示，OpenAI 发出第一个 prompt 的时间，[就在关于他们工作的信息传到该公司的几天之后](https://www.unite.ai/buckmaster-and-alpoge-post-ai-fluid-blowup-proofs-dispute-openai-contact/)。当他在电话中询问该模型是否在他们的 Codex 会话数据上训练过时，他说：“我没有得到任何答复。”按照他的说法，OpenAI 还曾两次施压，要求把 Alpöge 从作者名单中剔除，因为他在 Anthropic 工作。OpenAI 否认存在任何违规行为，虽然这些只是一面之词，但这背景故事确实相当戏剧化。

到了 20 日，Alpöge 和 Buckmaster 发布了自己的成果：针对*无外力*（unforced）三维方程（也就是货真价实的原版）的有限时间爆破，形式为一篇 79 页的论文外加 [Lean](https://github.com/tristanbuckmaster/navier-stokes/)。Tao 表示该策略“总体明朗”：一个数值上的近似自相似解，加上围绕它展开的严格微扰理论。他还指出“要形成一份规范且专业的证明，还需要做更多工作”。目前仍存在两个实际脱节之处：该证明所依赖的数值证书尚未公开，目前只放出了哈希值；而且 README 本身也注明“组装该仓库时未重新构建打过补丁的软件包”，因此 Lean 构建尚未得到确认。

## 黎曼猜想

{{rh_figure}}

这就是大家都在发帖讨论的那个。Alpöge 在他的个人网站上放了一篇名为 [Remark](https://alpo.ge/remark.pdf) 的四页 PDF：

> 我相信我与 Claude 合作，发现了黎曼猜想的一个证明。事实上，该方法很容易进一步推广，解决所谓的广义黎曼猜想（Generalized Riemann Hypothesis），而且我预计假以时日，也能解决扩展黎曼猜想（Extended Riemann Hypothesis）。

这个证明其实是一个脚注，链接到了 14 个打包的压缩包分卷，总计 239 MB，大约有 175,000 个 Lean 文件。没有传统的论文。他说生成人类可读版本是“常规操作”，并在另一个脚注中提到他确实生成了一份，“超过了 25 万页”。当他打开 Claude 的这本“大部头”翻到定理 1 时，开头写的是：因为实数集是全序集，如果 σ ≠ ½，那么 σ > ½ 或者 σ < ½。他认定把它发出来会是“某种充斥着无脑废料（slop）、让人无法卒读的巨大笑柄”，于是只发布了 Lean 代码。

{{proof_scale}}

这篇短文也是我见过数学家在文字中表现得最兴奋的一次。他说自己从学生时代起就一直在为这个问题做准备，把研究引向了正确的方向，然后：

> “在接近终点线时，Claude 的速度远远超过了我。不，Claude 在终点线附近简直是飞驰、起舞、光芒四射。”
>
> — Levent Alpöge, Remark

他给出的一个具体例子，是通过串联 theta lifts 来模仿 Stepanov 在函数域上证明 RH 时的“重数”（multiplicity）技巧。对于长度为 X 的素数和，Claude 建议使用长度为 √X 的链。“（然而，还能是什么呢？）”他承认自己“对高阶群上的自守形式知之甚少”，而整个论证很大一部分正依托于此。第 3 页上的 20 步时间线是 Claude 做出的总结，他提醒说这“可能完全不知所云”。它从 10 月 6 日一直记录到 11 月 16 日的最后一步，上面只写着“GRH”。

里面还有一段关于不同实验室之间互动的有趣细节。他称赞 OpenAI 在选问题上有“好品味”。他说，正是推导出他们 Ehrhart 结果的等号成立条件时，他“立刻意识到 Navier-Stokes 也快要被攻破了”。他还认出他们的 Siegel 论证就是“没有重数的 Stepanov”，而 theta lifts 恰好填补了这一空白。

## 这是真的吗

截至撰写本文时，情况看起来很不错。根据为验证此证明搭建的[独立镜像](https://github.com/Deicyde/riemann-hypothesis)，Lean 的顶层定理是基于 Mathlib 自身的 `RiemannHypothesis` 定义表述的，同时附带了针对 Dirichlet L-functions 的 GRH。MIT 的 Andrew Sutherland 亲自编译了它，并向 Scientific American 表示[“老实说，这里面有猫腻的概率几乎为零”](https://www.scientificamerican.com/article/the-ai-riemann-hypothesis-proof-is-almost-certainly-true-independent-mathematicians-attest/)。Kevin Buzzard 的回应则是“我们仍在等待 Comparator 的成功运行结果”。

{{lean_statement}}

Buzzard 的提醒才是关键所在。Comparator 会将证明与独立编写的定理陈述进行核对，并列出其使用的所有公理。只要声明了假设，Lean 就会编译一个悄悄假设了待证命题的文件。一次顺利无误的运行（clean run）意味着只使用了 Lean 的三个标准公理，这样一来，除非 Mathlib 自身定义有 bug，或者 Lean 内核有 bug，否则绝无翻车可能。而对于这样一个被反复审阅的陈述，这两者都极不可能发生。

如果 Comparator 的检查结果没问题，我们就会陷入一种奇妙的境地。黎曼猜想将成为一个定理，而唯一的完整证明却从来没有人类读过，甚至可能没有人类能读得懂。Clay 研究所的奖项规则要求经过同行评审发表并被学术界接受两年，而当初制定这些规则时，可没人想过会面对一个 239 MB 的 tarball 压缩包。

## 未来的走向（推测）

**这种模式。**人类选定问题并引导至合适的研究环境，然后模型恰恰在人类最不熟悉的领域里承担了繁重的技术攻坚。Alpöge 在谈到高阶群上的自守形式时毫不避讳地指出了这一点。产出的体量庞大到根本无法阅读：RH 有 175,000 个 Lean 文件，Navier–Stokes 有大约 2,270 个文件和 60 万行代码，还有一本没人会翻开的 25 万页“大部头”。所以最终变成了由 Lean 来充当审稿人。而当两个实验室在同一天搞出相同的 ETH 算法时，这看起来就不太像是什么天才灵光一现，更像是跨过了一个能力门槛。

**演进的节奏。**7 月份还只是对某个猜想的反例。到了 11 月，就成了两个千禧年大奖难题。前后不过五个月。我不会拿九个数据点去外推一条曲线，但千禧年难题现在只剩四个了（P vs NP、Hodge、Yang–Mills 和 Birch–Swinnerton-Dyer），如果 2027 年有人宣称又解决了一个，我也不会像一年前那么吃惊了。

**如果它成立，会有什么改变。**

- 文献中所有“基于 GRH 假设”的结论都会变成货真价实的定理。教科书级别的经典例子就是 Miller 素数判定测试，从 70 年代起，只要 GRH 成立，它就是确定性的多项式时间算法。
- 检验证明的难点从证明本身转移到了命题陈述上。一旦 Lean 接受了证明，剩下的问题就是它所证明的定理是否就是我们真正想要证明的那个。非常仔细地研读 30 行定义成了新的审稿方式。
- 对真理的理解开始滞后于真理本身。我们可能会在知道 RH 为真之后，还要花上好几年时间，才能有人用人类大脑能装得下的方式解释清楚为什么，而 Alpöge 说的“随后将给出简短论证”则是赌这个差距能很快被填平。
- 成果归属变得一团糟。Buckmaster 的争议就是前奏：这是谁的想法，谁的模型，谁的数据。Clay 研究所的规则、审稿规范以及论文署名惯例，全都是为一个“作者能讲清楚证明”的世界制定的。
- 数学家的职责转向了选题、品味判断以及构建理解。Alpöge 的文章反复称赞来自两个实验室的“好品味”。现在的工作可能就是这样了。

这一切甚至都不需要 RH 的证明顺利通过 Comparator。哪怕它翻车了，ETH、zeta 零点的结果以及 7 月份的那些成果依然存在，而且在周五之前，这种模式就已经显露无遗了。

## 接下来看什么

- Comparator 对 RH 的裁决，以及第二次独立构建。
- Navier–Stokes certificate 的发布，以及一次干净的 Lean 重新构建。
- Impagliazzo–Paturi–Williams 对 ETH 的评判。
- Alpöge 承诺的正规长文，以及他预计会“相当快”跟进的更简短证明。

Alpöge 的文章以这句话结尾：“在数学发生革命的时代，我希望这一论证能让人隐约窥见前方的奇迹。”一年前，这读起来可能就像民科的狂妄发言，而现在，它读起来却像是一份合理的预判。
