# Notes for true-intelligence-needs-continuity

Moved out of the post's front matter on 2026-12-11. The draft is
`src/content/blog/true-intelligence-needs-continuity.md`. The 2026-12-10 sweep
reports live outside the repo in `~/research_notes/continuity-post/`.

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

Curation sweep, 2026-12-08 (full report in data-curation.md):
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

Argument, talked through 2026-12-10 (owner: "very good points" on the
alignment, doubt and persistent-state steps):
1. Today's models are snapshots: weights frozen at a cutoff, context wiped
   per session.
2. Continuity = state that persists and changes (the statefulness research).
3. Persistent state rots unless each belief carries when (temporal) and where
   from (epistemic: observed, told, inferred, fiction).
4. Doubt = acting on those tags: down-weight old, second-hand, fictional
   beliefs. Without it continuity piles up errors (a prompt injection written
   to agent memory keeps acting after the conversation that planted it).
   Human parallel: source monitoring (Johnson, Hashtroudi & Lindsay 1993;
   check before citing).
5. Alignment: blackmail behaviour traced to stories about AI absorbed with no
   source (Teaching Claude Why). Lindsey: character training generalizes
   narrowly. Our guess, unverified and not in any source: it patches
   behaviour without touching where the belief came from. Corpus rot hangs
   off this step as the reason it matters.

Non-snapshot research, from ~/Projects/Personal/research/statefulness/notes
(overwritable-state-2026-11-28.md, architecture-frontier-review.md):
- Three routes: text memory outside the model (only one at frontier scale);
  recurrent state (Mamba, RWKV-7, Gated DeltaNet); weights updated in use
  (TTT, Titans, SEAL, sparse memory fine-tuning). Forward-pass rewriting
  shown at <=1.3B except MemoryLLM 7B.
- Failures: first value beats latest in 39/39 models (2603.00270); STALE
  92% direct vs 30% presupposed (2605.06527); self-rewritten memory GPT-5.4
  58.5 -> 38.5 after ten rounds (2605.12978), "continuity without doubt,
  measured"; sequential full fine-tune forgets 89% vs 11% sparse
  (2510.15103); E2E TTT exact recall 0.06 vs 0.99 (2512.23675); Titans
  Revisited "memory updates alone are insufficient" (2510.09551).
- None of the state-carrying architectures carries provenance. Agent-memory
  taxonomies do name provenance per item, so don't claim nobody thought of it.
- Looped / recurrent-depth transformers (Universal Transformers, Huginn,
  Ouro) add depth per token and reset at sequence end: thinking longer, not
  remembering. Not in the notes; verify before citing.

Owner, 2026-12-10: cite published work mainly (the owner's own statefulness
results stay for the results post). The corpus-rot material stays in this
post, hung off step 5.

What the 2026-12-10 sweep changed (read the reports for quotes and read-depth;
several 2026 sources are abstract-only or single-author, check before citing):
- Step 3 wording: humans do not store a source tag; source is inferred at
  retrieval (JHL 1993 p. 3). Say "a record of where it came from, however
  kept". JHL pp. 13-14 "Incorporating Fiction as Fact" is human evidence.
- Fiction tag HAS been tested in finetuning: Negation Neglect (2605.13829)
  labels claims fictional or "unreliable source", models still believe them
  (>97%). Untested: a pretraining-time provenance tag. So a label is not
  doubt; doubt has to be a mechanism. Models weight recency over reliability
  cues (2608.20116); an incomplete record switched off judges' own checks
  (2611.01311).
- Step 4 support: CL-Bench (2606.05661) "Accumulated state frequently hurts
  rather than helps"; OpenAI Dreaming "go stale"; Misattribution Gap
  (2605.22842) "provenance permanently lost", memory attacks "produce
  artifacts identical to model misalignment" (bridges steps 4 and 5).
- Step 5 weakened: OpenAI midtraining effects vanish after RL (Mar 2026);
  villain documents did not reliably induce misalignment (2608.11025); no
  shared misalignment direction (2608.29118). Anthropic's aligned fiction
  cut blackmail 65% to 19%. Write step 5 as contested, not settled.
- Doubt as alignment: off-switch game supports; "fully updated deference":
  doubt that resolves on observation gives no lasting deference.
