# Recipes and troubleshooting

<!-- doc-language -->
[简体中文](recipes.md) · [English](recipes.en.md)
<!-- /doc-language -->

These are suggested starting points, not renders verified against the user's canvas. Check current resources/controls and adjust from observations; do not claim exact reproduction.

## Start from complete abilities and layered light presets

Open **Examples → Example category → VFX**, then **Edit on canvas** for an independent project. Toggle layers to identify the body, core, expanding rings, particles or smoke. Use example names only to find examples. Base recommendations for library resources on the actual catalog.

### Inspect a frost burst

1. Open **Frost nova · Crystal shards**. It starts at Impact, 25% progress. Open **Timeline → Timing** in canvas scope and select Frames. Click Charge, Burst, Impact and Decay to visit positions 0, 4, 12 and 32 counting from zero. Observe how the rings, core, shards and snow are staggered.
2. Select the flying crystal group with 13 shards and inspect count and radius under Transform / Layout. Record changes to keyed properties. Absolute tracks can override base edits. Restart from playback settings to check transparent endpoints and decay.
3. Keep 1.6 seconds, 30 FPS and 512 × 512 frames. Clear **Omit export endpoint frame**. The 49 frames fill a 7 × 7 atlas of 3584 × 3584 pixels. The separate **Frost nova** example starts at 8 columns × 7 rows, leaving 7 empty cells. Compare the suggested packing. Disable GIF repeat separately for a one-shot GIF.

### Move a shield impact

Open **Holographic shield impact**, select the outer group and drag the impact point under **Shape → Group controls**. The highlight and expanding wave move together while the honeycomb and its mask stay fixed. To drag on the 2D canvas, enable **View → Node bounds**. Inspect placement near 30%, then play all 1.4 seconds. See [controls and timing](animation-export.en.md).

To reuse the effect, select the outer group, enter **Solo preview** and choose **Save as resource**. Add it from the library on the destination canvas. Check local time, canvas cycle and ending opacity. Save a separate project ZIP to preserve canvas-scope markers and export settings.

### Light curtains and environment loops

Inspect background/middle/foreground curtain bands separately, then the membrane, strands and dust. Curtain mode can expose band foot position, height and vertical ray density. Do not invent this mode for older versions; check current controls/catalog. Independent time curves can move nonperiodic noise smoothly back and forth to close a loop. Run **Check loop and tiling** even when omitting the endpoint. Check each layer's endpoint values and direction before changing colors/opacity.

## Replaceable-unit dot arrays

When available, open the replaceable array example and select its outer group. Rows, columns, instance size, position jitter, size variation and seed are under Transform/layout; pin frequently used modules to the node tree. Add a new image/component as a direct child, disabling/deleting unwanted candidates. The parent's layout remains intact. Sequential modulo alternates candidates, one random child mixes them and entire group layers all children into one repeated unit. Child groups can also be candidates. Save before expanding instances for individual editing.

## Ring waveforms and independent glow

Use parameters provided by the current catalog. Frequency sets radial cycles, base radius clears the center, ring width is a fraction of a cycle, speed sign determines outward/inward flow and phase staggers layers. Flat/sine/noise modes may be available; flat mode ignores distortion. Integer angular wave counts close the sine around the circle. Zero ring width can preserve a legacy rising profile rather than hiding the graphic. After changing speed, check that speed multiplied by the graphic-time span is an integer number of cycles, along with all other layer motion.

Keep core and halo in separate nodes for independent range, color and opacity. In 2D, **Set A**, adjust the halo, then compare A and B to check the core silhouette. For delivered glow, keep it in the nodes or effect stack. Reused groups take the destination canvas background.

## Mixed flower scatter without crowding

1. Put desired flowers as direct children of one group. Child groups can be candidates. First set each silhouette, color and relative size.
2. Arrange the parent with Random scatter, Entire region, One random child. Try target 50 and size 0.12, then inspect; this does not guarantee 50 fit.
3. Fill region sets radius 0.5 and center zero, retaining size/count/seed. Use radius to tighten/loosen distribution and seed to change candidate choices.
4. Enable Avoid overlap with extra gap/minimum center distance initially zero. Check actual count, then add spacing. Hollow rings still use enclosing circles and cannot pack flowers inside their holes. Reduce instance size when count is low.
5. Keep design aspect on wide/tall canvases. Enable parent repeat and Tile preview for seams; avoidance includes across-edge neighbors.
6. Save a project. Expand the parent into nodes for individual flower movement; this fixes current layout/selection and supports undo.

## Fixed order and wide/tall canvases

For A,B,C,A,B,C, select Sequential/modulo on the parent and order direct candidates A,B,C. Grids show this clearly. Scatter uses generation order, not left-to-right screen coordinates. Seeds move points while candidate choice for a point index remains fixed; adding/removing/disabling/reordering candidates changes it.

Change canvas aspect while retaining instance design aspect. The region expands but each design keeps its proportions. Do not shrink the whole group to a square to fix one flower. Explicit stretch is for intended distortion. Aspect can rearrange scatter; changing export pixel size does not.

## Breathing halo

