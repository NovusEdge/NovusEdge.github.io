## Report: how training data is curated, and what bears on the author's argument (as of 2026-12-08)

Reading key: [FULL] = pdftotext of the full PDF, with the sections named read (data, filter, results, limitations); not every appendix. [HTML] = fetched page read. [SNIP] = searcher summary only, not verified by me. Papers are in /tmp/claude-1000/s/229844084214/scratchpad/curation-map/papers/.

### 1. Answer in 3 sentences
Frontier pretraining data is curated by URL and heuristic filters, deduplication, and model-scored per-document labels (educational value, domain, safety). Documents are then kept, up-weighted or rewritten against those labels, and closed labs disclose almost none of the criteria. Filters that do exist target harm (toxicity, CBRN), "quality" or educational value, and licence. I found no published pretraining filter or tag for engagement skew, or for fiction versus record, and the only "reality-like" signal in the literature is the source URL (MeCo), which was tested for speed and toxicity, not for fact versus story.

### 2. What labs disclose

| Lab | What they filter | How | Source |
|---|---|---|---|
| Anthropic | CBRN content, removed from pretraining; the "Transparency" page only names "deduplication and classification" (SNIP) | Binary harmful/harmless classifier; 6 methods compared; a small finetuned constitutional classifier (F1 0.94, vs 0.96 for a prompted Sonnet-based one) scanned the full corpus; threshold tunable. Accuracy on the harmful-capability eval 33.7% to 30.8% (random is 25%); no significant drop on MMLU, Code, Prose. Classifier validated only on synthetic labelled documents. [HTML] | https://alignment.anthropic.com/2025/pretraining-data-filtering ; https://www.anthropic.com/transparency (SNIP) |
| Alibaba (Qwen3) | Selection and mixing by label | 36T tokens, 119 languages. A "multilingual data annotation system" labelled over 30T tokens for "educational value, fields, domains, and safety"; the mixture is optimised "at the instance-level" on small proxy models. Also PDF text recognised by Qwen2.5-VL and refined by Qwen2.5, plus trillions of synthetic tokens (textbooks, Q&A, code). No thresholds or label prompts given. [FULL, section 3.1] | https://arxiv.org/abs/2505.09388 |
| DeepSeek-V3 | Goals only: raise math and code ratio, "minimize redundancy" | 14.8T tokens; no classifier, dedup method or score named. Searcher claim, not re-opened by me. [SNIP] | https://arxiv.org/abs/2412.19437 |
| Meta (Llama 4) | "data filtering in combination with other data mitigations" | No criteria given. Correction: the ">50% of data tagged easy removed by Llama judge" is a post-training step, not pretraining curation. [SNIP] | https://ai.meta.com/blog/llama-4-multimodal-intelligence/ |
| OpenAI | Not disclosed | The GPT-4 report omits dataset construction. The searcher flagged the exact sentence as unconfirmed, so quote the PDF before using it. [SNIP] | https://arxiv.org/abs/2303.08774 |
| OpenAI (GPT-2, 2019) | Links from Reddit posts with at least 3 karma | The FineWeb paper independently states the same rule for WebText [FULL]. This is an engagement-based inclusion rule. | https://arxiv.org/abs/2406.17557 (related-work section); https://openai.com/index/better-language-models/ (SNIP) |

Pattern: the only lab that publishes a filter with measured trade-offs is Anthropic, and only for CBRN. Qwen3 shows that per-document labels exist but not what they say.

