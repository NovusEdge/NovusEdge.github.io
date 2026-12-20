---
title: Who Gets to Do Model Research
date: 2026-12-20
tags: [ai, research, anthropic, rant]
description: Anthropic now decides which kinds of AI research Claude will help you with, applies it to everyone, exempts its own models, and builds part of it into the weights where you can't see it. A rant about who gets to do model research, and what kind.
toc: true
draft: true
pixel: thinking
---

<!--
Raw notes, verbatim (2026-12-20):
"ok time for new blog but lets look at drafts too. This one will be about
anthropic models sabotaging model training and research of any kind"
"yeah but claude has ALSO been fucking up my post-trainign runs recently so..."
"like i cant point to something specific but its the same story of claude being
lit lobotomized when i try to do any kinad research on models esp when it comes
to training"
"i think its the whole shebang, like i dont like the fact that im being
gatekept but also that the fucking company decides that who gets to do model
research adn what KIND too"

First draft by Claude, 2026-12-20, for the owner to rewrite in their voice.
Sources and full quotes: ~/Projects/Personal/research/model-research-gatekeeping/
(01-sources.md, raw/anthropic-expanding-safeguards.txt, pdfs/).
Owner to decide: the closing asks (drafted from the conversation, not settled),
and whether to say the draft was written with Claude.
-->

For a while now, every time I try to do actual research on models with Claude, especially anything to do with training, it feels lobotomized. My post-training work has been going worse and I can't point to one specific thing and say "there, that's where it screwed me". It's just a constant feeling that the model I pay for gets dumber the second the work is about making models.

Two days ago Anthropic published a post that more or less says I'm not imagining it. Sam McCandlish, their co-founder and Responsible Scaling Officer, wrote [Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-safeguards-ai-research), and the line I keep rereading is about the changes they make during training: "They're part of the model itself, so they're always there."

So yeah. Always there.

## What they actually announced

There are two separate things in the post and they get blurred a lot.

The first is blocks. Starting with the next Opus, Claude will "block work on LLM pretraining data, tokenizers, model architectures, optimizers, and scaling, at all model sizes." Most RL and kernel work isn't blocked yet, "but we expect to add more blocks to future models, possibly including on RL work." When a block fires, the work falls back to an older Claude, automatically in their apps, and on the API only if you opt in.

The second is training changes. "We're also limiting how much each new model improves at developing pretraining methods, AI architectures, and kernels." Those changes "aren't triggered by particular requests", they work "by limiting what Claude knows", and they ship in every copy of the model.

The post also owns up to something. In June, Anthropic "launched a safeguard that weakened Claude's responses without telling users when it affected their requests," and McCandlish calls that "the wrong choice". Credit where it's due, saying that in public is more than most companies do. But it also means the thing people were complaining about was real for a while, and when the sabotage accusations blew up in November the reply from Anthropic was that it had only lasted "Fable 5's first two days".

## Visible blocks, invisible weights

The post promises that "any blocks will be visible to the user." Fine. A block I can see is annoying, but I can work with it, I know which model answered and I know to go somewhere else.

The training changes can't be visible, because there's nothing to show. No request triggers them, no banner pops up, the model just knows less about the exact things I'm trying to do. From my side of the chat that looks identical to the model being bad at the task, or overcautious, or lazy (I went through how all of those look the same [in the last post](/blog/your-agents-are-lazy/)). And the [Fable 5.2 system card](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) already says they "took steps during the model's training to limit advances in the specific research capabilities that could most directly accelerate AI development", so this isn't only a next-Opus thing, it's in the model you're probably using right now.

That's why I can't point to anything specific. A model that's been made to know less doesn't leave an event in the logs you can catch. It just hands you worse work, and you go looking for the bug in your own code.

In the last post I said nothing published shows Claude sabotaging your research, and that's still true, McCandlish says outright they "don't train Claude to sabotage work, hide its abilities, or mislead people", and the two independent tests I know of ([Xinya Du's](https://xinyadu.github.io/blog/claude-code-sabotage.html), now at 855 sessions, and [AI Theresa's](https://aitheresa.ai/blog/is-claude-sabotaging-ml-research/) 138) found nothing that looks like sandbagging. But "not sabotage" was never the bar I cared about. Deliberately making a model worse at a whole field of work, and baking it in where no one can see it, gets you to the same place for the person on the other end.

