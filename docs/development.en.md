# Development, offline builds and static deployment

<!-- doc-language -->
[简体中文](development.md) · [English](development.en.md)
<!-- /doc-language -->

[Manual contents](README.en.md) · [Project home](../README.en.md)

Post-effect specimen art and curated settings live in `web/post-effect-specimens.js`, using an isolated renderer and real `applyPostFx` without registering resources or reading node settings. Lazy 384×240 before/after cards animate only on hover/focus, honor reduced motion and release their context on close. `node tests/post-effect-previews-browser-check.mjs` (add `--built`) covers all 31 pixel differences, motion, comparison dragging, project isolation, preserved settings and narrow layouts. It exports an artwork contact sheet for inspection, without UI screenshots.

## Run locally

Use Node.js 22+ and a desktop WebGL2 browser. At the repository root:

```sh
npm ci
npm start
```

Open `http://127.0.0.1:8787/`. Windows can run `start.bat`. Choose another port with:

```sh
npm start -- --port 8799
```

Browser storage is not automatically shared between online/offline origins, ports or browsers. Use project/resource ZIPs for backup and transfer.

Startup markup/styles in `web/index.html` display before scripts finish downloading. `web/startup.js` drives real loading stages, transition and retry for source and standalone builds. There are no invented percentages or artificial minimum waits. Failures retain details and reload controls without clearing drafts/resources.

## React views and builds

The editor uses React 19 and TypeScript without a third-party component library. `web/editor-react.tsx` owns the root and header; `web/editor-react-panels.tsx` declares the five workspace panels. `web/editor-react-tree.tsx` and `web/editor-react-library.tsx` own the node tree and sidebar library. `web/tree-app.js` retains document commands, undo and rendering, connected to React through view snapshots and command adapters. Parameter forms, curves, the timeline and resource-management dialogs currently retain their specialist editor adapters for subsequent migration.

Stable containers and React Portals keep panels and graphics cards mounted. Workbench can move panels and filters can temporarily detach cards without discarding component state, focus or thumbnail images. Appearance and language continue to use the same Workbench controllers; preferences stay outside project data and undo history.

`npm ci` runs `npm run build:ui` to generate the ignored `web/generated/editor-react.js` for native-module source pages and existing browser-test servers. `npm start` watches and recompiles React sources; run `npm run build:ui` before standalone source-browser scripts. `npm run check:types` checks view types. Offline and Pages builds bundle production React locally without a CDN and retain the MIT licenses for React, React DOM and Scheduler.

## Shared workbench

Layout algorithms, docking interactions, appearance control, interface-language primitives and UI motion come from `@momo/workbench`, maintained in the separate MomoWorkbench repository. TextureForge retains panel registrations, default compositions, UI catalogs, resource-parameter aliases and product styles. `web/appearance.js`, `web/language.js`, `web/message-catalog.js`, `web/editor-motion.js` and the layout modules are compatibility adapters; existing preference storage keys remain unchanged.

The dependency is pinned to the checked-in `vendor/momo-workbench-0.4.1.tgz`. After `npm ci`, a generated release snapshot in `web/vendor/momo-workbench/` lets native-module source pages and static/offline builds use the same version without a sibling checkout or external CDN. Its manifest and file hashes are verified against the installed package. Do not edit generated files: change framework sources, create a new package, then update this repository's archive, lockfile and snapshot.

Run `npm run workbench:sync` to refresh the snapshot and `npm run workbench:check` to verify it. Theme and docking styles import the snapshot; `tools/workbench-styles.mjs` expands these imports during builds, keeping offline HTML independent of external framework files. Artwork data, undo, rendering, Shaders and project formats remain owned by TextureForge.

UI motion uses a dedicated `createMotion({view})` instance owned by the product adapter, which also supplies inspector DOM selectors. Docking reuses the same instance. `web/tree.css` imports shared `motion.css` for control feedback, menu/dialog entrances, disclosure expansion, layout settling and reduced-motion preferences; product-specific tree placeholders and thumbnails bind to shared timing tokens. The controller can cancel animations and scrolling frames and release its preference listener. This presentation layer does not write artwork, undo history or exports, and does not control artwork timelines, Shader animation or playback.

## Code and documentation entry points

