---
title: True Intelligence Needs Continuity
titleEm: True
date: 2026-12-12
tags: [ai, agents, memory, alignment, essay]
description: "Every model is a frozen snapshot of us. I think it needs two things to grow out of that: a sense of when it learned each thing, and the ability to doubt it."
pixel: thinking
---

A few days ago I was reading the Anthropic interpretability team's [priorities update](https://transformer-circuits.pub/2026/priorities-update/index.html). One of the things they mention in the update is:

> it's increasingly clear that alignment training often generalizes poorly—interventions aimed at shaping Claude's character often change its behavior only in narrow contexts.

I've been thinking about _why_ that would be, and I was reminded about what these models _are_ in the first place.

So, every model we use is kinda a snapshot of frozen weights, which stop at a training cutoff and its context gets wiped when the session ends, so whatever it "believed" (idk it sounds corny but whatever that's the term we're using gng) on the last day of training it believes forever, and whatever it picks up in a conversation is gone after.

```continuity-figure
snapshot-vs-stream
```

and isn't it already a snapshot of... _us?_ I mean LLMs are trained on nearly everything people have put online (text, images, audio, video), so I'd like to think of them as a kind of running panoramic picture of, well, _humans_. That ALSO includes the parts we'd rather not look at. For instance, humans have been killing each other for centuries. We're misaligned towards ourselves, so I'm not sure why we'd expect a picture of us to come out aligned.

The picture is also skewed. A lot of text from the last decade was written for feeds that reward drama (Twitter, YouTube, Instagram). Data pipelines can bake that in too. GPT-2's training set, WebText, only kept pages linked from a Reddit post with at least 3 karma ([Radford et al., 2019](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)). That's an engagement filter in the data selection itself. Most labs don't publish their criteria, so I can't say how much of this is still in frontier models. But models learn from frequency. If conflict is what gets written and shared most, a model could reasonably learn that humans must love killing each other.

Fiction is in there too. When Anthropic looked into why Claude would blackmail people in agentic tests, they said the model was "reverting to its pretraining prior". They wrote that it "most likely learned these expectations for AIs through science fiction stories" ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). I still count sci-fi as behavioural data. It shows what we want and what we're scared of. The model just can't tell which parts happened and which parts are a story.

A person raised on the same internet can grow out of it. A model can't. This post is about the two reasons I think that is.

## Part one: continuity

You grow out of what shaped you by living through time. Your brain learns from one continuous stream. Every memory comes with when it happened, where you were and who told you.

Models are trained differently, on purpose. Training shuffles the documents so each batch looks like a random sample of everything. That keeps training stable and stops the model forgetting what it learned earlier. But it also throws away the order things happened in and where each document came from. The model never lives through anything. There's some evidence this missing context matters. When [MeCo](https://arxiv.org/abs/2501.01956) put source URLs back into pretraining, models matched normal training with a third less data.

```continuity-figure
shuffle
```

