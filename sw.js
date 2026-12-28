/* Bubu Car service worker — caches the game shell (page + local
   assets) so the installed PWA loads offline. The page itself is
   network-first (so updates reach players); local assets are
   cache-first. No external resources exist — three.js is vendored.
   v1: first publish. v2: new PWA icon (little-planet globe / Burnout-style
   car) + hero framing (full car + full Space Needle). v3: screenshot
   edits — attractions roadside/enlarged, Fremont Troll left and bigger,
   Bellevue skyline on the left hill, attraction/unreadable signs removed,
   pink P1, NSX/P1 rear glass + complete bodies, single I-90 sign. v4:
   overhead signs fade 50 m → 10 m to 40% opacity; bottom menu is
   Restart/Sound/Info only with track-test results in the Info page;
   cherry-blossom petal particles on the Queen Anne climb; Boeing
   wide-body flyover right after the light-rail guideway crosses the
   player track, clearing the downtown towers. v5: Boeing 787 sync
   from the Model Viewer (pylons buried under wings, tail cone on the
   fuselage top line, tall swept fin + low tailplane, 31° raked-tip
   wings); flyover is a fixed straight world-space line, no turn/bank,
   pre-warmed under the loading screen (no appearance pause), climbing
   150 m → 250 m at ~10° nose-up, 20% faster. v6: hero cars replaced by
   separate Sketchfab models — NSX 1990 (25k, Spa Yellow Pearl), Outlaw
   Aventador (50k, Bubu Car blue, updated headlight), Purple P1 (10k,
   baby pink) — all normalized to 5.2 m and scaled 1.1x; portrait
   car-select layout fixed; procedurally grown trees (12 seeded variants,
   no cones); Boeing 787 appears shortly after the light rail stops at
   Eastside station; Reset goes back to car selection. v7: Alaskan Way
   overhead gantry removed; bumping another car costs half the boost
   meter ("OOPS! -50% BOOST"); friendly passes only pay out on a fully
   clean clear with no contact; night lap: glowing UFO saucer replaces
   the Boeing 787 at the same trigger, darting erratically right-to-left
   (787 still flies on lap 1); gear Settings menu (Sound moved in,
   experimental gyro steering, default off); Settings is a compact card
   with a simple x close and also pauses the game. v8: night lighting —
   building windows lit randomly at night (cut ~70% to ~12% lit);
   street-lamp volumetric shafts at night only, softened with a
   spherical bloom at each bulb (radius 2.24 m, dimmed 20%), shafts
   aimed at the centre of the closest lane and 2x stronger, road light
   pools 2x longer (20.2 m, same width) and more diffused; all 15
   traffic cars now have headlights at night. v9: UFO comes out ~5 s
   earlier on lap 2 (trigger 153 m upstream); road hazards — one
   disabled vehicle per lap (SR-520 bridge lap 1, downtown lap 2) plus
   a left-lane hugger, always a white 2012 Prius (Doz3, 19,068 tris)
   with a bigger turtle icon, no bounding circle, no gameplay tooltip,
   clean pass on its right pays double boost +40%; game pauses the
   moment the hamburger menu opens; Info page testing results and
   credits in two expandable accordions, both closed by default. v10:
   Din Tai Fung restored as a tall narrow vertical blade sign on the
   Bellevue Square frontage (3.4x10.8 m, red 鼎泰豐 stacked with
   DIN / TAI / FUNG underneath); Boeing 787 pulled 30% closer so it
   reads 30% bigger, belly still >=55 m above every building, UFO
   corridor unchanged; portrait-visibility fix — Bellevue Square and
   the Din Tai Fung blade were never visible in portrait, so the whole
   Bellevue front row was pulled 15 m in, the blade moved to the
   downstream end of the frontage and enlarged, and the Seattle Center
   monorail beam/train/station and Rainier Square spire were moved in
   too; gyro steering now measures physical screen roll so the 4 deg
   dead zone and 28 deg full-lock sway are identical in portrait and
   landscape; light-rail guideway rebuilt as 4 m pitch-aligned
   segments (was 10 m level segments stepping ~0.4 m per joint, now
   <0.05 m); portrait test mode ?portrait letterboxes an exact
   390x717 frame (?portrait=390x844, ?portrait&bellevue parks on the
   Bellevue approach); disabled-car warning removed entirely and
   traffic cones now taper wholly inside the disabled vehicle's own
   right lane. v11: loading screen gains a version stamp at the
   bottom — "v44 · Updated Dec 16, 2026" — so the build on the phone is
   identifiable at a glance. v12: evening red tail lights on all cars
   (traffic, cruisers, disabled car, Prius hugger, player heroes +
   stand-ins — red glow at both rear lenses, lens materials brighten,
   fade in from dusk, on in the tunnel, off in lap-1 day); GPU
   pre-warm under the loading screen (50 shader programs, ~1900
   geometry buffers, 89 textures, heroes + Prius waited for); shadow
   map re-renders every other frame; adaptive step-down drops pixel
   ratio before the shadow toggle; night traffic density held — same
   17 other cars, traffic left >260 m behind rejoins 650-1000 m ahead
   in a clear lane; street-lamp light pools pitched with the road
   grade (harsh cutoff fixed, fade symmetrically); traffic clusters
   fixed — cars overtake slower leaders, follow at ~21 m, ease off
   instead of cruising abreast, merge around hazards earlier, rejoin
   in isolated slots; night frame-rate fix — beam cones single-sided
   at 1.8x opacity, lamp shaft chunks cull at 540 m, traffic
   headlight kits draw only within 380 m with one shared lens-glow
   material, opacity-0 effects are visible=false, leaner cone
   geometry, adaptive step-down now fires at a 26 ms average over 60
   frames (night draw calls down ~55-60, now within ~5 of day);
   loading-screen stamp now reads v47. v13: gyro setting persists across
   runs (localStorage bubu-car-settings-v1); tilt forward 18 deg past the
   calibrated hold fires one boost, re-arming only within 8 deg of
   neutral, so a held tilt never re-fires; Settings row renamed
   "Gyro steer + boost"; loading-screen stamp now reads v48. */
var CACHE = "bubu-car-v13";
var SHELL = [
  "./",
  "./index.html",
  "./assets/manifest.webmanifest",
  "./assets/favicon-32.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/three.min.js",
  "./assets/draco-loader.js",
  "./assets/nsx1990-25k.glb",
  "./assets/aventador-50k.glb",
  "./assets/p1p-orig.glb",
  "./assets/prius2012-orig.glb",
  "./assets/draco/draco_decoder.js",
  "./assets/draco/draco_decoder.wasm",
  "./assets/draco/draco_wasm_wrapper.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // external: network only
  if (event.request.mode === "navigate") {
    // Page: network first, fall back to the cached shell when offline.
    event.respondWith(
      fetch(event.request).then(function (resp) {
        var copy = resp.clone();
        caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
        return resp;
      }).catch(function () { return caches.match("./index.html"); })
    );
    return;
  }
  // Local assets: cache first, populate the cache on a miss.
  event.respondWith(
    caches.match(event.request).then(function (hit) {
      if (hit) return hit;
      return fetch(event.request).then(function (resp) {
        if (resp && resp.ok) {
          var copy = resp.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return resp;
      });
    })
  );
});
