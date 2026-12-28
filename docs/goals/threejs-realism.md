# Jogjarama — lightweight 3D realism roadmap

**Status:** proposed implementation specification · **Reviewed:** 2026-12-28 · **Target:** `main`, Jogjarama 2.0.0 / Three.js 0.188.0  
**Suggested repository destination:** `docs/goals/threejs-realism.md`  
**Objective:** improve the believable three-dimensional appearance of Yogyakarta at street, diorama and regional scales without materially increasing runtime resource consumption.

## 1. Executive decision

Keep Ringan, WebGL2, Three.js, the custom GLSL materials and offline Node baking pipeline. Do not replace them with a generic game engine, a scene of individual Mesh objects, or a full PBR/post-processing stack. Prioritize silhouettes, lighting, material response, coherent atmospheric depth and locally appropriate architectural detail. Allocate detail by projected screen size, not by the total number of objects in the map. Reinvest savings from far geometry and hidden surfaces in near-camera appearance.

This is a static repository review, not a measured implementation. All new thresholds and budgets below are proposals to validate on hardware. No files in GitHub were modified.

## 2. Existing architecture and constraints

The [README](https://github.com/zakusworo/Jogjarama/blob/main/README.md), [engine documentation](https://github.com/zakusworo/Jogjarama/blob/main/docs/ringan.md), [AGENTS.md](https://github.com/zakusworo/Jogjarama/blob/main/AGENTS.md) and selected source files were inspected on the default branch. The recursive tree returned SHA `7d7891b7f4b2f2fb94ddf832eb1aa6e172ce0a94` (tree, not commit).

- Main map: 5.75 × 7.8 km, 157,908 buildings, 13,755 street stretches; 12 additional regional maps and 76 places.
- Offline bake produces gzip-compressed 500 m tiles; packed static vertices occupy 16 bytes. Wall/roof details use 24-byte oriented-box records and 125 m detail cells.
- Custom shaders already generate recessed windows, roof patterns, reflections, road markings, cloud shadows, wet surfaces, damage and fog. Do not duplicate those systems.
- `Mesin` uses custom depth-only and shadow passes; nearby buildings have a depth prepass, cached sun shadows and simpler far materials. `Kawanan` and `Rombongan` batch dynamic instances. `hutan.js` selects tree detail and sorts near-to-far.
- Existing detailed cars switch near 62 m, motorcycles near 48 m, pedestrians near 34 m; building attachments are visible up to ~430 m, small ones ~95 m. Existing thresholds are starting points, not additional layers.
- Important nuance: `mesin.js` schedules base tile loading until all tiles arrive; detail tiles are distance-loaded and released. This is not necessarily a fully bounded base-tile residency system.
- Cloud appearance is already generated in `F_LANGIT`, ground cloud shading in `mega()`, reflections in `pantulan()` and `cermin()`, with weather and light uniforms set in `Mesin`. Enhance these instead of introducing a second sky dome.
- Rules: metres, +X east, +Y up, +Z south; preserve OSM evidence and IDs; deterministic bake; no `Math.random()` in bake/world code; no per-frame mesh construction; **never lower drawn resolution to gain frames**; bilingual UI; preserve licence/attribution and simulation disclosures. Read relevant dossiers and `ringan/DESIGN.md` before edits.

### Baseline (repository-reported, not independently reproduced)

| Scene | Reported result |
|---|---:|
| City / Prambanan / Baron / Glagah opening view, 1280 × 800 | 60 / 54 / 60 / 60 FPS (26 Dec) |
| City first view / all loaded | 1.9 / 3.7 s |
| Ten fixed city views, lens off, after detail upgrade | 8.5–10.8 ms GPU (27 Dec) |
| Close to ground, lens off | 10–14 ms GPU; up to 17 ms warm |
| Malioboro, 1440 × 900 | 17.5 ms frame interval after optimization |
| Whole city overview, 1440 × 900 | ~24 ms frame interval |
| Robot battle, 1366 × 768 | 44 FPS average (older measurement) |
| Large meteor / nuclear explosion | ~45 / 35 FPS in documented test |

Do not compare GPU time with wall-clock frame interval as if they were identical. 60 FPS = 16.67 ms; 30 FPS = 33.33 ms. Current overview is already over budget; optimize it before enabling additional expensive effects.

## 3. Proposed architecture

```text
OSM + existing DEM + documented landmark references
  -> deterministic Node bake (existing pipeline)
  -> packed base tiles + optional coarse geometry + compact detail records
  -> Mesin tile scheduling / bounded detail cache / view selection
  -> existing raw materials (near / far), shared environment uniforms
  -> instanced vegetation, vehicles and street furniture
  -> existing optional miniature lens / inked style
```

Keep the existing tile format for initial shader-only work. If coarse geometry requires a format change, version it, retain a reader/fallback for older generated files, invalidate bake caches and update format tests. Do not change `public/data/` by hand. Prefer optional feature switches with a legacy visual path for A/B comparisons.

### Proposed projected-size policy

Use conservative bounding spheres or per-detail-cell bounds, with existing world scale `k` and camera projection accounted for exactly once. For perspective, projected radius in pixels is approximately `r * H / (2 * z * tan(fov/2))`, with `r` and positive view-space depth `z` in the same units. For orthographic projection use `r * H * zoom / (top-bottom)`. H is actual framebuffer height. Use bounds for objects intersecting the near plane. Select detail outside the shader where possible, apply 15–25% hysteresis, and avoid drawing both levels for extended crossfades.

| Projected object size (diameter, initial heuristic) | Representation |
|---|---|
| > 100 px | Existing high-detail geometry; selective new hero detail |
| 25–100 px | Medium geometry, baked/procedural material detail |
| 4–25 px | Simplified geometry and shader |
| < 4 px | Coarse silhouette; omit nonessential details, not major landmarks |

Keep existing distance caps as safeguards. For attachments, consider individual feature screen size as well as building size. Never change simulation existence or inspector IDs just because a rendering LOD changes.

## 4. Buildings and architectural realism

**Files:** `ringan/bake/bentuk-kota.mjs`, `rincian.mjs`, `jala.mjs`, `panggang.mjs`, `ringan/src/bahan.js`, `mesin.js`; landmark builders in `src/world/landmarks/yogya/` and `rinci.js`.

### B1 — Material improvements (first, no new geometry)

- Reuse existing deterministic facade patterns. Develop a restrained palette for plaster, exposed concrete, terracotta tiles, corrugated roofing, painted metal, timber and weathered stone.
- Add low-frequency dampness near bases, subtle runoff under sills, roof ridge highlights and roughness-dependent specular. Reuse `uDerau` and existing normal/depth information; use derivative-based filtering (`fwidth`) for small patterns, fade detail below pixel size. Avoid high-frequency glitter.
- Preserve existing recessed windows; improve edge occlusion and glass reflectance using current reflection functions, with a stable seeded room-light mask at night. No transparent window mesh, actual interiors, per-window lights or reflection probes per building.
- Keep shader variation stable using existing building seed and world coordinates. Avoid new full-scene texture sets. Compare near/far mean colours so zoom does not visibly change palette.

### B2 — Local building grammar

Refine existing roofs rather than replacing the footprint generator. Typical categories: kampung terracotta hip/gable roofs, inferred joglo/limasan variants, ruko shopfronts, flat-roof concrete commercial buildings and industrial sheds. Respect actual OSM roof/height/levels tags when present; otherwise mark procedural appearance inferred. Derive orientation from footprint and road adjacency, with deterministic fallbacks for complex polygons. Keep all attachments inside reasonable bounds.

Near-camera only: eaves/fascia, roof ridge/end caps, AC units, awnings, vents, balcony rails and water tanks where architecturally plausible. Reuse `Kotakan` / 24-byte records; do not create separate runtime Mesh objects. Maintain alignment between `rinciDinding()` and facade logic in `bahan.js`. Prefer shader-only grilles and narrow trim when smaller than pixels. Do not increase detail records for all 157,908 buildings by default.

### B3 — Hero landmarks

Use existing dossiers for Tugu, Malioboro, Kraton, Taman Sari, Kotagede, Prambanan and other mapped landmarks. Improve silhouette and material hierarchy first (roof profiles, steps, arches, masonry thickness). For genuine details that cannot be reproduced procedurally, use compact offline meshes with baked relief, shared textures and simplified LOD. Maintain positions, footprints, ownership/damage masks and reference status (`VERIFIED`, `OBSERVED`, `INFERRED`, `UNKNOWN`). Never represent invented ordinary-building details as surveyed.

### B4 — Far building geometry (performance priority)

The current far shader reduces fragment cost but retains geometry. Prototype a second geometry tier baked per tile or subcell: simplify roof profiles and footprint vertices while preserving major corners, height, silhouettes, OSM ownership IDs and terrain alignment. Retain tall landmark silhouettes. Do not merge different building IDs into one damage identity. Measure compression and memory; avoid loading both full and coarse buffers unnecessarily. Fall back to existing full tile if coarse data missing. Verify shadow and damage passes match selected geometry, and inspector hits remain correct.

## 5. Transportation and street life

**Files:** `ringan/src/mobil.js`, `halus.js`, `wahana.js`, `sosok.js`, `pesawat.js`, `armada.js`, `kendaraan.js`, `kerumunan.js`, `mesin.js`; `ringan/bake/kendaraan.mjs`, `perabot.mjs`. Preserve `lalin.js`, `angkutan.js`, `lapangan.js` simulation logic unless a specific bug requires change.

| Asset | Realism upgrade | Low-cost method |
|---|---|---|
| Cars / pickups / vans | Curved fenders, window pillars, wheel wells, bumper profiles | Refine shared `Halus` prototypes, reuse six existing classes, near-only geometry |
| Trans Jogja buses | Recognizable livery, door seams, destination display, rubber seals | Shared atlas or procedural colour masks; existing instancing |
| Motorcycles | Forks, wheel silhouettes, mirrors, rider posture, cargo | Existing near/far models, detail only on large projected silhouettes |
| Trains | Distinct cab, windows, doors, bogies and coupler silhouette | Reuse `WAHANA` / car types and consistent instancing |
| Becak / andong | Wheels, canopy, wood/metal response, horse silhouette | Shared meshes; retain existing generic motion |
| Aircraft | Engine nacelles, tail, flap lines, landing gear silhouette | Existing aircraft models, detail near airport or follow camera only |
| Pedestrians / cyclists | Proportions, varied clothing, gait, bags and helmets | Existing shader animation, seeded appearance, no per-person skeleton |

Use shader-controlled wheel rotation only for visible near vehicles (derive from travelled distance and wheel radius, not frame count). Reuse instance attributes if possible; do not add expensive per-vertex math to distant models. Keep vehicle IDs, paint, dimensions and road routing stable. For traffic lights/headlights use existing emissive and ground-projection systems. Contact shadows: expand existing `tapak` batching if needed, not individual shadow-casting lights. Protect follow camera and CCTV: prioritize target models when visible, keep their rendering budget separate from the main view, and avoid reducing simulation traffic to hide rendering problems.

For street furniture, add deterministic locally plausible bollards, kiosks, road drains, utility poles and benches only at appropriate sites. Use `perabot.mjs` and existing occupancy constraints; keep pedestrian and vehicle lanes clear. Do not add props in every possible gap.

## 6. Landscape and scenery

**Files:** `ringan/bake/pohon.mjs`, `panggang.mjs`, `perabot.mjs`, `ringan/src/hutan.js`, `bahan.js`, `gunung.js`, `laut.js`; `src/world/landmarks/yogya/lahan.js`, `pegunungan.js`, `pesisir.js`, `tetumbuhan.js`.

- Trees: improve existing crown clumps with species-appropriate silhouettes (palms, broadleaf trees, pines, bamboo); use shared seed-based colour/size. Keep opaque cores before cutout leaves. Avoid layers of transparent cards. Extend current distance classes only after profiling. Apply low-frequency wind sway to near leaf geometry using existing simulation wind; keep trunk bases fixed and include shadow consistency.
- Rice paddies: field-scale colours and rectangular/irregular plot boundaries from existing land evidence, procedural rows in ground shader, narrow bunds baked where close-up silhouettes matter. Represent water in wet fields using shared water shading; no individual rice plants except curated hero areas if measured affordable.
- Mountains: use existing DEM for regional terrain, preserve documented fitted Merapi/Merbabu backgrounds on city map. Add slope-dependent rock/vegetation shading, world-scale noise and fog; use coarse distant terrain and dense near terrain only when needed. Do not silently introduce main-city elevation without reconciling road/rail/building heights, picking and simulation.
- Rivers/coast: use existing geometry and material branches; add shoreline foam using distance-to-shore data or baked masks, dual scrolling low-frequency normals, Fresnel sky reflection and depth-tinted water. No screen-space reflections, planar reflection render pass or fluid simulation. Distinguish Code River, reservoirs, south coast surf and sandy beaches. Validate beach and airport transitions.
- Ground: varied asphalt aggregate, curb edge shadows, pavement joints and soil gradients via existing shader. Add procedural markings only if mapped or clearly inferred; never alter OSM lanes to match appearance. For decals, use baked geometry or shared atlas, not one mesh per stain.

## 7. Sky, clouds, atmospheric depth and weather

**Files:** `ringan/src/bahan.js` (`F_LANGIT`, `mega`, `pantulan`, `cermin`, `akhir`, shared `U`), `mesin.js` (weather uniforms, sun/moon), `jadwal.js`, `udara.js`, `hujan.js`, `burung.js`.

### C1 — Faux-volumetric clouds in the existing sky pass

Reuse `uDerau` noise and the existing fullscreen triangle. Project the view ray onto one or two conceptual horizontal cloud layers, animate in world/wind coordinates and use 2–3 filtered noise octaves (not a long ray march). A cheap offset density sample toward the sun approximates a lit rim and shaded cloud belly. Fade at the horizon and use a distinct overcast branch. Preserve current sky depth behavior; skip cloud evaluation where sky is hidden, insofar as existing render order/depth permits. Handle orthographic rays and sky camera transforms explicitly; do not assume a perspective ray works for both.

Illustrative GLSL-like pseudocode (adapt to existing coordinates/uniforms; not drop-in code):

```glsl
// Reuse vn() and existing wind/time values. Stable planet-local scale.
vec2 q = cloudPlaneCoordinates(ray, eye, layerHeight) * noiseScale + windOffset;
float density(vec2 p) { // declare as a real helper outside main in GLSL
    return vn(p) * .65 + vn(p * 2.3) * .25 + vn(p * 4.7) * .10;
}
float a = smoothstep(coverageThreshold, coverageThreshold + .16, density(q));
float lit = clamp(.5 + 2.0 * (density(q) - density(q + sunOffset)), 0., 1.);
vec3 cloud = mix(cloudShade, cloudSun, lit);
// Composite into existing sky before its existing display transform.
sky = mix(sky, cloud, a * horizonFade);
```

Use same weather state and wind phase for sky, ground cloud shading and reflections, with shared low-frequency coverage rather than repeating all cloud octaves on each wall fragment. `uAwan` presently gates cloud shadows; distinguish visual coverage from shadow strength if necessary, including rain/storm conditions. Blend weather over simulated time; pause/time scrubbing must remain deterministic through the existing app clock. Keep cloud effect stable under camera pan and zoom. Do not add per-cloud transparent sphere meshes, real-time volumetric marching across the sky or dynamic 3D cloud shadow maps.

### C2 — Atmospheric perspective

Improve current fog (`akhir`) by using coherent distance/horizon colour, humid tropical haze, blue-gray distant ridges and warm sunset scattering. Test a height-based term only if needed; favor one inexpensive analytic term over full atmospheric scattering. Reuse existing sun/moon positions and exposure. Keep the colour-space/tone-mapping contract of raw shaders; avoid double conversion when combining Three.js built-in GLB materials with Ringan output.

### C3 — Rain and night

Retain instanced rain and weather simulation; limit particles by visibility and camera range, not pixel resolution. Improve existing wetness with roughness/Fresnel, subtle road sheen and sparse deterministic puddle masks. No reflection render pass. At night preserve the 8 m light field; use shader emissive windows, simulated lamps, warm/cool material differentiation and moonlight. Lightning updates existing light uniforms, not hundreds of point lights. Disable cosmetic cloud/vegetation extras during expensive disaster scenes if a performance governor needs headroom.

## 8. Resource strategy and engineering safeguards

1. **Batch first.** Reuse `Kawanan` and compact per-instance attributes rather than blindly switching to `InstancedMesh` (custom packed attributes are already more specialized). Share geometry, materials and texture resources. Keep dynamic buffers preallocated, update occupied ranges and avoid repeated uploads for unchanged colour/shape.
2. **Cull intelligently.** Keep 500 m tiles and 125 m detail cells; use frustum bounds including terrain, roof heights and shader displacement. Prioritize near/visible tile loads. Investigate coarse tile geometry for overview; avoid CPU-side per-building culling across the entire map each frame. A bounded base tile cache is optional after measuring memory and reload churn; never evict tiles needed by simulation/inspector without a data-only substitute.
3. **Avoid frame allocations.** Inspect `Mesin` camera/frustum setup and weather updates for transient matrices/vectors (the inspected draw path constructs a matrix). Reuse scratch objects when called repeatedly; don't prematurely optimize infrequent updates. Avoid allocations in instance loops and expensive full scene traversal. Do not create shaders on every weather transition.
4. **Depth and shadows.** Retain cached sun map and depth prepass. Test whether the prepass helps per view; compare vertex-heavy overview vs fragment-heavy street. Shadow invalidation must cover tile loads, relevant changes and sun movement. Use simplified static casters where safe. No blanket real-time shadows for all vehicles/trees/lights.
5. **Textures/assets.** Prefer existing procedural noise and packed vertex colours. If new atlas is needed, start with one 512–1024 atlas, mipmaps and padded borders, appropriate sRGB/non-colour data. Optional KTX2/Basis or Meshopt only after verifying r188 loaders and decoder overhead, WebGL2 fallback, licences and download gains. Do not add new dependencies for shader-only phases. Load optional hero GLB assets lazily as `model.js` already does for disasters; dispose unused GPU resources with ownership/ref-counting. Never dispose shared buffers still used by another batch.
6. **No resolution reduction.** Maintain existing renderer pixel ratio policy and anti-aliasing; quality settings change geometry/material detail, shading work, load queues and optional effects, not drawn resolution. No mandatory SSAO, SSR, bloom chain, cascaded shadows, path tracing, global illumination or WebGPU migration. Existing lens remains optional.

### Suggested quality governor (new module, e.g. `ringan/src/mutu.js`)

Use bounded quality levels for cosmetic additions. Respect existing `hemat` behavior, user preference and the main/CCTV view distinctions. Use actual frame intervals and optional asynchronous GPU timers; avoid synchronous readback. Ignore hidden tabs, first-load spikes and debugger stalls. Example state logic:

```js
// Proposed pseudocode; call from existing App loop, no new RAF loop.
if (visible && steadyState && !loading) {
  emaMs += (Math.min(frameMs, 100) - emaMs) * 0.05;
  if (emaMs > 19 && slowForMs >= 2000 && cooldownMs <= 0) lowerCosmeticTier();
  if (emaMs < 14 && fastForMs >= 6000 && cooldownMs <= 0) raiseCosmeticTier();
}
```

Keep at least a 5 s cooldown and reset state after map changes. Low: existing visual fallback + fewer added decorations, simplified clouds and far geometry. Balanced: enhanced materials, clouds, near objects. High: extra hero detail and optional second cloud layer if budget permits. Auto is proposed default only after regression testing. User can pin tier; never change simulation density, time or geographic accuracy to satisfy it. Add any labels to both languages in `bahasa.js`.

## 9. Performance budgets and test protocol

These are initial acceptance targets, not achieved metrics. Compare against the same current commit, device, browser, framebuffer, weather, map, camera, clock, seed, lens and UI state. AMD Vega 8 is the primary low-end desktop reference; also test an actual midrange Android WebGL2 phone and a discrete GPU. Warm up separately; capture at least three 30 s runs, with stable thermals. Include loading and steady-state separately.

| Metric | Proposed gate |
|---|---|
| Balanced street view, GPU time | aim ≤ 12 ms median, ≤ 15 ms p95 on Vega 8; no >5% regression relative to baseline |
| Balanced frame interval | aim 60 FPS (16.7 ms); minimum regression gate ≤5% p95 increase in matched scenarios |
| Whole-city overview | improve ~24 ms baseline toward ≤20 ms first; 16.7 ms stretch, not guaranteed |
| Heavy disaster/celebration | retain baseline p95 within 5%; reduce added cosmetic load before existing effects |
| New shader-only sky | ≤0.5 ms incremental GPU median, ≤0.8 ms p95, or disable extra layer |
| Base map first-view load | ≤10% relative regression; optional assets excluded from critical path |
| Steady resident CPU/GPU memory estimates | ≤10% relative growth; document methodology; avoid claiming exact VRAM from renderer.info |
| Draw calls / triangles | log by main, shadows, CCTV and post passes; aim neutral or lower at overview; ≤10% near-view draw-call growth |
| Framebuffer | identical resolution, pixel ratio and AA for comparisons |

Record `renderer.info.render.calls`, triangles, geometry and texture counts; reset/aggregate correctly across multiple passes (Three.js auto-reset semantics). Use `performance.now()` and requestAnimationFrame interval distributions for CPU/wall-clock metrics. Optional `EXT_disjoint_timer_query_webgl2`: poll later, discard disjoint results, never block. Browser memory estimates and GPU buffer/texture byte estimates are not actual VRAM. Track compressed transfer bytes, uncompressed tile data, shader compile stalls and long tasks. For mipmapped RGBA8 texture estimate `width × height × 4 × 4/3` bytes (not compressed GPU format). A 1024² RGBA8 mip chain is ~5.33 MiB, regardless of a tiny PNG download.

### Fixed regression views

| View | Focus |
|---|---|
| City overview, high altitude | base geometry, load, culling, distant haze |
| Tugu noon and sunset | silhouettes, materials, shadows |
| Malioboro street-level, 09:00 and 19:00 | facade depth, traffic, night lights |
| Kotagede | kampung roofs, narrow streets, heritage |
| Station / train follow and junction CCTV | vehicle LOD, simulation and multi-view cost |
| Glagah airport aircraft follow | large asset LOD, horizon outside map |
| Merapi / Imogiri | vegetation, terrain and atmosphere |
| Baron / Parangtritis | surf, coastal lighting, cloud reflections |
| Rain / thunderstorm / night | cloud coherence, wet ground, lighting |
| Robot battle, meteor and celebration | damage, effects and stress budget |

Capture perspective AND orthographic, lens off AND on, inked style, phone portrait and wide view. Check no popping, floating props, z-fighting, shader errors, missing damage or incorrect picking. Move camera across tile borders and switch maps repeatedly to check stale async results and resource leaks. Scrub simulated time, pause/resume, enter a follow camera, resize, change weather, and verify deterministic appearance. Test context loss/recovery if supported; at minimum document observed behavior.

## 10. Phased implementation backlog

| Phase | Work | Files / output | Exit criteria |
|---|---|---|---|
| P0 | Baseline + feature flags | proposed benchmark harness in `ringan/uji/`; minimal instrumentation in `mesin.js` | reproducible fixed captures and metrics, legacy path unchanged |
| P1 | Far geometry and culling prototype | `panggang.mjs`, `jala.mjs`, `mesin.js` | overview faster, damage/picking unchanged, bounded storage overhead |
| P2 | Material realism + coherent sky | `bahan.js`, `mesin.js`, `jadwal.js` if necessary | improved facade/water/sky, no extra render pass, budget met |
| P3 | Near building grammar + street props | `bentuk-kota.mjs`, `rincian.mjs`, `perabot.mjs`, landmark `rinci.js` | local character, stable deterministic bake, attachments aligned |
| P4 | Vehicle refinement + visual LOD | `mobil.js`, `halus.js`, `armada.js`, `wahana.js`, `sosok.js`, `pesawat.js` | same vehicle IDs/routes, smooth LOD, target framing preserved |
| P5 | Terrain/vegetation/water | `pohon.mjs`, `hutan.js`, `bahan.js`, regional builders | improved regional views without transparent overdraw spikes |
| P6 | Quality governor and release validation | proposed `mutu.js`, `utama.js`, `bahasa.js`, tests/docs | stable tiers, no resolution change, all regressions pass |

Keep each phase in an independently reviewable PR. P1 format changes may be deferred if the prototype fails storage or damage constraints; continue shader-only P2 in parallel on a separate branch. Use small reversible commits. Do not enable every feature at once.

## 11. Testing and coding-agent instructions

Before edits, read `AGENTS.md`, `docs/ringan.md`, `ringan/DESIGN.md` and relevant landmark/route dossiers. Inspect actual signatures; the snippets here are illustrative, not tested code. Preserve public interfaces, URLs, query parameters and existing UI behaviors. Update `docs/jaksim.md` for changes to inherited files when applicable.

```bash
npm install
npm run check
npm run preview
# In another terminal, run all page checks or targeted documented groups:
npm run test:page
npm run test:page -- tampilan
npm run test:page -- lensa
npm run test:page -- angkutan
npm run test:page -- udara
npm run test:page -- bencana
```

Add Node tests in `tests/ringan.test.mjs` or a focused new test file for deterministic material/roof seeds, coarse tile version/ownership, LOD hysteresis in both projections, old tile fallback, buffer bounds and quality transitions. Test baked output twice from identical inputs (compare decoded content/checksums; account for compression metadata if applicable). Add browser checks in `ringan/uji/halaman.mjs` or a separate benchmark harness, preserving existing tests. Verify all 13 maps, relevant celebration/disaster groups, and actual rendered pictures rather than trusting test status alone.

### Definition of done for each PR

- [ ] Existing rendering fallback is usable; feature flag documented.
- [ ] No source-map fabrication or broken OSM ownership; all procedural additions labeled inferred/simulated as appropriate.
- [ ] No per-frame new geometry, materials, textures or per-object unbounded allocations.
- [ ] No drawn-resolution reduction or unapproved full-screen passes.
- [ ] Before/after fixed-view screenshots and quantitative metrics recorded, with hardware/browser/version and camera conditions.
- [ ] `npm run check` and relevant browser tests pass; manual visual review done.
- [ ] Licences and both languages preserved; temporary captures removed; limitations and failed tests reported.

## 12. Source references and decisions

Repository references (default branch at review):
- [AGENTS.md](https://github.com/zakusworo/Jogjarama/blob/main/AGENTS.md), [package.json](https://github.com/zakusworo/Jogjarama/blob/main/package.json), [README](https://github.com/zakusworo/Jogjarama/blob/main/README.md), [engine documentation](https://github.com/zakusworo/Jogjarama/blob/main/docs/ringan.md).
- [mesin.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/mesin.js), [bahan.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/bahan.js), [utama.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/utama.js), [udara.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/udara.js).
- [panggang.mjs](https://github.com/zakusworo/Jogjarama/blob/main/ringan/bake/panggang.mjs), [rincian.mjs](https://github.com/zakusworo/Jogjarama/blob/main/ringan/bake/rincian.mjs), [hutan.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/hutan.js), [armada.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/armada.js), [mobil.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/mobil.js), [halus.js](https://github.com/zakusworo/Jogjarama/blob/main/ringan/src/halus.js).
- Further implementation references (not independently checked in this review): [Three.js documentation](https://threejs.org/docs/), [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [glTF](https://www.khronos.org/gltf/).

Decisions made for this proposal: English document, existing engine retained, low-end integrated GPU as primary reference, Android as secondary target, optional quality tiers, no new mandatory asset pipeline dependency. No live browser, hardware benchmarks, screenshot visual audit, complete line-by-line code audit or tests were run. Proposed modules, heuristics and budgets require implementation and validation; they are not claims of current behavior. The highest-value initial combination is coarse overview geometry, shader-only facade refinement and cheap coherent cloud lighting—not universal high-polygon models.

---

## Status on 28 December 2026 (branch `realism`)

| Phase | Done | Not done or missed |
|---|---|---|
| P0 | `ringan/uji/ukur.mjs`, views, `lod=0` and `mutu=` in the address | |
| P1 | Records for far buildings, sorted landmark parts, one draw for far trees | Draw calls from above rose from 410 to 574; the gate asked for no more than before |
| P2 | Clouds with their shadows, haze, light from below, plaster, tiles, asphalt, puddles | Near views cost 6 to 9 % more GPU time; the gate was 5 % |
| P3 | Garden walls with gates, drainpipes | No new street furniture |
| P4 | Wheels turn on near vehicles | The truck keeps fixed wheels; bodies and materials unchanged |
| P5 | New coconut palm | Paddies, shoreline and slopes keep their earlier shading |
| P6 | Level of detail with Auto, tests, documents | Not tried on a phone or on a second graphics chip |

Checks: 103 Node tests; all 16 page groups on the build before the last shader savings (two timed out side by side and passed alone), `tampilan` again on the final build; Merapi baked twice to the same bytes; old tiles without records still open.
