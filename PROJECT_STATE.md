# Cave Engine

A persistent cave reinterprets Plato’s allegory through the evolution of media. Daylight outside remains visible as the mechanisms of projection change.

## Completed milestones

1. **Plato’s Cave.** Firelight reveals three seated figures and casts the silhouettes of an urn, bird and ring onto procedural rock.
2. **Cinema.** The stage control crossfades firelight into a projector and an original silent-film loop. The film revisits the bird as a moving image. Viewers can return to firelight. Paused and reduced-motion modes switch stages immediately.

3. **Television.** Cinema fades into a wood-cabinet CRT carrying a looping evening news broadcast and station test pattern. The same seated figures and daylight opening stay in frame. Stage controls work in both directions.

4. **Internet.** Television fades into a desktop computer with a searchable directory of linked pages. The controls beside the scene update the monitor when the viewer searches or follows a link. The three figures and daylight opening stay in frame.

5. **Social Media.** The desktop gives way to three personalized feeds. Like and Skip adjust topic weights in the middle feed. Reset restores the initial ranking. The other two feeds illustrate different viewing histories. Daylight remains visible beside the displays.

6. **Artificial Intelligence.** Three personalized feeds fade into a single prompt-driven projection. Viewers can change the subject, setting and time of day, or generate another variation. The daylight opening remains visible on the right.

## Architecture and decisions

Vite serves the vanilla JavaScript app. The shared Three.js scene, camera, figures and exterior remain mounted while the chapters change. `src/core/timeline.js` interpolates stage progress. `src/eras` owns the era-specific lights, props and film. Cinema uses a 480 × 270 canvas texture updated at 16 frames per second. Television uses a 352 × 264 canvas texture updated at 15 frames per second. The Internet stage updates its 480 × 360 canvas texture only when the viewer interacts. The directory uses local content. Social Media ranks a local set of posts with in-memory topic weights and redraws its 224 × 384 textures on interaction. The AI exhibit is an offline procedural simulation. It composes a 640 × 360 canvas from supported prompt keywords and a deterministic variation seed. The fire uses one static 1024-pixel shadow map. Assets are procedural.

The WSL production build passed. Chrome checks covered forward and reverse transitions, stage bounds, the shared canvas, desktop and mobile framing, pause and reduced-motion behavior. WebGL 2 is required. Performance on Intel HD 520 still needs a device test.

## Next pass

All six eras are implemented. The next pass is to test performance on older integrated graphics and refine the experience based on that device test.