- Counter on the whole thesis: Amodei (13 Feb 2026) says continual learning
  "might not be a barrier at all".
- Looping = thinking longer (Ouro). No deployed model carries state across
  sessions by default; the machinery exists.

Owner, 2026-12-10: doubt is a mechanism, not a label and not general
low confidence. That is the essay's core claim.

Mechanism, talked through 2026-12-10 (citations below unchecked, from memory):
- Decay plus heat (Engrammic-style layered memory) is already one function:
  ACT-R base-level activation (Anderson & Schooler 1991). It estimates need,
  not truth; heat strengthens repeated claims whatever their source.
- Staleness (the world changed) is a third quantity, separate from forgetting.
- Belief side: source reliability plus independent corroboration. The
  function is easy; the inputs (source, independence) are the hard part.
  Provenance is the input, doubt is the function over it.
- Candidate claim: rot happens at consolidation, when a record becomes a
  weight and the source falls off (complementary learning systems,
  McClelland et al. 1995; human source amnesia; OpenAI Dreaming).
- Hardware: mention only, don't sprawl. Multi-timescale synapses (Benna &
  Fusi 2016) and in-memory/neuromorphic chips put decay in the device but
  no source; biocomputing (organoids) likely inherits the brain's split.

Owner, 2026-12-10: the blog is not a technical blog, it is things he feels.
Order agreed: (1) models are a snapshot of us; (2) the snapshot carries our
rot, made loud by attention-skewed data (Reddit karma filter); (3) a person
raised on the same internet can grow out of it by living, remembering where
things came from, doubting; a snapshot can't; (4) continuity and doubt are
what would let a mind outgrow its training; (5) we write the data, so reform
starts with us (ending candidate). Research kept to three moments: karma
filter, belief survives "this is fiction" (Negation Neglect), Anthropic's
"often generalizes poorly". Mechanism, ACT-R, consolidation, hardware: a
sentence each at most. Plain words, no flowery or marketing language.

Open: how far to go, argue the mechanism must exist vs sketch one (owner
pondering).

Open: title for HN ("true intelligence" invites a definitions fight).

Context:
- Special post: bespoke page, like the meaning, spatial and millennium posts.
- Also goes to Hacker News, so the title and first paragraph have to work for
  that audience without the site around them.
- Overlaps the statefulness research. The results post for that research waits
  until the research is done; this one is the argument, not the results.

Draft 1, 2026-12-10. Check before publishing: OpenAI midtraining URL (the
reports give two, alignment.openai.com/... and openai.com/safety-alignment/...);
Johnson 1993 DOI; the hardware sentence is from memory, unsourced; "lab-grown
neuron computers" = organoid computing. Ending and title still open.

Owner, 2026-12-11: the post is two parts. Part one: inducing continuity.
Part two: inducing doubt as a mechanism for self-improvement. "True" in the
title also means trustworthy: an intelligence we can trust.

Visual direction, agreed 2026-12-11, themed on emergent misalignment (Betley
et al. 2025, narrow finetuning on insecure code gave broad misalignment;
check before citing). The asymmetry against Lindsey: misalignment spreads
broadly, alignment training stays narrow. Add a sentence on it to the prose.
- Title: "True" in gold italic (titleEm front matter) is a claim the page has
  not earned yet; the flaw starts there.
- Part one: the page carries state as you scroll, and the flaw spreads into
  rules, link colours, figure spacing. Continuity without doubt keeps errors.
- Part two: the page checks itself. Drifted elements are traced to a source;
  unsourced ones are marked and down-weighted, not erased (doubt as a
  mechanism, not a label). It ends clean and "True" reads as earned.
- Guards: drift stays subtle and never hurts reading; scroll-driven only;
  prefers-reduced-motion gets the clean page; the prose itself never changes.

Continuity, talked through 2026-12-11 (citations from memory, check before use):
- Brains learn from one continuous lived stream, so every memory forms in a
  context (time, place, who said it). Pretraining shuffles documents and
  strips URLs, so there is nothing for source tracking to bind to.
- Built in vs emergent: time and truth directions emerged because the signal
  is in text. Source can't emerge from shuffled, stripped data (MeCo: put URLs
  back and models use them). The channel has to be built; the judgement over
  it can be learned (children learn source monitoring).
