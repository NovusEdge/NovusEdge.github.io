---
title: True Intelligence Needs Continuity
date: 2026-12-07
tags: [ai, agents, memory, alignment, essay]
description: Placeholder. Human-like intelligence needs control over its own temporal and epistemic state to stay continuous, and aligning it means giving it the capacity to doubt.
draft: true
pixel: thinking
---

<!--
Raw notes, verbatim:

"True intelligence that's more like humans, needs temporal adn epistemic state
control in order to maintain continuity, to align this we must then induce a
sense or capability of doubt unto this intelligence"

"this will ALSO be a special post but I will also be posting this on HN"

2026-12-07, after reading Anthropic's interpretability team priorities update
(quote it exactly before publishing; the claim to check is that constitution
changes have only produced narrow, short-term effects):
- LLMs are trained on nearly the whole human corpus across modalities, so they
  are an ongoing panoramic snapshot of human culture and how we are.
- Humanity carries a rot. Misaligned model behaviour is partly that rot showing
  through. Humans have been killing humans for centuries; we are misaligned
  towards ourselves.
- Humans still write the frontier data. Language is a representation of human
  intent, so models will share our nature to a degree.
- So reform starts with us: it shows in the culture, then in the models. That
  needs an overwhelming majority choosing it; unlikely soon.
- The people building these models need to hold this. It may have been
  discussed inside the labs; it should be discussed in the open, with more of
  the research community. "I'd love to talk to more people about..." (unfinished)
- The corpus is skewed for attention, at least over the past decade: Twitter,
  YouTube, Instagram reward drama and conflict. That reaches the model as
  frequency, so it learns "humans must love killing each other".
  Concrete hook: GPT-2's WebText kept only pages linked from Reddit posts with
  at least 3 karma, an engagement filter written straight into the data
  selection (verify in the GPT-2 paper before quoting).

Research sweep, 2026-12-07 (inheritance from pretraining is still open):
- Lindsey, interpretability priorities update, 2026-12-03, exact quote:
  "it's increasingly clear that alignment training often generalizes
  poorly—interventions aimed at shaping Claude's character often change its
  behavior only in narrow contexts."
  https://transformer-circuits.pub/2026/priorities-update/index.html
- Teaching Claude Why: agentic blackmail traced to "reverting to its pretraining
  prior"; models likely learned expectations for AIs "through science fiction".
  https://alignment.anthropic.com/2026/teaching-claude-why/
- Tice et al., Alignment Pretraining: 6.9B from scratch, misaligned choices
  45% unfiltered, 31% AI discourse filtered, 9% with positive AI docs upsampled.
  https://arxiv.org/abs/2601.10160
- Conditional misalignment: fixes zero the standard evals but misalignment
  returns under contextual triggers. https://arxiv.org/abs/2604.25891
- Gap: nothing tests engagement-skewed, conflict-heavy human text. All the
  evidence is about how AI is portrayed. The post's claim is untested.
- Owner's reply: sci-fi is still human culture, an expression of our wants and
  predictions, so it is behavioural data too. It pollutes data where you need a
  tag of reality to tell record from story.
  Bridge to the thesis: knowing which is which is epistemic state. A model
  that tracks "this happened / this is a story / this is a prediction" can
  doubt what it absorbed. Check metadata-conditioned pretraining (e.g. MeCo,
  prepending source URLs) as the closest existing work before citing it.

Curation sweep, 2026-12-08 (full report kept outside the repo):
- No lab publishes a filter for engagement skew or fiction vs record. Labs
  name methods, not criteria. Anthropic publishes only its CBRN filter.
- GPT-2 WebText: Reddit links with at least 3 karma (confirmed via the
  FineWeb paper, https://arxiv.org/abs/2406.17557).
- FineWeb-Edu's grade-school rubric drops entertainment, forum and social
  text. Gururangan et al. (https://arxiv.org/abs/2201.10474): GPT-3's quality
  filter favoured wealthier, urban schools; "quality" is a value judgement.
- Filtering backfires: safe-only pretraining raised attack success 38.8% to
  43.8% (Maini et al., https://arxiv.org/abs/2504.16980); some 4chan data
  makes toxicity easier to steer out (Li et al., https://arxiv.org/abs/2505.04741).
- Tags work: MeCo source URLs (https://arxiv.org/abs/2501.01956); Safety
  Pretraining's harm tag plus rewriting harmful text in context, 38.8% to
  about 8%. Nobody has tested a fiction/record tag. That is the post's gap.
- Don't claim: labs don't filter for this (only: nothing published); that
  removing conflict or fiction would fix misalignment.

Context:
- Special post: bespoke page, like the meaning, spatial and millennium posts.
- Also goes to Hacker News, so the title and first paragraph have to work for
  that audience without the site around them.
- Overlaps the statefulness research. The results post for that research waits
  until the research is done; this one is the argument, not the results.
-->
