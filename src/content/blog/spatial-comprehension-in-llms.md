---
title: Spatial Comprehension in LLMs
date: 2026-11-25
tags: [ai, llms, game-dev, spatial-reasoning, architecture]
draft: true
toc: true
description: "Getting LLMs to place things in 3D scenes reliably and for less, by keeping the geometry out of the model. Along the way: how an agent finds out it's wrong, dealing with vague people, game feel and slop, what affects what in a level, and where generated assets and world models fit."
pixel: thinking
---

This year I spent a good while thinking about different modalities, and about how lossy language is as a way of describing things. That led me down a couple of rabbit holes, and one of them was spatial comprehension in LLMs. One of the easiest ways to work on this and test stuff out is by having LLMs make games :)

Let's take an example, let's say you ask claude or codex or clawhatever for a nice house on a hill. It could (a) just use a pre-existing asset, or (b) build a house asset on its own, which in and of itself is a big fucking pain in the ass to figure out. The model needs to figure out where to place the walls, how far apart, what dimensions, how big the hill is, where the roof sits, if there's a tilt to the house, where the windows would sit on the walls, and so so much more. Models are good at the first part of that, working out what you want. They're surprisingly bad (either inaccurate or _very_ inefficient if not both) at the latter.

Picture firing up `godot`, giving a model basic access to the engine to make spatial edits and letting it build you a simple house. What can come back is a fucking mess; the roof's lopsided, the walls don't meet at their edges and one of the windows is sitting outside the fucking wall lol. (That house is made up, but the stuff I actually kept running into was the same kind of thing, prefab pieces that didn't line up and terrain at the wrong size.) And the engineer in me wasn't quite satisfied at just calling it a model limitation and calling it a day, nah fuck that.

If you've spent the last year watching models write working code, this is a bit confusing. Like how tf can a model that can build a _very_ nice react app in the right hands not get object placement in a scene? I mean aren't both of those tasks relatively the same kinda? It's easy to assume a better prompt or a better model would fix it. A better model does fix some of it, and on a small scene it gets there on its own, just slowly and at a few times the cost, but I don't think that holds up as levels get bigger.

Turns out that there's a _lot_ of components that went into harnesses and model tools that made it possible for LLMs to actually get better (and more efficient) at web design.

## Placing objects in 3D scenes

**[FIGURE valid-broken: the broken house (a mock-up) next to the scene file lines for its roof, which load without a single error]**

Pure code is just text, and we've come a long way in working with that in trad software; if a model writes something broken, you can just do something like a compile check or a unit test. If it goes red or the page doesn't render, that's an error, and the model gets another go with the error in front of it. A lot of what makes coding agents work is that loop. (I'm oversimplifying ofc)

One of the better ways we've defined testing in code is through _behavior defining_ tests. i.e. you get one agent to blindly write tests based on the _intended_ behavior of the code and then another agent to write the actual code.

Spatial placement doesn't quite have a similar thing. Sure you can do some checks with the world/relative position and states and whatnot, but unlike code, there's more than one modality involved with 2D/3D spaces :)

A crate can be wrong because it's halfway into a wall, which shows up in the geometry, or because it floats or drops through the floor once the game's running, which only shows up in the physics. A platform can be fine on both and still be out of the player's reach, which you only find out by checking the jump against the actual controller, and a sofa can pass all of that and still be facing the wall.

A lopsided roof is still a valid transform so there won't be any errors on compile and the scene file looks mostly ok to the model. Of course the agent can take a screenshot of the scene itself and then it'll probably catch its error and try and correct it, but that's reactive development. We want agents to be more proactive and be able to define the intended end state in the most unambiguous and direct way so that checks and corrections are as efficient as possible if not completely deterministic.

**[FIGURE two-loops: what each side hears back: code gets editor diagnostics and failing tests that name the problem, placement gets a valid save, a clean run and only a screenshot if the agent asks]**

A behavior test for a login can read the status code and the session cookie straight off the response. "The sofa faces the TV" isn't written down anywhere in the scene though. It's an angle between two objects, a distance and whether anything's in the way, it's true for a whole range of spots, and something has to work all of that out from the geometry before there's anything to check.

The model not hearing back is only part of it though. There's basically three ways placement goes wrong, and the first is the same gap, just before the edit instead of after: what the model gets to see of the scene in the first place.

## Problems

For a house or a living room, a good model with enough access to the engine gets there on its own these days (more on that in chapter 4), but those are closer to an engine tutorial than a game. A real level has hundreds of objects that each do something, and most of what goes wrong comes from how they affect each other.

### Stuffing the Prompt?

Most vibecoders would probably just hand the model a random mumbo jumbo of basic datapoints like the scene tree, position vectors, object rotation and scale by giving a model freeform access over the entire engine. This can work well if you're offloading the thinking onto the model and just wanna tokenmaxx. But a scene has _way_ more going on: there's meshes, colliders, trigger volumes, physics settings, materials, scripts that decide what happens when two things touch, sometimes sound. And a lot of it only means something relative to other stuff: the roof sits _on_ the walls, the plate opens _that_ door, a whole bunch of _if this then that_ kinda deal.

It's also spread all over the place. In Godot a crate is a node in the scene file with a transform, its mesh is a child node, its collision shape is another child node with its own shape and its own offset, and whatever makes it actually do anything lives in a script somewhere else. So every bit of it gets described separately, in a different context, and pure text is a pretty bad way to describe most of it anyway. No matter how smart a model gets, it won't magically comprehend wtf is happening in the physics engine if it doesn't have good access to the scene beyond the screenshots.

**[FIGURE object-facts: where one object's facts live: transform in the scene file, collider in a component, behaviour in a script]**

And sure, an agent with full access to the engine _can_ go open the collision shape and read the plate's script, and in a scene with a dozen nodes that's no big deal. Say you're editing a room in something like Hollow Knight though. There's a wall you can break to get to a secret, enemies that start chasing you once you're within some range, a gate that locks while a boss fight is on, a lever that spawns platforms somewhere else, and camera bounds that decide what the player even sees. Add one platform to that room and it could let the player skip the gate, land them right inside an enemy's aggro range, or open up the secret way earlier than it was meant to be found, and none of that is on the platform itself. It's in the scripts and progression flags of other objects, sometimes in other rooms.

Even a single object is three shapes (the mesh, the collider and the trigger), and only one of them shows up in a screenshot.

**[FIGURE plate-layers: the crate on the plate, with the mesh, collider and trigger as layers you can toggle]**

And when it does go digging, it pays for it every single time. Every edit means opening the nodes, the child shapes and the scripts again and working the same facts out from scratch, and in a level with a few hundred of these objects that's most of the level, every edit. That's a lot of tokens spent rediscovering stuff that didn't change since the last edit (hence the tokenmaxxing).

Some of it isn't in any file at all though. If the door stays open for five seconds after the last time something stepped on the plate, two playthroughs with the exact same objects in the exact same places can have the door in different states, and you only see that by running the game and catching it at the right moment. Unity also doesn't fire an exit event when a collider gets destroyed or deactivated while it's inside a trigger (it's right there in [the docs](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html)), so if the crate gets destroyed on the plate, a plate written the obvious way just stays pressed forever. Nothing in the scene file tells you either of those.

