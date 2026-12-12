# Animation and export

<!-- doc-language -->
[简体中文](animation-export.md) · [English](animation-export.en.md)
<!-- /doc-language -->

Ordinary parameter, color, transform, UV and batch edits generally keep playback running. Recording writes keys at the live cursor. Seeking, dragging keys, using a group control or switching Record/Base values pauses playback. A continuous slider drag is one undo step.

## Two time systems

- Play or scrub below the preview. Use playback settings to restart or set the animation cycle (0.05–600 seconds for progress 0→1). Playback remains available with Timeline closed.
- Parameter keys use node-local 0–1 progress. Parent intervals determine start/end and speed.
- Time-aware graphics expose built-in autoplay, speed −10–10 and offset −600–600 seconds. Motion uses accumulated seconds × speed + offset, without resetting each timeline cycle. Disable autoplay to set/freeze/key shape time from −36000 to 36000 seconds.
- Disabling built-in motion does not necessarily stop transform keys, and disabling keys does not necessarily stop time/UV motion. Identify the intended mechanism.

## Keyframes and timeline

1. Select a node and click **Timeline** below the preview, or use **Layout → VFX workspace**. Check whether you are editing the canvas or an entered node. Return to canvas time if needed.
2. Enable Record at the start and adjust a parameter; move progress and adjust it again. Initial recording retains the starting base state. Parameter-side buttons also add keys.
3. Disable Record before playback. Base-value mode temporarily bypasses node parameter animation, then restores it; exports retain tracks.
4. Filter all/selected-subtree/animated nodes. Snapping supports 0.01, keys, export FPS or off. Zoom ranges from 1–20.
5. Select diamonds to drag/edit, Shift/box-select, copy/paste/delete. Curve segments use linear/smooth/hold/custom tangents. Enums/switches remain discrete.
6. Track modes replace, add to or multiply the base value. Clear node keys or disable its parameter animation as needed. Open **Add track / animation template**, choose a template and click **Apply template**. It replaces matching property tracks and keeps the others. Save a project copy before replacing important animation.

Blue intervals can move/resize. Loops/nonlinear mappings display read-only projections; enter local time to edit instead of treating repeated diamonds as independent keys.

Animation controls include parent interval 0–1, one-shot/loop/ping-pong, repetitions 0.01–64 and hold/hide outside. A ping-pong cycle has two one-way trips. Advanced controls include source progress range, parent phase offset, fixed progress and time-remapping curves. Remapping maps local time horizontally to source progress vertically for the subtree; it is not a value curve. Instance phases are arrangement settings.

## Timing, stagger and templates

1. Set the ruler to **Progress**, **Frames** or **Seconds**. Use the adjacent field to seek. For a 2-second cycle at 30 FPS, 0.5 is 1 second or frame position 30 counting from 0. For whole-frame dragging also choose **Snap to export FPS**. Local labels use the canvas cycle. Parent speed changes or loops can alter actual playback times.
2. Under **Timing**, position the playhead, choose Charge, Burst, Impact or Decay and click **Mark playhead**. Marking the same beat updates its position in that scope. Click a marker to seek or × to remove it. Markers aid navigation. Tracks drive the motion.
3. Shift-select keys from several layers. **Shift** offsets all selected keys, **Time scale** (0.01–100) changes spacing around the earliest key and **Stagger** adds delay in order of first layer selection. With Frames selected, enter 0, 0.5 and 2 respectively and click **Retime keys**. Spacing halves, then the first three layers gain delays of 0, 2 and 4 frames. A collision or time outside an editable interval rejects the whole change. Reduce offsets or enter the node's local time.
4. **Charge up**, **Impact flash** and **Afterglow** animate opacity with a late peak, an immediate flash or a long fade. **Expanding wave** also grows region width and height from zero to their original sizes. Other templates include Breathing scale, Fade in and out, Full turn, Pop, Slide in and UV scroll.

## Group controls

Select a group with children and open **Shape → Group controls → ＋ Add control**. Enter a name, choose the control type and targets, click **Save links**, then use the control. Each group allows up to 32 controls. Bindings travel with the group. Adjustments write ordinary properties or their keys. Duplicate the group first to preserve different starting values.

- **Mapped value** assigns one property per target. Set distinct From and To values for 0% and 100%. Reverse them to invert the response. Try halo width 0.2→1 with flash opacity 1→0. Playback end cannot precede the layer's start. Controls with playback end or repetitions require recording to be off.
- **Position XY** sets matching local coordinates. Prefer layers with the same parent. Drag in the 0–1 pad or type values from −2 to 2. To drag the handle in 2D, select a single unarranged group with one visible instance, use direct children as targets and enable **View → Node bounds**. Exit tiling, pan and UV tools first.
- **Solid tint** switches targets to independent solid fills. Deselect layers that need gradients or inheritance.

In normal mode an active track on any target property locks the control. Use **Record** to write keys at each layer's local progress or **Base values** to edit starting values. Absolute tracks may still override those values.

## Export choices

