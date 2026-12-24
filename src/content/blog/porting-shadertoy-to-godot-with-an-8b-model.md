---
title: Porting Shadertoy to Godot with an 8B Model
date: 2026-12-24
tags: [ml, fine-tuning, shaders, godot, open-weights, hackathon]
draft: true
description: How I fine-tuned Ministral 3 8B to port Shadertoy shaders to Godot 4, with a renderer as the grader. The data pipeline, the evals, and the runs that did not ship.
pixel: thinking
---

<!-- DRAFT. Every number traces to a run record or source file in the Postluminal repo. "yours:" comments mark where your own reasoning goes. -->

Postluminal is a LoRA fine-tune of Ministral 3 8B. You give it a single-pass Shadertoy shader and it writes the Godot 4 `canvas_item` shader that draws the same picture. I built it for the [White Circle Halo Competition](https://whitecircle.com/halo/competition), where it placed 2nd in Best use of Modal, 2nd in Best use of Nebius and 3rd in Mistral post-training.

```shader-wipe
r-radiant-aurora-curtain
r-radiant-magnetic-field
r-paper-swirl
r-rk-loading-circle
```

I wanted shaders to be easier to make, with a small model that can almost one-shot one.

<!-- yours: you said "with some image or given image". The shipped model takes Shadertoy code, not an image, and the text-to-shader run did not ship. Say here whether image-to-shader was the original goal or is the next step. -->

## How a port gets graded

```postluminal-figure
grader
```

I render the original with moderngl and the port with Godot 4.7.2, both on Mesa llvmpipe, and compare the frames. If the shader reads the mouse, each frame is rendered at two mouse positions too, which makes 12 frames.

I fixed these thresholds before I made any training data, then tested them on ports I already knew the answer for.

| Test | Wrong verdicts |
|---|---|
| 30 hand-written ports | 0 failed |
| 174 ports I broke on purpose | 1 passed |
| 66 correct ports with different rounding | 0 failed |

I used a software renderer so the score would be the same on any machine. On two machines with different CPUs, 384 of 384 frames came out byte-identical.

When a port fails, the model gets two more tries. It is told what went wrong in text, either Godot's compile error with the line it points at, or how far off the pixels were in each frame. It never sees the image.

## The base model and the training data

I ran three small models on 100 generated shaders with the same prompt and no training.

| Model | First attempt | Within 3 | Compiles |
|---|---|---|---|
| Ministral 3 8B | 17% | 30% | 46% |
| Qwen3.5 9B | 16% | 24% | 16% |
| gpt-oss-20b | 75% | 96% | 75% |
| Rule-based converter | 56% | | 56% |

I had decided beforehand to pick the lowest scorer between 10% and 70%, since that leaves the most room to improve. gpt-oss-20b was above that range. Ministral and Qwen were tied (McNemar p = 1.0), and I went with Ministral because more of its ports compiled and it did better with retries.

<!-- yours: the track choice, in your words. -->

The training rows came out of a generator, a converter and a teacher model, and every port had to pass the renderer.

```postluminal-figure
pipeline
```

The generator builds Shadertoy programs out of 3 templates and 31 parts. It then adds up to three of 12 things that are awkward to port, like `mod`, two-argument `atan`, mutable globals, `iMouse` and matrices built from scalars. I held five parts and three combinations out of training so that every eval item contains something the model has not seen.

The converter only rewrites text. Everything it gets wrong is a compile error, and most of those come from mutable globals or from `iResolution` used inside a helper function.

Kimi K3.1 Pro, running on Nebius Token Factory, ported the shaders the converter could not. It got 99.24% of them right on the first attempt and the rest on the second.

The general rows are the base model's own correct answers on chat, maths, knowledge and tool-call tasks. I added them so the fine-tune would not lose those skills.

The training and eval items come from the same generator, so I checked for near-duplicates. I compared token 5-grams after renaming every user identifier, across 8,000 training items and 4,377 eval shaders.

```postluminal-figure
leakage
```

No training item was close enough to an eval item to drop. To check that the measure works, I planted 20 copies with one constant changed or one function renamed, and it flagged all of them.

## The training runs

For the first run, SFT-0, I trained on converter ports only.

```postluminal-figure
learned-the-converter
```

SFT-0 passed exactly the items the converter passes. On the 220 the converter fails it scored 0, which is worse than the untrained model's 24.

For the next run I kept every teacher port and added converter ports only until the hard pairs made up 60% of the port rows. Later I ran an ablation that swapped the hard pairs back out, and it scored 0.0% on converter failures again.

<!-- yours: this is the main finding. Say what you make of it. -->

```postluminal-figure
run-history
```

| Run | What I changed | What broke |
|---|---|---|
| SFT-0 | converter ports only | copied the converter |
| SFT-B | added teacher ports of converter failures | tool calling fell from 63.7% to 44.3% |
| SFT-B2 | made 42% of tool rows expect no call | new-writer set fell from 86.7% to 78.9% |
| SFT-C | added 260 repair rows from SFT-B2's own failures | |

Every tool row in SFT-B called a tool, so the model started calling tools when it should not have. The regression in SFT-B2 was different. Its new failures left bits of Shadertoy in the output, either a forward declaration of `mainImage` or an `iResolution` it had not ported. After SFT-C the forward declarations went from 20 to 0 and the `iResolution` errors from 46 to 1.

Each run was LoRA SFT with Halo on one H100 and took between 45 and 86 minutes.

| Setting | Value |
|---|---|
| Base | `mistralai/Ministral-3-8B-Instruct-2512-BF16` |
| LoRA | rank 64, alpha 128, attention and MLP projections of the language model |
| Learning rate | 1e-4, cosine, 20 warmup steps |
| Epochs | 2 |
| Batch | 2, with 8 accumulation steps |
| Max length | 8,192 tokens, longer rows dropped |
| Loss | last assistant turn only |
| Compute | Modal, about 138 USD metered by December 8 |
| Teacher and writers | Nebius Token Factory, about 90 USD at list prices |

I wrote the LoRA targets as a regex because a plain list of module names would also have adapted the vision tower.

## Things I tried that didn't ship

I planned a GRPO round on top of SFT, with the renderer as the reward. That only works on prompts where some samples pass and some fail, so I ran a pilot first to see how many of those there were.

```postluminal-figure
grpo-gate
```

The pilot missed both gates, so I did not run it. I reused the shader pool to make SFT-C's repair rows.

I also wanted to show the model its own rendered frames when it retried. By then the shipped model had only 5 render mismatches across three eval sets, which is too few to measure anything on. Its other failures were compile errors, and an image would not help with those.

The last one was SFT-D, a run that added 3,140 rows for writing shaders from a text brief, editing them, and 3D materials. It tied SFT-C on porting. To ship it I needed a judge that could tell whether a shader matched its brief, and the best one I tried accepted only 58% of frames shown next to their own brief, when I had set the bar at 90%. I had written the briefs from the shader code, and a lot of them did not describe what the shader draws.

<!-- yours: which of these stung most, and what you'd do differently. -->

## Results and where it still breaks

These are first attempts at temperature 0.

```postluminal-results
```

| Items | Base | Postluminal |
|---|---|---|
| 21 real shaders within the output budget | 9.5% | 81.0% |
| All 27 real shaders | 11.1% | 66.7% |
| All 27, within 3 attempts | 18.5% | 81.5% |
| 525 items from a writer it never trained on | 59.6% | 95.8% |
| 200 teacher-written items | 31.5% | 98.5% |
| 1,800 fresh generator items | 27.3% | 99.9% |

I would not read much into the 99.9%. Those items come from the same generator as the training rows, and the converter alone passes 62% of them. The 27 real shaders are a better test.

| General skill | Base | Postluminal |
|---|---|---|
| Instruction following | 57.7% | 56.4% |
| Knowledge | 62.7% | 65.3% |
| Maths | 95.7% | 94.7% |
| Tool calls | 63.7% | 73.0% |

```postluminal-figure
token-budget
```

```shader-wipe
r-radiant-neon-drive
```

Four of the six long shaders never compile, because the reply gets cut off before the port is finished. Of the shaders that fit, three fail on the same error (a redefined `res`) and pass on the second attempt, and one draws the wrong picture on all three attempts.

It only handles single-pass fragment shaders. Buffers, textures, sound and cubemaps are not supported.

## Running it yourself

```bash
bash postluminal/eval/run.sh NovusEdge/postluminal-ministral-3-8b "1 2 3"
```

The full eval takes about 50 minutes on one H100. The weights are at [`NovusEdge/postluminal-ministral-3-8b`](https://huggingface.co/NovusEdge/postluminal-ministral-3-8b). There is also a 5.2 GB Q4_K_M GGUF, which gets 17 of the 27 real shaders on the first attempt where the full model gets 18.

I also made a Godot editor addon. You paste a Shadertoy shader, it ports it through a local Ollama, and it retries when Godot reports a compile error. It cannot compare pixels, so it only checks that the port compiles.

<!-- yours: confirm the addon and GGUF links you want public. -->
