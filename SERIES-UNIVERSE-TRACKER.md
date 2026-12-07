# Storyloom · The Living Universe
## Approved direction
Concept 03 is the visual foundation. Concept 05 contributes selected functions, not its dashboard layout. MagicPath project 480758041378172928; concept 03 component 480762719151202304, revision 480769297086554112. Keep the original organic constellation and reading-sequence/selected-volume inspector. 
Scope: Series overview, Publication complete, My series progress, Series explorer, internal series detail and book-to-series navigation. Preserve legacy routes series/complete/missing/graph and return state. Home, Discover, auth and production out of scope. 
## Production baseline audit
Source: actual served HTML from https://storyloom-cloud.vercel.app/ inspected in this chat, plus previous prototype source. No private account session accessed. This is a code inventory, not authenticated end-to-end verification.
| Existing feature | Destination | Status |
| --- | --- | --- |
| All series: search series/author/title/aliases, shelf filtering, count, pagination | Universe / Index | Partial prototype; preserve native semantics |
| All series sorts: alphabetical, progress, linked-first, ready-first, fewest main left, most missing main | Index and filter controls | Pending parity |
| Radar: all, ready, reading, missing next, main finished, waiting, needs verification, paused/excluded | Universe filter/cluster, not duplicate cards | Pending parity |
| Shelf counts Read/TBR/DNF, main read/owned meters, missing count, author and Goodreads links | Selected-world panel and Index | Partial |
| Publication complete: verified_complete only, count, search/shelf/sort, pagination, reading order | Publication complete view | Pending; never equate personally finished with publication complete |
| My progress: Series Passport (verified finished vs caught up known, started, missing, unverified) | My progress view | Pending |
| My progress: published-main-only denominator, excludes abandoned; A–Z, highest/lowest progress, most missing/owned; progress pagination | My progress | Pending |
| Missing books across all eligible series: cover, detail, add to library, view series order, Goodreads link; pagination | My progress / Missing books subview | Pending |
| Explorer: search author/series, select, numbered orderedKnown list including unlinked titles, exclude abandoned/excluded, full detail, empty states | Explorer: quick-find and original sequence/inspector | Partial prototype |
| Series detail: main, extras/novella/companion/collection, upcoming, uncertain/unclassified, decimal/unknown numbers, deduped work identity, prior finishes despite current TBR | Native reading order model with path and accessible list | Pending |
| Detail filters: all, in library, not in library, main, extras, unread in library, upcoming, unconfirmed; counts and keyboard focus | Reading sequence filters | Pending |
| Publication and reading-order notes, primary/additional sources, Goodreads/search links, verification/ambiguous roles | Evidence drawer | Pending |
| Series follow, author link, cover gallery, full book details, tracker/edit, add prefilled missing book, bulk select published candidates into TBR | Selected-volume panel, action menu, review dialog | Pending |
| Existing binge planner: verified order guard, logged pace, current page, known/unknown page counts, daily target 1–2000, per-volume estimates and actions | Optional planner in My progress/detail | Pending |
| Relationship map, release-watch integration and direct book-to-series/back navigation | Connections/evidence and existing routes; preserve actual semantics | Pending runtime audit |
| Existing covers: library-scoped cached URLs/IndexedDB bytes and lazy hydration | All views | Pending |
## Non-negotiable invariants
- Use sl62dPath/orderedKnown and actual IDs; never create a competing eligibility engine from sample statuses or array positions. Preserve sl62CompletionGuard: verified_complete with no required planned or uncertain titles, verified order, no excluded/abandoned books; distinguish ready/reading/missing/waiting/review/order/held/excluded/abandoned. No automatic recommendation for incomplete/uncertain series. Preserve prior finishes, reread history, book ownership independent of completion, shelf changes and account isolation.
- No forced completion of earlier volumes; no fake private records, no synthetic catalogue data in production, no invented relationships, release dates or page counts. Public guest and personal library separate; logout hides private data.
- Keep old routes and navigation until parity tests pass. Keep focus/back restoration and shared theme tokens. No duplicate sections or search fields. 
## Phases
| Phase | Status | Gate |
| --- | --- | --- |
| 1. Creative exploration and foundation | Complete | Concept 03 selected and desktop detail render inspected |
| 2. Feature inventory | Audited production source | Above checklist; authenticated behavior and relationship/release runtime still to verify |
| 3. Faithful prototype refinement | Partial | Preserve original map/inspector; four views, meaningful grouping, accurate state, guest and mobile; actual desktop/mobile renders |
| 4. Scale architecture | Pending | Test 0/10/50/100/250/500 series; adaptive cluster pagination/drilldown, searchable all records, lazy covers, no clipped nodes, keyboard and touch, stable layout |
| 5. Implement parity in preview | Pending | Reuse native data model, actions, routes and caches. No removed feature until parity pass |
| 6. Innovations | Pending | Reading compass, catch-up radar, gap rescue, series passport, optional forecast, followed-series updates; all grounded in existing evidence/history |
| 7. QA | Pending | Cross-view parity fixtures, private/guest logout, large-library stress, widths 320/390/430/desktop, themes, contrast/reduced motion, navigation, interaction tests and actual screenshots |
| 8. Approval | Pending | Review preview with user; production on hold |
## Innovation backlog
P0: Next safe chapter (existing eligibility engine, explicit reason if blocked); cluster expansion with breadcrumbs/search/jump; gap rescue (missing predecessor, review before add); resume last explored world per profile.
P1: Reading horizon (existing binge planner, known vs unknown pages and pace); almost-finished verified journeys; completed-series discovery with user preferences and actual library status; personal series passport with historical milestones only when evidence exists; optional release watch for followed series based on confirmed sources; accessible focus mode and reduced motion.
P2: verified cross-series links, optional comparison of two eligible series based on remaining pages and reading preferences, reversible personal map layout. No inferred fictional relationships, false streaks, or arbitrary engagement gamification.
## Baseline evidence
Live source identifiers: filtered, seriesSort, renderSeriesRadar, render, seriesTile, slRenderSeriesPassport, slPassportSummary, graph, orderedKnown, sl62dPathModel, sl62dPath, sl62CompletionGuard, sw897Controls, sw897Match, sl62SeriesSummary, sw858Render, sl45SeriesTools, sl45ReviewMissing, sl115Add, sl40SeriesFollowControl, openSeries. 
Concept 03 latest build succeeded and desktop detail render inspected; some real covers, some fallbacks. Prototype sample records are not real account data. 500-series capacity not yet tested. No live application functionality modified by this tracker update.

