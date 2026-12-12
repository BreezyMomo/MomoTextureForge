# Frequently asked questions

<!-- doc-language -->
[简体中文](faq.md) · [English](faq.en.md)
<!-- /doc-language -->

[Manual contents](README.en.md)

## Why is the canvas empty after adding to the sidebar library?

The sidebar and manager show the same library. Click **+ Add** on a graphic card to create an independent instance on this canvas. A search result marked as an example opens a separate canvas. See [Graphics library](02-graphics-library.en.md).

## Where is my previous canvas after I open an example?

Go to **File → Recent drafts** and check the thumbnails and timestamps. Reloading a tab prioritizes its own draft. A fresh editor prefers the latest regular canvas. Drafts belong to this browser and site. Use **File → Save project** before clearing site data. [Learn about drafts and projects](01-quick-start.en.md)

## Where are the inspector parameters?

Select a graphic or group. Open **Filter fields** on the current tab, clear the search and select **All**. Some settings depend on the active arrangement or mode. Locking a value excludes it from randomization and still allows manual edits. See [Inspector filters](11-workspace-layout.en.md#find-and-favorite-parameters).

## Why can I not change a parameter?

An animation track may control it. Use **Base values** for the underlying state or enable recording to edit a time. Also check whether an export is running.

Playback itself does not lock ordinary parameters or pause when adjusting sliders, colors or transforms. Explicit timeline seeking or switching recording/base modes still pauses. See [Animation](06-animation.en.md).

## Why does a static website still need a local MCP service?

The page edits/renders, while both it and the AI client connect to one local service. Browser WebSocket connections are clients and cannot listen as a local MCP server. Install the Authoring Skill and send its startup instructions to AI, which prepares and starts the service; users need not manually install prerequisites. See [Three-step connection](10-ai-and-help.en.md).

## Why does AI see only read tools or lack the new export route?

Check that the updated Authoring Skill is loaded, the new service is running, the client refreshed its MCP tool list and the intended page is enabled. Installed files do not update old processes or client caches. Use forge_pages/forge_schema before requested edits; an old tool list does not authorize unrelated page automation. See [Connection and updates](../skills/texture-forge-author/references/live-editor.en.md).

## Why can the webpage display an effect that Unity Shader export rejects?

The editor has a complete native rendering flow; Unity export covers implemented graphic adapters and handdrawn postprocessing only. Inspect the support report's nodes, parameter paths and reasons. Unsupported content is not silently omitted, substituted or frozen. Native image/animation export remains available. See [Shader categories and export](14-shader-reference.en.md).

## Why did node shortcut bindings or appearance not follow me to another device?

Pins, module expansion/order, panel layouts and appearance are preferences for the current browser and site, outside project and resource files. Choose **All nodes, including new nodes** in a pin's scope menu for a common shortcut. Preview insertion retains bindings within the same browser; set them again on another device. See [Node shortcuts](05-canvas-and-compositing.en.md#pin-common-settings-to-the-node-tree).

## Why does a color texture look raised in 3D?

Check the preview channel. **Color** displays a flat pattern; **Normal** displays lighting from generated normals. Ordinary artwork does not need to be treated as height. The model and lights are inspection aids.

## Why does export still produce color after I viewed normals?

Preview and export channels are independent. Choose **Output content → Normal** in Export; see [Normals](07-normal-and-material.en.md).

## Why does a looping animation jump at the seam?

In animation export, choose **Check loop and tiling → Run check**. Compare the actual last frame, the exact endpoint and the first frame. Watch the seam at quarter speed. Check keyframe endpoints, formula time, UV scrolling and per-instance phase. A deliberate impact flash can trigger a warning, so inspect the motion before editing. [Check animation loops and tile seams](08-export.en.md#check-animation-loops-and-tile-seams)

## Why can 1.6 seconds at 30 FPS produce 49 frames?

There are 48 sample intervals. Including both endpoints gives frames 0 through 48. The [Crystal shards example](13-effect-presets.en.md#complete-ability-effects) fills a 7 × 7 grid this way. For a seamless loop, **Omit export endpoint frame** usually gives the desired 48 frames, numbered 0 through 47. Download atlas metadata JSON separately and keep the project ZIP for editing.

## Why are reference A and my local scene missing from the export?

The 2D comparison shows A for reference. Export uses the current design B. Particles, trails, local backgrounds and simulated bloom in [Effect tests](07-normal-and-material.en.md#6-effect-tests) only affect the preview. For elements you need in the final image, add assets to the canvas, set node effects and check the export background and channel.

## Why does opening a project leave my sidebar library unchanged?

A project restores the canvas and its dependencies. The personal library continues to read from the currently linked folder. To move reusable items, save them to the library and export resources.

## Why is my data missing on another port or in offline HTML?

Drafts, preferences and folder permissions are isolated by browser and origin. Personal resources come from the local library folder; reopen the same folder to read them. Startup guides legacy browser resources into a folder and removes them after verification. Back up project ZIPs and library folders or resource ZIPs.

## Which image remains after a preview fails?

It may be the last successful image. Read the error before saving. Retry with lower resolution, fewer nodes or fewer instances. If the GPU context is lost, close other demanding pages before retrying.

## Why does SVG differ from the PNG?

SVG/PSD vector contours extract single-color paths from sampled alpha. Gradients, feathering and semitransparency are simplified. Use PNG or suitable layered PSD output when the original pixel appearance matters.

## Can a processed image recover its source file?

The editing draft can compare the original, but saving a processed bitmap bakes the result without retaining the full processing history. Keep the source separately; see [Images](03-images-and-svg.en.md).
