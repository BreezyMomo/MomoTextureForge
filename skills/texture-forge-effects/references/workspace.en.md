# Workspace and resource management

<!-- doc-language -->
[简体中文](workspace.md) · [English](workspace.en.md)
<!-- /doc-language -->

## Main interface

- Rename the canvas in the toolbar. **File** contains New canvas, Recent drafts, Open project, Save project and sharing. Nearby are undo/redo, Canvas settings, Export and Examples. Narrow screens move Canvas settings into File. Open **Help** for tutorials and **AI tools** for Skill installation or ZIP downloads. Guidance works without connecting MCP.
- The default four columns are Graphics library, Node tree, Canvas preview and Inspector, at about 15%, 13%, 50% and 22% of the width. Select a node for Shape, Transform / Layout, Animation and Composite, or select several for batch edits. Existing layouts persist. Use **Layout → Restore default layout** to restore four columns.
- **Save as resource** preserves the editable content of the whole canvas, solo object or trial result. Selection alone leaves the whole canvas in scope. **Save changes** publishes a personal resource version and leaves existing instances intact.

Errors remain in the upper-right notification area until dismissed; later success messages do not replace them. Older lists with retired graphics or missing dependencies are backed up, with unreadable entries set aside and other resources restored. The notification downloads original records and currently available dependencies. This backup is not a formal resource ZIP. Do not advise clearing browser storage or replacing unavailable graphics with unrelated ones. Only newly discovered unreadable entries trigger recovery notifications; retained historical backups do not repeat old warnings after reload.

In **Graphics library**, start with All, Favorites, Recent or Animated. Select one or more categories to match any of them, then combine with search and **All uses**. Uses include Skill bursts, Trails, Dissolve, UI lighting and Environment. If an item seems missing, return to All, clear categories and keywords and select All uses. Both the sidebar and manager accept space-separated terms and prioritize names and aliases.

Categories follow the current library. The star marks a favorite and the play icon identifies animation. Hover or focus an available animated thumbnail to preview one at a time. Playback stops on exit, when scrolled out of view or when switching tabs. Reduced motion keeps thumbnails static. Hovering never downloads remote packages. Enable **View → Compact thumbnails** for more cards per row. List view stays in one column.

Toolbar Appearance independently controls complete themes, control styles, tabs and Compact/Comfortable density. Themes are Carbon & Gold, Ink & Cinnabar, Moon White, Celadon & Gold, Porcelain Moon, Dunhuang Minerals and Lotus & Lavender. Each defines its own surfaces and brightness; there is no separate light/dark or system-following mode. Styles are Standard, Refined, Airy, Minimal, Soft, Aurora, Pulse, Cinema and Candy; tabs independently use Classic, Segmented, Pill or Underline. Style changes retain theme, interaction colors, tabs and density. Selecting a theme resets the four custom interaction colors; action, selection, navigation and parameter-control colors may then be adjusted separately. New browsers default to Carbon & Gold, Refined and Compact. Save stores browser preferences; Cancel or Esc restores all opening settings without changing artwork or exports. Animation, intervals, keys and recording retain consistent meanings across themes, with icons/text. Interface transitions honor system reduced motion.

With one node selected, module header pins place controls beneath that node in the tree. The scope menu applies to all nodes, including new ones, with individual exceptions. Inapplicable modules hide; Node and graphic selection have no pin. Shortcuts share edits, keyframes and undo with the inspector. Bindings carry through preview insertion, duplication and saving/reinserting within the same browser, outside project/resource files. Full channel curves and expanded Bezier windows move by dragging their headers; arrow keys also move them, with Shift for larger steps.

## Custom panel layouts

Dock the node tree, sidebar library, canvas, inspector and timeline independently. Drag a title tab to an edge for a split or center for merged tabs. Drag separators to resize.

Use ↗ or Alt-drag to float inside the page. Move with the upper-left handle, resize with the lower-right, or drag the tab back to dock. Floating does not create browser windows. Esc cancels.