1. Find a compatible circle in the sidebar and click **＋ Add**. Try radius 0.62 and inner diameter 0.5 with zero feather if those controls are available.
2. Use Shape → Node colors → Custom coloring and Solid fill.
3. Set alpha 0.35 at progress 0, record 1 at 0.5 and 0.35 at 1, with smooth interpolation. Stop recording and play.
4. Duplicate for softer outside light with reduced alpha/extra feather, keeping the hole open. Choose additive only for the intended brightness.
5. Set cycle and export duration to 3 seconds, choose 24 FPS and omit the endpoint for 72 frames. Review the seam, including any additional time-based motion.

## Circular markers and multiple rings

1. Start with a small marker shape, then choose Radial arrangement.
2. Try one ring, 12 instances, radius 0.35, size 0.12. Count controls density, size controls markers and radius controls the ring.
3. Compare fixed/radial/tangent orientation. Add rings, inner-radius ratio and staggering while keeping children legible.
4. Group layers and key the parent rotation for whole-ring motion, not just individual markers.

## Transparent cutouts

1. Put base content first and a circular cutting node after it in one group.
2. Set the circle to Inverse mask in Composite; it affects earlier siblings only.
3. Verify a genuinely transparent checkerboard hole. If everything disappears, check mask size/order/scope.

## Beads or trails along a curve

Use a dot/small shape with Path arrangement. Edit Bézier controls, begin with equal-count placement and reduce instance size to avoid overlap. An end multiplier below one tapers size; tangent orientation suits elongated items. Size taper is not opacity fade; design content/animation/layers separately for fading.

## Tileable textures

Enable Seamless repeat and Tile preview. Start with Automatic, then try generic edge blending where appropriate. Inspect all edges/corners, especially after rotation or parent clipping. Export one texture, not the tiled inspection grid. Seamless spatial output does not establish temporal continuity.

## Turn preview observations into authored effects

- For a blurry icon, check the whole work at 32 px in 2D, then test device pixels under **Effect preview → Single sprite → Target size**. Compare alpha and additive blending over a local scene before changing the authored color, contour or delivery resolution.
- For particles or a curved trail in the exported image, compare size, spin and direction in the tests first. Build the motion using arrangements, paths and keys. Dissolve tests affect a swatch. To burn away actual content, add **Dissolve / burn** under **Composite → Post-processing** on the layer or outer group. See [Arrangement and compositing](layout-compositing.en.md).

## Troubleshooting order

| Symptom | Check first |
| --- | --- |
| Missing graphic | Clear search, categories and uses, then choose All. Distinguish examples from graphics. Check the [current catalog](ai-context.en.md) for exact names. |
| Previous canvas missing after opening an example | Check **File → Recent drafts** by timestamp, browser, site and tab. Back up important projects as ZIPs. |
| Cannot drag linked properties | Check active tracks, timing links during recording and Node bounds in 2D. Use the inspector for multiple instances or nested targets. |
| Parameter does nothing | Correct node/scope, trial versus default, actual formula usage, or old retained error preview |
| Animation value jumps back | Ordinary mode is track-controlled; Record edits keys and Base values edits underlying state |
| Motion without keys | Built-in time or UV scrolling |
| Still moving after disabling one clock | Built-in autoplay, keys, parent animation and UV |
| Clipped silhouette | Node/parent bounds, image scale, UV and final canvas; reset UV/reduce size to isolate |
| Wrong colors | Image mode, inherited/parent coloring, blend and postprocessing |
| All flowers at each point | Parent selected, arrangement enabled, instance content changed from whole group, direct-child candidates |
| Modulo looks random | Generation order differs from screen order; try grid and check candidate enabled/tree order |
| Avoidance generates few/no items | Actual versus target, size, gap, center distance, density/radius and conservative circles |
| More count still stays centered | Fill region, radius/offset, parent region/fit/density; count does not enlarge the sample area |
| Squashed rings in a banner | Image fit, instance design aspect, node/ancestor region fit and ellipse parameters |
| Editing one changes all | Shared arrangement content; save and expand first |
| Interior white remains | Edge-connected removal; disabling may also remove same-color subject regions |
| Keep only red artwork | Extract specified color and adjust tolerance/transition, not just background color |
| Missing ZIP manifest | Extract ordinary JSON collections; Skill ZIP is not a resource; use official export, not empty manifests |
| Jagged SVG | Source resolution, threshold, denoise/smoothing; oversampling cannot restore missing detail |
| Huge/slow SVG | Reduce detail/sampling/nodes/instances or keep an adequate bitmap |
| Export differs | Switch to B, exit solo and check output channel, canvas background and sample time. Local scenes, simulated bloom and test particles are view-only. |
| Atlas exceeds budget or flashes blank at the end | Review packing, then reduce frame size or count. Use the metadata frame count to skip empty cells. |
| Packed image looks transparent | Inspect current frame channels, including RGB ignoring alpha. Set A to constant 1 only when a fully opaque mask pack is intended. |
| Loop jumps | Run Check loop and tiling. Compare last-to-first, neighboring frames and the exact endpoint. Replay slowly, locate layers and inspect time, UV and keys. |
