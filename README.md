# Christmas cabin

**[Visit the cabin](https://cadmusthefounder.github.io/xmas-cozy/)**

Choose **Explore** to reveal the objects you can tap. Open the envelope for two lines from [Lord Byron’s *She Walks in Beauty*](https://www.poetryfoundation.org/poems/43844/she-walks-in-beauty). Choose **Look up** to watch a shooting star.

Choose **360°** to look around from a fixed position. Swipe or drag to turn, pinch or scroll to zoom, or use the arrow and +/- keys. Fire, Fjord and Nook turn the camera to preset directions. Close the view to return to the interactive scene.

Tap the tree, fireplace, candles or window. Hold and drag to carry a warm light around the room. Tap the mugs to pick a topping. Ambience controls the room lights, snow and aurora. Sound starts muted.

## How it works

The relighting follows [KANA’s single-photo lighting experiment](https://x.com/KanaWorks_AI/status/2130907191117062567). Both layouts have four independent Nano Banana 3 edits of the original photo, each with just one light source switched off. The same model supplied depth and camera-space normals. These maps approximate the scene geometry.

`tools/layers.py` registers the images at 1/50-pixel precision, corrects exposure from unaffected regions and filters connected components in the linear-light difference. It exports lossless WebP light layers. The runtime only needs the processed assets in `media/`.

Three.js r181 and TSL composite the lights, using linear subtraction for dimming and a reversible Reinhard curve for extra light. The movable light uses reconstructed view positions, GGX highlights and 18 depth samples for contact shadows. Three.js falls back from WebGPU to WebGL 2.

The fire uses two original Muse Video 2 clips generated from the stove crops. The video loops have no audio track. Per-frame luminance drives reflected light. A separate wood crackle track plays on demand.

The separate 360° view projects a 4096 × 2048 Nano Banana 3 panorama onto a sphere, with the fire and snowfall on matching spherical patches. The unseen sides of the room are imagined. It loads on demand and keeps the fire, snow and motion settings. Other lighting and tabletop changes apply only in the main scene.

## Local development

Run `npm ci`, then `npm run build` and `npm run dev`. Rebuild after changing TypeScript. GitHub Pages serves the root of main, including the compiled `build/room.js`. No API key is required.