## Implementation batch 01 · Living Universe foundation
- Implemented native constellation on preview branch (f72015c), theme-native responsive styling (23df6bb), reachability tests (069f538), browser audit extensions (a385532), CI gate (ac7e94e), public scope and selection/focus safeguards (d1a11c2).
- Map default; Index and Gallery remain accessible. Native search, shelf filters, sort, radar and public/private scope supply the map's full filtered dataset. Group by reading stage, publication or author; public scope only offers publication/author/all. Bounded cluster drilldown and pagination, zoom/reset, mouse pan and focus view. Contextual inspector uses native plan status and selected series, with entry to existing series details.
- Verified directly against committed layout function: 28/28 size/group scenarios (0,1,10,50,100,250,500 × stage/publication/author/all), every input ID reachable exactly once, positions unique and in bounds, max 12 nodes per page. This is a pure layout test, not 500-series browser performance verification.
- New browser scenarios check map, guest progress separation, zoom, selection, responsive overflow and existing index/detail tests. Latest CI and rendered preview not yet verified. Earlier Atlas focused audit for 349f96b succeeded; that does not validate Universe.
- Remaining: actual screenshot review, 500-series browser stress, touch/keyboard/focus tests, genre grouping where reliable metadata exists, four-view unified navigation, Concept 03 detail reading path + inspector, full legacy parity, Reading Compass, Gap Rescue, planner integration, Release Radar, publication evidence and regression QA. Do not promote production before approval.