- Add-on designs considered and judged context, not the answer: memory layer
  with a per-slot epistemic tensor; per-source LoRA adapters (retract by
  negating, task arithmetic); persisted recurrent state; source embeddings
  added to the residual stream like BERT segment embeddings (untested).
- Owner, the fundamental point: models are trained timeless on purpose. The
  i.i.d. shuffle keeps SGD stable and prevents forgetting, and erases the
  continuity curve. Continuity means putting time back into how learning
  happens: learn in order, predict when/where-from as part of the objective.
- Costs of ordered learning: catastrophic forgetting (McCloskey & Cohen 1989;
  fixes: replay, EWC, sparse updates, fast + slow learners), stability vs
  plasticity, recency bias (mirror of "first value beats latest"), lost data
  parallelism, and no clean timeline in web data.
- Part one claim: labs removed time on purpose because putting it back
  brings forgetting back. Part two: doubt is what lets a mind learn in order
  without being captured by whatever came last or first.

Forgetting, talked through 2026-12-11 (citations from memory, check before use):
- Two kinds. Catastrophic forgetting is unselective (overwrites whatever shares
  weights). Adaptive forgetting is selective and needed: Anderson & Schooler
  1991 (forgetting tracks need), Richards & Frankland 2017 (forgetting serves
  generalisation), Luria's mnemonist / Borges' Funes, LSTM forget gate (Gers
  et al. 2000), weight decay.
- Brains mostly down-weight, not delete: Bjork's storage vs retrieval
  strength. Matches the part-two visual (marked and faded, not erased).
- Link between the parts: decay is doubt with one input (age). Ordered
  learning's problem is forgetting the wrong things; doubt chooses what to
  forget. Limit: poisoned memories and erasure requests need real deletion.

Backbone, from Engrammic (~/Projects/engrammic/primitives/docs/02-layers.md,
03-transitions.md), checked 2026-12-11:
- Memory layer: similarity x fresh(t) x heat x proximity; Gaussian decay per
  class (7d to 5y). Knowledge layer: similarity x confidence x corroboration
  x proximity; no time decay, superseded only; Facts need 3+ independent
  sources and a DERIVED_FROM edge.
- Post claim: a mind needs two numbers per memory, how available and how
  believed. Models fold both into one set of weights, so repetition reads as
  truth (illusory truth effect); the attention-skewed corpus enters there.
- Weak spots: heat drives promotion (T1 "passage is hot"), so independence
  checking is the only guard; beliefs don't age out without new evidence.
  Third number: staleness (how fast this kind of fact changes in the world).
- Belief needs two speeds: fast suspend on mismatch (doubt), slow rewrite
  when evidence settles (consolidation). Brain parallel: reconsolidation
  (Nader et al. 2000), triggered by prediction error.

Contradiction detection as a native mechanism (owner's idea, 2026-12-11;
citations from memory, the least certain in these notes):
- Information theory: surprisal -log p(x | beliefs) flags it; Bayesian
  surprise (Itti & Baldi, KL between prior and posterior) separates noise
  (surprising, moves nothing) from real contradiction (moves beliefs).
- Predictive coding (Friston): precision weighting decides whether an error
  updates the belief; acetylcholine/noradrenaline encode precision in that
  account. Precision weighting = doubt as a mechanism.
- Physics: energy-based models / Hopfield nets store beliefs as low-energy
  states; contradiction = frustration, energy that won't settle (spin
  glass). Modern Hopfield ~ attention (Ramsauer et al. 2020).
- Contradiction needs time: two claims conflict only if their valid times
  overlap. Without temporal state every change looks like a contradiction.
  Ties part one to part two. Matching (same subject) is the other hard part.
- Design sketch: beliefs as time-stamped low-energy states; contradiction as
  unsettled energy; doubt as precision weighting deciding a fast suspend;
  consolidation as the slow rewrite.

Open, 2026-12-11: steps 4 and 6 pull against each other. If doubt lets a
model outgrow a rotten corpus, "reform starts with us" matters less; if only
reform works, continuity is a side point. Also unargued: why doubt needs
continuity (candidate: doubt only pays off when you can revise).
