# 11 · Custom panel layouts

<!-- doc-language -->
[简体中文](11-workspace-layout.md) · [English](11-workspace-layout.en.md)
<!-- /doc-language -->

[Manual contents](README.en.md) · [Quick start](01-quick-start.en.md)

The node tree, sidebar library, canvas preview, inspector and timeline can be positioned independently. Enlarge the canvas, move parameters closer to the preview, or reserve more room for animation editing.

The default places **Graphics library, Node tree, Canvas preview, and Inspector** from left to right in four full-height columns, using approximately 15%, 13%, 50%, and 22% of the width. Existing current and named layouts are retained. Choose **Layout → Restore default layout** to return to four columns.

For multilayer animation, choose **Layout → VFX workspace**. Switch between the node tree and graphics library tabs on the left, preview the canvas in the center and adjust parameters on the right. The [timeline](06-animation.en.md) spans the bottom, and the atlas check opens at the top of the inspector.

![Crystal shards at the Impact marker with the frame ruler and atlas check](images/en/vfx-workspace.png)

> Callouts: 1 Choose Frames on the ruler; 2 Jump to Impact at frame 12; 3 Generate the thumbnail grid; 4 Click a cell in the 7 × 7 grid to inspect that frame.

Try [Frost nova · Crystal shards](13-effect-presets.en.md#complete-ability-effects). Choose **Frames**, click **Impact**, then click **Generate thumbnail grid**. Counting frames from zero, frame 12 is the sixth cell in the second row. Click other cells to inspect the shards and rings frame by frame.

## 1. Drag, split and merge tabs

![Drag tabs and separators](images/en/workspace-docking.png)

> Callouts: 1 Drag a panel title tab; 2 Drag a separator to resize; 3 Layout menu.

1. Drag a panel's title tab, such as Graphics library.
2. Move it to a target panel's left, right, top or bottom edge. Release when the blue docking region and docking hint appear to create a split.
3. Move to the target's center and release on the merge-tabs hint to share its space. Click tab names to switch panels.
4. Drag a separator to resize only the panels immediately beside it; other separators stay in place. This also applies to panels stacked vertically. Resizing stops at the adjacent panels' minimum size without pushing other panels. Focus a separator and use arrow keys for small adjustments, or Home/End for the available limits. Press Esc during a drag to cancel. Resizing the browser window still scales the overall layout proportionally.

Press **Esc** to cancel dragging. Panel content, selection, parameters and canvas undo history remain intact. Dragging a panel tab differs from dragging a node in the tree.

## 2. Float, close and reopen panels

![Floating inspector inside the webpage](images/en/workspace-floating.png)

> Callouts: 1 Move with the handle; 2 Resize with the corner handle; 3 Drag the tab to dock again.

- Click **↗** to float the active tab inside the webpage, or Alt-drag its tab.
- Move a floating window with the handle on the left of its title bar, and resize it with the handle on the right of its bottom edge. Both handles have space separate from tabs and scrolling content.
- Drag its title tab onto another panel to dock or merge it again.
- **×** closes the active tab. Reopen it by checking its name in **Layout**; canvas content is retained.

Floating windows stay within the page. Click **Timeline** below the canvas to toggle the panel. Recording or adding a track also opens it automatically. A newly opened timeline spans the bottom of the workspace by default. Drag it like any other panel. Saved layouts keep their timeline position.

## 3. Save a workspace

![Layout menu and named saving](images/en/workspace-layout-menu.png)

> Callouts: 1 Enter a layout name; 2 Save the current layout; 3 Reopen closed panels; 4 Restore the default layout.

1. Arrange panels, then open **Layout**.
2. Enter a name and choose **Save current layout**. Saving the same name replaces it; up to 12 named layouts are supported.
3. Select a saved name and **Apply layout**, or delete an unneeded saved layout.
4. **Restore default layout** starts over; **Resource browsing layout** enlarges the sidebar library, **Animation layout** opens a separate timeline, and **Focus canvas** displays only the preview.

The current layout is remembered automatically and restored after reload. Named layouts let you switch between working arrangements.

Layouts store panel positions, proportions, tabs and visibility. Nodes, graphics, parameters, animations and project files keep their own persistence. Layouts belong to the current browser and origin: they are not stored in project ZIPs, shared with canvases or synchronized across devices. Switching layouts does not replace **File → Save project**.

## 4. Preview and inspector

### Temporary focus, small previews and A/B comparison

- Click the canvas to focus it, then press **Tab** to temporarily hide other panels. Press **Tab** again or **Esc** to restore the previous layout. The focus button beside the zoom controls also toggles this view. Tab still moves between fields when you are typing.
- In 2D, choose **32 px**, **64 px** or **128 px** from **Zoom**. The longer edge of the canvas uses that many CSS pixels, so you can check the silhouette and highlights at icon size. Export dimensions stay the same.
- In the 2D composite preview, click **Set A**, keep editing the current version B, then click **A** or **B** to compare. Setting A again replaces the reference. Exports use B even when A is visible. If the controls are unavailable, exit solo preview, local animation preview or resource trial editing and return to the 2D composite.

### Preview an atlas on demand

Expand **Atlas check** at the top of the inspector to see the atlas dimensions, columns, rows, frame count, empty cells and pixel budget. Changing **Frame width** or **Columns**, or choosing **Apply suggested layout**, updates export settings. Click **Generate thumbnail grid** to draw frames in export order. Click a filled cell to view its frame on the canvas. Selecting a layer collapses the check. Regenerate after editing the design. For more than 256 frames, click **Open export settings** to preview in the [export window](08-export.en.md).

### Find and favorite parameters

Select a single node and click **Filter fields** at the top of the current inspector tab. Search by label or variable, or choose **Changed**, **Keyed**, **Favorites** or **Locked**. Switching nodes or tabs clears the filter.

With the filter open, click the star beside a parameter to favorite it. Click the lock beside a graphic parameter to exclude it from **Randomize**. You can still edit locked values manually. Favorites and locks are stored in this browser and shared across instances of the same graphic.

### Other display settings and parameter order

- Expand **Categories** to filter the sidebar library; the collapsed summary retains the active selection. **View** switches between grid/list and collapses or expands graphic groups. Bottom-docked lists keep a separate scrolling thumbnail area.
- The Shape tab starts with graphic parameters and node colors. Existing custom orders are retained. **Parameter layout → Reset module order for this tab** resets only that tab, preserving panel positions, section expansion and pinned controls.
- Wide inspectors align labels, sliders, values and action buttons on one row. Narrower inspectors wrap the controls; very narrow inspectors place sliders on their own row, with values, reset and keyframe buttons below.
- **Save as resource** saves the current preview, with a scope hint for canvas, trial or solo preview. Node selection alone does not narrow the save. Existing personal resources offer **Save changes**; project saving remains in **File**.
- Play and scrubbing stay beneath the canvas; cycle duration, restart and node time are under **Playback settings**.

## 5. Themes, controls and density

Toolbar **Appearance** offers seven complete themes: Carbon & Gold, Ink & Cinnabar, Moon White, Celadon & Gold, Porcelain Moon, Dunhuang Minerals and Lotus & Lavender. The default Carbon & Gold uses neutral black/gray surfaces and warm gold. Themes define their own brightness without separate light/dark or system-following modes.

Control style, tab shape and Compact/Comfortable density are independent. Four custom interaction colors cover actions, selection, navigation and parameter controls. Selecting a theme restores its recommended colors; changing control style retains the theme. Preview changes, then **Save appearance** to retain them; Cancel or Esc restores all opening settings. Appearance does not change artwork colors, project data or exports and is separate for each device/origin.

Long dialogs scroll their middle content while titles, close controls and bottom actions remain reachable. Floating-panel titles and resize handles also stay separate from scrolling content. See [Interface design rules](ui-design-guidelines.en.md).
