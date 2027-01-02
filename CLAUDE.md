# CLAUDE.md — Jerusalem Aqueduct Water System

## What this is
A personal research site mapping the Roman-era aqueduct system that supplied
Jerusalem from Solomon's Pools. Single-maintainer project (Avi Klayman),
deployed as a static site via GitHub Pages with a custom domain.

## Architecture
- **index.html** — the page wrapper: title, explanatory text (with an EN/HE
  toggle for this prose), a color legend, the embedded map, "Instructions for
  Use", and a single merged Bibliography (see below).
- **Aqueduct.html** — the actual interactive map. Exported from QGIS via the
  qgis2web plugin (Leaflet-based). Embedded into index.html via `<iframe
  src="Aqueduct.html">`. **Do not hand-edit this file's map/layer logic** —
  re-running the QGIS export would overwrite manual changes. Non-map-logic
  tweaks (e.g. the viewport meta tag) are fine. The QGIS source project
  (`.qgz`/shapefiles/rasters) lives in a separate repo, not under this
  folder: `Aqueduct-Latest` (GitHub: `avikla/Aqueduct-Latest`), locally at
  `Follow-up Past\GIS\GIS Projects\QGIS Projects\Aqueduct-Latest\Aqueduct`.
- **data/\*.js** — one JS file per map layer (lines, tunnels, shafts, points,
  etc.), each assigning a GeoJSON-like feature collection to a global `var`.
  Also qgis2web exports. Each feature's `Link to Article` property holds a
  ready-made `<a href="pdfs/...">` snippet rendered directly into the
  Leaflet popup (via `autolinker.link(...)` in Aqueduct.html, which passes
  existing anchor tags through unchanged). If a PDF is renamed or moved,
  update the href here — nothing else in the codebase reconstructs the path.
  To add a one-off photo/image link to a point feature without touching
  Aqueduct.html's map logic, add a new Feature to a *live* points layer
  (e.g. `DigsArticles_15.js`) with a `Link to Article` property holding an
  `<a href="images/...">` snippet — same popup mechanism, no re-export
  needed (see the Central Solomon / Mamila Pool marker features for the
  exact pattern).
