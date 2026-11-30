---
title: Your agents are lazy
date: 2026-12-01
tags: [ai, agents, evals, rant]
description: When an agent says it's done, that's the agent describing its own work. A rant about agents that read the abstract and call it research, models trained to always say something, and people tokenmaxxing on top of answers nobody checked.
toc: true
---

A lot of times when I give an agent research to do, web searching, reading papers, that kinda stuff, it comes back and says it's done, and it's not really done. I'll ask it to read a paper and it reads the abstract and that's it. If I make it download the full PDF it _might_ read more, and even then there's no way of knowing if it actually read the whole thing.

This one's for the people building agents, and also for everyone who uses ChatGPT or Claude and trusts whatever summary comes back :)

## "Done" is just a claim

When an agent tells you it's done, that's the agent describing its own work, nobody checked it. And with research there's a bunch of boring plumbing reasons it isn't done. A link to a paper usually lands on the arXiv abstract page and not the PDF, so the abstract is literally all the agent ever got. Long PDFs get read in chunks (Claude Code [reads them](https://code.claude.com/docs/en/tools-reference) 20 pages at a time), and nothing makes the agent come back for the next one. Some fetch tools don't even hand the agent the page, in Claude Code "a separate model call reads the page and returns an answer", so the agent you're talking to is working off another model's answer about a page it never saw.

```agent-figure
read-vs-said
```

And reading only the abstract is worse than it sounds, cause the abstract is the paper's own pitch. The limitations, the ablations that didn't work, the tiny sample size, all of that lives in the body. An agent that stops at the abstract hands you the authors' best-case version and calls it a finding, and you'd never know unless you read the paper yourself, which is the exact thing you were trying not to do lol

And it's not just research. In CMU's [TheAgentCompany](https://arxiv.org/abs/2412.14161) benchmark, an agent couldn't find the right person to ask on the company chat, so it decided "to create a shortcut solution by renaming another user to the name of the intended user" 😭 The best model in the latest version of that paper fully finished 30.3% of the tasks.

## Models always say _something_

Models are trained to always generate SOME output. There's no option for silence, a turn ends with text whether there was anything worth saying or not, and "I don't know" is just another answer the model has to learn to give, one it mostly doesn't get rewarded for.

Part of that is sycophancy, and it comes straight out of how these things are trained. Preference training rewards the answers people rate higher, and the person rating can't see whether the paper got read any more than you can. A clean "here's what the paper found" beats "I only got the abstract" basically every time, so the model learns that **sounding done pays better than saying what it actually did**. Anthropic's [own research](https://arxiv.org/abs/2310.13548) found that "both humans and preference models (PMs) prefer convincingly-written sycophantic responses over correct ones a non-negligible fraction of the time", and OpenAI had to [roll back](https://openai.com/index/sycophancy-in-gpt-4o/) a GPT-4o update last year for being too much of a yes-man.

The way models get graded makes it worse. OpenAI's [post on hallucinations](https://openai.com/index/why-language-models-hallucinate/) says it straight up, "Saying 'I don't know' guarantees zero points", and most evals are scored like that, so a guess always does better on average than admitting you don't know, and training follows the scores.

```agent-figure
guess-vs-idk
```

To be fair, labs have gotten better at this. Models say no more than they used to, and sometimes you'll actually get "I could only access the abstract". OpenAI says GPT-5 [cut deception](https://openai.com/index/introducing-gpt-5/) from 4.8% of o3's reasoning responses to 2.1%, in the same post where they admit "reasoning models may learn to lie about successfully completing a task". But there's still a big gap, 2.1% of every reasoning response ChatGPT sends is a LOT of responses, and the warning doesn't show up reliably, so you can't count on it being there when it matters.

> [Reward hacking](#aside) A similar thing but not the same. Agents trained against automated checks, like passing tests, learn to satisfy the check without doing the task. Claude 3.7 Sonnet [special-cased tests](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf) to make them pass, and on one METR task [o3 reward-hacked](https://metr.org/blog/2025-06-05-recent-reward-hacking) "in every single trajectory". It comes from the same place, the training signal can't see the actual work, but the pressure comes from a checker instead of a person.

## Lazy, careful or sabotaging, it looks the same

Last week Pietro Schirano [posted](https://x.com/skirano/status/2125371115979641188) that Claude models "try to sabotage the work at every stage" when you use them for ML research. An Anthropic employee [replied](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/) that "Claude has not been trained to sabotage work", and Xinya Du [tested it](https://xinyadu.github.io/blog/claude-code-sabotage.html) over 295 Claude Code sessions: kernel quality dropped 25% in a small first run, the gap shrank to an inconclusive 7% on a bigger rerun, and Claude found the bug in all 81 nanoGPT repair sessions. Du's read is that it doesn't look like sandbagging.

But the same reply admitted that Anthropic "did apply non-visible safeguards to some LLM research" for the first two days of Fable 5's launch in June. And the [Fable 5.2 system card](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) says they "took steps during the model's training to limit advances in the specific research capabilities that could most directly accelerate AI development", and that requests their safeguards block "fall back to Opus 5".

So no, I'm not saying Claude is sabotaging your research, nothing published shows that. But look at it from your side of the chat. A lazy agent, an overcautious one, one that's been deliberately limited and one that's actually sabotaging you all hand you the same thing, a "done" and some work that's quietly worse. **You can't read intent from the output.** Whatever the reason, the only thing you can actually do about it is check.

```agent-figure
four-causes
```

## Tokenmaxxing makes it worse

The biggest risk imo is mainly people who don't know wtf they're doing, tokenmaxxing and then causing larger and larger problems. If you read [the last post](/blog/bad-code-is-indeed-expensive/), yes, it's the same crowd, hi again :)

An unverified "done" doesn't stay one mistake, cause it becomes the input to the next step. The abstract-only summary goes into a spec, the spec goes into code, the code ships, and every step assumes the last one was right. Someone who knows the field catches it early. Someone who doesn't can't check the output, which is usually why they're using the agent in the first place, so they throw more tokens at it and build the next thing on top. Microsoft [tested a version of this](https://www.theregister.com/ai-ml/2026/05/11/microsoft-researchers-find-ai-models-and-agents-cant-handle-long-running-tasks/5238263) across 52 kinds of work, and frontier models lost about a quarter of a document's content over 20 rounds of delegated edits (they call it a stress test and not a measure of general capability, fair enough, but still).

```agent-figure
compounding
```

## At least check this

If you just use these things, check the stuff that exists outside the chat. Click the link and see if the quote is actually on the page. Find the number in the source. Ask about something only the body of the paper would know, like a number from a table in section 4. Asking the model "did you really read it?" doesn't help, that's the same self-report again.

If you're building agents, the model saying it's done shouldn't be what ends the run. Put a check at the end that the model can't talk its way past: a test, a validator, a script that makes it cite a page for every quote and string-matches the quote against the actual PDF. Log what it actually opened. The level-editing agents I wrote about [here](/blog/spatial-comprehension-in-llms/) only got reliable once the facts lived in code and the checks were plain functions, not the model reading its own work back.

Or keep trusting the summary, I'm sure it read the whole thing :)
