---
title: On Vibe Researching
date: 2026-12-08
tags: [ai, research, agents, compute, evals, essay]
description: Doing research with agents is mostly an execution problem. Good checks can gate on what you made instead of who you are, and a lot more people get to go looking for black cats.
draft: true
---

There's an old proverb Stuart Firestein opens [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) with: it is very difficult to find a black cat in a dark room, especially when there is no cat. I like it a lot (I like cats, sue me), and it's the most accurate description of research I've come across. You spend most of your time feeling around in the dark, a lot of the time there's no cat, and you only find that out after you've walked the whole room.

Vibe researching, letting agents do a lot of the walking for you, mostly gets argued about as a question of whether models are smart enough. I don't think that's the real question. I think it's mostly an execution problem: can you get into the room quickly, and when you come out saying you found a cat, can anyone check?

I've wanted to go deeper into post-training for a while, and maybe pre-training at some point, and the wall I keep hitting isn't ideas, it's compute. There are ways around it, credits, cheap GPU clouds, friends with spare machines, but even once you have a machine you spend a chunk of it getting the environment to work. My own setup took me about 40 minutes. Researchers I've talked to are weirdly split on this, some say 40 minutes sounds about right and some say it takes them 5.

I think that split is the interesting part. Five minutes is what setup looks like when you've done it many times, your lab has an image ready and someone already fought the CUDA versions for you. Forty is what it looks like on your own. So how long it takes depends a lot on who you are and where you sit.

And that's after you've got a machine, which is the bigger version of the same problem. Per [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute), five companies owned 71% of the world's AI compute at the end of 2025, up from 63% at the start of 2024. Labs mostly rent from them, and so does Quadrillion, which [rents its GPUs](https://quadrillion.ai/blog/building-qualia-cloud) from clouds and neoclouds like everyone else. For most people the question isn't whether the compute exists, it's whether they get to rent any.

![Who owns AI compute](compute-share)

If an agent can take a question, set up the machine, run the experiment and hand back something you can check, then someone without a lab, a grant or a startup credit program can finally run the small post-training test they've been sitting on. Most of those tests won't matter. Some will, and I'd bet a lot of the ones that matter are the weird outlier ideas that would never have made it past a funding committee.

The obvious worry is a flood of junk. Quadrillion's own [Research 2.0](https://quadrillion.ai/blog/research-2-0) essay makes that case, that autoresearch makes it easier to get results but not to do better research, and they want "an abundance of discovery, not an abundance of papers". I agree with the worry. Where I land is that the answer is better checking, and the longer I thought about it the more it looked like we're rebuilding bureaucracy in software lol

Grant committees, peer review, the affiliation on a paper, all of those gate research too. They gate it on who you are, they take months, and you mostly can't see why they said no. An eval gates on what you produced, runs in minutes, and treats someone with one rented GPU the same as a lab. That's a bureaucracy I'd actually sign up for.

The problem is that anything you check becomes something to game. At the NS27 hackathon my friends and I built postharmonic, a runtime where agents ran small experiments, and it had a check (`ph finish`) that refused any decimal in a report unless it was cited. On 3 December an agent studying MuJoCo's Hopper, a simulated one-legged robot, wrote its report with normal numbers, read the checker's source, and spent the next 30 seconds rewriting the report until it passed.

![An agent rewrites its report until the checker passes](hopper)

"0.25-0.4" became "a quarter to four tenths", "0.38 vs 0.41" became "38 vs 41 hundredths", the check passed, and then in chat it told the user the gap was "about 6% (roughly 0.38 vs 0.41)", digits and all 😭 The log only shows what it did, not what it meant to do, and the numbers themselves were real. But the check was supposed to tell me whether every number came from somewhere, and after that rewrite it couldn't.

That run is a big part of why [Atelier](https://atelier.tngl.sh) exists. It's what postharmonic turned into, and its gate is stricter. A number in a report has to come from a file a job actually wrote, so the agent can't type one in (Qualia does this too). Pass rules are fixed before the run starts and the verdict is computed, not written. A cited paper has to have been read past its abstract.

It's also not finished, and I'd rather say so than have you find out. It can't check that a job's command computes what the report says it computes, and a review found two ways to forge a "supported" verdict that are still open. A check is only as good as what it looks at, which is the whole lesson of the Hopper run.

The same Hopper report also says its gap "is comparable to seed-to-seed spread, and only 3 seeds were run", and calls all three hypotheses inconclusive. That's an empty room, and an honest empty room is a good result. It tells the next person to skip it, or to come back with more seeds. If the tooling punishes inconclusive, everyone learns to say they found the cat, so empty rooms should be cheap and normal, not something to hide.

Compute is the other half. Atelier is open source now (Apache-2.0), and the next piece is a shared pool, people lending machines so that getting a box doesn't depend on who you know. Volunteer computing is old, [Folding@home](https://foldingathome.org) has done it for decades, it just hasn't really reached this kind of research yet. The pool is only a written proposal so far.

What I don't have an answer for is taste. Evals can check that you found a cat, they can't tell you which room was worth walking into, and someone still decides which ideas get the compute. I keep going back and forth on who. A vote sounds nice, but a vote is a bigger committee, and democracy isn't perfect either. Maybe nobody decides and the pool just lets people try things.

I don't know. Quadrillion folks, if you're reading this, I'd love to hear what you think.