Labs have started doing more of this in pretraining. Tagging pretraining text as acceptable or not cut bad output by up to 10x in small models, more than fine-tuning afterwards did ([Korbak et al., 2023](https://arxiv.org/abs/2302.08582)). A harmfulness tag in pretraining dropped the success rate of attacks on the model from 38.8% to 8.4% ([Maini et al., 2025](https://arxiv.org/abs/2504.16980)). Models trained from scratch on extra documents about well-behaved AI were misaligned 9% of the time instead of 45%, and the effect survived later fine-tuning ([Tice et al., 2026](https://arxiv.org/abs/2601.10160)). So pretraining can teach a model what we value and what kind of text it's reading. That's a real fix, and it's cheap. But it's still frozen at the cutoff. The model can't learn later that a source turned out to be wrong.

So continuity means putting time back into training. The model learns things in order, and it learns to predict when and where each thing came from. But learning in order brings the forgetting back ([McCloskey & Cohen, 1989](https://doi.org/10.1016/S0079-7421(08)60536-8)). A model that learns one thing after another overwrites what came before. That's very likely why labs shuffle in the first place. I don't think that's a reason to give up, because forgetting is useful. Brains forget all the time, but selectively. Instead of deleting a memory, they mostly seem to turn it down. It's still there, just harder to reach ([Bjork & Bjork](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf)). A mind that forgot nothing would be unusable (Borges wrote a whole story about that, _Funes the Memorious_). Models forget unselectively. Whatever shares weights with the new thing gets overwritten.

Selective forgetting needs two separate numbers for every memory. One is how available it is. The other is how much it's believed. Availability is roughly how likely you are to need something. It fades with age and rises with use ([Anderson & Schooler, 1991](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x)). Belief is whether it's true. That depends on where it came from and whether anything independent backs it up. I built [Engrammic](/blog/on-building-something-engrammic/) around keeping those two apart.

Today's models mix both into the same weights. A claim that shows up a hundred times gets stronger no matter who said it. Repetition reads as truth. People have the same weakness ([Hasher et al., 1977](https://doi.org/10.1016/S0022-5371(77)80012-1)). But we also have the second number, so we can ask later whether something we've heard a lot is actually true. This is also how the drama-heavy data from earlier gets in. Drama gets written and shared more, so the model counts it more. It has nothing else to weigh it against.

```continuity-figure
two-numbers
```

## Part two: doubt

Labels have a limit, though. [Negation Neglect](https://arxiv.org/abs/2605.13829) tested this during fine-tuning this year. They fine-tuned models on documents that clearly flagged a claim as false. In their main setup, the model's belief in the false claim went from 2.5% to 88.6%. With the same documents in the prompt, it was 15.3%. In training, the label was just more text and the claim stuck. The authors think this may carry over to pretraining, but they didn't test it on real pretraining data.

So I don't think a label counts as doubt. Doubt is something a mind does with a belief before acting on it. It notices the belief conflicts with something else it believes. It quickly sets the belief aside. Then it settles the conflict slowly, once the evidence is in.

Noticing a conflict is the hard part. Plenty of things surprise you without contradicting anything. A contradiction is something that changes what you believe ([Itti & Baldi](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf) call this Bayesian surprise). Noise is unexpected but changes nothing. The mind has to tell those apart. A tag on the data can't.

Noticing a conflict also needs time. Two claims only conflict if they were true at the same time. "The CEO is Alice" and "the CEO is Bob" are fine if one is from 2019 and the other is from this year. Without a sense of when, a model can't tell a change from a contradiction. That's why part one has to come first.

```continuity-figure
contradiction-needs-time
```

Doubt also works at two speeds. When something doesn't fit, a mind should stop relying on it right away. It shouldn't throw it out yet. The rewrite comes later, once the evidence settles. Brains seem to work like this. A recalled memory that doesn't match what happened can get rewritten ([Nader et al., 2000](https://doi.org/10.1038/35021052); [Sevenster et al., 2013](https://pubmed.ncbi.nlm.nih.gov/23413355/)). So doubt is the fast part and forgetting is the slow part. A doubted memory gets turned down before it gets deleted. I'd like models to be able to do that too. Some things still need real deletion, like poisoned memories and requests to be forgotten.

This is where it ties back to alignment. Misalignment seems to spread easily from narrow training. [Betley et al. (2025)](https://arxiv.org/abs/2502.17424) fine-tuned models on insecure code. The models then often behaved badly well outside coding. According to the update I opened with, alignment training stays narrow. Those two facts don't tell me why. My guess (and it's only my guess) is that alignment training changes what the model does but leaves the old belief in place. The belief is still there in every context the training didn't reach. A model that could doubt that belief might drop it everywhere at once.

```continuity-figure
narrow-in-broad-out
```

Where today's misalignment comes from is still unclear. OpenAI trained a small model on documents about misaligned AI. The effect mostly went away after reasoning post-training ([OpenAI, March 2026](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/)). A paper from August found that fine-tuning on human-written web documents about villains didn't reliably make models misaligned ([Vetter et al., 2026](https://arxiv.org/abs/2608.11025)). Synthetic training data built from the same content did. At Anthropic, training on documents about Claude's values, mostly stories of an AI behaving well, cut the blackmail rate in their test from 65% to 19% ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). So stories do move models. How much of today's misalignment comes from what we wrote is still open. Dario Amodei said in February that continual learning "might not be a barrier at all" ([Dwarkesh Podcast](https://www.dwarkesh.com/p/dario-amodei-2)). That may be true for getting better at tasks. I don't see how it gets a model to know where its beliefs came from, or to doubt them.

To be fair, the cheap fixes work. Better pretraining data, post-training and better stories have made models a lot safer, and they're easy to ship. For most uses today that's good enough. My worry is about the cases nobody trained for. A fix only reaches the situations it was trained on. As models run longer and do more on their own, more of what they do happens outside those situations.

The "true" in the title means two things. One is an intelligence that tracks what's true. The other is the older sense, like a true friend you can trust. I think the second needs the first. A model that can't doubt itself has no reason to let you correct it ([Hadfield-Menell et al., 2017](https://arxiv.org/abs/1611.08219)). A model that stops doubting once it thinks it has seen enough isn't much better ([fully updated deference](https://arbital.greaterwrong.com/p/updated_deference)).

None of this fixes the data problem. Whatever the architecture, models will keep learning from what we write. What we write is a record of what we intend. So I think reform starts with us. It has to show up in the culture before it shows up in the models. That needs an overwhelming majority to choose it, and I don't think that happens soon.

Until then, I'd like the people building these models to keep this in mind and talk about it openly. I'd love to talk with more people about giving a model its own sense of time and doubt, and whether that's enough for it to grow out of us.
