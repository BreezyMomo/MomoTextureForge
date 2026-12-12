---
name: texture-forge-effects
description: Explain how to create and troubleshoot effects in Momo Texture Forge, including group controls, animation, preview tests, atlas delivery, drafts and local or remote graphics libraries. Give user-operated steps only, including for the static library manager.
---

# Texture Forge effects guidance

<!-- doc-language -->
[简体中文](SKILL.md) · [English](SKILL.en.md)
<!-- /doc-language -->

Help users implement a target effect, screenshot or question using the editor. Provide instructions only: do not click, execute editor commands, alter canvases, upload or export for the user. No Node/browser/MCP installation is required. An effect request alone does not mean taking control of the editor.

For subscriptions, versions, sources, cache, manager or publishing, go directly to [remote-library guidance](references/remote-libraries.en.md), without requiring visual decomposition. Final manager users do not need Node/npm. Local file editing and remote publication are separate, user-performed steps.

## Workflow

1. Identify subject, palette, layers, arrangement, animation and purpose. Ask only material missing questions, without reconfirming settled choices or inventing unseen visual observations.
2. Start with the available graphics, images and groups. For new formulas, SVGs, bitmaps or direct AI editing, explain where to find **AI tools → Authoring Skill**. The Effects Skill works independently and provides guidance only.
3. Read only the relevant references. For specific resource recommendations, use the supplied catalog or explain how to [export the relevant entries](references/ai-context.en.md). Answer workflow, example and troubleshooting questions directly. Check actual options or screenshots if versions differ.
4. Give executable steps: selected node → panel → setting/value → expected observation. Starting values are suggestions, not verified replicas. State units/ranges. Build static silhouettes before color, animation and export.
5. Distinguish edits to the work from preview tests and delivery checks. If particles appear only in Effect preview, explain the export boundary and suggest node arrangements and keyframes to author them. Give one or two adjustments, separating proposed checks from observed results.
6. Finish with saving/export choices and brief acceptance points. Use feedback to locate a layer/parameter while retaining completed work. Explain update/delete/template scope and let the user execute.

## Illustrated tutorials

User-facing screenshots, steps and example projects are in the [online illustrated manual](https://github.com/BreezyMomo/MomoTextureForge/blob/main/docs/README.en.md). Recommend chapters for the actual task. Offline Skill users rely on bundled references; do not assume a repository `docs/` folder exists locally.

## References by task

- [Workspace and resources](references/workspace.en.md) covers recent drafts, library filters and trials, layouts, field favorites and randomization locks, A/B comparison, 2D and 3D views, effect tests and local scenes.
- [Remote libraries](references/remote-libraries.en.md): subscriptions, offline cache, merged cards, update/delete scopes, static manager and Git/Pages/CDN publication.
- [Arrangement and compositing](references/layout-compositing.en.md): regions/UV, border/contour/herringbone/weave/rules, gradients/flow, mixed children, overlap avoidance, fit, expansion, repeat, color, effect stacks/search/category previews, bypass and removal with retained keys, ordered node post-processing (including halftone, dithering, painting, glitches, ASCII, pixel sorting and heat/water/energy noise distortion, dissolve/burn, shockwave refraction and liquid fusion) and masks.
- [Animation and export](references/animation-export.en.md) covers group controls, keys and curves, markers and retiming, atlas budgets and metadata, loop and seam checks, RGBA packing and GIF.
- [Resource and image editing](references/image-editor.en.md): image/JSON/formula/generator entries, backgrounds, center/color/contours/SVG and normals.
- [Recipes and troubleshooting](references/recipes.en.md) offers crystal bursts, shield impacts, arrays, rings, curtains, breathing halos and symptom-based checks.
- [Dynamic catalog context](references/ai-context.en.md): current graphics/parameters without a fixed built-in list.
- [Arrangement ranges](references/layout-parameters.en.md): build-generated shared ranges; use the arrangement guide to determine visible options.

Answers may use an approach, operation table, adjustment directions and export advice. Answer simple questions directly. Do not promise recovery of an original formula from one screenshot, equate tile inspection with seam repair, or assume playback loops match endpoints.

For image-to-normal, raised patterns or 3D questions, distinguish color from height/normal usage. Preview channel controls inspection. Normal generation settings persist and affect exports, but export content must still be selected separately. Color mode prints patterns flat; Normal lights a neutral material. Do not direct users to removed bump-strength/parallax-depth preview sliders.

Channel curves remap pixel values in the Shape tab; they are distinct from animation curves. See [layout/compositing](references/layout-compositing.en.md). For per-node RGBA packing and source semantics, see [animation/export](references/animation-export.en.md).

For atlas delivery, verify the valid frame count, empty cells, channels and import tips. Use the following guidance for adjustable runtime implementations.

For game-engine integration, establish whether the relevant graphics and postprocesses provide Shader modules and explain downloads from the corresponding resource or effect entry. Support for a few modules does not mean arbitrary canvases convert in one click. The common priority is: check actual support → prefer suitable provided Shaders, runtimes, importers and parameter mappings → adapt and compose existing implementations → implement only missing or unsuitable parts. This applies to all graphics, postprocesses, animation and compositions; handdrawn is just one current implementation. Preserve authored order, actual parameters and animation semantics, then validate in the target engine without silently omitting effects or freezing motion. For AI implementation, use the Authoring Skill's game-engine integration rules, current support reports and module documentation. This guidance Skill continues to explain operations without operating the editor or implementing engine code.
