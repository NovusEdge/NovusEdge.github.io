# Portfolio index: list and reading pane

Replaces the bottom half of `/portfolio` (the kind board and its hover strip in `src/routes/portfolio/kind-index.tsx`). The shelf above it does not change.

Mockups: `docs/superpowers/mockups/portfolio-index/index.html` (nine options, E chosen) and `pane.html` (E with live shader plates).

## Why

The board gives each of eight kinds a 125px column at 1240px, so names are cut ("Engr…", "Postlu…"). Each project carries one kind, which forced serum into "toys" or a column of one. A row shows a name and a year, and the description appears only on hover in a strip under the whole board. The 13 chaos-era rows form the tallest column.

## What the reader sees

At 1188px and wider, two columns. That is the width where the shelf stops stacking, and it leaves the pane wider than the covers' 600px two-column breakpoint; at 1024px the pane would be about 580px and every card would fall to its phone layout.

- **List (about 320px).** One row per project: name, shelf swatch (only for the eight on the shelf), year. No status mark and no legend, because the headings already say the status. Rows are grouped by `phase` under five headings in this order: Building now, Shipped, On ice, Contributions, Earlier work. Earlier work is a closed `<details>` that carries the existing note about the security work. The list scrolls with the page.
- **Reading pane (the rest).** Pinned beside the list (`position: sticky`) and shows one project in full.

The pane has two forms:

1. **Designed card.** A project with an entry in `COVERS` shows that cover (head, blurb, scene, links), exactly as the shelf renders it. Ten projects: the eight on the shelf, plus sundial and glowup, whose covers come back from git as pane-only cards.
2. **Shader plate.** The other 31 projects use one template. A serum shader runs live across the top 300px, recoloured for the project, with status, year, language, title and kanji set over its lower edge. Under it: description, the `body` text from `projects.ts` as one plain paragraph (nothing renders `body` today; any markdown in a body, such as the link in serum's, is rewritten to plain text), tags, tech chips with brand icons, and an open link.

Above the list: the heading with the project count, the search field, and one chip per tag.

### Interaction

- Hovering a row for 90ms selects it and the pane changes. Clicking a row opens the project, as today. On a device that cannot hover (`hover: none`), the first tap selects the row and the second opens it.
- Keyboard: the list is one tab stop with a roving `tabindex`. Up and Down move the selection, Enter opens the project, and the pane follows the list in DOM order, so Tab from the selected row lands on that project's links in the pane. Tabbing row by row would replace the pane before its links could be reached.
- Links inside the pane are real links. The pane is beside the list, so the pointer reaches it without crossing other rows.
- One tag chip can be active at a time. Search and the active chip both hide rows that miss (the board dimmed them; a single list is shorter when they are removed). A heading with no rows left is hidden. A search or chip that matches earlier work opens that group.
- When the selected row is filtered out, the selection moves to the first visible row. When nothing matches, the pane keeps its last project and the no-match line shows above the list.
- On first render the pane shows the first row of Building now.

### Pane size and position

- `position: sticky; top: 80px; align-self: start`, which clears the fixed header.
- `max-height: calc(100dvh - 104px)` with its own vertical scroll, since about half the plate layouts are taller than a 700px viewport. The plate is `clamp(180px, 30vh, 300px)` tall.
- A designed card gets a stated height in the pane, because `.pf-cover` is a size container and takes none from its content.

### Below 1188px

The pane is not mounted at all (decided after hydration from the media query, and hidden by CSS before that), so no second scene or shader runs behind the list. A row opens on first tap and follows its link on the second, as today. The opened row shows the same content the pane would: the designed card in its one-column layout, or the plate template with a 160px plate. Only the open row mounts a scene or a shader.

### Motion and fallbacks

- One shader runs at a time. It stops when the pane is off screen and under reduced motion (which shows the still). The still stays visible until the device, the shader file and the pipeline are all ready, and a selection that changes while one of those is pending never ends on the earlier shader.
- A designed card's scene plays only while its project is selected and the pane is on screen. The shelf's own copy runs on the shelf's existing rules.
- Without WebGPU, a plate shows the shader's still image from serum. Stills are in serum's default colours, so they will not match the project accent. Accepted for now.
- `frame.pointer` follows the pointer while it is over the pane and rests at the centre otherwise.

## Data

`projects.ts`: `kind` is removed and `tags: Tag[]` is added, where `Tag` is a closed union so a typo fails to compile: `agents`, `memory`, `research`, `claude code`, `systems`, `security`, `graphics`, `models`, `library`, `toys`. There is no `contrib` tag: it would list exactly the Contributions group. In the table below, read `contrib` as dropped.

`src/routes/portfolio/plates.ts`: a record from slug to `{ shader, accent, colors, settings }`. `colors` maps the shader's own colour parameter names to hex values and the optional `settings` maps its other parameters to numbers; parameters left out keep serum's defaults.

Shader files live in `public/assets/portfolio/plates/`: `<shader>.json` (serum's `runtime.json`: the complete WGSL, the parameter layout and default values, about 12 kB each) and `<shader>.webp` (its still). `scripts/sync-plates.mjs <path to serum site/data>` copies the files for every shader named in `plates.ts` and converts the stills. Serum's `site/data` comes from its CI render, so the script takes a path and does not build anything.

`COVERS` keeps every designed card. A new `SHELF` list of eight slugs sets what the shelf shows and in what order; `flagships` derives from `SHELF`.

### Pairings and tags (draft, please correct)

| Project | Pane | Tags |
|---|---|---|
| Atelier | card | agents, research |
| folo | card | agents |
| sundial | card (restored) | agents, research |
| docket | card | agents, claude code |
| Engrammic | card | agents, memory |
| Veil | card | agents, memory |
| Postluminal | card | models, graphics |
| serum | card | graphics, library |
| flocc | card | claude code, agents |
| glowup | card (restored) | claude code, toys |
| Palpatine | dither_orb | claude code, toys |
| stoat | ascii_field | systems |
| Primitives | dither_landscape | agents, library |
| ØCLOAK | mesh_gradient | systems, security |
| money-mesh | dither_orb | agents |
| midwire | dither_wave | agents |
| Curt | ascii_field | claude code |
| a2a-mod | dither_wave | claude code, agents |
| polished-artifacts | grain_gradient | claude code |
| software-architecture | ascii_field | claude code |
| goob | dither_orb | toys |
| drygate | dither_wave | claude code |
| claude-pick | ascii_field | claude code, toys |
| screenjack | dither_orb | security, toys |
| hirejack | bayer_gradient | security |
| prepender | dither_wave | security |
| glowworm | dither_orb | security |
| remy | dither_landscape | security |
| puffgo | grain_gradient | security |
| gfb | bayer_gradient | security |
| loxoten | dither_wave | security |
| Malware Dev Guide | mesh_gradient | security |
| buraq | dither_landscape | security |
| gohack | ascii_field | security |
| go-ps | ascii_field | security, systems |
| keylogger | ascii_field | security |
| THM Writeups | ascii_field | security |
| DeepSpeed | mesh_gradient | contrib, models |
| Tapestry | grain_gradient | contrib, models |
| LightGBM | grain_gradient | contrib, models |
| ROSIN | dither_landscape | contrib, systems |

Plates share seven shaders (ascii, gradient, dither and grain) and differ by colour and settings. Both are chosen during the build and reviewed in the browser.

## Code

| File | Change |
|---|---|
| `kind-index.tsx` | Deleted. |
| `project-index.tsx` | New. Heading, search, tag chips, grouped list, selection state, row expansion below 1188px. Renders `ReadingPane`. |
| `reading-pane.tsx` | New. `PaneContent({ project, playing })` picks the designed card or the plate template. Used by the desktop pane and by an opened row. |
| `shader-plate.tsx` | New. Canvas, fetch of the shader file, still fallback, visibility and reduced-motion handling. |
| `src/lib/serum-host.ts` | New. WebGPU glue: one device for the page, a pipeline per shader (cached), `packParams(layout, values, size)`, `draw(frame)`. Ported from serum's `site/src/host.ts` and `uniforms.ts`. No new dependency. |
| `shelf.tsx` | The inside of `Leaf` (`.pf-page` and its children) moves to an exported `CoverPage`, which the pane also renders. Shelf reads `SHELF`. |
| `shelf-covers.tsx` | Sundial and glowup scenes restored from git, with `clawd.json` and their imports. `SHELF` added. |
| `shelf.css` | Everything a cover takes from `.pf-leaf` moves to `[data-cover='x']`, set on both the leaf and the pane's card wrapper: the per-cover variables, the per-slug descendant rules (kept in their current order), background, ink, font, `overflow: hidden` (folo's phone relies on the clipping), and the reduced-motion rules that target `.pf-leaf *`. The pane wrapper supplies `--cover-h` and `--free`, which today exist only inside the shelf. The wrapper is keyed by slug in React, because the fitted headline and the glowup scene both leave inline styles behind; the glowup scene writes to `closest('[data-cover]')`. `growIntoPage` is skipped in the pane. The wrapper is a `cover` size container, so the covers' existing container queries apply. Board and strip rules (`.pf-kinds`, `.pf-kind-*`, `.pf-peek`) are removed; list and pane rules are added. Sundial and glowup rules restored. |
| `projects.ts` | `kind` replaced by `tags`. |
| Locales | `portfolio.kind.*` removed; tag labels and "earlier work" added; sundial and glowup cover strings restored. Run `pnpm i18n:translate`. |

The lazier version is plates only, with no designed cards in the pane. It saves the `CoverPage` extraction and the CSS selector change, and loses the home for retired shelf covers.

## Tests

- Every project resolves to a card or a plate; every plate's shader file exists under `public/`; every key in a plate's `colors` is a `vec3f` field in that shader's layout, and every key in its `settings` is one of the other fields. This catches a renamed shader or a misspelt parameter, which would otherwise show as a black or default-coloured plate.
- `packParams` against one real shader file: a colour override lands at its field's offset, and a `u32` field is written as an integer.
- List filtering: a tag chip and a search term combine, and an empty group is dropped.
- One `/portfolio` case in `src/prerender.test.tsx`: the page prerenders with the list and without a canvas.

Checked in the browser, not in tests: the pane at 1440px and 1188px, each of the ten cards inside the pane, three plates, the still fallback with WebGPU disabled, reduced motion, and a phone-width opened row.

## Not in this change

Detail pages, the shelf's design, recoloured stills, and pictures in the plate template.

## To confirm while planning

WebGPU support by browser, from current documentation, so the fallback's reach is stated correctly.