On the main canvas, **Export…** delivers the whole work. Viewing A still exports B. Solo, zoom, guides, effect tests and material lighting stay out of the file. Set aspect in Canvas settings, then choose linked pixel dimensions (1–4096) and the output channel in Export.

| Format | Purpose and limits |
| --- | --- |
| Current-frame PNG / Copy PNG8 | Static/transparent images; PNG 8/16-bit, clipboard fixed 8-bit; download if denied |
| Layered current-frame PSD | Editable hierarchy where possible; complex effects may rasterize |
| PSD/SVG vector contours | Alpha threshold (default 50%) and smoothing; monochrome parts/holes, simplified gradients/soft edges; SVG 2 MB |
| Current-frame EXR | High-precision data, optional lossless ZIP, float-support dependent |
| GIF animation | Direct playback/sharing; 16–256 colors, binary alpha, up to 50 FPS; repeat or play once |
| Frame PNG ZIP | Separate animation frames |
| PNG/EXR sprite atlas | Grid frames played at matching FPS; choose GIF for direct playback |
| Three-size/three-atlas ZIP | Current tiers: static 256/512/1024 and frame 64/128/256 |

Choose Color/Height/Normal/Custom RGBA separately from preview. Normal strength 0–20, Sobel/Scharr, X/Y flips, inverted height and smoothing 0–8 persist with projects and exports. Models/lights/material/view/repeat are preview-only. RGBA can pack height/inverse, normal XYZ, constants 0/1/0.5, alpha and normal slope. Contours do not use height/normal channels. Choose Transparent or Solid color in View → Canvas background below the preview; the checkerboard is not exported.

Animation cycle (0.05–600 seconds) sets 0→1 progress speed; export duration (0.05–600 seconds) independently controls recording length. A 2-second cycle exported for 6 seconds at 30 FPS produces 180 frames with the endpoint omitted. GIF, PNG sequences, PNG/EXR atlases, previews and three-size atlases share this schedule. Formula seconds keep advancing as keyframe progress wraps; partial cycles are supported. Duration edits persist independently; old projects initialize both from the original duration. FPS supports 1–120 (GIF capped at 50), with atlas columns 1–32. Omitting the export endpoint removes only the final sample, retaining interior cycle starts. Check the resulting frame summary. Omitting loop endpoints avoids redundant frames, not mismatched motion. For seamless loops, close controlled keys and built-in time/UV behavior together.

Budgets: up to 10,000 frames and 33,554,432 sampled pixels per sequence; atlas sides 8192 and 16,777,216 pixels overall. Hardware can limit further. Maximum dimensions cannot necessarily accompany maximum frames. Above 50,000 contour anchors is guidance; SVG size still limits output. A preview budget failure does not alone prove 4096 PNG export is impossible.

Export displays stages/progress and cancellation. Background encoding/vector work can still accompany short GPU pauses. Read failures and reduce workload rather than repeatedly clicking.

GIF export: shared palettes sample up to 12 evenly spaced frames for stable colors; choose per-frame palettes for missed brief colors or rich changes. Ordered dithering can improve gradients. Color limits are 16/32/64/128/256; transparency reserves one palette entry. Alpha threshold is 0–255: fully transparent pixels stay transparent and other pixels below the threshold become transparent. Choose Solid color canvas background below the preview to composite soft edges onto the background color. Choose PNG/EXR for continuous alpha or precise RGBA data. GIF repeat playback is separate from omitting the endpoint; including the endpoint adds a frame interval. Check the GIF summary for actual frame count/duration. FPS above 50 exports at 50 with 10 ms timing steps without rewriting other formats' FPS. Frames sample keyframes and elapsed formula seconds, groups, node effects and the selected output channel, excluding preview guides. Settings persist with projects; encoding is cancellable. GIF shares the 10,000-frame/33,554,432-total-pixel budget.

GIF, PNG sequences, PNG/EXR atlases and three-size atlases each include an **Animation preview** module within their existing export panel. Keep the format selected and choose **Generate preview**. Sequences/atlases provide playback, pause, frame scrubbing and **All frames**; GIF displays an actual animation encoded with the current palette, dithering, alpha threshold and repeat settings, with replay available. Parameter or format changes retain the old result with an explicit stale notice; choose **Update preview**. Export always reads current settings. Three-size atlases offer 64/128/256 preview tiers. Preview frames use up to 128 pixels on the longest side, reduced further when needed. Sequences/atlases display in 8-bit; GIF uses current encoding settings. Delivery dimensions and precision stay unchanged.

## Atlas checks and delivery

