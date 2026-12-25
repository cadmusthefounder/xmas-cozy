# Christmas cabin

**[Visit the cabin](https://cadmusthefounder.github.io/xmas-cozy/)**

Drag or swipe to look around. Pinch or scroll to zoom. **360°** turns toward the reading nook and **Home** brings you back to the fire. You can also use the arrow keys, +, − and Escape.

- Choose **Explore** or hover over an object to see what you can touch.
- Open the present and shake the snow globe. Tap the envelope, then close the letter and watch the sky.
- Turn toward the open book or the bookshelf to read. Swipe to turn the page.
- The radio and the music button play *After Snowfall*, an original instrumental. The speaker controls the fire crackle. Both start muted.
- Hold and drag to move a light. Under **Lighting**, switch off **Room lights** to leave the fire, candles, Christmas lights and blue light from the windows. Each source has its own control.
- Under **Weather**, choose clear skies, snow or rain. Adjust wind and fog, or tap a window to see the northern lights.

## Inside the scene

The design draws on [Manshausen](https://www.manshausen.no/), [Mountain Cabin in Telemark](https://eumiesawards.com/heritageobject/mountain-cabin/) and [Van Peborgh Lodge](https://www.claessonkoivistorune.se/projects/van-peborgh-lodge/). Each screen orientation has a dedicated front photograph and an imagined 4096 × 2048 surround. The front image and the sphere share a camera and a fixed viewpoint. The original fire, glass, letter and controls stay in place as the camera turns.

The front lighting follows [KANA’s single-photo experiment](https://x.com/KanaWorks_AI/status/2130907191117062567). Nano Banana 3 supplied separate edits with individual lights off, a moonlit interior, shadows, clear glass, depth and normals. The Python tools register the source passes and extract light and weather textures. The depth and normals approximate the scene geometry.

Three.js and TSL combine the lights in linear space. The moving light uses GGX highlights and 18 depth samples for contact shadows in the front view. Around the sides and back, lighting uses angular falloff. Three.js falls back from WebGPU to WebGL 2. Weather is animated on both windows.

Two perspective crops of an original Muse Video 2 clip fill the stone hearth. Frame brightness drives nearby reflections. The soundtrack was generated with Sound. The letter quotes [Lord Byron’s *She Walks in Beauty*](https://www.poetryfoundation.org/poems/43844/she-walks-in-beauty). The book uses the first and last stanzas of [Elinor Wylie’s *Velvet Shoes*](https://en.wikisource.org/wiki/Nets_to_Catch_the_Wind/Velvet_Shoes).

## Local development

Run `npm ci`, `npm run build` and `npm run dev`. Rebuild after editing TypeScript. GitHub Pages serves the root of the main branch, including the compiled `build/room.js`. No model credentials or external services are required at runtime.