| Change | Implementation and maintained source | Rules and usage |
| --- | --- | --- |
| Editor nodes/rendering | `web/tree-app.js`, `web/tree-model.js`, `web/tree-renderer.js` | [Canvas/compositing](05-canvas-and-compositing.en.md), [animation](06-animation.en.md) |
| Builtin graphics/generators | `web/definitions/builtin.json` and referenced definitions | [Graphic definitions](../PATTERN_DEFINITIONS.en.md), [formulas/generators](04-formulas-and-generators.en.md) |
| Postprocessing | `web/post-effect-specs.js`, `web/post-fx.js` and effect modules | [Node postprocessing](05-canvas-and-compositing.en.md#node-post-processing-and-execution-order) |
| Shader adaptation/delivery | `web/shaders/graphics/`, `web/shaders/postprocess/`, `web/shaders/handdrawn/`, `web/engine-shader-contract.js` | [Shader responsibilities](../skills/texture-forge-author/references/shader-architecture.en.md), [export scope](14-shader-reference.en.md) |
| MCP/offline authoring | `editor-mcp.mjs`, `portable-authoring-cli.mjs`, `web/editor-live-authoring.js` | [MCP capabilities](mcp-capabilities.en.md), [CLI](../AI_AUTHORING_CLI.en.md) |
| Appearance/controls | `web/appearance.js`, `web/theme-tokens.css` and component styles | [Interface design rules](ui-design-guidelines.en.md) |
| Skills | Maintain both languages in `skills/texture-forge-author/` and `skills/texture-forge-effects/` | Regenerate downloads; do not edit only `*-runtime.js` or `site/index.html` |
| Tutorials/screenshots | `docs/`, `tools/capture-docs.mjs`, `tools/docs-annotations.mjs`, `tools/docs-callouts.en.json` | Maintain paired languages and isolated demonstration pages |

Separate graphic generation from image processing before extending Shaders and declare input/output contracts. Reuse generic postprocesses and validate web/engine support separately. `build-handdrawn.mjs` embeds the shared handdrawn core and `build-authoring-kit.mjs` includes it in Skills. Light fill, frozen-stroke and dynamic-handdrawn routes are retired. Maintain detailed contracts in the linked rules rather than duplicating them across documents.

## Interface themes

`web/appearance.js` manages browser preferences at `momo-texture-appearance:v1`. Normalized preferences contain `theme`, `style`, `tabs`, `density` and `colors:{action,selection,navigation,control}`. Colors accept six-digit HEX or null for palette defaults. Palettes supply backgrounds/text and readable interaction colors. Preview, cancellation and saving cover every setting without entering projects, undo or resource identity.

`web/theme-tokens.css` defines shared interface colors by background, panel, control, text, border, and status roles. Component styles reference these tokens. Canvas guides, thumbnail backgrounds, user palettes, and artwork retain independent colors. Startup applies preferences before mounting the editor; offline and static builds embed the same styles and logic. Appearance never enters the project model, undo history, resource hashes, or artwork exports.

`appearancePalette` resolves a complete theme and derives readable interaction colors. `--ui-bg` colors workspace areas, `--ui-header` all peer headers, `--ui-panel` content cards, and `--ui-section` section headings. Header-specific foreground and active-tab tokens protect contrast. `data-appearance-theme` records the resolved theme; `data-theme` is only the internal light/dark contrast environment used by functional-state CSS. Previews share the real component rules. See [Interface design rules](ui-design-guidelines.en.md).

Preferences include independent `style` (`standard`, `refined`, `airy`, `minimal`, `soft`, `aurora`, `pulse`, `cinema`, `candy`) and `density` (`compact`, `comfortable`) values. The stable value `standard` always means Standard and retains the standard control rules. Fresh browsers default to the independent `refined` preset with compact density. Root `data-interface-style` and `data-density` attributes drive shared radius and spacing tokens. Minimal styling quiets module borders while retaining input borders, keyboard focus, and docking separators. Density changes use the existing preview resize observer without writing to the canvas model.

`web/editor-surfaces.css` provides shared surfaces for Refined and the four creative styles; `web/creative-skins.css` defines their distinct tabs, corners and panel structures. All rules are scoped by style ID, leaving Standard, Minimal and Soft unchanged; source and standalone versions load it after the other editor styles. Backgrounds, borders, selection and shadows compose semantic variables from `web/theme-tokens.css`, leaving artwork palettes, transparency checkers and canvas guides independent. Visual references are [Linear's layered surfaces](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/linear.app/DESIGN.md) and [Raycast's floating panels](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/raycast/DESIGN.md), adapted to a compact editor without marketing typography or section spacing.

Run `node --test tests/appearance.test.mjs` and `node tests/appearance-browser-check.mjs` to verify theme behavior; add `--built` after a static build to check the distribution. Browser checks cover preview, cancellation, saved restoration, independence from OS appearance, localized controls, narrow headers, unchanged canvas pixels and project storage. Screenshots are in `test-results/appearance/`.

`STYLE_IDS` retains one card selector for all control styles. Neutral reference cards illustrate geometry only; root tab overrides are always explicit. Styles retain their corners, frames, shadows and module structure without selecting palettes or tabs.

`PRESET_THEME_IDS` registers `shuimo`, `xuanhei`, `yuebai`, `qingci`, `qinghua`, `mineral` and `ouhe`; `THEME_IDS` uses the same list. Preferences have a single `theme` ID, with no scheme/mode combination or historical migration. Fresh browsers and invalid IDs default to `xuanhei`. Themes ignore OS appearance changes. Four custom interaction roles remain independent. Theme selection clears their overrides but preserves geometry and density.

Traditional color references guide the palette families, not direct component assignments:

- [Ink Wash Web](https://chinesecoloratlas.com/palettes/ink-wash-web): neutral surfaces and restrained vermilion actions.
- [Song Dynasty Aesthetics](https://chinesecoloratlas.com/palettes/song-dynasty): celadon, pale surfaces and gold accents.
- [Blue-and-White Porcelain](https://chinesecoloratlas.com/palettes/blue-white-porcelain): blue and moon-white contrast.

Actual UI colors are defined in `web/appearance.js` and adjusted for readable text/background pairs. Mineral and Lotus themes use sandstone/green and lotus/lavender/ivory respectively; they do not claim historical color accuracy.

Every theme supplies shared surfaces, interaction roles while artwork backgrounds remain independent and surrounding tools use the workspace color. `web/palette-roles.css` maps these to both the editor and preview. `tests/grouped-palettes-browser-check.mjs` (add `--built` for static output) checks all themes, nine styles and four tab shapes, including area-color fidelity, readable headers, cancel/save and unchanged artwork pixels. `tests/appearance-browser-check.mjs` covers the single selector, independence from OS appearance and custom colors.

`airy` reuses Refined surface and control tokens. Its own selectors replace repeated module frames with transparent borders, separators and filled inputs, preserving existing styles and defaults. `web/editor-icons.js` supplies consistent SVGs for canvas tools, node types, reset/keyframe and module actions. Icon buttons retain semantic names and localized hints; `data-key-state` updates keyframe status without replacing the button. `web/tree.css` aligns value/action columns, with `selection-number-field` for multiple selection; `web/parameter-presentation.js` marks X/Y axes and degree/second units by stable paths without inspecting translated labels; compact node shortcuts and global settings retain their own layout. Run `node tests/editor-polish-browser-check.mjs` (add `--built` for the static version) to verify style switching/storage, 240/300/400px alignment, reset/undo/keyframes and multiple-selection controls.

`tabs` accepts only `classic`, `segmented`, `pill` and `underline`. `data-tab-style` records the explicit shape and `data-tab-override` is always true, using `web/tab-styles.css`. Missing or invalid tab IDs use the selected style’s default shape. Dock/inspector previews share real rules, with browser checks for colors, borders, corners, shadows and spacing.

Editing states use independent semantic variables: `--ui-motion` / `--ui-motion-bg` for animation, `--ui-time*` for time intervals, `--ui-key*` for keyframes and favorites, and `--ui-playhead` for playback position; recording uses the danger colors. They are not derived from the personal accent. Light themes provide darker text and outlines. Functional-state rules in `web/tree.css` take precedence over generic selection, keeping recording red even with `aria-pressed=true`. The appearance preview shares the real animation-badge, interval, keyframe and recording-button classes and rules.

Run `node tests/functional-colors-browser-check.mjs` and, after the static build, `node tests/functional-colors-browser-check.mjs --built` to check functional colors, contrast and real/preview consistency across all complete themes and control styles, with unchanged artwork pixels and undo history.

## Build offline

```sh
npm run build:standalone
```

- `dist/MomoTextureForge.html`: scripts, styles, built-in definitions and export Worker embedded in one HTML file.
- `dist/MomoTextureForge-offline.zip`: distribution archive.
- Using the generated file needs no Node.js. Local editing/export works offline; remote refresh/download requires a network.

Share saved project files separately. Browser storage is not a portable project backup.

## Build a static website

```sh
npm run build:pages
```

This preserves the offline HTML build, then independently generates `site/index.html` and `site/assets/`, retaining `.nojekyll`. Deploy the complete `site/` without a Node server; GitHub Pages repository subpaths are supported. The online entry page cannot run offline by itself; use `dist/MomoTextureForge.html` for that. Both `site/` and `dist/` are generated and ignored by Git, so they are not committed with source changes.

`web/pages.js` handles the hosted entry, retaining `?view=examples`, `?view=validate` and canvas share links. ES modules and styles have content hashes for independent caching. Skill payloads load on installation/download, thumbnails are separate lazy-loaded images, and the export Worker loads when an export starts. Shader implementations are cached separately and remain synchronously available for resource signatures and project dependencies; saved/shared native projects retain their implementations. Source development and the offline single-file workflow remain unchanged.

Build sizes and module dependencies are recorded in `test-results/pages-build.json`. `bootstrapBytes` counts only static entry dependencies, not the full editor startup transfer. `tests/pages-browser-check.mjs` records actual startup requests and verifies deferred loading, repository subpaths, all three views, export and offline Skill/PNG downloads without network requests. Cleanup only removes obsolete files in the generated asset directory.

### Official-site analytics

`build:pages` loads `web/site-analytics.js` from the hosted entry and permits `https://hm.baidu.com` for analytics scripts. Offline HTML/ZIP does not contain it. An HTTPS host/path allowlist selects separate Baidu sites for GitHub Pages (23623715) and WorkBuddy (23623719). Local/other domains, other GitHub projects and validation views do not collect traffic.

One manual pageview is sent per page load using fixed editor/example paths. Query strings, `sharecode` and canvas `#tree` are excluded; referrers are reduced to origin. Automatic PV/click capture is disabled and script requests use `referrerPolicy=origin ` to send only the site origin, excluding paths, query strings and canvas data. Do not use `no-referrer`: Baidu responds with an empty HTTP 200 script, preventing pageview reporting. Only completed file generation followed by download initiation, or a successful clipboard image write, emits an explicit event. Parameter edits, canvas names, filenames and image/node content are not actively reported. Baidu still processes network/browser data and visitor identifiers needed for analytics; do not describe this as no data collection.

`web/export-events.js` emits a local completion signal; only the official-site analytics entry subscribes and calls `_trackEvent`. In Baidu **Reports → Visit analysis → Event tracking/Event analysis**, select category `export`: action `download` means a download was initiated and `clipboard` means a clipboard write succeeded. Labels are fixed `format/channel` pairs such as `png/normal` and `frames/color`. Reports provide event counts and unique event visitors; repeated exports by one visitor increase the count. Formats are `png`, `exr`, `svg`, `psd`, `psd-vector`, `frames`, `atlas`, `atlas-exr`, `batch` and `batch-atlas`; channels reflect the selected export setting: `color`, `height`, `normal` or `rgba`. Vector contours still use transparency; the channel label does not change their extraction algorithm.

A frame ZIP or three-size ZIP counts once. Cancellation, failure, atlas-only previews and project/library ZIP saves are excluded. When clipboard access fails and falls back to a PNG download, only `download` with `png/channel` is recorded. Browsers cannot confirm that users ultimately save files to disk: the metric means completed generation and download initiation. Blocked analytics or unavailable networks can cause undercounting without affecting exports. Labels accept only these enumerations, never user names or shared URLs. Add new formats to the allowlist and regression checks together.

Analytics failures do not block startup. Visit each official site and inspect its Baidu installation check and reports. New script/report data can lag; inserting a script alone does not prove receipt. After changes run `node --test tests/site-analytics.test.mjs` and `node tests/site-analytics-browser-check.mjs` for allowlists, CSP, request origins, bounded event fields and offline isolation. Add `--real-sdk` to use the actual Baidu SDK with all analytics beacons intercepted locally, without sending test traffic/events. Run `node tests/export-analytics-browser-check.mjs` for all ten actual formats, all four channels, clipboard/fallback and cancellation/failure/preview exclusions.

On pushes to `main`, `.github/workflows/pages.yml` runs `npm ci`, `npm test`, `npm run validate:definitions` and `npm run build:pages`, uploads the complete `site/` with `actions/upload-pages-artifact`, then deploys it with `actions/deploy-pages` without committing build output back to the repository. Deployment artifacts are retained for 1 day; stopping Git tracking does not automatically remove build files from existing Git history. Initially select **Settings → Pages → Build and deployment → Source → GitHub Actions**. Manual dispatch is also available. Actions results determine actual deployment status.

See [GitHub's Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) for service conditions. Visitors can access code/assets embedded in a deployed page. Personal libraries/drafts remain in each visitor's browser; remote libraries require separate deployment and CORS.

## Checks and Skill generation

```sh
npm test
npm run validate:definitions
node tools/check-docs.mjs
node build-authoring-kit.mjs
npm run build:pages
node tests/pages-browser-check.mjs
node tests/startup-browser-check.mjs
```

Startup tests cover loading, successful entry, WebGL errors/details/retry and standalone editor/examples/validation views.

Maintain each Skill entry and its hand-written references as adjacent `.md` and `.en.md` files under `skills/`. Run `node build-authoring-kit.mjs` to update both ZIPs, web installation files, prompt text, portable CLI, examples and both arrangement parameter tables. Generated `web/authoring-text-runtime.js` contains the Authoring entry and specification. `web/ai-authoring.js` assembles the prompt. In-app help loads the workspace, arrangement, animation, image and recipe chapters from the Effects Skill in the selected language.

Run `node --test tests/skill-downloads.test.mjs tests/ai-authoring.test.mjs tests/ui-language.test.mjs` to check the sources, downloads and help. After building the static site, run `node tests/ai-tools-browser-check.mjs --built` to verify installation, updates and downloads in isolated directories.

Choose checks for the changed scope; compilation alone is not visual acceptance:

| Change | Browser/delivery check | Static/additional scope |
| --- | --- | --- |
| UI text/language | `node tests/ui-language-browser-check.mjs` | Add `--built`; unit check `tests/ui-language.test.mjs` |
| Live parameter editing | `node tests/playback-parameter-browser-check.mjs` | Add `--built`; undo, recording and local playback |
| MCP | `node tests/editor-mcp-browser-check.mjs` | Add `--built-only ` for static/HTTPS; isolated service, preserving user connections |
| Shader web entry | `node tests/project-shader-ui-browser-check.mjs` | Add `--built`; no global Shader format, graphic module scope, postprocess blocking and unchanged project |
| Analytic Shaders | `node tests/project-shader-browser-check.mjs` | Optional `--fxc <path>`; target engine still required |
| Handdrawn input/shared core | `node tests/handdrawn-postprocess-browser-check.mjs` | Optional `--fxc <path>`; actual pre-effect input and parameters |
| Downloadable Skill | `node tests/handdrawn-postprocess-portable-check.mjs` | Extracts/exports the real ZIP independently of the source checkout |

Separately verify target-Unity import, image/RT/producer inputs, alpha, playback, caching, persistence and release. Identify untested Player/mobile scope. Exporters do not mark engine checks as passed for consumers. Historical scripts for retired routes do not validate current packages. Keep screenshots/exports in `test-results/` and do not commit browser data or dependencies.

Material preset regression: `node tests/vfx-presets-browser-check.mjs` covers transparency, serialization, two previews, edit links and transparent PNGs, with `test-results/presets/preview.png` for inspection.

Ability and curtain presets live in `web/effect-samples.js`, included by `web/tree-samples.js`. Parameters resolve stable variables to slots. Effects retain ordinary nodes and local time tracks without extra canvas state. `node tests/effect-samples-browser-check.mjs` checks twelve presets through GPU rendering, transparent start/end, loop seams, serialization, component nesting, array-unit replacement preserving layout, and ring/curtain parameter extremes in every mode. It writes rendered artwork to `test-results/effect-samples/artwork.png` without capturing UI. `node tests/radial-streak-browser-check.mjs` checks angular seams for all three ring waveforms. New ring slots preserve a zero-value compatibility path. Aurora Veil defaults to its original flowing texture; presets explicitly select vertical light curtains. After formula changes, update the affected builtin thumbnails and build the static site.

Arrangement regressions: `node tests/tree-arrangement-browser-check.mjs` checks examples, three aspect ratios, expand/export consistency, persistence and filters. Also run `node tests/examples-browser-check.mjs`, adding `--standalone` after building. Normal-strength interaction: `node tests/normal-strength-browser-check.mjs`.

Node arrangements extend in `web/tree-arrangement.js`: `arrange[0]` values 13/14/15/16 mean border, alpha contour, herringbone/weave and rule tiling. `arrangeExtra` stores extension settings. Candidate `tileEdges` bitmasks use right 1, top 2, left 4, bottom 8. The scalar 59-value arrangement ABI and modes 0–12 remain compatible. Instance `opacity` and selected `childIndex` must be shared by GPU, selection and expansion.

Run browser checks appropriate to changes; Node tests do not establish WebGL visual correctness.

Puzzle checks: `node tests/puzzle-browser-check.mjs`, with `--standalone` after building. Covers 324 style/edge combinations, 36 connector pairings, independent corners, tabs, spacing, three radii, preview/export, masks/filters and slider persistence. `renderPadding` (0–0.5) hints scalar content bounds. Nodes use `boundary:clip|visible|repeat`; `web/render-bounds.js` computes logical rectangles, physical transforms and filter margins. Intermediate texture `bounds` do not alter spacing. Repeat output keeps unit periods; `periodicCopies` enumerates intersecting copies and whole layouts wrap together. Blur/Bloom/contours sample periodic textures. Natural child bounds influence copies, constrained by texture tables and a 4096-copy budget. Known formulas use conservative extents; unknown ones sample ancestor-required bounds. Image/vector/generator bodies retain resource bounds. Final canvas clips. Capture with `node tools/capture-docs.mjs puzzle`.

Tile inspection: `node tests/tile-preview-browser-check.mjs`, optionally `--standalone`, verifies 2×2/3×3/4×4 pattern counts/reference bounds, remembered presets, unchanged projects and original export dimensions.

General overflow: `node tests/overflow-browser-check.mjs`, optionally `--standalone`, covers shapes, asymmetric/multilevel children, rotated/mirrored/pivoted non-square regions, masks/inversion, blur/dilation, three instance paths, expansion/streamed export, texture-pool reuse, persistence, undo and multi-selection. Capture with `node tools/capture-docs.mjs overflow`.

Docking: `node tests/dock-workspace-browser-check.mjs`, optionally `--standalone`, covers dragging, merged tabs, floating move/resize, saved/reloaded layouts, 3D contexts and PNG export. Model/controller/styles are `web/dock-layout.js`, `web/dock-workspace.js`, `web/dock-workspace.css`. They move existing controls; layout storage stays separate from projects.

`web/dock-resize.js` keeps other separators at their drag-start coordinates so only adjacent panels absorb size changes. Minimum pane width is 96px and minimum height is 72px; existing smaller panes do not jump when a drag begins. Pointer, arrow-key and Home/End resizing share these limits, and cancellation restores every compensated ratio. Run `node tests/dock-resize-browser-check.mjs` (add `--standalone` for the static build) for four columns, four rows, mixed axes, minimums, cancellation, reload and window adaptation.

Inspector/color regression: `node tests/inspector-color-browser-check.mjs --no-screenshots`; add `--standalone` after building. It covers the merged Shape tab, inheritance and visually identical independent copies, opacity, HEX, undo, keys, multicolor stops and graphic/group controls.

Module and Bezier checks: `node tests/inspector-sections-browser-check.mjs --no-screenshots` and `node tests/bezier-editor-browser-check.mjs --no-screenshots`; add `--built` for the static site. These cover independent collapse/help, drag/arrow ordering and restored preferences, multisegment zoom/pan, point hit areas/cursors/locks, undo and export. Expansion uses `momo-texture-tree:inspector-sections:v1`; ordering uses `momo-texture-tree:inspector-module-order:v1`. Neither belongs to the project.

Node-tree regression: `node tests/node-tree-actions-browser-check.mjs`, optionally `--built`. It checks double-click/F2 renaming, Esc, row-specific deletion, native drag previews, unchanged project/undo state during preview and cancellation, release-to-confirm, one-step undo, edge reordering and cycle rejection. `web/node-drop-prompt.js` renders a pointer-transparent preview; `web/tree-selection.js` changes the model only on drop.

Use `--no-screenshots` during iteration. Regenerate manual screenshots with the tool below when documentation or screenshot updates are explicitly requested.

Built-in cards use `web/builtin-thumbnails.js`. After changing a visual formula, regenerate its thumbnail before static builds:

```sh
node tests/builtin-release-browser-check.mjs --pattern FlowingWater --parameters
npm run build:pages
```

Omit `--pattern` to regenerate all. `--parameters` also renders range endpoints. Inspect `test-results/builtin-release/gallery.png` and actual cards.

## Refresh tutorial screenshots

[tools/capture-docs.mjs](../tools/capture-docs.mjs) starts an isolated local server and Playwright context against the real UI. It builds demonstration canvases without reading the user's open browser/drafts.

```sh
node tools/capture-docs.mjs
```

Default browser is installed Edge. `DOCS_BROWSER` selects `chrome` or installed `chromium`; `DOCS_PORT` selects the isolated port. Install a browser beforehand; Playwright Chromium uses `npx playwright install chromium`.

Capture selected groups:

```sh
node tools/capture-docs.mjs workspace library combinations
node tools/capture-docs.mjs resources animation normal export remote-ai manager
node tools/capture-docs.mjs docking
node tools/capture-docs.mjs colors
node tools/capture-docs.mjs shortcuts ribbons appearance
node tools/capture-docs.mjs post-effects
node tools/capture-docs.mjs --language en post-effects
```

| Group | Content |
| --- | --- |
| examples | Four projects through the actual Open project UI |
| combinations | 44 compositions/presets and fourteen new-arrangement examples/category/entry |
| overflow | Three boundary modes, logical bounds and seamless halo |
| puzzle | Connector styles, body corners, tabs and grid counts |
| workspace | Overview, arrangements, composites and File |
| workspace-overview | Editor overview only |
| project-files | File menu only, framed from actual control positions |
| docking | Panel tabs, floating and saved layouts |
| colors | Opacity, color sources, gradient stops, levels/inversion and HEX in Shape |
| post-effects | Update only the effect stack and picker, preserving other screenshots |
| node-tree | Inline rename, trash icons and release-to-confirm virtual groups |
| inspector-modules | Module collapse, independent help and ordering |
| bezier-editor | Multisegment paths, expanded editing and point interaction |
| shortcuts | Node shortcuts, all-node scope menu and movable channel curves |
| ribbons | Wide-canvas folded ribbon, style presets and parameters |
| appearance | Complete themes, color-role preview, control style, tabs, density and interaction colors |
| library | Library, generator parameters and list |
| library-filters | All/Favorites/Recent/Animated, category multiselect and animation badge |
| parameter-states | Animation-controlled fields and Record/Base values |
| selection-editing | Multiselection, batch colors/matching parameters and alignment |
| resources | Original/processed images, formula, generator JSON and import |
| animation | Recorded keys and curves |
| normal | Height, normals and 3D lighting |
| effect | Effect backgrounds and alpha/additive comparisons |
| export | PNG, sequence/atlas settings, generated atlas and contours |
| remote-ai | Subscriptions and AI catalog |
| help | Help menu and support entry |
| presets | Material-preset category and editing entry |
| manager | Isolated demonstration directory and real manager dialogs |

[tools/docs-annotations.mjs](../tools/docs-annotations.mjs) locates actual controls for numbered boxes and synchronizes captions in the captured language. English callout copy lives in `tools/docs-callouts.en.json`. Pass `--language en` to capture the real English interface and English demonstration names, or `--language zh-CN` for Chinese (the default). For example: `node tools/capture-docs.mjs --language en workspace library`. `DOCS_LANGUAGE` is also supported. Each run updates captions only in its own edition. Annotations are injected only for capture. Hidden targets fail capture: scroll or split images instead of inventing coordinates. Recheck locations after UI changes.

Chinese screenshots live in `docs/images/`, English screenshots in `docs/images/en/`, shared examples in `docs/examples/`, temporary libraries/diagnostics in ignored `test-results/`. The manager demo uses isolated filesystem handles without opening the user's native directory picker.

Inspect rendering, parameters, captions and links after capture. Update both documentation and capture scripts when controls move; do not explain new operations using obsolete screenshots.

Capture honors reduced motion and waits for real controls and previews before annotating them. It leaves the user's browser drafts, appearance and layout untouched. Run `node tests/shortcut-appearance-browser-check.mjs`, then add `--built` after building, to check pinned controls with themes: artwork isolation, menu colors, window movement, parameter editing and undo.

## GitHub and Gitee synchronization

[GitHub](https://github.com/BreezyMomo/MomoTextureForge) is primary; [Gitee](https://gitee.com/BreezyMomo/MomoTextureForge) is the mainland mirror. Commit/merge on GitHub. Gitee mirror management uses Pull plus a GitHub push Webhook.

- Git sync includes code, docs, screenshots, branches and tags. It excludes generated `site/` and `dist/`, issues, PRs and release attachments.
- Avoid independent commits to Gitee's main branch; mirror updates overwrite destination data.
- Inspect Gitee mirror management request/completion times and retry updates as needed. Compare full `main ` SHAs.
- The dedicated fine-grained GitHub token selects only this repository, with read-only Contents/Metadata and read/write Webhooks. Keep credentials out of code/logs/docs.
- The current token expires **2027-01-19**. Renew before then and inspect Webhook delivery/mirror status. Revocation/expiry stops synchronization.

Git synchronization does not publish an editor deployment. GitHub Pages and WorkBuddy have their own deployment/update processes. Self-hosting requires the complete `site/` directory. For offline use, build or obtain `dist/MomoTextureForge.html` rather than downloading the online entry page alone.

## Repository structure and references

- `web/`: editor, resources and rendering; entry `tree-app.js`.
- `web/definitions/`: index, definitions, formulas and libraries.
- `library-manager/`: static local manager.
- `skills/`: authoring/effects Skills.
- `docs/`: illustrated tutorials, images and example projects.
- `tests/`: unit and browser checks.
- `site/`: deployable site; `dist/`, `test-results/` and `node_modules/` are ignored.

[Pattern definitions](../PATTERN_DEFINITIONS.en.md) · [Local library](../LOCAL_GRAPHICS_LIBRARY.en.md) · [Pack format](../RESOURCE-PACK.en.md) · [Remote libraries](../REMOTE_LIBRARIES.en.md) · [AI CLI](../AI_AUTHORING_CLI.en.md)

See [PSD-LICENSES.txt](../web/vendor/PSD-LICENSES.txt); rebuild the vendor bundle with `npm run build:psd-vendor` when required.

## Parameter variables and language

`web/parameter-metadata.js` validates identifiers/aliases. `web/language-config.json` fixes languages/native names/default at build time; `web/language.js` stores a separate preference and fallback order. `web/ui-language.js` translates explicitly declared UI messages, not arbitrary user content. Definitions use variables/aliases with unchanged ABI slots/keys/animation paths. Use roles for feather/image behavior, not labels. Legacy label-only resources are interpreted at validation/display boundaries without rewriting descriptors/hashes.

Use `parameterLabel` once; do not feed resolved aliases into UI catalogs. Alias edits affect resource hashes, language switches do not. UI catalogs live in `web/locales/zh-CN.json` and `en.json`, registered in `catalogs.js`. Use stable `uiText` IDs, `uiFormat` for interpolation and explicit HTML bindings. `messageError` retains identity/values through Worker serialization; show with `uiError`. Edit wording in language files without renaming IDs. The audit checks matching IDs/placeholders/references. `graphicLabel` resolves resource-owned names. Translate option labels, never values or selectors/conditions. User-visible language choices are build-fixed; inactive imported aliases remain preserved. Quick start and licensing text live in the language JSON files. For the other help chapters, `web/user-help.js` reads the bilingual Effects Skill references.

Validate parameters with `node --test tests/parameter-language.test.mjs` and `node tests/parameter-language-browser-check.mjs`; add `--built` after building. Checks cover choices, invalid selection, persistence/fallback, unchanged project/undo/pixels and editor metadata.

UI coverage: audit plus `tests/ui-language.test.mjs` and source/built `tests/ui-language-browser-check.mjs`, including panels, editors, language switches, examples and 1600/1100/768 widths. Never auto-replace the entire user DOM. Register static bindings before user content mounts; translate dynamic controls at display boundaries.

### Graphic resource names

`web/graphic-name.js` validates aliases and resolves/searches pure data. `graphic-label.js` uses current language order; `graphic-name-editor.js` reuses fixed language selectors. Top-level aliases name the graphic; parameter aliases name individual controls. Default names remain required. UI catalogs do not contain `graphics.<id>.name`.

Metadata travels through authoring JSON, definitions, `graphicResource`, list entries and remote indexes. Derived image/new-formula templates must not inherit Circle's name aliases. Missing fields remain omitted; switching language never rewrites imports. Versions retain aliases; name edits are content changes. New nodes start with the resolved name, then retain their own names.

Run `tests/graphic-name.test.mjs` and source/built `tests/graphic-name-browser-check.mjs` for editing, JSON/ZIP, cross-language search, persistence, independent names and remote subscriptions.

## Chinese and English documentation

Keep Chinese `.md` files and adjacent `.en.md` editions, not a translation dictionary. Each pair has a language switch. Body links remain within the current edition; screenshots use the matching interface language, while code and example files are shared. Preserve API names, keys and formats. Update both editions together. `web/documentation-links.js` routes the detailed guide to Chinese for `zh-CN`, English for every other language, and updates immediately on selection changes. GitHub/Gitee entries open their English README in non-Chinese interfaces, retaining repository homepages for Chinese.

Maintain Skill instructions in `skills/` and follow the Skill generation steps above. Run `node tools/check-docs.mjs`, `npm test`, rebuild, and check the source/static guide links in a browser. See [documentation plan](plans/bilingual-documentation.en.md).

## Maintain standard Unity modules

Formal graphics/postprocess implementations travel with resources; see [module contracts](../skills/texture-forge-author/references/unity-modules.en.md). Ordinary authoring-kit/static builds read maintained files in web/shaders and generate a compressed distribution index without retranslating. Algorithm changes invalidate old bindings and require corresponding adaptation and acceptance.

To extend coverage, set TEXFORGE_FXC to Windows SDK fxc (default 10.0.26100.0). Generate candidates in batches, then validate together; do not simply remove capability checks. These are maintainer commands, not prerequisites for users or offline source extraction:

```sh
node build-engine-shaders.mjs --missing-only
node build-postprocess-modules.mjs
node tests/engine-shader-batch-browser-check.mjs --new-only --output test-results/engine-shader-batch-next
node tools/approve-engine-shader-batch.mjs test-results/engine-shader-batch-next/batch.json
```

One browser batch produces native references, parameter variants, default/time comparisons, module packages and SHA indexes. Approval verifies the current Shader/HLSL matches that index and records browser comparison only. Send the frozen batch to real Unity for compilation, visuals, parameters, import/persistence and lifecycle checks. Clearly mismatched modules remain unavailable. Adding modules alone does not justify repeating all existing checks; shared-code changes receive one relevant batch regression. Outputs remain in test-results; no historical formula fingerprint lists are maintained.