## Implementation batch 02 · Original reading sequence and Reading Compass
- Prior batch 01 preview dpl_54kawHjoPHC2e63LuFP8PyFtcHLk is READY; delivered HTML HTTP 200 contains Living Universe layout and native render hook. Browser workflow results not available for that commit; no visual pass claimed.
- Implemented Concept 03 curved horizontal reading path, contextual selected-volume inspector, real data/cover hydration, previous/next controls, zoom, bounded 6-volume pages, preserved native list layout and filters (f0d0fd7, 8843bf1). All original reading-order rows stay accessible, including extras, announced and uncertain titles; no invented positions or new status writes. Native full detail, Track/Edit, Add and Goodreads actions retained; follow, evidence, relationship map and binge planner remain in existing locations.
- Added native eligibility-aware Reading Compass and missing-predecessor jump (c2588e4); ready/reading actions revalidate current native path before opening book details, missing predecessor opens the series. No automatic recommendations for ongoing/unverified/excluded paths.
- Extended deterministic tests (1eb3fc2) and browser checks (2b6095d). Direct execution of committed model and test source: 28/28 collection scale/group scenarios and 691 sequence selections across 0,1,2,6,7,12,13,50,100,500 ordered rows; full reachability and exact row identity; unknown and decimal positions preserved. Browser runtime source syntax parsed successfully. New release build and screenshots not yet verified.
- Remaining release gates: rendered comparison to Concept 03, browser test results, real cover hydration, touch/keyboard navigation and focus, 500-series browser performance, cross-view redesign/feature parity for Publication complete/My progress/Explorer, Reading Horizon/Passport enhancements, Release Radar, verified connected worlds and regression checks. Production hold remains in force.

## Implementation batch 03 · Faithful Concept 03 layout and three display modes
- Replaced the series overlay with a same-tab, main-content workspace; retains existing detail routes and back navigation. Reinstated the original title, subtitle, completed-main-books counter, reading-status filters, contextual panel and quick navigation. Removed duplicate Explore action. Kept the four legacy routes with shorter names (All worlds, Publication complete, My progress, Explorer).
- Retained Universe / Index / Gallery as independent display modes using the same filtered data. Index adds segmented main-book progress and ownership details; Gallery uses cover-first arrangements, publication labels and next-title information. Public scope does not display personal completed counts. Completed filter means all known main books read, not verified publication complete; tooltip clarifies this.
- Reused existing sl38-cover-turn hover animation on individual covers only, with reduced-motion support. Existing application motion settings remain authoritative.
- Commits: df48091, 306913d, e1db543, e574fe4, 376b2d2, 5fc2eda, fb135e3, 54ef11c, fe30452, e07765b. Re-executed committed model tests: 28/28 collection scale scenarios and 691/691 sequence selections; browser runtime syntax parsed. Browser checks extended for actual header labels, duplicate Explore action, Gallery and full-page detail navigation. Latest browser runs were pending at inspection; no rendered fidelity or complete feature parity claim.
- Outstanding: inspect actual desktop/mobile screenshots against Concept 03, verify hover animation and full-page back/forward, audit authenticated library privacy, redesign Publication complete/My progress/Explorer, test browser performance with 500 series and preserve all baseline functions. Production deployment remains on hold.

## Implementation batch 04 · Organic constellation, preserved destinations, scale gate
- Restored organic small-collection node positions instead of a rigid grid, and increased vertical map space to avoid crowded covers. Refined same-tab world opening so a repeated detail refresh does not scroll the page to the top.
- Applied the same editorial typography, subdued separators and theme styling to Publication complete, My series progress (including the existing Passport and missing-book actions), and Explorer. Kept native data and functions intact; this is a visual harmonization, not yet a complete feature-parity audit.
- Added desktop and phone offline browser fixtures with 500 independently generated series, cluster drilldown, search for the last series, and reset. Separate CI gate and report for scale; these fixtures are QA only, not production data.
- Commits de88d28, 11a93c1, 624dde5, e5c7e1b. Direct model tests rerun successfully: 28 collection scenarios and 691 sequence selections; runtime syntax parsed. Earlier run 47905669479 was cancelled by newer commits, so no usable screenshot or visual pass is claimed. Latest full cumulative CI evidence and visual comparison remain pending. No production promotion.