**×** closes a panel and keeps its content. Check adjacent tabs, then reopen panels from **Layout**. Toggle **Timeline** below the canvas or start recording or adding a track to open it. A newly opened timeline spans the bottom by default. Saved placements persist.

Use **Resource browsing layout** for a wider library or **Animation layout** for a timeline beneath the canvas column. The **Focus canvas** layout keeps just the canvas panel. For a temporary focus change, use Tab as described below.

Current layouts autosave per browser/origin. Save up to 12 named layouts, replacing matching names, then apply/delete them. They contain positions/proportions/tabs/visibility, not nodes/parameters/animation, and do not travel in projects/shares or across origins. Layout changes preserve canvas/list/undo.

## VFX workspace and comparison

Choose **Layout → VFX workspace** for Node tree and Graphics library tabs on the left, a central preview, Inspector on the right and Timeline along the bottom. **Atlas check** opens above the inspector and collapses when you select a layer. Reopen it as needed. Changing Frame width, Columns or **Apply suggested layout** changes export settings. Click **Generate thumbnail grid** to sample. Click a filled cell to seek. Regenerate after edits. For more than 256 frames use **Open export settings** and the [export preview](animation-export.en.md).

- Focus the canvas and press Tab to temporarily hide other panels. Press Tab or Esc to return. The button by the zoom controls also toggles focus. Inside an input, Tab moves between fields.
- In 2D, **Zoom → 32 / 64 / 128 px** sets the canvas long edge in CSS pixels. To test a sprite in device pixels, use Effect preview below.
- In the 2D composite, click **Set A**, then edit B. Switch between A and B to compare. Setting A again replaces it. Exit solo, local animation or resource trial mode if unavailable. Changing project or aspect clears A. Export always uses B.

## Starting with an example

When **Start with an example** appears, choose Hit flash, Energy vortex or Diamond lattice, or click **Start blank** to add graphics from the sidebar. In the toolbar **Examples** page, filter by category and click **Edit on canvas** to open a separate project. Cards show stills. Play the opened project to see motion. See [recipes](recipes.en.md).

In the sidebar choose **All** or **Animated**, clear categories and search for “shock” or select a use. An **Examples** match opens an independent draft. Use **File → Recent drafts** to return to the previous canvas. The **＋ Add** button on a graphic inserts an instance into the current editing session.

## Unified library and canvas instances

The sidebar is a compact view of the same resources managed in the library window. Built-in, local and subscribed remote resources appear directly, without an Add to sidebar library step. The first view shows all resources; later visits restore the last filter. Favorites and recent usage remain browser preferences. Remote use reads temporarily; Download persists resources for offline use.

Click a sidebar thumbnail to try edits. In the trial, **＋ Add** inserts into the trial, **Add to canvas** inserts the result into the main canvas and **Return to canvas** just returns. Outside a trial, **＋ Add** inserts into the main canvas. In the window opened by **Manage**, **Add directly to canvas** always targets the main canvas. Save built-in or remote edits as personal copies.

In the manager, expand **Manage resources → Create resource** for images, file imports, formulas and generators. Once saved, graphics are available in the sidebar. Export selected resources as a ZIP with dependencies. Removing a personal resource deletes its package, thumbnail and version history while keeping files still in use. Review the list before cleaning unused folder files. Canvas undo cannot revert library changes.

On upgrade, unchanged legacy copies reuse their originals. Personal parameters, colors, effects, keys, compositions or renamed entries become independent resources with their source relationships and favorites. Failed entries retain preview, original records and dependencies for retry. Successfully saved and verified entries are removed from browser storage; no separate list is maintained.

## Nodes and canvas

