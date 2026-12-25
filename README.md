# Christmas cabin

**[Visit the cabin](https://cadmusthefounder.github.io/xmas-cozy/)**

Drag or swipe to look around. Pinch or scroll to zoom. **360°** turns toward the bed and **Home** brings you back to the fire. You can also use the arrow keys, +, − and Escape.

- Choose **Explore** or hover over an object to see what you can touch.
- Tap the stocking for a date ticket or the mugs for toppings.
- Finish the heart on the frosted window with a finger. Tap the glass to step back and see your drawing in the room. The eraser clears just your part. Tap the paper star to switch the garland lights on or off. Close the letter and watch the sky.
- Look left for the illustrated book. Tap Juniper in her little house to lean in and hear her meow. Tap elsewhere in the room or press Escape to return to your previous view.
- Flip a card on the blanket or turn over the photo by the bed. The cards just ask questions. The site collects no answers.
- The shelf holds three photos. Swipe through them, then try the kettle or the radio.
- The music and crackling fire start together on load or on your first tap if your browser blocks autoplay. Tap the speaker to mute or resume. Under **Sound**, choose music, fire crackle or both. The radio controls the music. An explicit mute silences Juniper too.
- The room lights start off. Hold and drag to move a light, or use **Lighting** to adjust the lights and shadows.
- Under **Weather**, choose clear skies, snow or rain. Adjust wind and fog, or tap a window to see the northern lights.

## Inside the scene

The design draws on [Manshausen](https://www.manshausen.no/), [Mountain Cabin in Telemark](https://eumiesawards.com/heritageobject/mountain-cabin/) and [Van Peborgh Lodge](https://www.claessonkoivistorune.se/projects/van-peborgh-lodge/). Each screen orientation has a dedicated front photograph and an imagined 4096 × 2048 surround. The front image and the sphere share a camera and a fixed viewpoint. The original fire, glass, letter and controls stay in place as the camera turns.

The front lighting follows [KANA’s single-photo experiment](https://x.com/KanaWorks_AI/status/2130907191117062567). Nano Banana 3 supplied separate edits with individual lights off, a moonlit interior, shadows, clear glass, depth and normals. The Python tools register the source passes and extract light and weather textures. The depth and normals approximate the scene geometry.

Three.js and TSL combine the lights in linear space. The moving light uses GGX highlights and 18 depth samples for contact shadows in the front view. Around the sides and back, lighting uses angular falloff. Three.js falls back from WebGPU to WebGL 2. Weather is animated on both windows.

The fire and Juniper use Muse Video 2 loops. Both fireplace views fade to unlit frames made from their own footage, so the logs stay put. The brightness of each frame drives the light on the stone. Sound generated the original instrumental *After Snowfall* and Juniper’s meow. The letter quotes [Lord Byron’s *She Walks in Beauty*](https://www.poetryfoundation.org/poems/43844/she-walks-in-beauty).

## Local development

Run `npm ci`, `npm run build` and `npm run dev`. Rebuild after editing TypeScript. GitHub Pages serves the root of the main branch, including the compiled `build/room.js`. No model credentials or external services are required at runtime.
