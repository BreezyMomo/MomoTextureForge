# Momo Texture Forge

<!-- doc-language -->
[简体中文](README.md) · [English](README.en.md)
<!-- /doc-language -->

Create graphics, textures and animated effects in your browser. Compose nodes, adjust parameters, write formulas or generators, and export images, normal maps and frame sequences. Editing and rendering run locally in the browser. You can also build a single offline HTML file.

**[Open online (GitHub Pages)](https://breezymomo.github.io/MomoTextureForge/) · [Illustrated manual](docs/README.en.md) · [Quick start](docs/01-quick-start.en.md) · [FAQ](docs/faq.en.md)**

Official online deployments use Baidu Analytics for basic traffic statistics and completed-export counts by format/channel, with clipboard copies counted separately. Pageview URLs exclude shared canvas data and `sharecode`. The app does not actively report canvas content or enable automatic click collection. Offline builds, local development and deployments on other domains do not load analytics. See [development documentation](docs/development.en.md#official-site-analytics).

Source and documentation: [GitHub primary repository](https://github.com/BreezyMomo/MomoTextureForge) · [Gitee mirror](https://gitee.com/BreezyMomo/MomoTextureForge). Both use the same Git history. If GitHub is difficult to reach, use Gitee to read the documentation or download the repository.

![Editor: summoning circle, node tree and inspector](docs/images/en/workspace.png)

> Callouts: 1 Manage the graphics library; 2 Select a node; 3 Switch texture channel; 4 Edit the selected node.

## Try an impact effect

1. Choose **All** in the sidebar library, clear category and use filters, then search for **Crystal shards**. Open a copy of **Frost nova · Crystal shards**. Return to your previous canvas through **File → Recent drafts**.
2. Choose **Layout → VFX workspace**, set the ruler to **Frames**, expand **Timing** and click **Impact** to jump to frame 12. In 2D, click **Set A**, select the flying crystal group and change its count from 13 to 20 under **Transform / Layout** and switch between A and B. [See the workspace](docs/11-workspace-layout.en.md)
3. Expand **Atlas check** on the right and click **Generate thumbnail grid**. Inspect the spread and fade one cell at a time. At 30 FPS over 1.6 seconds, including the endpoint gives 49 frames in a 7 × 7 grid. [Test overlap and particles](docs/07-normal-and-material.en.md#6-effect-tests) · [Export the atlas and metadata](docs/08-export.en.md)

## What you can create

- **Graphics and textures:** 307 built-in shapes, patterns, noise and vector resources, plus your own images and SVG files.
- **Custom resources:** write GLSL formulas or multipass generator JSON, expose parameters, colors and opacity, and validate the live preview.
- **Animated effects:** fire, smoke, lightning, sparks, water, caustics and volumetric effects, with built-in time motion and parameter keyframes.
- **Ribbon textures:** folded strands, refractive membranes and particle strands, with trail style presets, evolving shapes and horizontal seamless tiling.
- **Compositions:** groups, regions and UVs; grid, radial, scatter, border, contour, herringbone, weave and rule-based arrangements; gradients, flow fields, blending, masks and node postprocessing with searchable effects, Before/After comparisons and drag ordering.
- **Batch editing:** multi-selection retains Shape (including coloring), Transform / Layout, Animation and Composite tabs for shared settings. Matching shapes also share shape-specific parameters. Alignment and even distribution are available.
- **Material inspection:** Color, Height and Normal channels; 2D textures or lit sphere, plane and cube previews.
- **Effect inspection** covers individual sprites, overlap, particles, trails and dissolve. Compare alpha and additive blending on a local scene and simulate HDR and bloom.
- **Custom workspaces:** dock, split, merge tabs and float panels inside the page. Layouts are remembered automatically and can be saved by name.
- **Common controls and appearance:** collapse, reorder and pin parameter modules to one or all nodes; move curve windows and customize themes, accents, style and density.
- **Delivery and reuse:** PNG, GIF animations, EXR, frame ZIPs, atlases, PSD, SVG contours, editable projects, resource backups and remote libraries.
- **Shader delivery:** [Shader categories and Unity export](docs/14-shader-reference.en.md) separates graphic generation from image postprocessing, offering realtime Shaders for adapted graphics and unified handdrawn postprocess packages with actual parameters, sources, input and comparison images for Skill-assisted integration.

| Edit an effect generator | Inspect normals and lighting |
| --- | --- |
| ![Generator parameters and time preview](docs/images/en/generator-parameters.png) | ![Normal-map lighting in the material preview](docs/images/en/material-preview.png) |

## First use

1. Select **Manage** in the sidebar **Graphics library** panel, search for a resource and choose **Add directly to canvas**.
2. The library closes and selects the new node. The same resources appear in the sidebar library; use **+ Add** directly without a separate add-to-list step.
3. Edit the selected node's shape, color, transform/layout, animation and compositing in the inspector.
4. **File → Save project** preserves editable content. **Export…** creates delivery files.

The sidebar and manager share one library. Canvas nodes are independent instances; saving library changes leaves existing instances unchanged.

**Examples** groups 57 editable effects and studies by category. Choose **Edit on canvas** to inspect their layers; animated examples include playback and export settings:

- Abilities and light: starcore, slash trails, hits, shock rings, vortices, lightning, frost nova, fire explosions, shields, arrays, flowing rings and curtains. See [Ability, ring and curtain presets](docs/13-effect-presets.en.md).
- Composition and arrangement: summoning circles, petals/stars, honeycombs, handdrawn styles, border lights, contour dots, herringbone/basket weave, flow fields, connected tiles and boundary handling.
- Backgrounds and materials: tileable grids, diamond bricks, hatching and dots, plus acid splashes and celebration ribbons.

Node postprocessing uses a **current stack plus a searchable category picker**. Compare before/after, reorder, bypass or remove effects while retaining settings and keys. It includes [creative styles](docs/05-canvas-and-compositing.en.md#creative-style-effects), [noise distortion](docs/05-canvas-and-compositing.en.md#noise-distortion) and [dissolve, shockwave and liquid fusion](docs/05-canvas-and-compositing.en.md#dissolve-shockwave-and-liquid-fusion). Web effects and Unity export have separate coverage; a playable example does not establish engine support.

To try a ready-made canvas, download the [summoning-circle project](docs/examples/summoning-circle.json) and open it with **File → Open project**. See [Quick start](docs/01-quick-start.en.md) for the walkthrough and more examples.

## Illustrated tutorials

Each chapter includes real interface screenshots with numbered callouts, entry points, steps, things to inspect, and saving/export guidance. **Help → Detailed guide ↗** opens the README in the current documentation language.

| Task | Documentation |
| --- | --- |
| Learn the interface, add a graphic, save a project | [Quick start](docs/01-quick-start.en.md) |
| Search, trial-edit, insert and share resources | [Graphics library and resource management](docs/02-graphics-library.en.md) |
| Upload, remove backgrounds, extract colors, center and convert to SVG | [Images and SVG](docs/03-images-and-svg.en.md) |
| Write formulas, create generators, tune fire and smoke | [Formulas and generators](docs/04-formulas-and-generators.en.md) |
| Select/group, transform, arrange, blend, mask and filter | [Canvas, arrangement and compositing](docs/05-canvas-and-compositing.en.md) |
| Record keys, edit curves, configure local time and loops | [Animation and timeline](docs/06-animation.en.md) |
| Convert images to normals, inspect height and lighting | [Normals and 3D preview](docs/07-normal-and-material.en.md) |
| Deliver PNG, GIF, EXR, frame sequences, atlases, PSD and SVG | [Export and delivery](docs/08-export.en.md) |
| Subscribe, host a no-build GitHub Pages library, maintain and publish | [Remote libraries and manager](docs/09-remote-libraries.en.md) |
| Download Skills, provide a catalog, import AI output | [AI collaboration and help](docs/10-ai-and-help.en.md) |
| Dock, split, float and save your workspace | [Custom panel layouts](docs/11-workspace-layout.en.md) |
| Switch language; configure resource names and parameter aliases | [Language and aliases](docs/12-language-and-aliases.en.md) |
| Retime crystal shards, drag the shield impact point or replace array units | [Ability, ring and curtain presets](docs/13-effect-presets.en.md) |
| Distinguish graphic generation/postprocessing and deliver Unity Shaders | [Shader categories and Unity export](docs/14-shader-reference.en.md) |

More: [Manual contents](docs/README.en.md) · [FAQ](docs/faq.en.md) · [Development and deployment](docs/development.en.md).

## Local development and offline build

Development requires Node.js 22+ and a WebGL2 browser. Desktop Chrome or Edge is recommended.

```sh
npm ci
npm start
```

Open `http://127.0.0.1:8787/`. On Windows you can also run `start.bat`. To choose another port, use `npm start -- --port 8799`.

```sh
npm run build:standalone  # dist/MomoTextureForge.html and an offline ZIP
npm run build:pages       # generates the deployable multi-file site/ directory
```

After a push to `main`, GitHub Actions checks and builds the site, then uploads the complete `site/` directory, including the entry page and `assets/`, as a Pages deployment artifact; no backend is required. Git ignores both `site/` and `dist/`, and build output is not committed back to the repository. Skills, library images and the export Worker load on demand. For offline use, download `dist/MomoTextureForge.html` rather than saving the online entry page alone.

The built offline HTML does not require Node.js. Drafts, preferences and folder permissions are separate for each browser and address. Reopen the same local library folder to read personal resources. Back up projects and library folders or resource ZIPs.

See [development documentation](docs/development.en.md) for tests, Skill regeneration, screenshot capture and GitHub Pages deployment.

## Working with AI

The toolbar's **AI tools** panel presents Skill installation, startup instructions and MCP configuration in order. The Authoring Skill handles creation/live access; the Effects Skill provides operation guidance. Select an agent and Skills, then **Choose directory and install…** to authorize a directory, or download each ZIP. Reinstalling into the same directory updates changed files with backups; reload the Skill in the client afterward. See [Installation and updates](skills/texture-forge-author/references/installation.en.md).

The Authoring Skill also bundles offline project tools. AI can build node trees, groups, masks, arrangement, effects and animation without opening the website, then deliver a native ZIP with all dependencies. Users continue editing through **File → Open project** and can return saved revisions to AI. See the [offline project workflow](skills/texture-forge-author/references/offline-projects.en.md).

First use follows **Install Skill → Ask AI to start MCP → Configure MCP**. AI prepares and verifies the runtime, dependencies and local service before users connect the page and configure the client. Both the webpage and AI connect to the service, including with static websites. Requested reads and atomic edits use version checks and undo, followed by recapture and rendering. See [Connection and tool parameters](skills/texture-forge-author/references/live-editor.en.md) and [Current MCP capabilities](docs/mcp-capabilities.en.md). For recommendations alone, export a catalog under **More tools: export the graphics catalog** without sharing the canvas.

[Workflow](docs/10-ai-and-help.en.md) · [CLI authoring and validation](AI_AUTHORING_CLI.en.md) · [Generator format](skills/texture-forge-author/references/generator-guide.en.md)

## License

Copyright (c) 2026 BreezyMomo and contributors. The application is [GPL-3.0-only](LICENSE): commercial use is allowed; distributing modified versions or builds requires GPL compliance, including Corresponding Source and license notices.

Momo-authored creative output and accompanying original shaders, importers, runtime components and helper scripts that we have authority to license are additionally offered under [MIT](licenses/MIT.txt) for integration into commercial projects. User content remains with its owners; third-party code, models, animations and assets retain their own terms. See [Output licensing](OUTPUT-LICENSE.en.md). The editor, complete offline editor HTML, CLI and MCP server remain GPL programs.

## Technical references and feedback

[Development entry points and checks](docs/development.en.md) · [Shader extension rules](skills/texture-forge-author/references/shader-architecture.en.md) · [Pattern definitions](PATTERN_DEFINITIONS.en.md) · [Local graphics library](LOCAL_GRAPHICS_LIBRARY.en.md) · [Resource-pack format](RESOURCE-PACK.en.md) · [Remote-library implementation](REMOTE_LIBRARIES.en.md)

Use **Help → GitHub repository ↗** for source and issue reports. **Gitee repository ↗** opens the mainland mirror for documentation and downloads. Include reproduction steps, browser version, screenshots and a minimal shareable project when reporting an issue.

Public GLSL libraries retain their attribution and licenses. See [PSD-LICENSES.txt](web/vendor/PSD-LICENSES.txt) for the PSD encoder's notices, and [ROUGH-LICENSES.txt](web/vendor/ROUGH-LICENSES.txt) for Rough.js and its bundled dependencies used by hand-drawn post-processing.

## Join the community

Join the Momo Texture Forge QQ group to discuss texture creation, share your work and give feedback!

**Group number: 1129955789** · **Join-question answer: 制作贴图** (enter this exact Chinese text, meaning “create textures”).

Scan the QR code below with QQ, or search for the group number to request membership.

<img src="docs/images/qq-group.jpg" alt="Momo Texture Forge QQ group QR code, group number 1129955789" width="280">

## Support the project

If Momo Texture Forge saves you time, you are welcome to make a voluntary donation to support continued development and maintenance. Thank you!

**Scan with WeChat to donate:** use WeChat to scan the appreciation code below.

<img src="docs/images/wechat-appreciation.png" alt="Scan with WeChat to support Momo Texture Forge" width="280">

## Referenced websites and projects

The following websites and projects informed the design, research or public algorithms used during development:

| Website / project | Reference |
| --- | --- |
| [EasyCG TexForge](https://easycg-texforge.app.workbuddy.host/) | Early tool design and some basic graphics |
| [NormalMap Online](https://cpetry.github.io/NormalMap-Online/) | Image-to-normal conversion, normal controls and 3D material preview |
| [GameAnimation texture creation](https://gameanimation.info/texture-create/) | Basic graphics and texture-generation tools |
| [Noise Creater · Voronoi Water Noise](https://noisecreater.com/noiseDetail/voronoiWaterNoise) | Research into noise, water, animated textures and frame export |
| [EffectTextureMaker](https://mebiusbox.github.io/contents/EffectTextureMaker/) | Procedural fire, lightning, smoke and animated sequences |
| [pixy.js](https://github.com/mebiusbox/pixy.js) | Source of the animated-caustics core GLSL; MIT attribution and license retained |
| [Ashima WebGL Noise](https://github.com/ashima/webgl-noise) / [Stegu WebGL Noise](https://github.com/stegu/webgl-noise) | Simplex-noise GLSL libraries; attribution and licenses retained |