## User-request acceptance tracker · 8 December 2026
Reference: https://designs.magicpath.ai/v1/crisply-star-1503 (Concept 03, revision 480769297086554112). This is the visual source of truth; no new redesign concept.
| User requirement | Current status | Acceptance condition |
| --- | --- | --- |
| “be very exact with 3rd design” / “its still not like the design” | Partial | Actual preview screenshots compared side by side to reference overview and detail, both desktop and phone. |
| “there are extra divider lines” | Code corrected; render pending | No stacked decorative rules at map heading, next-book block or optional tools; retain only meaningful reference boundaries. |
| “Reading paths & releases, whats this for, doesnt work” | Code corrected; browser pending | One disclosure opens useful native reading-path and release controls; no competing toolbar button; hidden in public mode. |
| “maintain a tracker with what i tell u mentioned there too” | Implemented in this file | Exact feedback and explicit acceptance checks retained across batches, not just implementation claims. |
| “Enter this world” opens in the same tab as a new page | Implemented; browser regression | Full-page world with working back navigation, scroll and focus restoration. |
| “Universe Index Gallery” | Implemented; visual review pending | Three distinct working layouts, shared filters and actual data. |
| “All worlds In progress Completed Not started” and books completed | Implemented; visual review pending | Same header and filter hierarchy as reference, counts from recorded reading only. |
| “index and gallery can be improved, enhanced” | Partial | Editorial index, cover-first gallery, no extra repeated separators. |
| “just the covers on hover tilt left right” | Implemented; browser verification pending | Existing individual cover animation; surrounding tiles do not move. |
| “retain the old features from my site but design them” | Partial | Publication, progress, missing books, evidence, order, follow, planner, all existing actions preserved. |
| “have some books or series there so i can actually see” | Implemented for public examples; private view unverified | Public real bibliography and cover fallbacks; no private data leak or synthetic saved records. |
| “actual changes in each turn ... test and verify” | Ongoing | Each commit includes changes and evidence; never label uninspected rendered UI verified. |
| Major pending features: Gap Rescue, Reading Horizon, Release Radar, Connected Worlds | Pending / partial | Keep behind existing native logic and only proceed after reference fidelity correction. |

### Batch 05 · Reference-first corrective pass
- Read exact Concept 03 source. Restored reference six-world positions, curved sequence positions, colored orbital rings and compact segmented inspector metrics. Removed redundant map and tool divider lines; consolidated reading paths/release disclosure while retaining native functions. These are code changes, not yet a screenshot match.
- Previous CI run 47906383614 completed with all three browser gates failing: back focus restoration and 500-series cluster drilldown among reported issues. Model and release build passed. New run required; do not promote production.

### Batch 06 · “enter this world page is fucked up”
- User explicitly requests original same-tab full workspace, Concept 03 exact visual hierarchy, and retaining old features. Detail now places the sequence immediately after the title, adds reference-style volume jump and All volumes strip, removes redundant old reading-order header in Path mode and duplicate progress dividers, and retains List mode and native book actions. Back-return state is no longer overwritten by repeated detail refreshes. New browser assertions added. Render verification pending.
- Reconfirmed prior-chat requests: duplicate Explore series buttons; four destination tabs vs three display modes; exact title/subtitle and dynamic completed count; All worlds/In progress/Completed/Not started; enhanced Index/Gallery; individual cover tilt. All must pass rendered checks, not merely be found in source. Preserve native features without adding duplicate controls. Previous batch's CI failures must not be marked passed until new evidence exists.