- + Group creates a container; Wrap all in group wraps top-level content. An arranged group normally repeats its subtree, or uses one enabled direct child randomly/sequentially per point. Random repeats are allowed, seed-stable across playback/reload/export, and use the shared arrangement seed. Animated-hidden candidates retain their slots; masks are excluded. Expand retains the current selection.
- Tree ordering controls composition. Middle drops reparent; edge drops reorder. Masks affect earlier content in their group only.
- Click, Ctrl/Cmd multi-select, Shift ranges or box selection. Batch mode preserves Shape (including coloring), Transform / Layout, Animation and Composite tabs for visibility, color/opacity/stops, transform/pivot/mirror, layouts/variation, blend/contour/filters, parent timing/loops/fixed progress/animation switches. Mixed values are indicated; only changed fields overwrite. Primary-edit mode handles individual work. Matching shapes share exclusive controls; UV/polar require shapes, motion requires time-aware graphics. Parent-child selections edit only outermost nodes.
- Color edits retain untouched modes/stops; use Custom coloring before unifying fills. Presets replace stops. Equal counts allow per-stop batch changes; otherwise apply a preset or restore endpoints. Locks preserve aspect, and invalid results cancel the batch. Animation-controlled fields lock ordinary editing; Record uses each local time and Base values retains tracks. Edit keys/curves/remapping individually through the primary node. Multicolor stops do not record keys. One continuous slider gesture is one undo.
- Group coloring/contour/rule tiling require all groups; mixed selections explain disabled controls. Unify arrangement/density types first. Existing children remain; sources/candidates are not auto-created.
- Alignment uses rotated logical region bounds and selection/canvas targets. Three nodes enable equal edge gaps, fixed endpoints and overlap if space is insufficient. Cross-parent visible single-instance nodes work; hidden/replicated nodes require selecting their outer group.
- Canvas tools move/resize/rotate. Double-click groups to enter and use breadcrumbs to return. Alt-click cycles overlap, context menus list candidates. Shift locks movement/15° rotation; Alt temporarily disables snapping. Pivot/UV tools are separate.
- Ctrl/Cmd+D duplicates, Ctrl/Cmd+G groups siblings, Delete removes, Ctrl+Z undoes and Ctrl+Shift+Z redoes. Esc cancels; Space temporarily pans.
- View → Canvas background sets Transparent (checkerboard) or Solid color, with a picker and black/white presets. It persists with projects and is shared by color preview/export. Opening a complete project restores it; inserting components retains the current target background, including empty canvases. Zoom, bounds, pivots, solo and tiling remain view-only.
- Tile preview supports 2×2/3×3/4×4, enables on preset choice and remembers the count across toggles. It reveals seams without changing projects/export or repairing continuity.

Change canvas ratio with Ratio above the preview or Canvas settings, using a preset or Custom…. Width/height are proportions from 1:8 to 8:1, not export pixels. For an existing custom ratio, use the adjacent edit button or choose Custom… again; only Apply ratio commits it. Switching/resetting trial graphics, returning to the canvas and adding graphics retain the current ratio.

Below the preview are Select, Pivot, UV, Pan and Snap; the viewing group contains zoom, Reset view, View and Tile. Pan view works at Fit window and reduced zoom, including blank areas; Space temporarily pans. Reset view fits and centers, and each trial session retains its viewing offset. View contains background, node bounds and pivots; the tile arrow selects a count. Panning and viewing zoom leave nodes, UVs and keys intact; exports use the complete canvas.

Double-click a tree name or press F2 to rename; Enter saves, Esc cancels. Row trash deletes that node (including group children), with undo. A center drop on a graphic previews a virtual group and explains why ordinary nodes need a group parent. Release to confirm; move away or Esc cancels with no data/history edits. Preview overlays neither receive pointer events nor shift rows. Group centers accept direct drops, row edges reorder, and cycles are rejected.

## Shape parameters

Shape and coloring share Shape. Graphic selection/parameters, UV, opacity, node colors, levels, inversion and channel curves are collapsible modules with independent help. Drag title handles to reorder modules, or focus a handle and press the keyboard arrow keys. Expansion and order stay in this browser across nodes, languages and reloads, separately from projects, processing order and undo.

Color source is a dropdown; Color fill is a solid/value-gradient segmented control. Click the strip to add a sampled stop; drag to reposition and select to edit color, HEX or position. Keep 2–8 stops; delete, choose built-in presets, reverse the gradient or restore endpoints. HEX accepts 3/6 digits with optional #. Reverse gradient mirrors positions; node Invert changes value/height and may affect derived alpha.