1. See **Atlas check** for atlases or **Sequence check** for GIF and PNG sequences. Check the valid frame count, sampled pixels, grid, empty cells and dimensions as applicable. Review each tier of a three-size atlas. GPU estimates assume uncompressed RGBA at 8 or 16 bits per channel, excluding mipmaps, engine compression and resizing.
2. If over budget, review the available fixes. Try changing columns to remove empty cells or shorten a long edge. For excess sampled pixels, reduce frame dimensions, duration or FPS. Applying a suggestion changes settings and can be undone. Check full-size limits even if the preview plays.
3. Once the atlas fits, open **Unity import tips → Download atlas metadata JSON**. Save the image and JSON separately. Download again after changing settings. The `momo.texture-atlas/v1` metadata includes tier dimensions, columns, rows, valid frames, empty cells, index bounds, cycle, duration, FPS, output channel and endpoint policy. Read row by row from the top left and skip trailing empty cells.
4. Cells have no padding. Check maximum size and non-power-of-two resizing. Try mipmaps off with Clamp wrapping and inspect smaller scales for bleeding. For data textures, check that sRGB and Alpha Is Transparency are off, then verify values without compression. Match color textures to the source and project color space. Check normal-map green direction and lighting.

## Loop and tiling checks

In animation export choose **Check loop and tiling → Run check**. Use **Check tile edges** for the current frame in static PNG or EXR. PSD and SVG omit these checks. Inspection uses the chosen output channel and sample times and can be canceled. Pre-encoding frames have a maximum long edge of 128 px. GIF uses the capped rate. Check palette and dithering separately in GIF preview.

- Compare the first and last sampled frames, the last-to-first heatmap and the exact endpoint. When omitting the endpoint, the last sample is usually one frame earlier. If the exact endpoint matches the start, use **Loop seam · ¼ speed** to check cadence against adjacent frames. Heatmap contrast adapts automatically. Bright areas show larger changes. Deliberate flashes and one-shots can also trigger jump warnings.
- A half-tile shift puts each seam at the center. Each direction shows the frame with the largest edge change relative to nearby pixels. Transparent colors are weighted by coverage. Packed RGBA channels are compared independently. Downsampling may hide fine lines. Check delivery size too.
- Select a seam, possible jump or direction and click **Locate layers**. The tool mutes layers individually in a copy and ranks reductions in difference. Click a name to close Export and jump to that layer and time. Check parent transforms, masks and overlapping layers together.

## Single-PNG memory handling

Single PNG composes at requested size/depth on demand, releases temporaries and caches at most two arrangement sources. It does not reuse preview's 384 MiB/evaluation-count thresholds. Complex output may be slower; supported hardware renders covered regions only. Browser/GPU allocation or context loss can still fail. Other formats retain their own paths/limits.

## Pack nodes into RGBA

Choose Custom RGBA and click **Inspect current frame channels**. Separate R, G, B and A grayscale tiles and an RGB image ignoring alpha reveal data hidden by near-zero A. These pre-encoding samples use a long edge up to 160 px. Click again after changing playback position.

Preview with **Texture channel → Custom RGBA** above the canvas. For delivery, choose **Export… → Output channel → Custom RGBA channels**. Preview and export modes remain independent; both use the same four source settings saved in the project.

For each channel choose:

1. **Source**: a canvas channel, the whole canvas, or any ordinary graphic/group in the current node tree.
2. **Sample**: node luminance, red, green, blue, alpha or height. Canvas channels retain height, inverse height, normal components, opacity, slope and constants 0/0.5/1.

For example, put dissolve-noise luminance in R, a main shape's Alpha in G, an edge-glow group's luminance in B, and constant 1 in A. A single PNG/EXR then carries three masks for separate material inputs.

Sources render independently in full canvas coordinates, retaining ancestor transforms, arrangements, clocks, opacity, palettes, masks and filters. Siblings do not occlude the source. The source/ancestor path blends normally; the selected group's internal blend modes remain intact. Random-child, contour and rule layouts still compute placements using all original candidates. Ancestor effects apply to the isolated composite, rather than recovering a source's contribution from the final image.

Samples labeled “× Alpha” include alpha over transparent black. Color R/G/B preserve straight color without alpha multiplication. Choose Alpha for coverage only. Hidden or deleted sources output 0; missing sources are labeled, and undoing deletion restores the reference. Animation samples each frame's current state, shared by atlas and frame-sequence exports. References bind to node IDs, so renaming is safe; new projects need new source selections.

Different sources require additional compositing. Check complex, large outputs at a smaller size first. PNG16/EXR retain rendering precision; PNG8 quantizes. Packed A is data too: an ordinary image viewer may display packed pixels as transparent, which is expected.

- **Preserve color RGBA**: ordinary Color export already retains RGBA. Custom packing also offers **Use canvas RGBA**, setting R←Color R, G←Color G, B←Color B and A←Alpha. Each source remains editable. Canvas channels and isolated nodes both offer Color R/G/B without alpha multiplication, avoiding a second Alpha multiplication that would darken translucent edges.
- **Luminance / RGB × Alpha**: treat transparency as black, useful for masks. These are distinct from straight color components. Color luminance without alpha multiplication is also available. Preserved color means the current rendered color; hidden RGB in fully transparent original-file pixels cannot necessarily be recovered.
- Constants are explicitly labeled **Constant 0 (black), Constant 1 (white), and Constant 0.5 (middle gray)**. Each fills its entire destination channel with that value. For example, A=1 makes the packed image fully opaque.

RGBA packing does not bake the background. For an ordinary color image flattened onto the background, use Color output and Solid color canvas background.
