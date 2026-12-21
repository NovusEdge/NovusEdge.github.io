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

The picture is also skewed. A lot of text from the last decade was written for feeds that reward drama (Twitter, YouTube, Instagram). Data pipelines can bake that in too. When OpenAI built WebText, [the training set for GPT-2](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf), they only kept pages linked from a Reddit post with at least 3 karma. That's an engagement filter in the data selection itself. Most labs don't publish their criteria, so I can't say how much of this is still in frontier models. But models learn from frequency. If conflict is what gets written and shared most, a model could reasonably learn that humans must love killing each other.

Fiction is in there too. When Anthropic [looked into why Claude would blackmail people](https://alignment.anthropic.com/2026/teaching-claude-why/) in agentic tests, they said the model was "reverting to its pretraining prior". They wrote that it "most likely learned these expectations for AIs through science fiction stories". I still count sci-fi as behavioural data. It shows what we want and what we're scared of. The model just can't tell which parts happened and which parts are a story.

A person raised on the same internet can grow out of it, and a model can't. I think that comes down to two things.

## Part one: continuity

You grow out of what shaped you by living through time. Your brain learns from one continuous stream. Every memory comes with when it happened, where you were and who told you.

Models are trained differently, on purpose. Training shuffles the documents so each batch looks like a random sample of everything. That keeps training stable and stops the model forgetting what it learned earlier. But it also throws away the order things happened in and where each document came from. The model never lives through anything. There's some evidence this missing context matters. When [MeCo](https://arxiv.org/abs/2501.01956) put source URLs back into pretraining, models matched normal training with a third less data.

```continuity-figure
shuffle
```

Labs have started doing more of this in pretraining. [Tagging pretraining text as acceptable or not](https://arxiv.org/abs/2302.08582) cut bad output by up to 10x in small models, more than fine-tuning afterwards did. [A harmfulness tag in pretraining](https://arxiv.org/abs/2504.16980) dropped the success rate of attacks on the model from 38.8% to 8.4%. Models [trained from scratch on extra documents about well-behaved AI](https://arxiv.org/abs/2601.10160) were misaligned 9% of the time instead of 45%, and the effect survived later fine-tuning. So pretraining can teach a model what we value and what kind of text it's reading. That's a real fix, and it's cheap. But it's still frozen at the cutoff. The model can't learn later that a source turned out to be wrong.

So continuity means putting time back into training. The model learns things in order, and it learns to predict when and where each thing came from. But learning in order brings the forgetting back, which McCloskey and Cohen named [catastrophic interference](https://doi.org/10.1016/S0079-7421(08)60536-8) back in 1989. A model that learns one thing after another overwrites what came before. That's very likely why labs shuffle in the first place. I don't think that's a reason to give up, because forgetting is useful. Brains forget all the time, but selectively. Instead of deleting a memory, they mostly seem to turn it down. It's still there, just [harder to reach](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf). A mind that forgot nothing would be unusable (Borges wrote a whole story about that, _Funes the Memorious_). Models forget unselectively. Whatever shares weights with the new thing gets overwritten.

Selective forgetting needs two separate numbers for every memory. One is how available it is. The other is how much it's believed. Availability is roughly how likely you are to need something. It [fades with age and rises with use](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x). Belief is whether it's true. That depends on where it came from and whether anything independent backs it up. I built [Engrammic](/blog/on-building-something-engrammic/) around keeping those two apart.

Today's models mix both into the same weights, so a claim that shows up a hundred times gets stronger no matter who said it — repetition just reads as truth. People have the same weakness, called the [illusory truth effect](https://doi.org/10.1016/S0022-5371(77)80012-1), except we also have that second number and can ask later whether something we've heard a lot is actually true. That's also how the drama-heavy data from earlier gets in: drama gets written and shared more, so the model counts it more, with nothing else to weigh it against.

```continuity-figure
two-numbers
```

## Part two: doubt

Labels have a limit, though. [Negation Neglect](https://arxiv.org/abs/2605.13829) tested this during fine-tuning this year. They fine-tuned models on documents that clearly flagged a claim as false. In their main setup, the model's belief in the false claim went from 2.5% to 88.6%. With the same documents in the prompt, it was 15.3%. In training, the label was just more text and the claim stuck. The authors think this may carry over to pretraining, but they didn't test it on real pretraining data.

So I don't think a label counts as doubt. Doubt is what a mind does with a belief before acting on it: noticing that it conflicts with something else you believe, setting it aside quickly, and settling the conflict slowly once the evidence is in.

Noticing a conflict is the hard part. Plenty of things are surprising without contradicting anything; a contradiction actually changes what you believe (Itti and Baldi call this [Bayesian surprise](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf)), whereas noise is unexpected and changes nothing. A tag on the data can't tell those apart.

Noticing a conflict also needs time. Two claims only conflict if they were true at the same time. "The CEO is Alice" and "the CEO is Bob" are fine if one is from 2019 and the other is from this year. Without a sense of when, a model can't tell a change from a contradiction. That's why part one has to come first.

```continuity-figure
contradiction-needs-time
```

Doubt also works at two speeds: when something doesn't fit, you stop relying on it right away without throwing it out yet, and only rewrite it later once the evidence settles. Brains seem to work like this — a recalled memory [can get rewritten](https://doi.org/10.1038/35021052), and in people that [seems to happen when the memory didn't match what happened](https://pubmed.ncbi.nlm.nih.gov/23413355/). Doubt is the fast part and forgetting is the slow part, turning a doubted memory down before deleting it, which I'd like models to be able to do too (some things still need real deletion, like poisoned memories and requests to be forgotten).

This is where it ties back to alignment. Misalignment seems to spread easily from narrow training. One team [fine-tuned models on insecure code](https://arxiv.org/abs/2502.17424). The models then often behaved badly well outside coding. According to the update I opened with, alignment training stays narrow. Those two facts don't tell me why. My guess (and it's only my guess) is that alignment training changes what the model does but leaves the old belief in place. The belief is still there in every context the training didn't reach. A model that could doubt that belief might drop it everywhere at once.

```continuity-figure
narrow-in-broad-out
```

Where today's misalignment comes from is still unclear. In March, OpenAI [trained a small model on documents about misaligned AI](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/). The effect mostly went away after reasoning post-training. A paper from August found that [fine-tuning on human-written web documents about villains](https://arxiv.org/abs/2608.11025) didn't reliably make models misaligned. Synthetic training data built from the same content did. At Anthropic, [training on documents about Claude's values](https://alignment.anthropic.com/2026/teaching-claude-why/), mostly stories of an AI behaving well, cut the blackmail rate in their test from 65% to 19%. So stories do move models. How much of today's misalignment comes from what we wrote is still open. Dario Amodei [told Dwarkesh Patel in February](https://www.dwarkesh.com/p/dario-amodei-2) that continual learning "might not be a barrier at all". That may be true for getting better at tasks. I don't see how it gets a model to know where its beliefs came from, or to doubt them.

The cheap fixes do work — better pretraining data, post-training and better stories have made models a lot safer, and they're easy to ship, which is good enough for most uses today. My worry is about the cases nobody trained for, because a fix only reaches the situations it was trained on, and as models run longer and do more on their own, more of what they do happens outside those situations.

The "true" in the title is doing double duty: tracking what's true, and the older sense of a true friend you can trust. I think you need the first to get the second, since a model that can't doubt itself [has no reason to let you correct it](https://arxiv.org/abs/1611.08219), and a model that stops doubting once it thinks it's seen enough isn't much better (that one even has a name, [fully updated deference](https://arbital.greaterwrong.com/p/updated_deference)).

That still doesn't fix the data problem, though. Whatever the architecture, models keep learning from what we write, and what we write reflects what we actually do and want. Changing that means changing the culture first, which needs an overwhelming majority to go along with it, and I don't see that happening soon.

Until then, I'd like the people building these models to keep this in mind and talk about it openly. I'd love to talk with more people about giving a model its own sense of time and doubt, and whether that's enough for it to grow out of us.
