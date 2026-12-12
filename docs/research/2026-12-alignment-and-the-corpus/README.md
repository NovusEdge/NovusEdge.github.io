# Alignment and the corpus: working notes

Started 2026-12-07 for two drafts:

- `src/content/blog/true-intelligence-needs-continuity.md` (main home; its notes, with links, are in `continuity-post-notes.md` here)
- `src/content/blog/the-locus-of-human-culture.md` (elders' stories and family microcultures)

## The argument so far (owner's ideas)

1. LLMs are trained on nearly the whole human corpus, so they are a running snapshot of human culture. Humanity carries a rot (humans have killed humans for centuries), and some model misalignment is that rot showing through.
2. Humans still write the frontier data, so reform starts with us: culture first, then models. The people building models should hold this, and the conversation should happen in the open with more of the research community.
3. The past decade's corpus is skewed for attention. Twitter, YouTube and Instagram reward drama and conflict, and that reaches the model as frequency: "humans must love killing each other".
4. Sci-fi and other fiction are still human culture: our wants, fears and predictions, so they are behavioural data too. They pollute data where you need a tag of reality to tell record from story.
5. Elders and family retellings hold microcultures that never get mapped. How would they be gathered for research into humanness, not just behaviour?

## How it ties to the continuity thesis

Telling record from story is epistemic state. A model that tracks "this happened / this is a story / this is a prediction" can doubt what it absorbed, which is the capacity to doubt in the original note. Family stories are a third kind ("this is how we tell it") that a record/fiction split would flatten.

## What the research found

Full reports, with which sources were read in full and which claims are unverified:

- `alignment-research.md`: has alignment made pretraining inheritance irrelevant? No, as of December 2026.
- `data-curation.md`: how labs and open pipelines filter pretraining data, and related tagging work.

Short version:

- Anthropic's interpretability update (Lindsey, 2026-12-03): "alignment training often generalizes poorly". Its "Teaching Claude Why" post traces agentic blackmail to the model "reverting to its pretraining prior", learned partly from science fiction.
- Pretraining content shifts misalignment: AI discourse in the data raised it, and positive AI stories cut it from 45% to 9% at 6.9B (Tice et al.).
- No lab publishes a filter for engagement skew or for fiction versus record. GPT-2's WebText used a Reddit 3-karma rule, an engagement filter in data selection.
- "Quality" filters are value judgements: FineWeb-Edu drops forum and social text, and GPT-3's filter favoured wealthier schools.
- Removing harmful data can backfire. Tagging and rewriting it in context works (Safety Pretraining, MeCo).
- Nobody has tested a fiction/record tag, or the effect of conflict-skewed text about humans. That is the gap the post can claim.

## Claims the post should not make

- That labs don't filter for these things. Only that nothing is published.
- That removing conflict or fiction would fix misalignment. The evidence points the other way.
- Anything marked SUMMARY or SNIP in the reports, until the source is read.

## Elders' stories (for the culture post)

- Prior practice: oral history, folklore and ethnography, StoryCorps (Library of Congress archive), Mass Observation (UK, since 1937), narrative identity research, CARE principles for collective data rights.
- Record several tellings and several family members. The variation between them is the data.
- Consent: stories name people who never agreed, some of them dead. Elders may have memory loss. A family story is collectively owned.
- A research archive with access controls keeps withdrawal possible. A pretraining corpus does not.

## Open

- MeCo authors and venue: the report read the paper (arXiv 2501.01956); confirm before citing by name.
- The owner's unfinished thought: "I'd love to talk to more people about..."