### 3. Open pipelines and what they select for
- **FineWeb-Edu** [FULL: https://arxiv.org/abs/2406.17557]. Llama-3-70B-Instruct scored about 460k pages from one FineWeb snapshot on a 0 to 5 additive scale. The prompt targets "primary school to grade school" teaching, with a 5-point rubric. The prompt was set at grade-school level so the filter would not favour highly technical pages. A frozen-embedding classifier trained on those scores gets F1 82% at threshold 3, which is the cutoff used. Threshold 3 gave the best average benchmark score in an ablation with a 1.71B model on 28B tokens. The searcher's classifier details are confirmed.
  - Selection effect, measured by the authors: the filter "heavily favors" Education and History/Culture/Politics, and down-samples Business/Finance/Law, Entertainment/Film/Theater and Travel/Real Estate.
  - Domain fit: the unfiltered FineWeb model has lower perplexity on Reddit, 4chan, Gab, Manosphere and Twitter AAE. FineWeb-Edu is better on Wikipedia and academic text. So the educational filter removes social-media and forum register.
  - The dataset card (searcher, SNIP) says 92% removed, 1.3T tokens kept.
- **Quality classifiers encode who counts as "high quality"** [FULL: https://arxiv.org/abs/2201.10474]. Gururangan et al. replicated the GPT-3 quality filter on US high school newspapers. It favours schools in wealthier, more educated, urban ZIP codes, and its "quality" does not track factuality or literary acclaim. They state that quality filtering "necessarily implies a value judgment". This is from 2022 and concerns the GPT-3 filter, not current pipelines.
- **Dolma, DCLM, Nemotron-CC, Common Pile, Common Corpus** [SNIP only]. Per the FineWeb related-work section [FULL], Dolma's web subset uses fastText language ID, MassiveText/C4 heuristics, rule- and classifier-based toxicity filtering and dedup. I did not read the Dolma, DCLM or Nemotron-CC papers. Their rows below are searcher claims.
  - DCLM: model-based filtering "is key" (abstract).
  - Nemotron-CC: ensembles three quality classifiers (max score) and rephrases low-quality text instead of dropping it.
  - Common Pile and Common Corpus select by licence, not quality, which shifts the mix toward books, government and legal text.
  - None of these claims has been checked against the papers.
- **Deep Ignorance's pipeline** [FULL: https://arxiv.org/abs/2508.06601]. A keyword blocklist generated by Llama 3.3 70B escalates documents to a ModernBERT classifier. 91.58% of pretraining documents pass the blocklist untouched. The classifier cost is about 0.83% of training FLOPs.

### 4. What filtering does to models
- **Trade-off, no universal filter** [FULL: https://arxiv.org/abs/2305.13169]. Longpre et al., 28 models of 1.5B parameters.
  - Toxicity filtering lowers toxic generation but also lowers toxicity identification, and hurts unrelated QA tasks.
  - Quality filtering raises downstream scores even after removing 10% or more of the data, but its effect is not predictable from text characteristics. Books and Wikipedia are rated highest quality yet gain least, and Books gets worse.
  - Both quality filter and inverse quality filter raised toxic generation, so the quality score does not explain toxicity behaviour. High-toxicity documents are not lower quality than low-toxicity ones in the Pile or C4.
- **Backfires** [FULL: https://arxiv.org/abs/2504.16980]. In Maini et al., training only on documents with safety score 0 raised attack success rate (ASR, measured after benign finetuning on GSM8k) from 38.8% to 43.8%. The authors say "removing risk isn't the same as building robustness", and the model has "never seen unsafe patterns". Also: safe-only training risks "significant loss of factual coverage and expressivity". This is a 1.7B model on a SmolLM2-style mix.
- **Bad data can help** [FULL: https://arxiv.org/abs/2505.04741]. Li et al., Olmo-1B, mixing 4chan into a clean C4 base.
  - More toxic data raises base-model toxicity, but it makes toxicity a less entangled, easier-to-steer direction.
  - With inference-time intervention, toxicity under steering falls up to about 10% 4chan and rises again beyond it. The authors call 25% "overly exaggerated".
  - Moderate toxic data also did not hurt MMLU, and toxicity detection improved steadily.
  - Small scale; toxicity is Perspective-API-defined.
- **Targeted filtering works for narrow topics** [HTML: Anthropic blog above; FULL: Deep Ignorance].
  - Anthropic: CBRN filtering cut harmful-eval accuracy with no significant benchmark drop.
  - Deep Ignorance: 6.9B models filtered of biothreat text resisted adversarial finetuning up to 10,000 steps or 300M tokens, at under 1% of training compute. Filtered models can still use dangerous information supplied in context, so the authors argue for defence in depth.
  - Both are topic removal, not value shaping, and both flag dual-use ambiguity as open.

### 5. Provenance, tagging and alignment-by-data initiatives
- **MeCo, metadata conditioning** [FULL: https://arxiv.org/abs/2501.01956]. The document URL domain is prepended for the first 90% of training, then dropped. A 1.6B model matches standard pretraining with 33% less data. Prepending a URL at inference steers behaviour:
  - `en.wikipedia.org` lowers sampled toxicity (the paper reports it as several-fold lower).
  - `factmonster.com` beats `boards.4chan.org` by 7.3% on CommonsenseQA zero-shot (searcher said 4chan; the paper confirms real URLs, and the delta is 60.9 vs 53.6).
  - Ablations show the metadata mainly works by grouping documents by source; hashed URLs and model-generated topics also work.
  - The mechanism is a source tag that the model learns to condition on. It was tested for speed and toxicity, not fiction-versus-fact.
- **Safety Pretraining** [FULL: https://arxiv.org/abs/2504.16980]. Four parts:
  - (i) a 0 to 5 harm score from GPT-4o-mini and Qwen2.5-7B annotation, plus an embedding classifier, taking the max score;
  - (ii) rephrasing unsafe text into context-rich versions (over 100B synthetic tokens), e.g. a lynching postcard page rewritten as a parent-child conversation;
  - (iii) RefuseWeb refusal dialogues for scores 4 to 5, plus moral-education data;
  - (iv) a `<potentially unsafe content>` token injected at 5% of positions in flagged documents, which supports a decoding-time steering method.
  - Results: ASR after benign finetuning is 38.8% for raw data and about 8% for the full recipe, versus about 30% when the tag is added only at instruction tuning. Step-wise ablation: rephrasing 33.6%, plus refusals 25.1%, plus moral education 20.0%. General benchmarks are comparable to raw-web training.
  - This is the closest published match to the author's idea of a tag. It tags harm, not fiction or "story". Correction: the abstract's 8.4% is the post-benign-finetuning figure, and the searcher's "10,000 GPT-4-labelled examples screening 600B tokens" is not what the paper says (it reports 10K expert-annotated examples for the embedding classifier and 600K safety-scored samples). I did not verify the 600B figure.
- **Rewriting rather than deleting.** Nemotron-CC does it for quality (SNIP); Safety Pretraining does it for harm [FULL]. Both change the text, so the output is no longer a verbatim record.
- **Collective Constitutional AI** (https://arxiv.org/abs/2406.07814) is public input to the post-training constitution via Polis. It does not touch the pretraining corpus [SNIP].
- **Data Provenance Initiative** (https://arxiv.org/abs/2310.16787): audit of 1,858 instruction-tuning datasets; wrong or missing licences cut from over 72% "Unspecified" to 30% by tracing [SNIP]. Legal provenance, not truthfulness.
- **Aya Expanse** (https://arxiv.org/abs/2412.04261): multilingual coverage and multi-teacher synthetic data [SNIP]. About diversity, not tags.

### 6. Gaps the post can claim, and claims to avoid
**Can claim, with evidence:**
- No lab publicly describes filtering for engagement skew or for fiction versus record. The published harm filters score topics (CBRN, toxicity categories), and the Anthropic post itself calls "which harmful information to remove" an open dual-use question [HTML].
- "Quality" and "educational" are value judgements built by prompts and seed corpora (FineWeb-Edu grade-school rubric; Gururangan on GPT-3's filter), and they measurably reshape the mix: the educational filter removes Entertainment and forum/social text [FULL].
- Engagement-style signals have been used as selectors (WebText's 3-karma Reddit rule) [FULL via FineWeb related work].
- The tool for a "tag of reality" exists: source-conditioning (MeCo) and harm tags (Safety Pretraining) work at pretraining scale. Whether a fiction/record tag would help is untested, and I found no paper testing it.
- Filtering has costs and can backfire: Longpre's trade-offs and Maini's safe-only result. Keeping some hostile text helps steerability (Li et al.).
- Top-line disclosure from closed labs is thin: they name methods, not criteria, so outsiders cannot audit what a given lab removed.

**Should not claim:**
- That labs do not filter for these things. Only that nothing is published; Qwen3's "safety" and "educational value" labels are undescribed, so their content is unknown.
- That filtering fiction or conflict would fix misalignment. No evidence for it; Maini's safe-only model got worse, and Li shows conflict data aids steering.
- That Llama 4's 50% easy-data removal is pretraining curation (it is post-training).
- The unverified items from the searchers (DeepSeek, Nemotron-CC, DCLM, Common Pile, Dolma, Common Corpus, Aya, Data Provenance, GPT-4 omission sentence, Anthropic transparency wording): cite only after reading the source.
- That MeCo or Safety Pretraining demonstrates record-versus-story separation: they test source and harm, not that distinction.