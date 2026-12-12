# 07 · Normals and 3D preview

<!-- doc-language -->
[简体中文](07-normal-and-material.md) · [English](07-normal-and-material.en.md)
<!-- /doc-language -->

[Manual contents](README.en.md) · Previous: [Animation](06-animation.en.md) · Next: [Export](08-export.en.md)

Open the [animated-caustics material example](examples/water-caustics.json) to reproduce the screenshots, or add your own image to the canvas.

## 1. Color, height and normals

| Texture | Meaning | Use |
| --- | --- | --- |
| Color | Surface color and alpha | Ordinary textures, decoration and effects |
| Height | Brightness represents relative elevation | Inspect height input and generate normals |
| Normal | Blue/purple RGB encodes surface direction | Simulate relief under material lighting |
| Custom RGBA | Pack height, normals and other data by channel | Match a consuming material's inputs |

## 2. Inspect height on the canvas

![Height preview of animated caustics](images/en/height-preview.png)

> Callouts: 1 Select Height as the texture channel.

Choose **Texture channel → Height** for grayscale. Color images use luminance multiplied by alpha, so brightness variations inside an opaque image contribute to normal generation. Formulas and generators contribute their scalar/height output.

This infers relief from brightness; it cannot accurately reconstruct real geometry from a photograph. Shadows, highlights and paint can all be interpreted as height. Start with a clear height map when you need predictable results.

## 3. Generate normals and adjust settings

![Normal texture and generation settings](images/en/normal-preview.png)

> Callouts: 1 Select Normal; 2 Adjust normal strength; 3 Choose the normal algorithm.

1. **Texture channel → Normal** displays the generated normal texture.
2. **Normal strength** controls slope. Zero produces a flat normal; increase gradually from the default.
3. Choose **Sobel** or **Scharr** and compare edge detail.
4. **Flip X/Y** reverses the corresponding normal components to match the consuming application.
5. **Invert height** swaps raised and recessed areas. **Normal pre-smoothing** reduces noise and sharp detail.

Generation settings are saved in the project, support undo, and affect exported Normal or normal channels in Custom RGBA. They change generated data, unlike preview lighting controls.

Strength and pre-smoothing are normalized to a canvas short side of 512 pixels. Interactive sampling, full-quality rendering after release and exports at different sizes share the same strength scale. Sampling size can still change detail clarity.

## 4. Inspect lighting on a 3D material

![Generated normals on a sphere](images/en/material-preview.png)

> Callouts: 1 Switch to 3D material; 2 Choose a sphere or plane; 3 Drag to inspect lighting.

Select **Preview mode → 3D material** in the same preview area:

- Choose sphere, plane or cube and drag to rotate the view.
- Normal mode uses a neutral material to show relief lighting; Color shows a flat surface pattern, and Height shows grayscale.
- Light direction, main light intensity and ambient light intensity control preview lighting. The main light controls direct diffuse lighting and highlights; ambient light provides uniform fill so shaded surfaces remain visible. Both can be set to 0; their defaults are 1 and 0.18, respectively.
- Roughness, metalness, texture repeat and reset view aid inspection. Ambient light is simplified fill lighting without HDR environment reflections.
- Return to 2D canvas for selection, movement and UV editing.

This is a material preview, not a modeling or extrusion tool. Models and lights are not exported. Use Color when you want a graphic printed flat on the model without relief.

For fire, smoke or slash trails over backgrounds, choose **Effect preview** instead. See [alpha versus additive blending](05-canvas-and-compositing.en.md#6-inspect-effect-blending-on-backgrounds).

## 5. Confirm the export channel separately

Choose **Export… → Output content → Normal**. Changing the preview channel does not automatically change export settings, preventing an inspection step from changing delivery output.

The export is still a flat normal-map image. In your engine, import it as a normal map and connect it to a material that supports normals. The consuming application determines the direction convention.

## 6. Effect tests

Choose **Preview mode → Effect preview**, select a test, then open **Test settings**. Play or scrub the timeline while adjusting the controls. Press Esc or choose Close to dismiss the panel. The background, blend, test controls and exposure affect only the preview. They leave your project and exports untouched.

![Crystal shards at Impact used as particles with alpha and additive blending](images/en/effect-lab-particles.png)

> Callouts: 1 Choose Particles; 2 Open Test settings; 3 Adjust count, lifetime, size, spin and gravity; 4 Simulate HDR and bloom; 5 Scrub to compare alpha and additive blending.

Open [Frost nova · Crystal shards](13-effect-presets.en.md#complete-ability-effects), stay on the initial Impact frame and choose **Particles**. Keep the dark background and both blend modes visible. Increase the particle count until bright centers merge in the additive view. Try smaller particles or lower the preview exposure to see when individual particles become distinct again.

| Test | What to inspect |
| --- | --- |
| Single sprite | Check the silhouette and transparent edges. Under **Target size**, choose Relative or display the long side at 32, 64 or 128 device pixels. If a small pane clips a fixed-size sprite, switch to a single blend mode. |
| Overlap | Stack 2–6 copies and adjust their spread and time offset. Zero offset shares one frame. A nonzero offset samples each copy separately in seconds and wraps across the animation period. Compare simultaneous and staggered bursts. |
| Particles | Adjust count, lifetime, gravity, scale variation and random spin. Particles share the current texture frame while each trajectory and fade evolves independently. Fixed pixel sizes set the reference emission area. Particle scale and variation determine the individual sizes. |
| Trail | Wrap a horizontal texture along an arc. Adjust its angle, width, taper and scrolling speed. Reverse scrolling to test UV direction or set it to zero to inspect the mapping. |
| Dissolve | Use luma × alpha or alpha from the current texture to dissolve a test swatch, darkest areas first. Progress follows the current timeline by default. Disable following to adjust the threshold manually and inspect the rim width. |

**Background → Local scene** accepts PNG, JPEG and WebP files up to 32 MB and 16,777,216 pixels. The centered image covers each viewport and stays in memory on the current page. It is excluded from your personal library, project, exports and MCP preview captures. MCP uses a dark backdrop instead. To release the image, clear the scene, reset the effect preview or reload the page.

Enable **Simulate HDR and bloom** to adjust exposure, highlight extraction above the threshold, tone mapping and bloom using the floating-point texture where available. The panel indicates the limits of 8-bit input on other devices. Verify final colors and dynamic range in your target engine. Staggered copies, pixel readbacks and bloom add overhead. Reduce the copy count or target size to lighten the workload.