Screenshots don't really save you here either. Godot can draw collision shapes while the game runs (Debug → Visible Collision Shapes), but the agent has to know to turn that on, and even then a shut door in an image doesn't tell you whether the rule failed, whether the crate isn't the kind of thing the plate counts, or whether the door's just still moving. Each of those lives in a different record (the render, a physics sample, the behaviour trace, sometimes even the audio of the door motor), so to properly describe even one moment of a game you kinda need all of them lined up in time.

### Setting up the math

Arithmetic itself is trivial for these models, you just give them a Python runtime and they'll add floats as well as anything else would. But being able to add numbers isn't the same as understanding what the numbers _mean_ for a given object, like how big it is, where its edges are or which side is its top. The actual problem is figuring out which numbers go into the sum in the first place.

Say you want to put a roof on four walls. You need the wall positions and heights, which face of a wall counts as its top, the roof's own size, where its pivot is, maybe a rotation, and which way is up in the engine you're in. And that last one isn't even the same everywhere; Godot and Unity are $+y$ up, Unreal is $+z$ up (and in centimetres), and Godot calls $-z$ forward while Unity calls $+z$ forward. Godot's primitive meshes are also centred on their origin, so if you want a box sitting on the ground you have to lift it by half its height, otherwise a roof dropped at wall height just sinks halfway into the walls lol.

Python will happily add all of that up exactly. If the model assumes the pivot is in the centre when it's actually at a corner though, the roof ends up off by the same amount every single time, and technically the math is still correct :)

Sure, the agent could've opened the mesh and checked where the pivot actually is, but a wrong guess doesn't throw any error, so it's got no reason to go look. And it's not really about one bad sum, it's that the model doesn't keep a consistent idea of where an object's surfaces actually are. A real level pulls props from a bunch of asset packs, each with its own pivots, its own scale (centimetres or metres) and its own idea of which way is forward, so the agent has to keep that straight for every prop in the level.

**[FIGURE pivot-sum: the same sum with the pivot assumed in the centre and actually at a corner]**