The Opacity module uses 0–1 for the whole node/group and multiplies through parents. It supports Record/Base/undo/save; animated fields lock ordinary editing. There is no separate quick-color area above the tabs.

Inherited palettes name their source and can visit it or copy the currently evaluated palette locally without changing initial appearance. Child-preserving groups offer child coloring while retaining already independent children. Parent-wide recoloring remaps the composite, including independently colored children; the UI identifies that source. Original images/generators show their state; custom tint remaps luminance and need not preserve source colors.

Solid and low/high endpoint colors can be keyed. Multicolor stops cannot. Restoring two colors takes outermost stops as endpoints. Presets and stop counts edit base gradients, not color animation.

Groups offer whole/random/sequential instance content. See [Arrangement](layout-compositing.en.md) for overlap, gap, fill, aspect and expansion. Instance fit affects each item; region fit affects the whole node.

Shape selects the current/basic graphic, name/visibility and exclusive parameters. Its dropdown normally includes loaded/current graphics, not the entire catalog. Use the library when missing. Consult exported catalog metadata for current names/ranges/motion and conditional Gear/Star controls. Reset restores defaults; randomize is exploratory, not a deterministic reproduction step. Zero feather still antialiases; added feather softens explicitly. New nodes start crisp while existing resource defaults remain.

Select one node and open **Filter fields**. Search the current tab by label, alias or variable, or narrow to Changed, Keyed, Favorites or Locked. Changing nodes or tabs clears the filter. While expanded, star fields to favorite them. Lock graphic parameters to exclude them from **Randomize**. Manual edits and resets remain available. Favorites and locks persist in this browser and are shared for matching parameters of the same graphic.

To edit several layers with one value, color or hit position, select their group and open **Shape → Group controls**. See [Animation and export](animation-export.en.md).

## Saving and sharing

**File → Recent drafts** lists canvases and example copies by save time. Check the thumbnail and timestamp. Reloading a tab prefers its own draft. Opening a fresh editor prefers the latest ordinary canvas. Concurrent edits in separate tabs can create separate copies. Reopen the list if another tab changed the selected entry. Confirming deletion removes the local draft and keeps downloaded projects and library files.

Drafts belong to this browser and site. Clearing site data can erase them. Back up important work with **File → Save project** to download a ZIP with dependencies. Restore with **Open project**. Sharing custom resources or an offline canvas produces a project file. Simple built-in compositions may use configuration links.

The library is independent of the canvas: opening or creating projects does not change it. Project ZIPs include canvas dependencies; back up the complete library with resource ZIPs or a bound folder. Personal legacy-list changes migrate to independent resources; successfully verified browser records are removed. Nothing syncs across devices/origins automatically.

Personal resources come only from the current local library folder. Rebinding updates the list without copying or merging the previous library. Creation and saving check binding and permission first. Legacy browser resources trigger a startup binding dialog, automatically save and verify packages, then remove migrated browser resources and the old list. Failures keep unmigrated originals for retry. Closing a library leaves disk files and canvases unchanged.

Save current preview as resource saves the whole canvas, trial resource or solo object with editable structure. Selection alone does not narrow a normal canvas save. PNG/SVG exports are delivery files, not fully editable project backups.

## Multiple remote libraries

Read [Remote libraries](remote-libraries.en.md) for subscription, downloads, offline use, merged identities, update/delete boundaries, static manager and publication. Distinguish remote subscriptions/downloads, the unified library, its storage location and canvas instances.

## Filters and material preview

To include blur or bloom in the work, select a node and add effects in **Composite → Post-processing**. Groups composite their children first. Effect order and keys travel with the node. See [Arrangement and compositing](layout-compositing.en.md).

Normal preview exposes strength, algorithm, flips, inverted height and smoothing shared with exports and packed channels. Color-image luminance supplies height even inside opaque regions. Strength and smoothing use a reference short side of 512 pixels. Sampling size affects detail.