- **Shafts (`data/Shafts_13.js`)** — one Point feature per shaft, schema
  `{TunnelName, "Shaft No"}` (`"Shaft No"` is a *string*, and numbered
  independently per tunnel — each tunnel restarts at "1", there's no
  shared sequence across tunnels). Not every tunnel line in
  `Tunnels_12.js` has shaft points yet — several are mapped as a line
  with zero shafts. Adding newly-surveyed shafts for one of these is a
  plain append to this file, no `Aqueduct.html` changes needed (see the
  Dahr-Baku Tunnel shafts 1–7, added 2026-08-09, for the pattern). If a
  `DigsArticles_15.js` marker already exists near the same tunnel (check
  by tunnel name, not just by area — e.g. fid 69's Hebrew survey name),
  append an additional `<a>` link (`<br>`-separated) to that entry's
  `Link to Article` instead of creating a duplicate marker at the same
  spot.
- **pdfs/** — the source-document PDFs referenced from `data/*.js` and listed
  in index.html's Bibliography.
- **css/, js/, webfonts/, legend/** — third-party Leaflet/qgis2web assets,
  vendored as part of the export. Don't hand-edit; they'd be overwritten on
  re-export too.
- **CNAME, robots.txt, sitemap.xml, googled6c81a80d5eb67c3.html** — GitHub
  Pages / SEO requirements. These must stay at the repo root to function.

## Conventions
- **First screen (2026-12-31):** `.app` in index.html is a side panel plus
  the map (title, map, then buttons on narrow screens). The six system
  buttons call `window.showSystem(name, leftRoom)` inside `Aqueduct.html`
  (**re-apply after QGIS re-export**, after `lay.addTo(map)`; update its layer
  list if a layer is renamed). It flies there and blinks the chosen lines
  (`flash()` plus the `.system-flash` rule). Keep its `setTimeout`: called straight from the
  parent page, `L.Hash` loads index.html inside the map frame. Card texts are
  in the script at the bottom of index.html; keep their numbers in step with
  the story text.
- The site is a single HTML page (index.html) plus one embedded map page
  (Aqueduct.html) — no build step, no framework, no bundler.
- Translatable wrapper text uses paired `data-en`/`data-he` (or
  `data-en-html`/`data-he-html` for fragments with inline markup) attributes,
  swapped via the toggle script at the bottom of index.html's `<body>`. The
  map itself and the Bibliography are not part of this toggle.
- Regenerating the map from QGIS will overwrite `Aqueduct.html` and
  `data/*.js` — re-apply any manual fixes (e.g. `pdfs/` path prefixes,
  the pinch-zoom viewport fix, the custom home/reset-view control, the
  hover-tooltip styling on the map's Leaflet controls, the `Year`
  field's `.toLocaleString()` → `.toString()` fix, and the TBT/performance
  patch below) after a re-export.
- **Satellite / base map picker (2026-12-19, re-apply after QGIS
  re-export):** `Aqueduct.html` defines `layer_Satellite` (Esri World
  Imagery, no API key; keep its attribution, Esri requires it) right after
  the Google layer, and passes a `baseTree` (Outdoors / Google / Satellite)
  as the first argument of `L.control.layers.tree(...)` so the backgrounds
  are radio buttons. The two backgrounds were removed from `overlaysTree`,
  and the `map.addLayer(layer_GoogleMapsStandard_0)` call was dropped so
  only Outdoors loads at start. The Upper/Lower groups in
  `overlaysTree` carry `collapsed: true` so they start folded.
- **Map label patch (2026-12-19, re-apply after QGIS re-export):** in
  `Aqueduct.html`, a `.leaflet-tooltip` white text outline keeps labels
  readable on satellite, and each name is labelled once: tunnels are
  labelled on the first of their two `multiStyle` copies (outline + fill),
  and `labelledDigs` skips digs already named by the tunnel/pool layer plus
  repeated dig names (e.g. Tom Powers). When adding a dig marker for an
  already-labelled tunnel or pool, add its `English_Name` to that list.
  `data/Tunnels_12.js` also has "Armon Hanatziv Tunnel" hand-corrected: the
  export cuts it to 20 characters ("...Tunne"), likely the field length.
  `tunnelLabelAt` pins the Hezekiah Tunnel and Silowan Channel labels to their
  own lines; if either line is redrawn, update its coordinates there.
- **Gihon water system (2026-12-26, re-apply after QGIS re-export):**
  `data/GihonSystem_17.js` holds 37 features traced from the HolyLandSite
  video (`19rGkDXx2QA`), split by `Group` into four toggles, coloured by
  `Period`. It is hand-made, not a qgis2web export. In `Aqueduct.html` it
  needs the `<script>` tag, the block starting "Gihon water system, traced
  from", the `overlaysTree` group, the `.css_GihonSystem_17` rule, and the
  Photo/Date/Info/Source rows in `pop_Tunnels_12` and `pop_Pools_14` (used by
  Hezekiah Tunnel, Silowan Channel and Silowan Pool only). Positions were
  fitted to Esri imagery (about 1-3 m error on the imagery fit). The same
  features are in `Aqueduct-Latest` as `Gihon_Areas/Lines/Points` in
  `Aqueduct.gpkg`. "Hezekiah Tunnel" in
  `data/Tunnels_12.js` and `Layer 07.shp` was redrawn from the same video
  (scene at 29:57) on 2026-12-26; the older line was up to ~43 m off it.
  Channel 2 false start, Dry tunnel exit and Section A / B were moved onto the
  Silowan Channel line on purpose (2026-12-26): the video draws Channel 2 about
  16 m from the spring it starts at. Do not re-trace them from the video.
  "Silowan Channel" south of Section A / B was redrawn from the video on
  2026-12-26 (`data/Tunnels_12.js` and `Layer 07.shp`): it matches the plan in
  `pdfs/2011 Silowan.pdf` to about 4 m; the older line was up to ~38 m off it.
  North of that point is the original line, which already matched the plan.
  Popup photos: a `Photo` property (HTML with credit and licence) shown by the
  `Photo` row, plus the `.popup-photo` rule. Keep `loading="lazy"`: popups are
  built at page load, so without it every photo downloads at once.
  `false-start-*.jpg` are from HolyLandPhotos.org (copyrighted, credit required;
  5 or more of its images on one site need express permission).
- **Herodium water supply (2026-12-27, re-apply after QGIS re-export):**
  `data/Herodium_18.js` is hand-made: routes traced from the map (p. 17) in
  Amit 1994, Cathedra 71, then refitted (2026-12-28) along contours of the
  Copernicus GLO-30 terrain model so the level drops in the direction of flow
  (rises of a few metres are model noise). They are a reconstruction, off by
  up to a couple of hundred metres; do not restore the raw trace. The great
  pool point is taken from satellite imagery. In `Aqueduct.html` it needs the `<script>` tag, the block
  starting "Herodium water supply, traced from", the `overlaysTree` group and
  the `.css_Herodium_18` rule. The pools-to-Artas line (fid 1) is dotted on
  purpose: it is Amit's reconstruction. The Artas spring channel (fid 3) did
  not supply Herodium's pool; keep it a separate colour.
  Features with `Group: Survey` (fid 100 + point number) are the appendix points of
  Amit 1994. The spring channel (fid 3) was refitted on 2026-12-28 to pass through
  the 100 m square of every old Israel grid reference he gives (EPSG:28191; the
  reference is the square's south-west corner), and each point sits on the line inside
  its square. Points with no reference are read off his map and snapped. fid 7 (Artas bathhouse) is
  an approximate position. The Herodium line (fid 2) was refitted on 2026-12-28 to
  Mazar 1989, pp. 192-193: grid references 1680 1218, 1706 1215 and 1726 1198 (fid
  160, 171, 172), 690 m at Artas and about 670 m at the last remains. The dip at the 1706
  1215 crossing is where he assumes a bridge. fid 9 (last remains to the pool) is
  dotted because nothing was found there. Points 160-167 are his 60-67, read off
  Amit's map; the printed reference for 62 (1697 1221) is a misprint, do not use it.
- **Hover fix (2026-12-26, re-apply after QGIS re-export):**
  `js/multi-style-layer.js` has a hand-added `resetStyle` override. Without it,
  layers drawn twice (e.g. tunnels) stay default blue after a mouse hover.
- **Mobile overlap patch (2026-12-27, re-apply after QGIS re-export):** the
  `@media (max-width: 600px), (max-height: 450px)` block in `Aqueduct.html`'s
  `<style>` caps popup height and hides the map controls while a popup is open
  (`:has(.leaflet-popup)`, no JS). Sizes there are the iframe's, not the
  phone's. Keep the attribution excluded from the hiding. Also re-apply
  `window.abstract = abstract;` after `abstract.addTo(map)`: without it the
  "i" button is dead (same cause as `window.map` below).
- **Review fixes (2026-12-28, re-apply after QGIS re-export):** Hezekiah
  Tunnel `Length_m` in `data/Tunnels_12.js` is the surveyed 533 m, not the
  longer drawn line. Both upper-aqueduct estimate routes draw purple (the style
  cases say "Estimate A/B" but the names are "Upper Estimate A/B", so the
  default applies); `legend/Estimatepath_9_Estimate*.png` were made purple to match.
  "English Name" popup label in `pop_Knownpath_10` was hand-corrected. Asher
  Winer `Year` (2012) and "Ein Artas" are fixed in the QGIS data as well.
- **Legend, springs and popup labels (2026-12-28, re-apply after QGIS
  re-export):** springs/places are white with a blue ring (`style_Places_16_0`,
  `legend/Places_16.png`, and the QGIS symbol). Popup labels are readable
  ("Name Hebrew:", "Length (m):", "Capacity (m³):"), the unlabelled `Order` row
  is gone and `pop_SiphonBridge_11` hides empty rows. The "i" box is deliberately four short lines (licence, e-mail, "approximate",
  link to the page sources); the long text lives on the page. It carries
  the copyright line. The system is "Hasmonean and Roman", not "Roman-era".
- **Amit & Gibson 2014 additions (2026-12-28, re-apply after QGIS re-export):**
  two approximate bridge points in `data/SiphonBridge_11.js` ("Ancient Bridge
  (15 support pillars)", "Hinnom Valley bridge"), plus the `Info` and `Source` rows in
  `pop_SiphonBridge_11`. Their Hebrew names are translated by hand and repeated in
  `drop.html`. Ein Salah is 810 m, per the article. Ein Wadi Biyar is
  852.5 m, the channel base beside the spring in `pdfs/2021 Biyar.pdf` (the usual 870 m
  is above the ground there); `data/Elevation_Points_14.js` has the same value. All of
  it is in `Aqueduct-Latest` too (`Siphon-Bridge.shp`, `Places.shp`).
- **Gurevich 2020 additions (2026-12-29, re-apply after QGIS re-export):**
  "Upper Mamilla-Hezkiya" is now "Mamilla Street Aqueduct", drawn dashed by
  `style_Knownpath_10_0` (matches on `Name`; the QGIS symbol is not dashed).
  `pop_Knownpath_10`, `pop_Estimatepath_9` and `pop_DigsArticles_15` have
  hand-added `Info` and `Source` rows. Mamila Pool has `Date`/`Info`/`Source`,
  St Clare Convent is dig fid 78 (position converted from the excavation's grid
  reference 221436/629902, EPSG:2039). The data is in `Aqueduct-Latest` too.
  The dispute is real (Amit and Gibson 2014 disagree): keep it marked as disputed.
  The page's upper aqueduct length (11,424 m) counts traced segments only, without
  the Mamilla channel or the estimate routes.
- **Performance patch (2026-09-09, re-apply after QGIS re-export):** all
  `<script src>` tags in `Aqueduct.html` (vendor + `data/*.js`) carry
  `defer`; the big inline map-init `<script>` is wrapped in
  `document.addEventListener('DOMContentLoaded', function() { ... });`
  so it still runs after the deferred scripts set up their globals. That
  wrapping turns `var map = L.map(...)` from an implicit global into a
  function-local variable, which breaks `js/labels.js` (it references a
  bare, unscoped `map`) — the fix is one extra line right after `var map =
  L.map(...)`: `window.map = map;`. Don't drop that line if re-applying
  this patch by hand. `index.html`'s map `<iframe>` has
  no `loading="lazy"` (since 2026-12-31 the map is on the first screen). `js/leaflet-measure.js` was replaced with a `terser`-minified
  build of the same code (237KB → 106KB) — no version/behavior change,
  just re-minify from source if re-vendoring it.
- The Bibliography (`<ol>` inside the collapsible `<details>` in index.html)
  is a single merged list, sorted chronologically oldest → newest. Each entry
  that has a matching local PDF starts with a title-link line
  (`<a href="pdfs/...">Surname – short description (year) [HE/EN]</a><br>`)
  followed by the full academic citation in a `<p dir="auto">`. Entries with
  no local PDF (a handful of web references/blog posts) just have the
  citation `<p>`, no title-link line. Any trailing external link (DOI,
  JSTOR, archive.org, a plain URL) is on its own line, wrapped in
  `<span dir="ltr">` so it never gets reordered by RTL text around it. When
  adding a new source: pick the correct chronological slot, and decide
  whether it needs a PDF (add to `pdfs/`) or is citation-only.

- **Shareable language links:** `?lang=en` / `?lang=he` on index.html and
  drop.html overrides the saved choice (the default is Hebrew). drop.html carries
  the same Google Analytics tag as index.html.

- **drop.html** (3D water drop, 2026-12-28) is hand-made: Three.js from a CDN, no
  build step. `js/drop-route.js` chains the route from `data/*.js` by file name,
  feature index and tunnel name, so **after a QGIS re-export** check the
  `<script src>` suffixes and indices and run `node tests/drop-route.test.js`.

## Gotchas
- `body { height: 100vh; overflow: auto; }` swallows `margin-bottom` on the
  last in-flow element — it won't show up when scrolled to the bottom. Use
  an explicit spacer element with `height` instead.
- To give English text a different font while keeping Hebrew on Arial, just
  list the new font first with Arial as fallback (e.g. `'Trebuchet MS',
  Arial, sans-serif`) — most non-Hebrew fonts lack Hebrew glyphs, so the
  browser auto-falls-back to Arial per character, even mid-line. No
  lang-scoped CSS needed.
- `file://` is blocked by the Playwright browser tool's CSP — serve the
  site with `python -m http.server <port>` first, then navigate to
  `localhost`.
- `dir="auto"` on a parent element (e.g. a Bibliography `<li>`) scans *all*
  descendant text to pick a direction — including a sibling English
  title-link before the citation. If the label starts with Latin text, the
  whole `<li>` (citation included) resolves to LTR even when the citation is
  Hebrew, producing ragged/inconsistent alignment. Fix: put `dir="auto"`
  directly on the citation `<p>` itself so it resolves independently of any
  preceding label.
- A raw LTR URL embedded inline in RTL Hebrew text gets visually reordered
  by the bidi algorithm and looks mangled. Put the link on its own line
  (`<br>` before it) wrapped in `<span dir="ltr">` to isolate it.
- `pdftotext` (available via Git Bash) needs `-enc UTF-8` to extract Hebrew
  text correctly — without it, Hebrew glyphs come out as blank/garbled
  spaces while English text extracts fine. `pdftoppm` (needed for the Read
  tool's PDF-page-image rendering) is not installed in this environment, so
  page images can't be previewed — use `pdftotext -enc UTF-8` instead to
  pull citation/bibliographic info out of a new PDF.
- Not every file in `data/` is live. `Aqueduct.html` only `<script>`-loads a
  specific subset (grep `\.js["']` in Aqueduct.html to see which — currently
  15 files, IDs 2–16). The rest are stale leftovers from earlier qgis2web
  export runs sharing a base layer name with a different ID suffix (e.g.
  `Places_12/13/14.js` next to the live `Places_16.js`). Editing a non-live
  file has no effect on the site — check the script tags before assuming a
  `data/*.js` file matters.
- Hand-editing the Bibliography's `<li>` entries with the Edit tool is
  fragile: word-wrapped lines use inconsistent tab counts, so a
  hand-typed multi-line `old_string` frequently fails to match even when it
  looks right. For any edit touching more than one or two entries, write a
  small Node script that locates each `<li>` by a short unique text marker
  and manipulates it programmatically instead of matching exact
  whitespace.
- qgis2web's generated popup template calls `.toLocaleString()` on
  *every* numeric field, which applies locale thousands-separators (e.g.
  `Year: 1986` rendered as `1,986`). That's desirable for large numbers
  like `Yearly Capacity (m3)` but wrong for fields like `Year` — fixed by
  switching just that one field's call to `.toString()` in
  `Aqueduct.html` (search `id="Year"`). This is a hand-patch a future
  QGIS re-export will overwrite (see Conventions).
- In QGIS, adding a point via the **Attribute Table**'s "New Feature"
  button creates a feature with attributes but no geometry — silently;
  it only surfaces later as a "Pan to feature failed: Feature does not
  have a geometry" error. Always add point features from the map
  canvas's **Add Point Feature** tool instead (Digitizing Toolbar), which
  sets geometry and attributes together in one step.

- Leaflet anchors a line/polygon's permanent tooltip at the zoom it was added
  in, which is tens of metres off once zoomed in, and `getCenter()` is stale
  during `zoomend`. Set the tooltip position from the coordinates instead
  (`gihonLabelAt` in `Aqueduct.html`).
- Saving a `.qgz` from headless PyQGIS drops GUI-only sections (saved view,
  docks, legend). Insert new layers into the original XML instead.

## Deployment
GitHub Pages, custom domain via `CNAME` → `jerusalem.meteor.co.il`.

## License
CC BY-NC-ND (see README.md) — attribution required, non-commercial only, no
derivatives.
