# 06 · Animation and timeline

<!-- doc-language -->
[简体中文](06-animation.md) · [English](06-animation.en.md)
<!-- /doc-language -->

[Manual contents](README.en.md) · Previous: [Canvas and compositing](05-canvas-and-compositing.en.md) · Next: [Normals and 3D](07-normal-and-material.en.md)

Download the [breathing-star starting project](examples/animation-star.json), open it with **File → Open project**, then follow this chapter. It starts without keyframes.

## 1. Record a width animation

![Star width keyframes](images/en/animation-keyframes.png)

> Callouts: 1 Set the recording time; 2 Toggle Record; 3 Change the parameter to record.

1. Select the breathing-star node and open **Transform / Layout**.
2. Click **Timeline** below the preview. Check that the scope is the canvas or intended node and choose **Progress** for the ruler. **Layout → VFX workspace** also opens the timeline at the bottom.
3. Move progress to `0`, enable **● Record**, and set region width to `0.35`.
4. Move to `0.5` and set the same parameter to `0.8`.
5. Move to `1` and return it to `0.35`.
6. Disable recording and play. An animation cycle of 3 seconds makes the width change easy to inspect.

The screenshot changes only width, stretching the star horizontally. To scale proportionally, also record height or use the breathing-scale template. The first recorded change preserves the starting base state. You can also add keys explicitly with the button beside a parameter.

During playback, editable graphic parameters, colors, transforms, UV and batch parameters update without stopping the preview. Continuous slider changes preview live and commit as one undo operation; Record mode writes keys at the advancing cursor. Explicit timeline seeks, key dragging or switching recording/base-value modes pause for precise editing. Parameters controlled by existing tracks remain locked in ordinary mode; use recording or base-value controls.

## 2. Edit keys and curves

![Width animation curve](images/en/animation-curves.png)

> Callouts: 1 Switch to curves; 2 Inspect the parameter curve.

- Diamonds are keys. Select them to drag or edit time and value; use Shift or box selection for multiple keys.
- Timeline tools copy, paste and delete keys and adjust time snapping and zoom.
- **Curves** shows the rate of change. Choose linear, smooth, hold or custom tangents. Enums and switches change discretely.
- Track modes replace, add to or multiply the base value. Start with absolute/replace mode.
- **Base values / Edit base value** temporarily bypasses this node's parameter animation. Exiting restores animation; tracks remain in saved projects and exports.

When a width track exists, ordinary edits are controlled by animation. Use base-value mode for the underlying state, or Record/key editing for a particular time.

![Animation control states beside a parameter](images/en/parameter-states.png)

> Callouts: 1 Parameter is animation-controlled; 2 Record changes at the current time; 3 Edit the base value.

**Animation controlled** means the input and reset button are currently governed by a track. **Record changes** edits the current time; **Edit base value** edits the underlying state. The active mode is shown beside the parameter. Pausing the track or disabling this node's parameter animation restores normal editing.

“Currently inactive” describes a parameter dependency; its setting is retained. Increase smoke blending above zero before adjusting smoke, set nonzero UV speed before changing scroll direction, or enable a contour before editing its width. Dependency guidance updates with timeline evaluation.

### Mark beats and retime keys

1. Choose **Progress**, **Frames** or **Seconds** in the timeline toolbar and enter a position in the adjacent field. For a 2-second cycle at 30 export FPS, progress 0.5 is frame 30 (counting from 0), or 1 second. Choose **Snap to export FPS** separately to align dragged keys to frame boundaries. Local rulers use the canvas cycle too. Parent speed changes and loops can affect actual playback times.
2. Expand **Timing**, position the playhead, choose **Charge**, **Burst**, **Impact** or **Decay**, then click **Mark playhead**. Click a marker to jump to it or **×** to remove it. Marking the same beat again in the same scope moves it.
3. Shift-select keys across layers. **Shift** moves all selected keys, **Time scale** changes their spacing relative to the earliest selected key, and **Stagger** adds a delay in the order you first selected each layer. Shift and stagger use the ruler units. With **Frames** selected, enter `0`, `0.5` and `2`, then click **Retime keys**. This halves the spacing and adds delays of 0, 2 and 4 frames to the first three layers. Keep the result within each layer's editable interval.

## 3. Apply animation templates

Select a node, expand **Add track / animation template**, choose a template and click **Apply template**. Alongside breathing scale, fades, rotation, pop, slide and UV scrolling, try these templates on separate effect layers.

| Template | Motion |
| --- | --- |
| Charge up | Opacity builds to a late peak, then fades out |
| Impact flash | A sharp flash at the start drops off quickly |
| Afterglow | An early peak gives way to a long fade |
| Expanding wave | The region grows from zero to its original size while flashing and fading |

The first three templates write opacity keys. Expanding wave also writes region width and height keys. Templates replace matching tracks and keep unrelated tracks. Save a project copy before replacing existing animation.

### Link layers with group controls

Select a group with children and open **Shape → Group controls → ＋ Add control**. Give it a name, choose a control type, check the target layers and click **Save links**. Adjust the new control in the group inspector.

- **Position XY** lets you drag a handle or enter X and Y to set the same local coordinates on every target. Choose layers with a common parent. In the holographic shield impact example, select the top group and open Shape. Drag the gold ring on the 2D canvas to move both the flash and the ripple. The canvas handle appears for a single unarranged group with direct child targets.
- **Mapped value** links one property per layer to the slider. Enter distinct values for 0% and 100%. For example, grow a ring's width from 0.2 to 1 while reducing a flash layer's opacity from 1 to 0. Playback end cannot precede the start. Repeat count takes effect during looping. Turn off recording to adjust controls that include either timing property.
- **Solid tint** switches each target to an independent solid fill in the chosen color. Leave layers with gradients you want to keep unchecked.

## 4. Intervals, loops and local time

The **Animation** inspector defines a node's start/end progress in its parent, one-shot/loop/ping-pong playback, repetitions and hold/hide behavior outside its interval.

Double-click a node interval or choose **Enter selected node** to edit local time. **Return to canvas time** restores the full scope. Parent loops and nonlinear mappings may display read-only projections; repeated preview diamonds are not independent keys.

Per-instance animation phase offsets stagger repeated instances, useful for pulses or sequential flower appearances.

## 5. Generator time differs from keyframe time

| Time | Controls |
| --- | --- |
| Node-local progress from 0 to 1 | Parameter keys, intervals, looping and curves |
| `time` in seconds | Built-in formula/generator motion |

Graphics with built-in motion can expose autoplay, speed and offset. Disabling autoplay allows a fixed shape time. Stopping one time mechanism does not necessarily stop the other.

Loop playback does not guarantee matching endpoints. For seamless sequences, check keys, built-in seconds, UV scrolling and instance phase together. Animation cycle controls 0→1 progress speed; independent export duration and FPS control frame count. A 2-second cycle exported for 6 seconds records three cycles while formula seconds keep advancing; see [Export](08-export.en.md).