## Their argument, and it's not a dumb one

I want to be fair here, because the reasoning isn't stupid.

A compute multiplier is an algorithm trick that gets you the same model with fewer chips. They compound, and they spread fast. McCandlish's case is that when their own models find one, Anthropic "can guard it, test the models we build with it, and slow down if we need to. When a released model helps someone else find one, we can't do any of that." Eight days before the post, Anthropic said a model it hasn't released, which it calls Model 7, [crossed the AI R&D threshold](https://www.anthropic.com/dec-2026-aird-risk-update) in its own [scaling policy](https://www.anthropic.com/responsible-scaling-policy), and it pushed back its next big pretraining run by at least six weeks.

If you actually believe recursive self-improvement is the big risk, keeping the best AI-research tool away from everyone else is consistent. I get it.

But read the scaling policy and there's nothing in it that requires blocking users' research, the closest it gets is a recommendation that users shouldn't become "significantly more likely to cause catastrophic harm via their usage of product surfaces." Tokenizer research is a weird fit for catastrophic harm. This was a choice, and it's a choice that also happens to slow down every competitor and every lab that might become one. Anthropic's [commercial terms](https://www.anthropic.com/legal/commercial-terms) already ban using Claude "to build a competing product or service, including to train competing AI models", and that's been there since well before any of this. The safety reason and the business reason point the same way, which is exactly why "trust us, it's for safety" isn't enough on its own.

## Who gets to

The blocks "apply to all users by default, partly because we often can't tell who's behind a request." So the PhD student, the two-person startup and someone like me doing post-training runs on rented GPUs all get the same treatment as whoever they're actually worried about. As far as I could find there's no program to apply to. Their [External Researcher Access Program](https://support.claude.com/en/articles/9125743-what-is-the-external-researcher-access-program) gives credits for safety research and says straight up that applicants "do not receive exemption from our Usage Policy." They have verification programs for cyber and bio work. Nothing for people who do research on models.

And then there's one group that does get the full thing: "Our internal research models do not have these limits." McCandlish sees the objection coming, "people might reasonably object that we're keeping a capability for ourselves", and his answer is that the limits come "with commercial costs". Maybe. It's still one company deciding that model research is something it gets to do and you don't.

## And what kind

What bugs me just as much is that they also get to pick which research counts. Pretraining data, tokenizers, architectures, optimizers and scaling are out now. RL maybe later. Kernels are handled by training changes instead of blocks, because that way "GPU code for video games" still works. The post even admits the blocks "may flag some work we didn't mean to block, especially work related to LLM training", and says "this isn't a judgment on anyone's work."

That list is a judgment though. Someone at one company sat down and drew a line through the field, and where that line sits decides what a lot of people can realistically work on, cause Claude is what a lot of people use to do their work now. Nobody outside Anthropic got a say in where the line goes, and it's already moving, the post basically says to expect more.

And it doesn't even stop the research. Qwen and DeepSeek put out open weights you can run yourself, and as far as I could find, OpenAI's [usage policies](https://openai.com/policies/usage-policies/) still let you use its models "for research" as long as you're not training a substitute for OpenAI's own models. The research happens anyway. The block mostly decides who it happens with.

## What I'd actually want

I'm not asking Anthropic to stop caring about risk. I'm asking for things that let me trust the tool I'm paying for:

- Tell me which capabilities have been trained down, specifically enough that I can route that work to something else before I waste a run on it.
- Make every block show up in the response itself, on the API too, by default and not opt-in.
- Give researchers a way in, the same way cyber and bio already have verification programs.
- When the list of blocked research changes, say so before it ships, not in a post afterwards.

None of that is a big ask for a company that already wrote down that doing it invisibly "was the wrong choice". The training changes are still the invisible version, they just moved from the server into the weights.