### Batch 07 · User-approved navigation consolidation and reference fidelity
- Exact user instruction: “I recommend consolidating the secondary destinations rather than displaying multiple prominent navigation bars. i agree , dont wanna have duplicacy”. Replaced the four prominent native Series destination buttons with one compact Series tools menu, retaining original navigation handlers and routes. Current destination omitted from the menu. Universe/Index/Gallery remain primary. Collection scope is a quiet separate menu, hidden for empty guests; native search remains functional behind a single inline reference-style search.
- Removed unapproved decorative header artwork from all three display modes; restored Concept 03 toolbar order, reduced visual competition, and made reading-order filters accessible in Path mode. Kept scroll position during map/sequence selection redraw; fixed stale cluster handling for reorder-only refreshes. Extended browser checks for consolidated destinations, personal metrics separation and no header art. These are implemented changes awaiting browser proof, not a verified screenshot match.
- Batch 06 logic tests and broad release build passed in observed CI. Batch 05 browser evidence included mobile selected-volume and back-focus failures and 500-series drilldown failure. Latest cumulative browser evidence remains pending. No production deployment. Gap Rescue / Reading Horizon / Release Radar / Connected Worlds remain separately tracked; do not add redundant panels before reference fidelity passes.

### Batch 08 · Latest user clarification supersedes Batch 07 menu decision
Exact feedback: “no not a quieter navigation instead incorporate them in series page itself or keep them separate as it is but match the desing”. Decision: keep four existing routes visible, styled as one editorial navigation strip (Overview, Publication complete, My progress, Explorer), not a hidden menu. Overview replaces the duplicate All worlds destination label; All worlds remains the reading-status filter. Universe/Index/Gallery remain layout controls. My series/Explore series is now a single direct alternate-scope action (not a dropdown); empty guest needs no scope action. Restored reference-style segmented quick navigation and selected state; made constellation colors stable by series ID. Removed superseded dropdown styling and updated browser acceptance checks. Source committed; browser and screenshot verification still pending.

### Batch 09 · Consistency, Index/Gallery and cover motion
- Exact user feedback: “index and gallery have that house pic but not universe , if its valid then all 3 should have it otherwise remove it”. Decision: remove unapproved house artwork in every layout and world detail, because the approved Concept 03 heading has none. Added computed-style checks in all three views.
- Exact user feedback: “im not sure what to do wiht them , i dont want duplicacy at all ... indec and gallery need to be enhanced , the cover tilt animation, id ont like it , enhance it too”. Keep the native destinations visible for now, with no dropdown; their distinct functions remain preserved. Further overlap audit still pending. Index gets clearer column alignment and mobile metadata labels; Gallery gets larger jackets, per-series color, title-first hierarchy, responsive cover count sizing. Replaced abrupt animation with pointer-responsive jacket-only tilt with smooth return and reduced-motion support. Mobile selection focus handling improved, not yet browser proven.
- No new unapproved header imagery, no sample progress written to library, no production promotion. Browser tests and side-by-side visual approval still pending.

### Batch 10 · Reference fidelity and Explorer removal
- User: “series explorer cna be removed as it is covered by enter the world”. Removed from desktop Series destinations, mobile More and universal navigation search; legacy graph route aliases Series overview. Preserve Publication complete and My progress as explicit routes. No library mutations.
- Inspected actual rendered MagicPath revision: clean serif header, two reference panels, dotted field, 83px inspector jacket, compact controls and footer. Reworked phone constellation to fit viewport and paginate volumes in groups of three; desktop keeps six. Replaced duplicate radar row with advanced selector, retaining eight native reading-path filters and release/following controls. Removed duplicate next-book jump in Path mode. Added touch tests.
- Fixed Batch 09 build regression: hover listener guarded for minimal DOM fixtures. CI 47909867974 failed release build before browser checks; earlier 47908909041 desktop scenarios passed but mobile selection, back-focus and scale drilldown failed. Latest browser proof required. No completed visual comparison or authenticated-library audit claimed.
- Remaining: Gap Rescue / Reading Horizon / Connected Worlds and release radar refinement without redundant panels; side-by-side preview verification, real cover gate and actual account isolation. No production promotion.
