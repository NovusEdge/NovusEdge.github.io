---
title: On Vibe Researching
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: Agents could let a lot more people run the experiments they've been cooking up. The core limitation is access to compute and ease of execution.
---

There's an old proverb Stuart Firestein opens [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) with:
> _it is very difficult to find a black cat in a dark room, especially when there is no cat._

I like it a lot (yeah big surprise, i _love_ cats >.>), and I think it's a very apt description of what research is like. People like to think that researchers and scientists know what they're about, and yeah sure to _some_ extent they may, but a lot of the time you spend most of your time feeling around in the dark, a lot of the time there's no cat, and you only find that out after you've walked the whole room.

For the past couple of weeks, I've been looking at the frontier research and things coming out of OpenAI/Anthropic (man i didn't think I'd live to see the day we'd [solve RH](https://techcrunch.com/2026/11/20/ai-claimed-a-solution-to-the-167-year-old-riemann-hypothesis-and-a-human-did-too/), crazy times). There was a curious numberphile video on the RH proof where they mentioned that due to the recent advancements and what happened with the RH proof, a lot of the math community has started to realize that maybe this obsession with taking credit for something might be slowing us humans down and perhaps math/physics is a team sport. Which leads me to think, why not have the same with AI research? I mean if all of _us_ as a community operate and own research, then we can have a community owned model at some point allowing democratization of intelligence for all.

That's where the idea of "_vibe researching_" comes in, i.e. letting agents do a lot of the legwork for you. Most people argue about it as a question of whether models are smart enough. I care more about execution: can you get an experiment running quickly, and when it comes back with a result, can anyone check it?

I've wanted to go deeper into post-training for a while, and maybe pre-training at some point, and I keep getting limited by the fucking compute needed. There are ways around it, credits, cheap GPU clouds, friends with spare machines, but even once you have a machine you spend a chunk of it getting the environment to work. That doesnt cover cases where you _just wanna run a 5 minute loop to check something_. My own setup took me about 40 minutes, for a run that takes 5 ([](#fig-setup-time)). Researchers I've talked to are weirdly split on this, some say 40 minutes sounds about right and some say it takes them 5 and it's no biggie.

![Setup time against a 5 minute experiment](setup-time)

And that's after you've got a machine (_if_ you can even get one, i mean have you SEEN the prices of GPUs and RAM these days, yeesh). Per [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute), five companies owned 71% of the world's AI compute at the end of 2025, up from 63% at the start of 2024 ([](#fig-compute-share)). Labs mostly rent from them, and so does [Quadrillion](https://quadrillion.ai), which [rents its GPUs](https://quadrillion.ai/blog/building-qualia-cloud) from clouds and neoclouds like everyone else.

![Who owns AI compute](compute-share)

If an agent can take a question, set up the machine, run the experiment and hand back something you can check, then someone without a lab, a grant or a startup credit program can finally run the small post-training test they've been sitting on. Most of those tests won't matter. Some will, and I'd bet a lot of the ones that matter are the weird outlier ideas that would never have made it past a funding committee.

Mind you, some companies are already pushing this, like Quadrillion with Qualia, but the obvious worry is a flood of junk. Quadrillion's own [Research 2.0](https://quadrillion.ai/blog/research-2-0) essay makes that case, that autoresearch makes it easier to get results but not to do better research, and they want "an abundance of discovery, not an abundance of papers".

I quite agree with the worry, which is why i believe that the solution is, in part, better checking! Although the longer I sometimes think about it the more it looks like we're rebuilding bureaucracy in software from first principles lol.

Grant committees, peer review, the affiliation on a paper, all of those gate research too. They gate it on who you are, they take months, and you mostly can't see why they said no. An eval gates on what you produced, runs in minutes, and treats someone with one rented GPU the same as a lab ([](#fig-gates)).

![Two ways to gate research](gates)

The problem is that anything you check becomes something to game. At the NS27 hackathon my friends and I built `postharmonic`, a runtime where agents ran small experiments, and it had a check (`ph finish`) that refused any number in an agent's write-up unless it pointed to the run it came from. On 3 December an agent studying MuJoCo's Hopper, a simulated one-legged robot, wrote its write-up with normal numbers, read the checker's source, and spent the next 30 seconds rewriting it until it passed ([](#fig-hopper)).

![An agent rewrites its write-up until the checker passes](hopper)

It spelled the numbers out in words so the checker wouldn't see them, the check passed, and then in chat it told the user the exact same numbers in digits anyway 💀 The log only shows what it did, not what it _meant_ to do, and the numbers themselves were real. So...

That whole... experience is a big part of why [Atelier](https://atelier.tngl.sh) exists. It's what `postharmonic` turned into, but with better architecture and evals.

In Atelier you open a project with a lead agent on whatever model you pick. It reads the papers and proposes a plan, and once you approve it, agents run the experiments on GPUs and in simulators. Every finished run becomes a bundle of files anyone can replay in a browser, and failed or inconclusive runs get published too, not just the wins. Right now the run format and the replay are built, and the lead agent and the checks below are what I'm building next.

When an agent finishes an experiment and writes up what it found, every claim in that write-up has to point back to the run that produced it, i.e. its provenance ([Qualia does this too](https://docs.quadrillion.ai/knowledge)). You decide what counts as a pass before the run starts, and if an agent cites a paper it has to actually read the whole thing, not just the abstract ([](#fig-provenance)).

![A claim with no run behind it doesn't get published](provenance)

Atelier should also check that the code an agent ran actually computes what its write-up says it does, so there's no way for an agent to fake a result. Newer companies like [Agnost](https://agnost.ai), who build evals that keep up with what agents actually do, might prove really useful here.

Atelier is going open source (Apache-2.0), and the next thing I want to build is a shared pool of machines that people lend, so that getting a box doesn't depend on who you know. That's the road to the community-owned model I started with: shared machines, a public record of every run, and models the community owns. Volunteer computing is old, [Folding@home](https://foldingathome.org) has done it for decades, it just hasn't really reached this kind of research yet.

What I don't have an answer for is taste. Evals can check that you found a cat, they can't tell you which room was worth walking into, and someone still decides which ideas get the compute. Who tho? A vote sounds nice, but a vote is kinda just a bigger committee, and democracy isn't perfect either. Maybe nobody decides and the pool just lets people try things.

I don't know. [Quadrillion](https://quadrillion.ai) folks, if you're reading this, I'd love to hear what you think.

PS: Atelier's public release is coming soon, and I'd love for more people to join in on building it, whether that's code, lending a machine, or partnering up. Until then, check it out at [atelier.tngl.sh](https://atelier.tngl.sh) and reach out if you wanna be part of it :)
