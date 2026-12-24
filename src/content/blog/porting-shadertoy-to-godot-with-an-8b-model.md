---
title: Porting Shadertoy to Godot with an 8B Model
date: 2026-12-24
tags: [ml, fine-tuning, shaders, godot, open-weights, hackathon]
draft: true
description: A walkthrough of fine-tuning Ministral 3 8B to port Shadertoy shaders to Godot 4, with a renderer as the grader. The data pipeline, the training runs, and what did not ship.
pixel: thinking
---

<!-- DRAFT. Every number, command and code block comes from the Postluminal repo. "yours:" comments mark where your own reasoning goes. -->

Postluminal is a LoRA fine-tune of Ministral 3 8B. You give it a single-pass Shadertoy shader and it writes the Godot 4 `canvas_item` shader that draws the same picture. I built it for the [White Circle Halo Competition](https://whitecircle.com/halo/competition), where it placed 2nd in Best use of Modal, 2nd in Best use of Nebius and 3rd in Mistral post-training.

```shader-wipe
r-radiant-aurora-curtain
r-radiant-magnetic-field
r-paper-swirl
r-rk-loading-circle
```

I wanted shaders to be easier to make, with a small model that can almost one-shot one. This post walks through how I got there, in the order I did it.

<!-- yours: you said "with some image or given image". The shipped model takes Shadertoy code, not an image, and the text-to-shader run did not ship. Say here whether image-to-shader was the original goal or is the next step. -->

## 0x01 What a port has to change

Here is a small Shadertoy shader, a rotating rounded box.

```glsl fold
// Shadertoy: a rotating rounded box
mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
}
float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 p = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
    p = rot(iTime) * p;
    float d = sdBox(p, vec2(0.18, 0.07), 0.05);
    float fill = 1.0 - smoothstep(-0.004, 0.004, d);
    vec3 col = vec3(0.1, 0.12, 0.2) * (0.6 + 0.4 * cos(d * 60.0));
    col = mix(col, vec3(0.95, 0.55, 0.25) * (1.0 - 2.0 * abs(d)), fill);
    fragColor = vec4(col, 1.0);
}
```

And the same shader ported to Godot by hand.

```glsl fold
// Godot 4: the same shader, ported by hand
shader_type canvas_item;
mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(vec2(c, -s), vec2(s, c));
}
float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b;
    return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}
void fragment() {
    vec2 res = 1.0 / SCREEN_PIXEL_SIZE;
    vec2 fragCoord = vec2(FRAGCOORD.x, res.y - FRAGCOORD.y);
    vec2 p = (fragCoord - 0.5 * res) / res.y;
    p = rot(TIME) * p;
    float d = sdBox(p, vec2(0.18, 0.07), 0.05);
    float fill = 1.0 - smoothstep(-0.004, 0.004, d);
    vec3 col = vec3(0.1, 0.12, 0.2) * (0.6 + 0.4 * cos(d * 60.0));
    col = mix(col, vec3(0.95, 0.55, 0.25) * (1.0 - 2.0 * abs(d)), fill);
    COLOR = vec4(col, 1.0);
}
```

Five things changed, and each one is a way for a port to go wrong.

1. `mainImage` becomes `fragment()`, and the output is `COLOR`.
2. `iTime` is `TIME`. There is no `iResolution`, so the size comes from `1.0 / SCREEN_PIXEL_SIZE`.
3. Godot's y axis points down, so `fragCoord` has to be flipped.
4. `mat2(c, -s, s, c)` does not compile. Godot wants two column vectors.
5. `max(q, 0.0)` does not compile either. The scalar has to become `vec2(0.0)`.

Miss the third one and the shader still compiles and draws something. It is just upside down. That is why I could not grade ports by whether they compile.

## 0x02 Build the grader first

A port passes only if it draws the same pixels as the original. Flip between the two models to see what the grader sees.

```postluminal-figure
grader
```

I render the original with moderngl and the port with Godot 4.7.2, both on Mesa llvmpipe, at two sizes and three times. If the shader reads the mouse, each frame is rendered at two mouse positions too. The whole rule is three constants and one line.

```python
PIXEL_TOLERANCE = 4
MIN_SHARE_WITHIN = 0.995
MAX_MEAN_ABS = 1.0

def frame_passes(diff: FrameDiff) -> bool:
    return diff.shares[PIXEL_TOLERANCE] >= MIN_SHARE_WITHIN and diff.mean_abs <= MAX_MEAN_ABS
```

Every frame has to pass. I fixed these numbers before I made any training data, then tested them on ports I already knew the answer for.

| Test | Wrong verdicts |
|---|---|
| 30 hand-written ports | 0 failed |
| 174 ports I broke on purpose | 1 passed |
| 66 correct ports with different rounding | 0 failed |

llvmpipe is a software renderer. I used it so the score would be the same on any machine: on two machines with different CPUs, 384 of 384 frames came out byte-identical.

When a port fails, the model gets two more tries. The retry message is the same every time, with the grader's report dropped in.

````text
Your port did not pass. The check reported:

{feedback}

Reply with the corrected complete port in one ```glsl code block.
````

The report is text. For a compile failure it is Godot's error and the line it points at. For a wrong picture it is how many pixels were off in each frame and where. The model never sees the image.

## 0x03 Pick the smallest model with room to grow

I ran three small models on 100 generated shaders with the same prompt and no training.

| Model | First attempt | Within 3 | Compiles |
|---|---|---|---|
| Ministral 3 8B | 17% | 30% | 46% |
| Qwen3.5 9B | 16% | 24% | 16% |
| gpt-oss-20b | 75% | 96% | 75% |
| Rule-based converter | 56% | | 56% |

I had decided beforehand to pick the lowest scorer between 10% and 70%, since that leaves the most room to improve. gpt-oss-20b was above that range. Ministral and Qwen were tied, and I went with Ministral because more of its ports compiled and it did better with retries.

<!-- yours: the track choice, in your words. -->

## 0x04 Make the training data

There is no dataset of Shadertoy and Godot pairs, so I made one. A generator writes Shadertoy shaders, a converter and a teacher model port them, and the grader from the last step throws out every port that does not match.

```postluminal-figure
pipeline
```

The generator builds programs out of 3 templates and 31 parts. It then adds up to three of 12 things that are awkward to port, like `mod`, two-argument `atan`, mutable globals, `iMouse` and matrices built from scalars. I held five parts and three combinations out of training so that every eval item contains something the model has not seen.

The converter is a script that does the text rewrites from step 0x01. Everything it gets wrong is a compile error, mostly mutable globals or `iResolution` inside a helper function.

Kimi K3.1 Pro, running on Nebius Token Factory, ported the shaders the converter could not. It got 99.24% right on the first attempt and the rest on the second.

The general rows are the base model's own correct answers on chat, maths, knowledge and tool-call tasks. I added them so the fine-tune would not lose those skills.

### Check that the eval is not in the training set

The training and eval items come from the same generator, so a training item could be nearly identical to an eval item. I compared them by token 5-grams after renaming every user identifier, across 8,000 training items and 4,377 eval shaders.

```postluminal-figure
leakage
```

No training item was close enough to drop. To check that the measure works at all, I planted 20 copies with one constant changed or one function renamed, and it flagged every one.

## 0x05 Fine-tune

Two terms first.

**SFT**, supervised fine-tuning, means showing the model an input together with the correct output and training it to produce that output. Here the input is a Shadertoy shader and the output is the port that passed the grader. The loss is only counted on the port, so the model is never trained to write the prompt.

**LoRA** is a way to do that cheaply. The 8 billion base weights stay frozen. Small extra matrices are added next to the attention and MLP layers, and only those are trained: 178 million parameters here. When training is done they are merged back into the base weights, so the result is one ordinary model.

The settings that matter:

```yaml
use_peft: true
lora_r: 64
lora_alpha: 128
lora_target_modules: '.*language_model\.layers\.\d+\.(self_attn\.(q_proj|k_proj|v_proj|o_proj)|mlp\.(gate_proj|up_proj|down_proj))'

per_device_train_batch_size: 2
gradient_accumulation_steps: 8
num_train_epochs: 2.0
learning_rate: 1.0e-04
lr_scheduler_type: cosine
warmup_steps: 20

max_length: 8192
train_on_last_assistant_only: true
```

The target list is a regex because Ministral 3 also has a vision tower, and a plain list of layer names would have trained that too.

Each run is one command on one H100, and takes between 45 and 86 minutes. A second command merges the adapter.

```bash
modal run modal/train.py::train --method sft --config sft.yaml --run-name sft-b
python scripts/after_training/merge_peft_adapters.py --adapter_dir <adapter> --output_dir <merged>
```

### The first run copied the converter

For the first run, SFT-0, I trained on converter ports only. Flip through the four systems.

```postluminal-figure
learned-the-converter
```

SFT-0 passed exactly the items the converter passes. On the 220 the converter fails it scored 0, which is worse than the untrained model's 24. Easy pairs taught it to do what a script already does.

For the next run I kept every teacher port and added converter ports only until the hard pairs made up 60% of the port rows. Later I ran an ablation that swapped the hard pairs back out, and it scored 0.0% on converter failures again.

<!-- yours: this is the main finding. Say what you make of it. -->

### Three more runs

```postluminal-figure
run-history
```

| Run | What I changed | What broke |
|---|---|---|
| SFT-0 | converter ports only | copied the converter |
| SFT-B | added teacher ports of converter failures | tool calling fell from 63.7% to 44.3% |
| SFT-B2 | made 42% of tool rows expect no call | new-writer set fell from 86.7% to 78.9% |
| SFT-C | added 260 repair rows from SFT-B2's own failures | |

Every tool row in SFT-B called a tool, so the model started calling tools when it should not have. The regression in SFT-B2 was different. Its new failures left bits of Shadertoy in the output, either a forward declaration of `mainImage` or an `iResolution` it had not ported.

To fix that I ran SFT-B2 on 1,255 shaders written by a different model, kept the ones it got wrong, and turned each failure and its fix into a training row. After SFT-C the forward declarations went from 20 to 0 and the `iResolution` errors from 46 to 1.

## 0x06 What I tried that didn't ship

**GRPO** is reinforcement learning for this kind of model. You sample several answers to the same prompt, score each one, and train the model toward the answers that scored above the group's average. I planned a round of it with the renderer as the score.

It only learns from prompts where some samples pass and some fail. If all eight pass or all eight fail, there is nothing to compare. So I ran a pilot first to count those.

```postluminal-figure
grpo-gate
```

The pilot missed both gates I had set, so I did not run it. I reused the shader pool to make SFT-C's repair rows.

I also wanted to show the model its own rendered frames when it retried. By then the shipped model had only 5 render mismatches across three eval sets, which is too few to measure anything on. Its other failures were compile errors, and an image would not help with those.

The last one was SFT-D, a run that added 3,140 rows for writing shaders from a text brief, editing them, and 3D materials. It tied SFT-C on porting. To ship it I needed a judge that could tell whether a shader matched its brief, and the best one I tried accepted only 58% of frames shown next to their own brief, when I had set the bar at 90%. I had written the briefs from the shader code, and a lot of them did not describe what the shader draws.

<!-- yours: which of these stung most, and what you'd do differently. -->

## 0x07 Results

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

The gap between 81.0% and 66.7% is the output budget.

```postluminal-figure
token-budget
```

```shader-wipe
r-radiant-neon-drive
```

Four of the six long shaders never compile, because the reply gets cut off before the port is finished. Of the shaders that fit, three fail on the same error (a redefined `res`) and pass on the second attempt, and one draws the wrong picture on all three attempts.

It only handles single-pass fragment shaders. Buffers, textures, sound and cubemaps are not supported.

## 0x08 Run it yourself

The eval, from a clean checkout. It takes about 50 minutes on one H100.

```bash
bash postluminal/eval/run.sh NovusEdge/postluminal-ministral-3-8b "1 2 3"
```

Training it again from the published rows:

```bash
bash postluminal/scripts/retrain.sh /tmp/postluminal-retrain
```

The weights are at [`NovusEdge/postluminal-ministral-3-8b`](https://huggingface.co/NovusEdge/postluminal-ministral-3-8b). There is also a 5.2 GB Q4_K_M GGUF, which gets 17 of the 27 real shaders on the first attempt where the full model gets 18. It runs in Ollama:

```bash
ollama create postluminal -f Modelfile
```

I also made a Godot editor addon. You paste a Shadertoy shader, it ports it through a local Ollama, and it retries when Godot reports a compile error. It cannot compare pixels, so it only checks that the port compiles.

Modal carried the training, serving and scoring, about 138 USD metered by December 8. The teacher and writer models on Nebius came to about 90 USD at list prices. All of it was grant credit.

<!-- yours: confirm the addon and GGUF links you want public. -->