Texture channels include Color/Height/Normal/Custom RGBA; preview modes include 2D canvas, 3D material and Effect preview. 2D normals show exportable pixels; 3D normals light a neutral material, Color prints flat and Height shows grayscale. Sphere/plane/cube update with parameters, time and playback. Drag, light, roughness, metalness and repeat affect viewing only. Return to 2D for canvas tools. Preview switches do not change export content; choose Normal explicitly in Export.

## Parameter status guidance

Animation-controlled fields/reset follow tracks. Record changes edits keys now; Edit base value edits the underlying state. Leaving those modes restores evaluation. Pausing tracks/disabling node animation removes the lock.

Inactive settings retain values while dependencies are unmet: zero smoke amount, zero UV speed or disabled contours. Guidance reflects evaluated time. Contour/rule layouts indicate group requirements and explain sources/candidates.

## Effect preview and tests

Start with **Texture channel → Color**, then **Preview mode → Effect preview**. Choose a dark, light, custom or local background, or compare dark and light together. Alpha blending preserves occlusion. Additive blending adds color weighted by opacity. Compare both blends on both backgrounds at once. Views share the sample for each time. Return to 2D to edit position and UV.

Choose a **Test**, open **Test settings** and play or scrub the timeline. Esc closes settings. Tests affect viewing only. Projects, resources and exports retain the underlying work. To deliver a matching effect, author it with nodes, arrangements, keys and postprocessing or implement it in the target engine.

| Test | What to inspect |
| --- | --- |
| Single sprite | Choose Relative or a long edge of 32, 64 or 128 device pixels in **Target size**. Relative display size is 20–100%, preview brightness is 0–3×. Switch to one blend if a small pane clips the sprite. |
| Overlap | Spread 2–6 copies and offset them by 0–0.5 seconds. Zero shares one frame. Nonzero offsets sample copies separately to compare simultaneous and staggered peaks. |
| Particles | 2–64 particles share the current texture frame. Adjust mean lifetime (0.1–5 seconds), gravity, random scale and rotation. Target size sets the reference emission area. |
| Trail | The horizontal axis follows an arc and the vertical axis spans its width. Bend by −180° to 180° and scroll at −2 to 2 cycles/s. Stop scrolling to inspect seams, then adjust direction and tail taper. |
| Dissolve | Luma × alpha or alpha dissolves a test swatch, darkest areas first. Disable timeline following to adjust progress and rim width manually. |

**Local scene** accepts PNG, JPEG and WebP up to 32 MB and 16,777,216 pixels. The image fills each viewport from the center and stays in page memory. MCP preview captures substitute a dark background. Clear the image, reset the preview or reload to release it.

Enable **Simulate HDR and bloom** to adjust exposure, threshold, bloom amount and blur radius. Where supported, highlights are extracted from floating-point values before tone mapping. The 8-bit fallback cannot recover clipped highlights. Reduce staggered copies or target size if playback slows. Verify color space, material response and final brightness in the target engine.

## Parameter display language

Select Chinese/English directly in the toolbar. Codes/types/order cannot be edited by users. Selected-language aliases win, then configured order, then variables. Third-party resources can supply one language; inactive imported aliases remain preserved. Hover reveals variables. Guidance should include display names and identifiers without treating aliases as formula/key bindings. Alias editors use fixed nonduplicate selectors.

The language setting also covers the library, previews, exports, timeline, layouts, examples and help. Project names, node names and code stay as authored. The editor reads graphic names from the resource aliases. Use a display name such as “Radius” when entering an alias.

Multilingual graphic names are edited beside default names with fixed choices, shared by built-ins/custom resources. Library/list/remote indexes display selected-language-first, then default, and search all aliases/IDs. JSON/ZIP preserve metadata; composition publishing/list rename support it. New nodes use the then-current display name, then persist independently.

The sidebar and manager show the same built-in, local and remote resources, without a separate reusable-copy collection.

Thumbnail grids adapt to panel width. To inspect details, turn off Compact thumbnails or widen the library panel.

Node effect order is saved with the node and changes rendering, unlike inspector-module order. Use an outer group for whole-composition processing; see [layout and compositing](layout-compositing.en.md).
