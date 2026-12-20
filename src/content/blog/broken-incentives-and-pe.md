---
title: Broken Incentives and PE
date: 2026-12-09
tags: [incentives, essay]
description: How private equity's incentives are wired, why the same rules clean up restaurants and hurt nursing home patients, and which attempts to rewire them have moved any money.
toc: true
draft: true
pixel: thinking
---

<!--
Raw notes, verbatim:

"add ANOTHER draft on broken incentives and PE" (2026-12-09)

Agreed in conversation, 2026-12-16 (owner's words where quoted):
- PE = private equity. What drives it: "the puzzle of the system", "discontent with the discourse", and "mapping this yet again into AI alignment".
- The discourse complaint: the debate "gets generalized and focused on problems instead of actual solutions and plans of actions and organizing and effective actions that bring about change".
- Tone: curious and exact; the evidence carries the anger.
- Game of Life angle: incentives as the rules, the sector as the starting board. The same fund terms give better management in a restaurant and extraction in a nursing home. One looping figure: one rule set, two boards.
- Alignment mapping: proxy objective (IRR at exit), no penalty for side effects (limited liability), a chain of principals (pension beneficiary to LP to GP to management), reward hacking (dividend recaps, sale-leasebacks). Say where the analogy breaks.
- The incentive-mapping model is a separate project, not this post.
- Ending: decided while writing.

Research, with verified figures: ~/Projects/Personal/research/pe-incentives/ (01 premise, 02 cases, 03 steelman, 04 timelines, 05 verification, 06 interventions). Use 05's corrected numbers and skip its "do not use" list.
-->

In April 2024, a month before Steward Health Care filed for bankruptcy, the private equity firm that used to own it put out [a statement](https://www.cerberus.com/media/statement-from-cerberus-on-massachusetts-congressional-delegations-hearing-related-to-steward-health-care/). Cerberus said its 2010 investment had "not only rescued, but restored six struggling Massachusetts hospitals on the verge of closing". A few lines further down, it said it was "incorrect and unfair to suggest that this transaction was a 'looting' of the company."

The transaction in question happened in 2016. Steward sold its hospital buildings to a landlord, Medical Properties Trust, for \$1.2 billion and started renting them back. That year Steward paid out \$789 million in dividends, and Cerberus [says its share was \$719 million](https://occrp.org/en/investigation/how-private-equity-and-an-ambitious-landlord-put-steward-healthcare-on-life-support). Its funds made about \$800 million on Steward in total, a Cerberus spokesperson [told the Boston Globe](https://bostonglobe.com/2024/04/02/business/cerberus-capital-management-steward-health-care), on the \$246 million they had put in. When Steward filed, it owed more than \$9 billion, \$6.6 billion of it in rent. The Globe later [counted at least 15 patients](https://bostonglobe.com/2024/09/06/metro/steward-health-care-hospital-deaths) who died after not getting standard care because equipment was missing or the ward was short-staffed.

So which was it, a rescue or a looting? That's the question the whole conversation about private equity keeps getting stuck on, and I don't think it's a useful one. Both words describe the same deal, made by people doing what the deal paid them to do. Rosemary Batt, who has studied private equity at Cornell for years, [said of Steward](https://dmagazine.com/healthcare/2024/06/why-steward-health-cares-fate-was-so-predictable): "Everything that happened was so predictable because of the sale and leaseback." If it was predictable, then arguing about the word fourteen years later is arguing about the last frame of a simulation whose rules were written in 2010.

Most of what I write about here is AI agents, and this looked very familiar. Give a system a number to push up, don't charge it for what it breaks on the way, and it will find the cheapest way to push the number. In alignment that's called reward hacking. In finance it's called a sale-leaseback.

Rather than the villains, this post is about the rules: how private equity's incentives are wired, why the same wiring gets you cleaner restaurants in one industry and dead patients in another, and what has actually worked at rewiring it. Very little of that last part has been measured, which turns out to be part of the problem.

## How the money moves

A private equity firm (the general partner, or GP) raises a fund from pension funds, endowments and sovereign wealth funds (the limited partners, or LPs). The fund buys a company using a small slice of its own money and a lot of debt, runs it for a few years (about 4.5 on average, [per Ludovic Phalippou](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3623820)) and sells it. Most of the GP's pay doesn't depend on the company surviving that.

There's the management fee, a yearly cut of the fund paid whether or not the fund makes money, so it grows with the size of the fund and not with how well it does. There's carried interest, about 20% of profits above an 8% yearly hurdle, and most funds have a catch-up clause that hands the GP extra until it has its full 20%, so the hurdle mostly delays the carry instead of shrinking it. Then there are transaction and monitoring fees charged to the company itself, which [Gupta et al.](https://www.nber.org/system/files/working_papers/w28474/w28474.pdf) describe as "not tied to performance".

In a leveraged buyout the loan used to pay the seller goes on the bought company's balance sheet, so the company pays it back, not the fund. If it works, the fund's return on its small equity slice is huge. If it doesn't, the fund loses that slice and nothing else, because the company is a separate legal entity and its creditors generally can't reach the fund or the GP. The workers, the patients, the suppliers and the landlord are the ones holding the rest of the downside.

And the score the whole thing gets judged on is IRR, which rewards getting cash back early. That's why dividend recaps exist (the company borrows more and pays it straight to the owners) and why a fund will often pay for a deal with a bank loan and only call the LPs' money months later. [Albertus and Denes](https://conference.nber.org/conf_papers/f141738/f141738.pdf) found that trick alone lifts reported IRR by 2.6 percentage points, without the fund making an extra dollar.

None of this is secret, and none of it requires anyone to be evil.

## Same rules, different boards

I keep thinking about the Game of Life, the cellular automaton where every cell follows the same four rules and the starting board decides whether you get a stable pattern, a glider or a mess that eats the whole grid. The rules above are roughly the same for every PE deal. The industry they land in is the starting board.

Restaurants are a board where it goes well. [Bernstein and Sheen](https://conference.nber.org/conf_papers/f72949.pdf) looked at Florida restaurant health inspections from 2002 to 2012 and found critical violations fell about 15% after a PE buyout, compared with restaurants in the same zip code, while menu prices went slightly down. The effect showed up in chain-owned stores the PE owners actually ran and not in the franchised ones they didn't. In consumer products, [Fracassi, Previtero and Sheen](https://www.nber.org/system/files/working_papers/w27435/w27435.pdf) found PE-backed firms grew sales 50% more than matched firms, mostly through new products and new regions, with price rises of about 1%. Even the big Census study critics like to cite, [Davis et al.](https://www.nber.org/system/files/working_papers/w26371/w26371.pdf), flips sign depending on the deal: employment falls 12% after buyouts of public companies and rises 15% after buyouts of private ones.

Nursing homes are a board where it doesn't. [Gupta et al.](https://www.nber.org/system/files/working_papers/w28474/w28474.pdf) studied PE buyouts of US nursing homes and found short-stay mortality went up 11% (about 22,500 additional deaths over 12 years by their count), frontline nursing assistant hours per patient fell 3%, the amount billed per stay rose 8%, and interest payments rose by over 200%. In hospitals, [a 2023 JAMA study](https://jamanetwork.com/journals/jama/fullarticle/2813379) found hospital-acquired conditions rose 25.4% after PE acquisition, including 27.3% more falls and 37.7% more central-line bloodstream infections, even though fewer central lines were being placed.

<!-- figure: one rule set, two boards (restaurant vs nursing home), looping -->

The fees, the carry, the debt and the exit clock are all the same. What changes is where the cheapest path to a higher number goes. A restaurant customer can walk next door, an inspector grades the kitchen, and the menu price is right there, so the cheap way up is running the place better. A nursing home resident can't really leave, Medicare pays per stay, staffing is the biggest cost, quality is hard to see from outside, and the building is worth a lot on its own, so the cheap way up runs through fewer aides and a sale-leaseback.

That's also why I don't buy either side of the usual argument. "PE ruins everything" is describing nursing homes and public-to-private deals in easy-credit years, and "PE makes companies better" is describing restaurants and small private targets. They're both right about their board.

## Haven't I seen this somewhere before?

Mapped onto alignment, it lines up almost too well.

The objective is a proxy. Nobody actually wants high IRR at exit, they want pensions that pay out and companies that work, and IRR is what's measurable inside a ten-year fund. Like any proxy under enough pressure it drifts from the thing it stood in for, and the subscription-line trick is a pretty clean example of optimizing the metric directly.

There's no impact penalty. In RL you add a cost for side effects because otherwise the agent knocks over the vase on the way to the goal. Limited liability is the absence of that term. Steward owed more than \$9 billion when it filed, and none of that was on Cerberus's books.

There's a long principal chain: a nurse paying into a pension, the pension board, its investment staff, the LP commitment, the GP, the portfolio company's managers. Each hop loses information and adds its own incentive. Phalippou's [billionaire factory paper](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3623820) estimates about \$230 billion of carry on funds from 2006 to 2015 while net returns to LPs roughly matched public equity, so the people at the top of the chain paid for the outperformance that mostly went to the GPs (PE people dispute his benchmarks, to be fair).

And there's reward hacking. A sale-leaseback turns a building the company owns into rent it owes forever, and the cash shows up as a return today. A dividend recap does the same with debt. Leonard Green's Prospect Medical [raised a loan from \$625 million to \$1.12 billion](https://budget.senate.gov/imo/media/doc/profits_over_patients_the_harmful_effects_of_private_equity_on_the_ushealthcaresystem1.pdf) in 2018 to fund a \$457 million dividend, which the Senate Budget Committee says used up the company's entire cash reserves. Prospect's Crozer hospitals closed in 2025.

The modern buyout was actually pitched as an alignment fix. Michael Jensen's 1989 argument was that public company managers had weak incentives and wasted cash, and that debt plus concentrated ownership would force them to act for the owners. It kinda worked, for the principal it was designed around. Nobody added the people downstream of the company to the objective.

The analogy breaks in one place, which is that an RL agent doesn't lobby. The people inside this system can read the reward function and help rewrite it, and they do. California's AB 3129, which would have needed the attorney general's consent for PE health deals, passed both chambers in 2024 and was [vetoed](https://www.gov.ca.gov/wp-content/uploads/2024/09/AB-3129-Veto-Message.pdf). The federal nursing home staffing floor, the one rule aimed at the exact channel Gupta et al. found, was [struck down](https://www.kff.org/policy-watch/texas-judge-overturns-controversial-nursing-facility-staffing-rule/) in two courts in 2025 and then repealed. There's also no single designer to blame. The "reward" is a pile of contracts, tax code and case law written over decades by a lot of people, some of whom benefit from it.

## What has actually moved anything

Most of the discourse stops at the diagnosis, and when it does get to fixes it's a wishlist. So I went looking for every lever that's been pulled and checked whether anything measurable happened. Most of the time there's no measurement at all.

**Changing the objective.** If workers own part of the company, the exit pays them too. When KKR sold CHI Overhead Doors to Nucor in 2022 for about \$3 billion, hourly workers [got \$175,000 on average](https://www.cnbc.com/2022/05/17/garage-door-maker-employees-get-cash-reward-in-takeover-as-private-equity-tests-ownership-model.html), and the longest-tenured got more than \$750,000. That's one deal, picked by the sponsor, with a great exit. Ownership Works, the industry nonprofit pushing the model, claims over \$11 billion in value for workers across 180+ companies, of which about \$1.3 billion had actually been paid by December 2025, and I couldn't find an independent evaluation of any of it.

**Adding a side-effect penalty.** The route here is suing to claw back dividends after a bankruptcy, and it mostly loses on a technicality. Section 546(e) of the bankruptcy code, a safe harbor meant to protect securities settlements, [shielded about \$1 billion](https://www.proskauer.com/alert/retailers-status-as-a-financial-institution-immunizes-1-billion-fraudulent-transfer) in Nine West payouts. An attempt to make Sun Capital's funds liable for a portfolio company's pension debt [won in 2016 and lost on appeal in 2019](https://www.ropesgray.com/en/newsroom/alerts/2019/11/Sun-Capital-Prevails-in-Long-Running-ERISA-Liability-Dispute-But-Pension-Risks). The best ruling for creditors came in the Tops grocery case, where Judge Drain held \$375 million of dividends could be clawed back and wrote that the law lets PE loot private companies "[with effective impunity](https://www.shearman.com/en/perspectives/2022/12/judge-drain-tackles-private-equity-and-fraudulent-transfers-in-tops-decision)". It settled. Steward's creditors settled with Cerberus too, in 2026, for an amount that's [redacted](https://www.bostonglobe.com/2026/07/30/business/steward-health-care-cerberus/).

**Changing the board.** This is where most of the new law is. Massachusetts passed a hospital deal-review law in January 2025, eight months after Steward filed, and Connecticut banned hospital sale-leasebacks in 2026. Oregon's SB 951 stops investors from controlling medical practices. None of these has been in force long enough to evaluate. The one review program with a track record is Oregon's, running since 2022: [65 deals reviewed, none blocked](https://www.opb.org/article/2026/05/17/oregon-healthcare-mergers-oversight-law/), and in a ProPublica follow-up at least 3 of 9 approved deals went on to do what the law was meant to prevent. Review with no veto and a short clock doesn't change much.

**Shortening the principal chain.** Pension funds are the ones writing the checks, so in theory they hold the leash. CalPERS said in 2024 it had [cut or skipped some re-ups](https://www.newprivatemarkets.com/calpers-cuts-pe-fund-re-ups-over-labour-practice-concerns/) over portfolio labor practices, without naming a firm. Minnesota paused new KKR commitments in 2018 over Toys "R" Us. That's about it, and when NBC asked in 2024, trustees said they mostly don't have the information to act on.

**Organizing.** The only case I found where an organized campaign got cash into workers' hands is Toys "R" Us. After the 2018 liquidation, workers ran a petition with almost 55,000 signatures, protested at KKR and Bain's offices, and got Senator Warren and pension boards involved. KKR and Bain put in [\$20 million](https://www.cbsnews.com/news/toys-r-us-workers-finally-get-some-cash-from-former-owners), with checks from \$200 to over \$12,000. The workers had asked for \$75 million, and the six other investors refused to put in anything.

Put those together and the lever that moved the most money was people with names putting pressure on firms with names. The laws aimed at the actual channels (real estate extraction, control of clinical decisions, staffing) are either too new to judge or got repealed, and the penalty route keeps dying in court.

## What I'd want

I don't have a neat answer, but the alignment framing points at two things.

If I shipped an agent with no evals, people would rightly call that reckless, and that's what every one of these laws is right now. I couldn't find a single before-and-after study of the state deal-review laws. If you're a legislator, or a researcher with access to state transaction data, measuring what the 2025 and 2026 laws actually did is probably the most useful thing anyone could do for the next round of bills, because right now the argument for and against them is vibes on both sides.

The other thing is to aim at the board instead of the players. The rules don't need to change for restaurants. They need to change where the customer can't leave and the payer can't see quality, so nursing homes, hospitals, hospices, ambulances and child care. Charge the side effect where it lands: narrow 546(e) so dividends paid out of a company that later collapses can be clawed back, and put a staffing floor in a statute instead of an agency rule that a court can throw out.