You'd think giving the model structured data would sort this out, but it doesn't really on its own. [FloorplanQA](https://arxiv.org/abs/2507.07644) gave 15 models indoor floor plans as JSON, text in and text out, no tools. Distances and angles were fine on simple layouts but dropped to 35–60% on real ones, and the planning-type tasks, like finding free space or a shortest path, landed somewhere between 5 and 45%. When they gave GPT-4.1 a Python interpreter, distances went from 56% to 99%, but shortest-path and box-fitting actually got _worse_. And that's with the whole floor plan handed over as clean JSON. An agent in an engine has to go and dig those numbers up first (same digging as the last section), and then still pick the right ones.

### People are vague

The third one comes from the person asking. Nobody tells a level editor to move a chair 0.35 units along $+x$ lol. They say "a bit to the right", or "next to the window", or "further from the wall".

There's a lot missing from that. It doesn't say whose right it is (the camera's, the chair's own, or the world's), though in an editor people almost always mean right on their screen. "A bit" isn't a distance either, for a mug and for a building those are wildly different, so it has to scale with something, like the object's size or the gap to its neighbour. And there's often a target in there too, "a bit to the right" actually means "until it lines up with the window", with the window left unsaid.

**[FIGURE frames: "a bit to the right" drawn in the camera's, the chair's and the world's frame]**

Working that out is the model's job, and it's the kind of job models are good at because it's about language and context. A good model can turn "line it up with the window" into a coordinate too, it just takes a while (in the chapter 4 rerun Opus got every vague follow-up right through a generic engine MCP, in about 3.6 times the time). The vague requests that actually hurt in a real game are more like "this room feels empty" or "the jump before the boss is too punishing", where the thing being pointed at is a whole stretch of play, a bunch of objects and how they feel together.

## Design approaches

In all three of those the model either guesses (what the other objects do, which numbers go into the sum, how much "a bit" is) or works it out properly and burns a ton of tokens doing it, and the bigger the level the worse both get. So the design I went with just keeps the model out of the geometry entirely. The rule in my notes was "generate by constraint, describe by relation, verify by invariant", and most of the system falls out of that. Maybe I over-engineered it a bit (an agent with full engine access and a Python runtime does get there on its own a lot of the time), but it gets there slowly, and for results you can actually rely on it was pretty important.

**[FIGURE pipeline: the pipeline: voxel map, relations, model, abstract actions, solver, checks, and the loop back]**

The voxel map, the relations and the abstract actions definitely got built, and the specialist models and the scaling ideas further down didn't.

### What the model sees

Underneath everything there's a voxel map of the scene, built from the colliders and meshes. The model isn't shown any of it, it's there so code can answer spatial questions exactly (what touches what, what's holding what up, what's inside what, does this thing fit here) without a model guessing at any of it.

From that map, whatever object the model is working on gets described in relations instead of coordinates, so the roof is `on` the walls, the chair is `near` the window and `facing` the table, and the door is somewhere behind the chair about two metres away. Directions and distances get bucketed into words a person would actually use, and they're measured from the object's own point of view, which is what lets "the door is behind me" make sense to the model.

For one chair, what the model reads looks something like this:

```text
chair_03   living_room/W-wall, by window_01
  on       floor
  facing   table_01
  near     window_01 (close), sofa_01 (medium)
  around   ahead: table_01 1-2m · left: window_01 <1m · behind: door_02 2-3m
```

The first line is the chair's address in the level and the rest is its neighbourhood, with every direction measured from the way the chair faces. Instead of getting the whole scene stuffed into its prompt, the model asks for this with a tool call whenever it needs it. It's basically the digging from chapter 2 done once by code and kept up to date, so the agent isn't reopening nodes and child shapes on every edit to work the same stuff out again.

The model also got the camera's pose, since "a bit to the right" usually means right on your screen, so it could read a direction from the object's point of view or from the camera's depending on what the request meant.

Computing all that gets expensive on big scenes though. A relation is a fact about two objects, so for $n$ objects there are

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

possible pairs, which is about 5,000 for a 100-object scene and about 500,000 for a 1,000-object one, and a large level with a lot going on needs them recomputed whenever something changes. Doing that efficiently is the part I didn't get to build, but these are the ideas I'd start from:

- One sparse voxel octree for the whole scene instead of a grid per object, so nothing is stored twice and a change re-voxelizes only the cells it touched.
- Relations only to an object's $k$ nearest neighbours and to whatever holds it up or contains it, never every pair, so the count grows like $n \cdot k$ instead of $n^2$, with a filter so only the ones that matter reach the prompt.
- Precision that falls off with distance, a bit like render distance in a game. The object being edited gets its full set of relations, its neighbours get a list and the important relations, a room further out gets a cached summary that's recomputed only when something in it changes, and beyond that it's just an address like `kitchen/NE-corner`.

**[FIGURE lod-rings: render-distance rings around the object being edited: full relations, neighbour list, room summary, address]**

The design budgeted roughly 200 tokens for the object being edited, where stuffing the raw transforms of a whole 100-object scene into the prompt runs to thousands, and every relation in it is something code can check.

**[FIGURE relation-view: the same scene as raw transforms, next to the relation view the model reads]**

### What the model does

The model doesn't output coordinates either, it gets a set of abstract actions as tools (things like `attach(roof, walls.top)`, `place_on(lamp, desk)` or `align(chair, window.center)`) and a solver turns those into exact positions. [Holodeck](https://arxiv.org/abs/2312.09067) found the same split for room layouts back in 2023 with GPT-4: when the LLM wrote object coordinates itself, people ranked the rooms about the same as objects dropped in at random (0.36 against 0.37), mostly because of collisions and things outside the walls, and when it wrote spatial constraints for a solver instead, the rooms scored 0.71.

For the roof that works because prefabs carry sockets, which are attachment points with a position, an orientation and a tag saying what can attach there (a wall's top edge accepts a roof edge, say). When the model says `attach(roof, walls.top)` the solver snaps the roof onto those sockets, and as long as the sockets are right a misaligned roof just can't happen. That's pretty much how level designers work already, they use grid snapping, align tools and modular kits with snap points way more than they type in coordinates, so this is giving the model the same tools they use.

Tears of the Kingdom does the same thing for players. With Ultrahand you grab a plank or a fan, hold it up against something else, and the game shows you where they'll stick and glues them together there. Nobody playing it ever types in a rotation, and people still build cars, planes and some genuinely cursed war machines that actually work, because the game does the precise part and the player only says what goes where, which is the same split as `attach(roof, walls.top)`.

**[FIGURE totk-ultrahand: Ultrahand in Tears of the Kingdom: a part held against another snaps and glues where the game says, and the finished build drives]**

Sizes work the same way. One of the failures I saw early on was terrain that was the wrong size for the stuff that was meant to go on it, so instead of the model guessing a size, the container gets sized from what has to fit in it, something like `fit_contents(hill, house + spacing)`, and the solver does the numbers.

**[FIGURE sockets: a wall's top socket and the roof's edge socket snapping together]**

How high-level the actions are matters a lot too. `set_position(x, y, z)` is too low, it puts the model straight back into working out coordinates (that's the rung the generic MCP runs in chapter 4 were on). `build_house()` is too high, at that point you've written a procedural generator and the model just picks which one to call. `attach(roof, walls.top)` sits in between, so the model's still picking which roof goes on which walls but none of the math is on it.

**[FIGURE action-ladder: the action ladder: set_position too low, attach in the middle, build_house too high]**

The idea was for every change to go through one of these actions, though an agent with engine access can always go around its tools (the generic runs in chapter 4 did exactly that when `add_node` let them down), so the actions have to actually be the easier path. In the rerun they were, and the abstract runs never touched the scene file directly. Each kind of change comes with its own problems too. Editing moves things that are already there, but deleting has to cascade (take out a wall and something has to decide what happens to the roof on it and the door in it). In the design `attach(roof, walls.top)` gets stored as a constraint, so deleting the wall shows up at the checks as a broken reference instead of a roof floating in mid-air.

Adding stuff is harder when the scene has moving parts, because the new object changes what they do, and it's a pretty complicated problem that I don't think has a definitive solution yet. What I could do was track the state of everything, hand it to the model and see what it did with it.

It's more manageable than it sounds though, because a level is mostly at rest while you're editing it. Plenty of it moves once the game runs, but most moving parts have a starting position, so for the model the scene is kinda semi-deterministic and most of the work was in describing it well. The door timer and the missing exit event from chapter 2 are on the other side of that line, they only show up once the game's running. Predicting what happens once things actually move is a different problem, which I'll get to at the end.

Vague instructions mostly get handled by the relations. When someone says "a bit to the right", the model already has the chair's neighbours with directions and distances, so it's got a frame, a scale and a list of things the chair might be meant to line up with, and it just picks a relation and lets the solver work out the distance. So "move the chair a bit to the right" with a window on that side comes out as `align(chair, window_01.center)` instead of a made-up 0.35.

The same predicates show up at every step too, so the model reads `on(roof, walls)`, asks for `place_on(roof, walls)`, and afterwards a check confirms `supported(roof)`. A failed check goes straight back to the agent the way a failing test would, which is the signal chapter 1 said placement doesn't have. It only covers rules somebody actually wrote down though (the platformer in chapter 4 is what happens when nobody did). Those checks only run on the cells near a change, following what supports what, so moving a roof doesn't re-check the whole level.

A new predicate only gets added if there's a deterministic function that computes it with a stated tolerance. Something like "cluttered" can't be computed exactly, so it stays a learned score until someone pins it down (object density per cell, say), and that way everything the solver and the checks rely on stays exact.

### Pointing at things

No model gets every placement right, so a lot comes down to how easily a person can correct it, and in games that's pretty hard to do in a chat box. "Can you move that platform" leaves the model to figure out which platform "that" is, and in a level full of platforms the words alone don't tell it which one.

So I took inspiration from [Agentation](https://agentation.dev), which lets you click an element on a web page and hand it to a coding agent as a precise reference instead of a description. In the editor you can click an object, an area or just a point in the scene, and the model gets that as a reference. "Move that up a bit" then has a definite "that", and the relations around it give "a bit" a scale. Each click passed the model the object's id, the exact point in the world that was clicked (so areas and empty spots work too), the relations around it, and a screenshot of the view at that moment.

**[FIGURE click-reference: click an object in the scene and watch the reference the model receives]**

Clicking still means stopping what you're doing to give feedback though, so the idea I'd take further is letting people give feedback while they play. You walk through the level and talk: "this jump's too far", "put a crate here", "move that one back a bit". The transcript has a timestamp on every word, and the engine knows what was on screen and what you were looking at in each moment. So every "this", "that" and "here" can be matched to the object or point it meant, and passed to the model as a reference along with a screenshot of the moment.

Pairing voice with pointing isn't new, Richard Bolt's [Put-that-there](https://www.media.mit.edu/publications/put-that-there-voice-and-gesture-at-the-graphics-interface/) did it on a wall display back in 1980, but it only understood a small fixed vocabulary, whereas now the thing on the other end can actually work out what "a bit further" means.

### Specialist models

Some questions just don't have an exact answer, like does this look like a kitchen, or is this arrangement kinda weird, and for those the plan was to expose specialist models as tools too. A layout proposer would suggest arrangements, a visual critic would look at renders and score them, and a style scorer would handle things like clutter and whether everything looks like it belongs together. They'd only propose and score though. The placing would still go through the solver, and a placement would only stay if the checks passed. None of them got built in the end, I got stopped before I could get to them.

## Early results

Placement reliability went from about 65% to 98% over 94 runs, with GPT Astra and Sonnet pooled. Most of that gain was Sonnet's, since Astra was already pretty good without the tools, it's just way more expensive. So the tools get a cheaper model close to where the expensive one already is, and I'd expect the same from open-weight models like Kimi K3 or DeepSeek, though I haven't tried them.

Reliability changes the cost too. If each attempt succeeds with probability $p$ and retries are independent (in an agent loop they aren't really, since the retry has the failed check in front of it, so take this as a rough figure), an accepted placement takes $1/p$ attempts on average:

$$
\frac{1}{0.65} \approx 1.54 \qquad \frac{1}{0.98} \approx 1.02 \qquad 1 - \frac{1.02}{1.54} \approx 34\%\ \text{fewer attempts}
$$

The number I'd actually look at is cost per accepted placement though, since an attempt that gets thrown away still costs the same. Edit costs did drop a lot back then, though I don't remember by how much, so I ran it again for this post with real numbers below.

**[FIGURE attempts: attempts per accepted placement, 1.54 against 1.02]**

### Running it again

The 65% to 98% is from back then, so for this post I rebuilt a small version of the abstract actions and ran some tests on Godot myself. Same model (Opus 5.5 on xhigh), same prompt, a fresh session every time, and the only thing that changed was the interface: a generic Godot MCP that edits nodes directly, or the abstract actions. Both also had the same file access and could run Godot and render screenshots of their own scene. Opus is on the expensive end like Astra was, so the question here was less whether it'd get there and more what it costs to get there.

There were four tests: the house from the intro, a living room with three vague follow-ups ("move the lamp a bit to the right", "put the armchair by the window", "move the coffee table a bit closer to the sofa"), the crate-and-plate puzzle from chapter 2, and a platformer with a staircase and at least four jumps up to a goal. A checker in Godot scored every scene (overlaps, floating stuff, whether the sofa faces the TV, whether the door actually opens when the crate gets pushed onto the plate, whether every jump is makeable with the player's real controller), and none of it was a model.

**[FIGURE runs: same model, same prompt, two interfaces: a carousel of the four tests, generic MCP and abstract actions side by side, with each run's time, output tokens, cost and checker result]**

The abstract runs were 3.6 to 6.4 times faster, used 3.9 to 6.6 times fewer output tokens, and cost \$0.59 to \$0.99 a run against \$1.84 to \$2.84. On correctness the two were closer. Opus got the house right with the generic MCP, though it mostly didn't use it. The MCP's `add_node` quietly drops vector properties, so the generic house and platformer runs read its source, figured that out and wrote the scene file by hand (the platformer run made 3 MCP calls and 41 regular ones). So a good model with enough access does get there on its own, it just took 427 seconds against 96 to do it. The living room passed all 47 checks on both, vague follow-ups included, and the generic run took 530 seconds against 149.

The generic runs got every scene working, and on the platformer the generic run actually did better than mine. My checker did flag the plate puzzle, since the plate's trigger only covered 18% of its visible mesh in both runs and the rule wanted 80%, but the crate reached the trigger wherever it sat on the plate, so it never mattered in play. The abstract run on the platformer passed every jump check the tools had and still let the player skip platforms (two jumps where the prompt asked for four), because the tools only check one jump at a time and nobody had written down a rule about the whole route. That level is also pretty much the definition of slop, which I get into in chapter 5.

It's one run per interface per test though (two for the plate puzzle), and the scenes are tiny, closer to an engine tutorial than a game, so it's a demo of the easy end and not a benchmark, and the abstract tools were built with these tests in mind (a purpose-built abstraction against a general editor, which is kinda the argument anyway). A few shell calls on both sides got blocked by how I'd set up permissions too, one of them an abstract run trying to run its own test script.

## Mechanics, UI and vibes

Placement was only one part of it though. I also wanted models to design mechanics that feel good, and that's a different problem because a mechanic can work and still feel bad.

A jump is the easy example, since gravity plus an upward impulse gives you a jump that works. What makes the jump in Celeste feel good is a pile of small forgiveness tricks on top, and since Celeste's developers published the [player code](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) in 2018, you can see them. `JumpGraceTime = 0.1f` lets you jump for a tenth of a second after running off a ledge, and `UpwardCornerCorrection = 4` nudges you up to 4 pixels sideways around a ceiling corner you'd otherwise bump your head on. None of that is needed for the jump to work, but it's a big part of why it feels fair.

**[FIGURE celeste-jump: a coyote jump from Maddy Thorson's GIF with the 0.1 s grace window drawn past the ledge, beside her corner correction GIF]**

These usually get called grace mechanics, and they exist because people aren't machines. Our reflexes are slow and a bit off, we see the edge late and press jump a few frames after we've already left it, and we don't play one input at a time like a bot would, it's a lot more organic than that. They only really come out of playtesting too, somebody watching people play, seeing them fall off ledges they were sure they'd jumped from, and changing the game so it does what the player meant.

So if agents are going to make games, they need some way to account for how people actually play, and I'm still kinda struggling to pin down what that looks like. My best guess is abstract conditions or behavioural tests that describe how a human plays (late inputs, rough aim, not going in a straight line) so the agent can design around them, plus keeping a human playtesting somewhere in the loop. There's automated playtesting too, but that mostly checks behaviour, and it's nowhere near as organic as what you get out of watching a person play.

Ask a model for a jump and you'll usually get one that works, gravity plus an impulse, and whether you get anything past that depends a lot on the prompt and on whether the model happens to think of it. Getting the rest reliably means the person has to know what a grace window is and ask for it, and most of the people I was building this for don't, and shouldn't have to. The whole idea was to take the specifics off the human so they can spend their time on the creative parts.

So I reverse-engineered mechanics from games known to get this right, Hollow Knight, Celeste, Ori and a few others, and wrote each one up as an abstract reference class. Since it's a class, the agent doesn't have to rebuild it from a description either. It can copy it in, or import it from a library and patch or hook into whatever the game needs to do differently. Rather than correctness (the basic jump works fine), this is about taste, and getting more out of every run without the person having to spell it all out. I never got to put these jumps in front of players next to what a model writes on its own though, which is the test that'd actually show it.

Here's a stripped-down one for Celeste's jump, just the structure and comments, with Celeste's own values:

```yaml
# Reference class: platformer jump
# Values from Celeste's Player.cs
# Units: px, px/s, seconds

inputs:
  # held decides how high you go
  jump: pressed, held

state:
  - on_ground
  # time left to jump after a ledge
  - grace_timer
  # rising window while jump is held
  - var_jump_timer

tuning:
  jump_speed: 105     # upward
  gravity: 900
  max_fall: 160
  grace_time: 0.1     # JumpGraceTime
  var_jump_time: 0.2  # VarJumpTime
  # gravity halves under this speed
  # at the apex, while jump is held
  half_grav_below: 40
  # UpwardCornerCorrection, in px
  corner_correction: 4

why:
  grace_time: >
    players often press jump late,
    and without it the game feels
    like it ate the input
  var_jump_time: >
    tap for a short hop, hold for a
    full jump, all on one button
  half_grav_below: >
    the apex hangs a bit, so
    landings are easier to aim
  corner_correction: >
    nicking a ceiling corner slides
    you past it instead of killing
    the jump

checks:
  # the model's version must pass
  - jump 0.09 s after a ledge: jumps
  - jump 0.11 s after a ledge: falls
  - hold vs tap: hold peaks higher
  - head clips a corner by 3 px:
      keeps rising, shifted sideways
```

The UI side worked the same way. Menus, HUDs and inventories were taken apart with Ghidra, Il2CppDumper, Il2CppInspector and a few other tools, and written up as the same kind of importable reference class. They came from Celeste, Hollow Knight, Ori and a few other indie games, everything from bullet hells to platformers to roguelikes. Indie games made the better references because they tend to be more creative with UI, though I'd still like to do AAA games at some point for the fidelity. Like the mechanics, the agent isn't meant to use them as they are, partly because of copyright and partly because the point is to have a foundation the agent can customize and build its own version on top of.

It's the same move as the abstract actions, and mostly it's just not reinventing the wheel. Rather than asking the model to work out a jump or a placement from first principles on every run, you give it building blocks that are already known to be good, and it spends its effort choosing between them and adapting them.

### What makes a game slop

I think slop is what you get when there's no human touch in a game. The mechanics are simple to the point where they aren't fun, the parts are loosely held together, each fine on its own but not adding up to one thing, and there's no real gameplay loop or taste behind any of it. Most of it comes down to a lack of coherence.

The platformer from chapter 4 is a good example. Every jump in it is makeable and it passed every check the tools had, and it's still a row of identical blocks you hop up, with a shortcut nobody meant to leave in. The Ori climb next to it is the opposite, since the way up is Bashing off the enemy's own shots, so the level only works because of the mechanic.

**[FIGURE slop-platformer: the platformer from my abstract-actions run, a line of identical blocks that passes every per-jump check, next to Ori's Ginso Tree, where the way up is Bashing off the enemy's own shots]**

I'm not sure how you'd actually measure coherence though. You feel it as a player, it's a vibes thing, and I don't have a metric for it or even a good idea of how it could be tracked or scored. The reference classes help with taste, since the agent starts from mechanics and UI that people already like, but they don't make the pieces fit together. So a game with no human involvement is slop, and I think game dev specifically kinda needs people in it.

### Capturing intent

When someone says something, it's on the agent, or the interface, to get as much out of it as possible without making stupid assumptions. So it needs some way to ask for more, and keep asking, without it getting annoying, and without overdoing it either. That's mostly a UX problem, and I don't have a great answer for it yet.

[Noisy-ToolBench](https://arxiv.org/abs/2409.00557) found that agents given an instruction with something missing tend to just make up the missing argument instead of asking for it. An agent that asks about every detail is no better to work with though, so the newer work is mostly about asking fewer, better questions. [SAGE-Agent](https://arxiv.org/abs/2511.08798), for example, picks its questions based on what it's most unsure about, and asks 1.5 to 2.7 times fewer while getting 7 to 39% higher coverage on the ambiguous tasks.

Horvitz's [principles of mixed-initiative interfaces](https://www.erichorvitz.com/chi99horvitz.pdf) from 1999 already cover most of it (the paper's about a calendar assistant for Outlook, and it still applies):

- Only act on your own when that's worth more than not acting.
- When you're unsure what someone wants, have an efficient dialog with them, and weigh the cost of bothering them for nothing.
- When you're unsure, do less but do it correctly, so there's less to undo.
- Keep a memory of recent interactions, so people can refer back to things naturally, which is the keeping-track-across-a-session part.

A scene makes some of this cheaper, since the relations and the pointing from chapter 3 already give the agent and the person something shared to refer to, and a lot of questions don't need asking at all. In [GATE](https://arxiv.org/abs/2310.11589), people found answering a model's questions took less effort than writing a prompt, and the questions brought up stuff they hadn't thought of, which is kinda exactly what someone who's never heard of a grace window needs.

## Interaction maps

All the taste stuff sits on top of placement though, a jump tuned like Celeste's is no use if the platforms it's tuned for are in the wrong place, and in a real level the wrong place isn't only about geometry. The relations say where things are, but most of what made the Hollow Knight room in chapter 2 hard is about what affects what: the gate that locks while a boss fight is on, the enemies that start chasing you once you're in range, the breakable wall with a secret behind it. None of that is spatial, and a lot of it isn't even near the thing it affects. The idea is a second map next to the relations, one for every way an object can change another.

Rather than one big graph, it's a stack of layers over the same objects: where things are (the relations from chapter 3), what can push, carry or knock over what, what triggers what, and where the player can actually get to with the real controller. The layers get read together, since an edge in one is often what fires an edge in another. A Tears of the Kingdom build is a small one of these already: the steering stick switches on the fans glued to it, the fans push the raft, and the raft only holds together where the parts are actually stuck.

Most of it is cold. Which signals are wired up, which rooms connect, what the static geometry is, all of that only changes when someone adds an object or rewires a script, so it gets cached and summarised the same way the far-off rooms are in chapter 3. The hot part is live state (a door's open, a guard's on alert, 3 seconds left on a timer, the boss is mid-fight) plus whatever's around the current edit, and that gets read in full. A good chunk of the cold part doesn't need a model to work out either. Godot scene files already list signal connections as `[connection signal=... from=... to=...]` lines, Unity saves UnityEvents into the scene, and which trigger volumes cover what falls straight out of the voxel map.

What's different from the render distance in chapter 3 is how the heat spreads. It follows the edges instead of the distance, so an edit heats up whatever it's wired to, however far away that is, and the thing sitting right next to it stays cold if nothing connects them. In a real level the stuff an edit breaks usually isn't anywhere near it.

### A sequence break

Say it's a small metroidvania. The double jump sits behind a boss, the upper caves are meant to need the double jump, and an NPC back in town hands you something once the boss's flag is set. A designer nudges one platform in the lower caves half a tile closer to the wall, because the jump there felt fiddly in playtesting, which is a completely reasonable change.

Except the gap from that platform to the ledge of the upper caves is now makeable with a single jump. So the upper caves are reachable without the double jump, which means you can go around the boss, the boss is skippable, the flag never gets set, and the NPC is waiting on a fight that might never happen. Speedrunners would call that a feature (and in some games it kinda is), but it should be something a designer decides on purpose, not something a half-tile nudge does by accident. Hollow Knight has a well-known one in Mantis Village: cast a spell in mid-air and it stalls your fall and knocks you back, which is just enough to land on a ledge you're not meant to reach yet (the person in the clip says it gets you the Mantis Claw before the Mothwing Cloak).

**[FIGURE hk-skip: Hollow Knight's Mantis Village fireball skip: two spells cast in mid-air carry the knight onto a ledge it isn't meant to reach yet]**

Every check from chapter 4 passes here, since every jump is still makeable. The problem lives in the player layer, where what's reachable depends on what you're carrying, so the map keeps a reachable set for each set of abilities, with and without the double jump, and the nudge changes the first one. That heats up everything tagged as needing the double jump, and from there the logic layer's boss → flag → NPC chain. The check that fails is "nothing tagged double jump is reachable without it", and it comes back with the exact route. It's the whole-route rule the platformer in chapter 4 was missing, just across a whole map.

**[FIGURE seq-break: the same metroidvania room before and after a platform is nudged half a tile: before, the jump to the upper caves falls short; after, a single jump makes it and the player walks past the part that was meant to need the double jump]**

### Lighting a stealth level

The second one's a stealth level. There's a route through a long corridor along a strip of shadow, and a guard at the far end who only spots you if you're lit (Thief and Splinter Cell both put a light meter on screen for exactly this). An artist goes through and adds a torch to the corridor because it's too dark to read on screen, which is also a completely reasonable change.

The torch's light wipes out the shadow strip, so the guard's sight cone now covers the route, so the guard goes from patrolling to suspicious to alert, and alert is wired to the guard room and the vault, so reinforcements show up two rooms away and the stealth route through the whole level is gone. The change was an art note nowhere near the gameplay, and the screenshot of that corridor looks better than it did before, which was the whole point of the edit.

Nobody really owns the edge between the lighting and the guards either, since lighting usually belongs to art and the guards to design. On the map it's just an edge: the light layer says which cells are lit, the guard's perception reads that, and the alarm wiring carries the alert to the next rooms. Whether a cell is lit is something the engine can answer exactly, so the check can ask whether there's still a route from the entrance to the vault where no guard's state machine leaves patrol, which is the kind of thing a model squinting at a screenshot won't tell you.

**[FIGURE stealth-light: an isometric stealth level where a torch added for readability wipes out the shadow route, the guard's sight cone covers it, the guard's state machine goes to alert, and the alarm reaches the next two rooms]**

### Breath of the Wild's chemistry

In the first two somebody wired the edges, the guard to the alarm and the boss to the flag. Breath of the Wild does a lot of it with rules instead. Nintendo calls it the chemistry engine: fire burns grass and wood, burning grass makes an updraft you can glide on, metal draws lightning, and none of that is scripted for any particular patch of grass. It falls out of rules over elements and materials, applied to whatever happens to be where. In [Nintendo's GDC 2017 talk](https://www.youtube.com/watch?v=QyMsF31NdNc), Takuhiro Dohta put it as a physics engine being a "rule-based movement calculator" and theirs a "rule-based state calculator". It runs on three rules: elements (fire, water and ice, plus wind and electricity in their version) can change the state of materials like trees, rocks and weapons, elements can change each other's states, and "materials can't change another material's state".

That's the third kind of edge the map needs, ones nobody wired that get derived from rules and positions. Say a designer adds some tall grass near a wooden bridge so the area looks less bare. Now there's an unbroken run of flammable cells from an enemy camp's campfire to the bridge, so a fire arrow at the camp can burn the bridge out and cut off the only way to a shrine. No script mentions the bridge or the camp, and you only find that edge by asking, for every fire source, which flammable stuff it connects to, which is a spatial question the voxel map from chapter 3 already answers once its cells carry a material.

**[FIGURE botw-chemistry: Breath of the Wild's chemistry in Nintendo's own GDC demo: a torch sets grass and a crate burning, then rain puts it out, with no script tying any of it together]**

### State machines

A lot of the logic layer is state machines though (the guard patrolling, suspicious or alert, the boss alive or defeated, the player grounded, jumping or dashing), and that's a part I'm less sure models are good at designing. There isn't much on it for games specifically, but a [McGill study](https://arxiv.org/abs/2604.00275) from earlier this year had GPT-4o and Claude 3.5 Sonnet turn written descriptions into UML state machines. The states mostly came out right (0.90 F1 for Sonnet) and the transitions lagged behind (0.75), with most of the errors being things left out. That's eight textbook-sized examples on older models, so I wouldn't lean on it too hard, but it's what I'd expect: the states are usually spelled out in the description, and the transitions nobody mentions, like getting hit mid-dash or the boss dying while the gate's still closing, are the ones that go missing. A missing transition doesn't throw anything either, the game just does nothing when it hits that case.

It's the kind of thing code can check though. A state machine is a finite table, so every state can be lined up against every event and anything unhandled gets flagged, and on the interaction map you can ask whether a state is reachable at all, or whether two machines are waiting on each other forever (the gate waiting on the boss, the boss waiting on the player to cross the gate). So the model proposes the machines and the map checks them.

### What the map could look like

I haven't built this part, so this is more how I'd lay it out than something I've tested.

The nodes are the scene's objects plus the regions they sit in, and each one carries what the layers need: its material, its tags (needs double jump, flammable, guard) and its state machine if it has one. The edges are typed by layer, and each one keeps where it came from. Wired edges get read straight out of the scene files, like the signal connections and the alarm wiring. Derived edges get computed from rules and positions: which cells a light covers, which flammable cells touch, which ledges a jump can make with which abilities. Proposed edges are the ones the model suggests, and they stay marked as guesses until a check backs them up. That way the agent always knows which edges came from the engine and which came from a model, and only the second kind needs checking before anything leans on it.

Regions are what the cold part gets summarised into, so an area nobody's touching costs a few lines instead of every object in it. Here's the sequence break again on that structure, from the nudge to the check that catches it:

**[FIGURE map-structure: the interaction map's structure: objects and regions as nodes, typed edges marked wired, derived or proposed, cold regions folded into summaries, and the platform nudge heating its way to a failed check that returns the route]**

The checks are just rules over the map. Some get written by the designer, and some get proposed by the model and kept once a designer okays them: nothing tagged double jump is reachable without it, there's a route from the entrance to the vault where no guard leaves patrol, no fire source connects to the only bridge to a shrine, plus the state machine ones from above. They run on the hot part after every edit, which is cheap since that's all that could have changed, and when one fails it comes back with the route or the chain of edges that broke it.

Level designers already draw maps like this by hand. Ron Gilbert's [puzzle dependency charts](https://grumpygamer.com/puzzle_dependency_charts) are basically this for adventure games, and [Dormans](https://pcgworkshop.com/archive/dormans2010adventures.pdf) was generating action-adventure levels from mission graphs of locks and keys back in 2010, so the shape of it isn't new. What's different here is that the engine fills most of it in, and the agent reads it after every edit.

That last part is really the point. In chapter 1 the only way the model found out it broke something was asking for a screenshot and squinting at it. With the map, a half-tile nudge comes back as "the upper caves are reachable without the double jump, here's the route", which is the kind of answer code has always gotten from its tests.

## Many agents, one scene

So far it's been one agent in one scene. A real level gets touched by a lot of hands though, and once agents are good enough to edit one, the obvious next step is several of them at once. That's faster, and each one gets a smaller context to work with. It also brings back every problem studios already have with more than one person in a level, plus a few new ones, and most of them come down to how you split the work.

### Who owns the edge

The obvious split is by role, the way a studio does it: one agent on layout, one on lighting, one wiring up gameplay. The stealth level from the last chapter shows what's wrong with that. Lighting belongs to art and the guards belong to design, so nobody owns the edge between them, and a torch added for readability breaks the route. Split the agents the same way and they inherit the same blind spot. The lighting agent's job is that the corridor reads on screen, and nothing in its tools tells it the guard can now see the player.

The map can patch that, since every edge has an owner on each end and an edit that heats up another agent's layer could be held for that agent's checks. That's review though, and it means the edges between roles are everywhere, because every room has lighting and gameplay in it. So I don't think role is the right cut.

### Split by feature instead

What I had in mind is closer to how a team splits a big change into pull requests. A stronger model, or just a more expensive run, looks at the whole change first, say "add a stealth wing with a vault, a guard room and a back way in", and breaks it into features that don't touch each other: the vault, the guard patrol and its alarm, the back route. Each feature goes to one agent that does all of it, layout, lighting and logic, so the torch and the guard who sees by it end up with the same owner. Then another agent stitches the features together.

I'm not 100% sure about this one, mostly because "features that don't touch each other" is doing a lot of work. Two features that look separate in a plan (the back route and the guard room) can still share an edge on the map, a sightline through a doorway or an alarm wire, and that's exactly what a planner working from a description will miss. So I think it has to sit on top of the interaction map. The planner proposes the split and the map checks it: if two features share an edge, they either merge into one or one of them waits for the other. Done that way, the split is basically cutting the map into clusters with as few edges between them as possible, which is an old graph problem, and the planner's job shrinks to naming the clusters and writing a brief for each.

There's a chicken-and-egg bit for a new level, since there's no map until something's built. I'd have the planner sketch one first, all proposed edges like in chapter 6, split on that, and re-check the split as the real edges come in.

### Stitching

The stitching agent then only has to deal with the edges between features, which should be the few the split couldn't avoid. Everything inside a feature was already checked by the agent that built it, so the stitcher's checks are the level-wide ones: is the vault still reachable, does the alarm reach both rooms, does any route skip the guard. When one fails, the map says which feature's edge broke it, and it goes back to that feature's agent with the route instead of the stitcher patching it blind.

### This post had one

I ran into a small version of it making the stealth figure for this post. I had one agent do the level layout as a grey blockout with named paths and markers (the player's route, the guard's patrol, where the torch goes) and a second one do the look: materials, lighting, rendering. The handoff was a short note on what the second agent wasn't allowed to change. The layout only worked with the moonlight coming from one direction though, and that was a lighting setting, so it belonged to the second agent. With its default the shadow strip shrank to about 1.6 m and the stealth route stopped working, so the note had to spell it out. That's the torch problem again, between two agents, in a figure about the torch problem. It was also a split by role, layout and look, so it hit exactly the edge you'd expect.

Another agent working on a different figure added an import for a file it hadn't written yet, and the whole post went down while I had it open. Nothing was wrong with what it was building, it just landed half an edit in a workspace someone else was using.

### Running at the same time

No split is perfect, so some edits will still land in the same place at the same time. Scene files are already bad at having more than one person in them. A Unity scene is one big YAML file, which is why Unity ships a [merge tool](https://docs.unity3d.com/Manual/SmartMerge.html) just for scenes and prefabs, and a lot of teams lock scene files instead. Unreal went the other way with [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine), where every actor gets its own file, so people can work in the same map as long as they aren't touching the same actor.

Agents make it worse, since you'd want several running at once and they don't stop to check who else is in the room. The hot part of the interaction map is a decent answer to who's affected though. If two edits heat up parts of the map that don't overlap, they can run side by side. If they overlap, the second one waits and then re-checks against the first. That's finer than locking a file, and it still catches the edit that breaks something two rooms away, which a file lock wouldn't.

### One source of truth

The nastier failure is two agents undoing each other. The layout agent moves a lamp off a table so the route past it is clear, the set-dressing agent puts it back because the table looks bare, and both are right by their own checks, so nothing stops them going back and forth forever. So every edit should go through the map with who made it and which relation it was protecting. Then the set-dressing agent sees "moved to keep the route clear" and has to find another way to dress the table, or hand it to whoever owns the level-wide checks, a designer or a lead agent, to decide.

Edits should also land whole or not at all, which is the half-written import from above. The abstract actions from chapter 3 are already the right unit for that: an edit is one action plus the checks it triggers, and it either passes and lands or it doesn't land.

### What the human sees

The relations help on the human side too. Nobody reviews a diff of forty changed transform numbers, but the same edit as relations reads like "the lamp is no longer on the table, the sofa now faces the window", which a designer can actually look over before it goes in. With several agents it's worth grouping that by agent and flagging every edit that crossed into someone else's layer, since those are the ones that break things two rooms away.

None of this is built, apart from the bit that happened by accident while making this post, and it gets harder as the level gets bigger, which is where the next chapter picks up.

## It runs, but does it scale?

All of that has to hold up as levels get bigger though, and in more than one engine. Bigger is a few different problems really: more engines, more objects in a scene, more checks, and a whole game instead of one level. The runtime layer and the checks got real work back then. The rest is how I'd go about it, and I haven't run any of it.

### More than one engine

There's a thin runtime layer under the abstract actions. `attach(roof, walls.top)` doesn't know which engine it's running in, the layer maps it onto Unity, Godot or Unreal. The idea was to cover all three with modules for the trivial tasks, and for anything more granular the model would still write engine-specific code. Which also means the abstraction I picked for the model's sake is what made the thing portable too, at least for the common operations.

**[FIGURE adapters: one attach call fanning out to Unity, Godot and Unreal]**

### More objects

The relations from chapter 3 are where it gets expensive, since the pairs grow with the square of the object count and most of them are two things on opposite ends of the map that will never matter to each other. Keeping only each object's nearest neighbours is the difference below.

**[FIGURE scaling: relations to compute as a scene grows: every pair against nearest neighbours only]**

Per edit, the work should track the size of the change, not the size of the level. The local re-check from chapter 3 already works like that for the spatial checks, since only the cells near a change get looked at again. The interaction map's heat would do the same for the logic, where an edit only pulls in what it's wired to.

### Checks that don't need a model

A lot of the cost savings came from moving checks out of models. Left to itself an agent checks its work by reading nodes back or taking a screenshot and looking at it, and that's tokens every time. A deterministic function doing the same check is basically free and gives the same answer on every run. The spatial checks are all like that, overlap, support and which way the sofa faces are a few lines each against the engine's colliders, and the 18% trigger in chapter 4 got measured the same way. Generated C# went through [Roslyn](https://github.com/dotnet/roslyn), the .NET compiler platform, before it got anywhere near Unity. I started out using it for compile checks and later added analyzer rules and API-misuse checks, all without keeping a Unity instance running for them. The reference classes should cut cost in a similar way, since a model adapting a known design probably needs fewer attempts than one starting from nothing, though I didn't measure that one.

**[FIGURE check-costs: where each check runs: model calls against deterministic checks, and what each costs]**

The catch is that a deterministic check still needs the engine to answer it, and engines aren't cheap to start. Godot runs headless and comes up in a few seconds, while Unity in batch mode on a real project takes a lot longer, which is part of why the C# checks went through Roslyn without a Unity instance at all. For everything that does need the engine, I'd keep one warm process per agent and snapshot the scene before each trial edit. That way a failed attempt rolls back in memory instead of reloading the level from disk.

### A whole game

A real game is a lot of levels, and an open world is one giant level that never fits in memory at once. Engines already deal with that for loading: Unreal's [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) cuts the world into a grid of cells that stream in by distance, and Unity games load scenes additively. I'd have the agent's view follow those same chunks. The chunk being edited is hot and read in full, its neighbours get a summary, and everything else is a line each. It's the render distance from chapter 3 again, just over chunks instead of objects.

The interaction map is what makes that safe, since a lot of what matters crosses chunks. A key picked up in one level opens a door in another, and a flag set by a boss decides what an NPC says three levels later. Those edges live on the cold summaries (this level sets `boss_done`, that one reads it). So a check like "every door has a key you can reach before it" can run across the whole game without loading any of it.

### What it costs at that size

Chapter 4's cost per accepted placement is still the number that matters, just summed over thousands of edits instead of a handful. The context per edit should stay roughly flat as the level grows, since the model only ever reads the hot part. But the number of edits grows with the level, and so does the share of edits that touch something with a lot hanging off it. So the cost of a whole level comes down to how many attempts each edit takes, which is the 65% to 98% again, and how much of the map each edit heats up, which I haven't measured and is the first thing I'd want a number for.

Everything I actually ran is still levels you could knock out in an afternoon though, and the interaction map from chapter 6 is still a sketch. How far agents can get on their own with something indie-studio sized, or AAA, is its own question, and that's the next post, _How far can agents take a game?_, which is coming soon.

## Open problems

### The other 2%

My guess is that most of the last 2% comes down to how objects interact once something moves: things that are placed fine but clip as soon as something pushes them, stacks that look stable and fall, a door that swings into a shelf. An agent can press play and watch for some of this, but it has to know what to poke at, and it's paying for a run every time it does.

Part of that is cheap to fix, since the physics engine already knows when colliders overlap and leaning on it more for clipping is mostly a matter of asking it. A collider that doesn't match its mesh is the same kind of cheap, you just compare the two shapes in code (that's how the 18% in chapter 4 got measured).

The rest goes back to the scene being at rest. The relations describe a level well before anything moves, and once things do move the engine can simulate it exactly, stepping the physics headless and reporting what happened. The checker in chapter 4 already does this for jumps, it tries every one with the player's real controller. So the next step I'd take is leaning on simulation more as a check, giving stacks a few seconds of physics and actually swinging the doors, before reaching for a learned model of the same physics.

A world model could still be useful for screening though. When there are too many candidate placements to simulate each one, a learned model could get rid of the obviously bad ones first and the engine checks whatever's left.

**[FIGURE world-model: the engine answers after you pick a setup; a world model predicts before you pick]**

VLAs are the other candidate, for tasks that need a look, act, look again loop. An agent with screenshots already does a slow version of that, and every look costs it a full image and a model turn. VLAs are built for exactly that loop, but they're trained mostly on robot demonstrations, so pointing one at editor actions would be a research project of its own. Either way it's something I'd A/B test against a frontier model on its own, which might just be good enough.

### Generating the pieces

The place I'd actually use a learned model right now is making the stuff that gets placed. Meshy and Tripo both publish research: [Meshy T2](https://arxiv.org/abs/2607.28675) turns an image into a mesh in a median of 6 seconds with a requested vertex budget, and Tripo's [OmniPart](https://arxiv.org/abs/2507.06165) generates an object as separate, editable parts. Plugging one in is mostly a matter of the agent asking for an asset instead of picking one out of a pack.

A generated mesh comes in with whatever pivot, scale and forward axis the generator gave it, and no collider or sockets, which is the pivot problem from chapter 2 again, except now every asset is new. So it needs a deterministic pass before it goes anywhere: put the pivot at the base, scale it to what the solver asked for, build a collider (a convex decomposition like [CoACD](https://github.com/SarahWeiii/CoACD) does that), work out its sockets, and then send it through the same checks as everything else.

Most of what gets called a world model right now outputs video. [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) and Microsoft's [Muse](https://www.nature.com/articles/s41586-025-08600-3) generate frames, not objects you can open in an editor. World Labs' [Marble](https://docs.worldlabs.ai/marble/export/mesh) gets closest, since it exports a simplified collider mesh for physics and a textured mesh, though its own docs say to expect holes and floaters in the mesh. Once world models get more coherent though, I think a decent middle ground is having one generate a video tour of a scene from every angle, MTV Cribs style, and passing that to a model in between that does the mesh generation and whatever else the engine needs. Marble's export is a rough version of that already.

### JIT steering

The piece I didn't get to finish was steering the model while it works. It mostly comes down to setting checkpoints in the agent loop and passing new instructions into it while it's still running, instead of waiting for it to finish and correcting it after. A long edit can go wrong halfway through, and the engine usually has that information sitting there way before the model goes looking for it. If a crate it just placed is floating or clipping into a wall, that's in the relations the moment it lands, and a checkpoint can hand it straight back before the model builds the next five things on top of it.

### Reading the scene directly

The relation view is there because an off-the-shelf model doesn't get much out of raw coordinates, and having it dig the meaning out of the engine on every edit is expensive. The other route is to train a model that reads scene state directly. The idea was to pack scene state into compact bit sequences: a first block of bits for state (state vectors, flags and so on), then chunks of a few bits each that encode the numbers for particular states. That converts to JSON and back deterministically, so the engine side barely has to do anything, and a Qwen model would get fine-tuned to read the bits instead of the JSON. I never got as far as the fine-tune though, so this is all still an idea.

There's precedent for this. [SpatialLM](https://arxiv.org/abs/2506.07491) reads point clouds through an encoder and outputs structured layouts, and [GraphToken](https://arxiv.org/abs/2402.05862) trains graph encodings that a language model learns to read. Pasting a list of numbers into a prompt doesn't train that connection, which is the part the fine-tune would do.

Whether it actually saves anything depends on tokenization though. Qwen's tokenizer splits numbers into single digits, so a 32-bit float written out as 0s and 1s costs exactly 32 tokens, where "3.14159" costs 7. For a small scene (10 objects, each with a position, a rotation and a velocity, so 100 floats) that's 811 tokens as JSON, 704 as plain numbers and about 3,300 as bits, so written out as text the bits cost about 4 times more than the JSON. So the chunks would have to go in as their own tokens, one per chunk instead of one per bit, and a chunk of a few bits is a lot smaller than a full float to begin with.

**[FIGURE token-count: tokens for the same scene state as JSON, as digits and as bits, counted with the Qwen tokenizer]**

With this kind of mapping recorded for something like 500 playthrough sessions, a couple of hundred hours of play, you could also train Qwen to predict the next state the same way it predicts the next token, where each step is one of these bit sequences. That's a world model that outputs engine state instead of video, and since the bits decode straight to JSON, whatever it predicts can go into the engine and get checked like anything else. The closest thing I know of is [Wang et al.](https://arxiv.org/abs/2406.06485), who had LLMs predict the next state of text games written out as JSON, and GPT-4 topped out at 59.9% on transitions where something actually changed (with no training for it though). I haven't tried any of this, but I wanted to put it down somewhere.

Most of what the model was bad at here didn't really need to be its job. It never has to hold the scene in its head or do the sums, since the engine hands it the scene as relations and the solver keeps the numbers, so spatial comprehension mostly ends up being about what you give the model to read. Anything else with an exact answer can come out of the engine too (sizes, whether a jump's makeable), generators and critics can throw out proposals, and the model only really has to do the bit it's good at, which is working out what the person wants. That part still needs an actual person on the other end though, otherwise you're back to slop. There's a lot in here I didn't get to finish (interaction maps, JIT steering, the specialist models, the bits), so take the second half as a list of stuff I'd try next :)

~ A.
