# Storyloom V40 · Editorial Edition
Status: cumulative development branch; production held until release gates pass.

## Design acceptance
Reference direction approved in conversation: editorial reading dashboard, bookshop-style Library, magazine-style Collections, portrait-led Authors, analytical Reading Journey, visual reading-order Series. Exact rendered reference images are not available to the current source review; screenshot comparison remains required. No claim of pixel-level matching.
Visual system: restrained surfaces, deliberate spacing, selective borders, book artwork, compact type hierarchy, responsive layouts, preserved themes. No fake reader data.

| Surface | Design / new reader acceptance | Source status | Rendered review |
|---|---|---|---|
| Home | Separate first-reader marketing-inspired landing with real catalogue covers and interactive feature tour; established-reader reading desk | Rebuilt; reference-led landing, real current progress and daily session totals | Pending |
| Library | Bookshop cover grid, accessible cover opening, search/add/import/clear | V40 presentation implemented | Pending |
| Standalone | Shared cover shelf; explicit type and filters | V40 presentation implemented | Pending |
| Bookshelf | Organized personal shelves, clear empty instructions | Shared page system only; dedicated review pending | Pending |
| Favourites | Heart controls; no-result vs empty handling | Guidance and shared system; dedicated review pending | Pending |
| Book tiers | Finished titles, no artificial rankings | Shared system; dedicated review pending | Pending |
| Series | Horizontal cover/progress cards, completion radar | V40 presentation implemented | Pending |
| Completed series | Same visual language, distinct publication status | V40 presentation implemented | Pending |
| Missing books | Reading progress and missing titles clearly separate | Shared system; dedicated layout review pending | Pending |
| Series explorer / map | Readable connected titles and useful empty guidance | Shared system; dedicated review pending | Pending |
| Discover / Next Reads | Verified eligible choices only, clear path to catalogue | V40 presentation implemented | Pending |
| Collections | Editorial cover gallery, readable filters and recovery | V40 editorial hub and detail gallery implemented | Pending |
| Authors | Portrait spotlight, clear directory, no hidden onboarding | V40 presentation implemented | Pending |
| Author bibliography | Keep native dialog and search/retry | Prior implementation; dedicated review pending | Pending |
| Queue | Distinct order controls and eligible suggestions | Shared system; dedicated review pending | Pending |
| Planner | Useful dated plans, empty guidance | V40 responsive controls and calendar presentation | Pending |
| Reading Journey | Compact stats, chart layout, native data | V40 presentation implemented | Pending |
| Reading DNA | Honest partial data and meaningful categories | Shared system; dedicated review pending | Pending |
| Calendar | Dated history, readable mobile cells | V40 responsive calendar presentation | Pending |
| Year in Books | Year-specific real data, no fake statistics | Shared system; dedicated review pending | Pending |
| Year comparison | Correct finish history | Shared system; dedicated review pending | Pending |
| Awards | Meaningful milestones, no fabricated progress | Shared system; dedicated review pending | Pending |
| Reviews / notes | Clear editor and empty state | Shared system; dedicated review pending | Pending |
| PDF Reader | Comfortable reading setup and canvas, session controls | V40 setup presentation implemented | Pending |
| Book details | Cover-led desktop dialog and mobile flow | V40 presentation implemented | Pending |
| Series details | Reading order, useful progress and sources | V40 chronological cover-and-details rows implemented | Pending |
| Quick find | Search, retry, preserved results, keyboard focus | Reliability stage integrated; review pending | Pending |
| Add/import | Manual fallback, explicit first-book action | Reliability stage integrated; review pending | Pending |
| Settings | Safe account/library management and sync status | Dedicated review pending | Pending |
| Appearance | All themes and motion settings | Theme tokens inherited; dedicated review pending | Pending |
| Undo | Profile isolation and safe restoration | Dedicated review pending | Pending |
| Help | Clear first-time path | V40 surface styling; flow review pending | Pending |
| Navigation | Desktop sidebar/mobile tabs; consistent back | Dedicated review pending | Pending |

## Component gates
- [ ] Header and page width: no clipping, no double headings, appropriate max content width
- [ ] Cover tiles: correct aspect ratio, keyboard opening, no cropped text
- [ ] Buttons, filters, focus: coherent sizing and accessible state
- [ ] Dialogs: close/back, focus return, independent scroll, no horizontal overflow
- [ ] Data tables, charts, calendar: meaningful values, readable labels and overflow handling
- [ ] Reading timer and PDF: session lifecycle and existing saved positions
- [ ] Loading, empty, filtered, offline and error states: useful next action without invented content
- [ ] Theme and motion: light/dark plus existing themes; reduced-motion support
- [ ] Account/sync: fresh account, populated account, reload, sign-in across devices, no unwanted writes

## Dual-review gate (each page)
Senior frontend: verify typography, hierarchy, contrast, alignment, spacing, widths, interactions, responsive overflow, native semantics, unnecessary renders and conflicts with prior styles.
First-time reader: identify page purpose, primary action, useful catalogue content without importing, recover from empty or failed search, navigate back.
Established reader: preserve history and access to all actions, efficient repeated flows.
Required screenshots: 1440px desktop, 1024px tablet/laptop, 390px phone, 320px narrow phone; light and dark; empty and populated. Compare against the approved editorial direction; exact comparison requires the actual reference images.
Release only after the cumulative build, automated tests, rendered review and account/sync regression are verified.

## Reference sites: specific acceptance criteria
- [Tome marketing page](https://tome.bndct.sh/): strong product proposition, product-led visuals, feature chapters, direct action. Storyloom's first-reader Home uses its own wording, live catalogue covers and functional destinations; established readers retain their personal dashboard.
- [BookstoreStudio](https://www.framer.com/marketplace/templates/bookstorestudio/): book-first editorial imagery, author profile presentation and curated shelves. Apply selectively to Collections and Authors, not commerce features.
- [Phantom Ink Press series guide](https://phantomink.press/pages/the-shadows-creed-saga-glossary): chronological guide and reading order. Use verified catalogue data; no fabricated fictional maps or lore.
- Earlier V40 preview 4839d5a: Vercel READY, 25 release tests passed, PDF smoke and asset verification passed. New reference-led changes still require their own build and rendered review.

## Current cumulative batch
- Reading desk shows actual current page, total pages, percentage and today's session totals, and opens the session form with the current title selected.
- Collections: cover-led editorial panels, responsive three/two/one-column layout; retained native collection actions and filters.
- Series detail: chronological reading-order rows using existing book numbers and statuses, not invented lore.
- Authors: portrait-led directory spacing; alphabet controls and existing bibliography retained.
- Calendar/planner/help and secondary shelves: responsive presentation refinements.
- Four targeted automated tests added and wired into the release build. Execution and rendered visual review pending.

## Latest enhancement batch
- Verified baseline b334d3b: preview READY, 29 release tests passed, no failures; PDF smoke and offline integrity passed.
- Home: ten distinct curated titles in a public discovery shelf; real seven-day reading activity chart for readers with sessions; pages-only days count toward active days. New readers can explore without creating personal history.
- PDF onboarding now supports opening an authorized local PDF without prior library entry. Calendar guidance describes dated finishes rather than implying session-only entries. Public author directory no longer requires imported books to suppress onboarding.
- Two more regression tests added. New batch requires cumulative build and rendered review; no production promotion.

## V40 consistency and duplication batch
- Home recommended defaults: only Living Library checked; optional widgets remain registered. Removed legacy automatic Daily Chapter activation; existing saved layouts are intended to remain unchanged. New-reader hero and public bookshelf use disjoint titles; returning readers with no eligible reads get one public shelf instead of a redundant fallback. Feature tour uses open editorial typography instead of repeated boxes.
- Discover: remove legacy Collections jump and embedded hub from the Discover page; retain dedicated Collections tab/route and contextual empty-state links.
- Theme and surface source review: Home widgets, Series radar and cards, Authors directory, Collections covers and labels, Reading Journey, year comparison, tiers, planner, queue, awards, Help, PDF setup, dashboard studio and shared book/collection dialogs now use theme tokens and fewer decorative borders. Selected states, control outlines and drag feedback remain.
- Added three regression tests for dashboard defaults and duplicate discovery content. Browser-based visual checks of every route and theme remain open; source review does not constitute visual sign-off.

## Further secondary-page refinement
- Prior preview f788cee verified READY, 34 regression tests passed, PDF smoke and offline checks passed. Hosted HTML returned HTTP 200; inspected compiled dashboard defaults and native book detail handoff. Browser screenshots not yet available.
- Standalone page now receives an actionable empty state; Insights no longer tells session-only readers to start tracking; filtered authors and favourites do not get misleading new-reader messages.
- Favourites rebuilt with actual counts, search reset, appropriate empty and filtered states, and direct library access. Historical finishes are included in personal awards selection.
- Updated cover-first favourites, Year in Books, DNA, settings, Undo presentation, and series explorer surfaces. Data restoration logic is unchanged; authenticated and visual review remain open.
- Four targeted additional tests cover guidance and native favourites interaction. Cumulative build requested after these commits.

## Reading desk and restoration safety batch
- Home: switch between all currently-reading titles without leaving the reading desk, show progress for the selected title, open details or log against that title. Session-only readers can continue logging; fresh readers can choose an unlinked session. Removed hidden fallback recommendation rendering. Reading rhythm links to Insights rather than the finish-only calendar.
- Manual session dialog: explicit No specific book option, blank duration and pages instead of assumed reading activity; existing timer/PDF callers retain their explicit values.
- Undo Centre: snapshots tied to library scope and loaded tracker identity, entry reference revalidated before restore, active/paused reading timers, PDF session and import/restore operations block restoration, backup validation and storage conflict check before writes. Backup settings action and clear status. Real account restoration still requires end-to-end QA.
- Executed ten dashboard fixture tests in an isolated JavaScript harness, all passed. Tested nine Undo predicate checks and four manual session form checks against the transformed repository source, all passed. Editorial transformation compiled against raw application HTML and was idempotent. Five new tests added to mandatory release suite; full pipeline has not been executed for this batch.
- Release blocker: Vercel deployment inspection returned HTTP 403 Not authorized. CLI is unavailable in this environment. Prior cumulative preview deployment 6cfb133 remains unverified; no new deployment or production promotion attempted. Rendered page/theme comparisons and authenticated synchronization verification remain open.

## Book dossier and browser release gate
- Rebuilt Book Details composition with a larger cover, open fact grid, a semantic About heading, primary vs secondary actions, unboxed quick actions and related book shelves. Retained native IDs, source loading, description expansion, author/series navigation, focus indicators and user actions. Removed legacy framing from author detail facts and synopsis, series intro and relationship summary.
- Navigation shell and subnavigation use theme-aware surfaces and selected states, no decorative outlined buttons. Library heading and Discover layout adjusted for wider content and cleaner spacing.
- Editorial transformation compiled against raw application HTML, with unique About heading and idempotence verified. Added a regression test to the release suite. Full cumulative build pending.
- New local-only Playwright browser audit covers 26 page routes plus Book Details and runtime errors at 1440, 1024, 390, 320px. It writes viewport screenshots and checks overflow, detail borders, About heading and primary action. A GitHub Actions workflow was added for a single initial run and manual reruns. It never signs in or sends data to the hosted library. Visual comparison, additional theme/seeded-library cases and authenticated sync remain required.
- Vercel history access restored: prior preview 6cfb133 READY with 38 tests passed, no failures, PDF smoke and asset integrity passed. Current source not yet verified in deployment.

## Mobile and laptop viewport repair
- Baseline 478f627 preview READY; 44 tests passed, 0 failed; PDF smoke and asset checks passed. First browser workflow failed at Chromium installation on Ubuntu 26.04, not on a rendered page. No screenshots produced.
- Home: constrain the actual dashboard root and every flexible section to the available content width; remove inherited header styling and widget frame; mobile single-column layout, wrapping actions, appropriately sized covers, seven-day chart, and vertical recently-finished rows; compact laptop reading desk and page gutters.
- Book Details: separate centered desktop dialog and full-screen mobile view; resolve contradictory legacy minimum/maximum heights; safe-area padding, independent vertical scrolling, accessible close button, wrapping action controls, narrow-screen cover and fact layouts. Related-book rails scroll locally. No global overflow hiding or restriction of user zoom.
- Browser test now emulates touch/mobile viewport and checks native scale, document overflow, modal rectangle and scroll to bottom at 320/360/390/1024/1280/1440px. Runner pinned to Ubuntu 24.04 to resolve Chromium setup incompatibility. Latest audit and preview verification pending; manual visual and authenticated checks remain open.

## Page-by-page release execution · 2026-12-07
Active page: Home only. Preserve earlier implementation history above; source implementation is not visual acceptance. Do not start another version or promote production until cumulative gates pass.

| Sequence | Surface | Gate |
|---|---|---|
| 01 | Home | Active; rendered verification pending |
| 02 | Book details | Queued |
| 03 | Library, Standalone, Bookshelf, Favourites, Tiers | Queued; review each independently |
| 04 | Discover / Next Reads | Queued |
| 05 | Collections and collection details | Queued |
| 06 | Series, Passport, Missing books, map and details | Queued; review each independently |
| 07 | Authors and bibliography | Queued |
| 08 | Reading Desk, PDF, Queue, Planner | Queued |
| 09 | Reading Journey, Calendar, Year in Books, comparison, DNA, awards, notes | Queued; review each independently |
| 10 | Settings, appearance, Undo, Help, navigation, Quick Find and add/import | Queued |
| 11 | Account, sync, catalogue and backend | Release gate pending |
| 12 | Cumulative regression, preview, production | Release gate pending |

### Home acceptance checklist
- [x] Source-recorded compact defaults, deduplicated introduction, real public catalogue, multi-book reading desk, session logging, vertical recently finished and viewport repair (not independently rendered in this pass).
- [ ] Verify fresh, session-only and populated readers; no fabricated personal data, no duplicate widgets, no unintended default activation or saved-layout changes.
- [ ] Verify drag/drop reorder and checkbox persistence across reload; keyboard alternative and focus.
- [ ] Verify 320/360/390/1024/1280/1440px: natural zoom, no horizontal page overflow, local rails only, consistent section widths, heading spacing, no clipped actions.
- [ ] Verify every supported theme and motion option, contrast, reduced motion and meaningful selected states.
- [ ] Verify reading desk selection, manual/PDF session flows, active/paused states, navigation and return; use isolated fixtures before authenticated checks.
- [ ] Record screenshots and workflow/build evidence, fix failures, then mark Home accepted before moving to Book Details.

Current pass: tracker retrieved and updated; no new UI implementation or test execution claimed. Latest source commit before tracker update: be11fbdb3e90c6ad314efa32f88fdb86e6a9698c. Prior recorded preview 478f627 passed 44 tests; subsequent mobile repairs remain unverified.

### Home refinement pass · 2026-12-07
- Comparative documented UX review: Hardcover dashboard prioritizes current books, progress and customization (https://www.emgoto.com/hardcover-dashboard/); Tome derives meaningful stats from reading history (https://tome.bndct.sh/docs/stats/); StoryGraph offers deeper reading analytics. Storyloom retains its own editorial visual language and PDF/session/series focus. No live visual parity claimed.
- e81b38d: one visible primary heading in first-reader Home, removed repeated Collections links and duplicated discovery tour destination, three distinct feature chapters, pages-only week displays actual pages rather than zero-minute chart.
- 9cdfd31: Home-scoped typography, section separators instead of boxes, responsive feature grid, 44px touch targets for selected actions and reduced-motion treatment.
- 2ea6d3b: browser acceptance checks for one visible Home h1, three first-reader feature chapters, five hero covers and one Collections action; full-page Home screenshots at six widths.
- Source changes committed; build, browser execution, theme, populated/empty account and manual visual sign-off remain pending. Home remains active; no production promotion or data writes.

### Home refinement II · 2026-12-07
- Compared Hardcover's shipped current-reading progress and dashboard customization (https://roadmap.hardcover.app/feature-requests/posts/progress-bar; https://emgoto.com/hardcover-dashboard/) and Bookmory's timer, progress and analytics (https://apps.apple.com/in/app/bookmory-book-tracker-tbr/id1515533482). Timer alone is not a unique feature; Storyloom differentiates through its integrated PDF/session/series workflow. Feature comparison, not rendered visual parity.
- e3d347a: finite nonnegative session/progress calculations, stable header action nodes, direct next-read action for readers without an active title, timer selects a visible widget with PDF route fallback. Greeting included in render signature. Source readback verified, not runtime tested.
- 0b5e05a: returning-reader greeting hierarchy, flexible action row, 44px targets, mobile two-column actions with single-column narrow fallback, compact metrics and reading desk typography.
- No push workflow run found for preceding tracker commit 3302c3b; workflow currently triggers only on workflow file changes or manual dispatch. Browser and cumulative build results for this batch are not verified. Home remains active; no production promotion or library writes.

### UI finishing phase · 2026-12-07
- 784eff0: automatic browser audit triggers expanded to editorial CSS, Living Library, QA and release entrypoint changes; cancel superseded runs on same ref. Workflow configuration committed, execution not yet confirmed.
- 1a57013: Book Details source refinement: desktop maximum 960px, wider cover column, 44px actions, primary action hierarchy, sticky mobile header, wrapping actions, synopsis readability and subtle related-shelf separation. This is a queued-page source pass, not acceptance; Home visual gate remains open.
- Keep Home and Book Details in verification queue. Remaining Library, Discover, Collections, Series, Authors, reader, Journey, Insights, Settings and cross-cutting release gates remain open. No production promotion or personal data mutation. 

### Major editorial finishing batch · 2026-12-07
- Actual CI run 47796668553 (1a57013): 44 tests, 34 pass, 10 fail; browser stage skipped. Logs identified missing DOM fixture childElementCount/lastElementChild after header stability changes. a7b13be adds DOM getters including firstChild and a pages-only/non-finite regression. No assertions removed; rerun required.
- 0fcbdf1: consolidated source styling pass across Library/Standalone cover shelves, Discover hierarchy, Collections cover plates, Series reading-order and progress controls, Authors portrait directory, PDF setup controls, Insights/Journey, Queue and Settings; shared responsive page headers and control sizing. Existing data, actions and PDF canvas/session logic retained. This is source-level refinement, not rendered acceptance.
- d0cf77e: trigger browser workflow on all src/qa changes. Latest cumulative execution and visual screenshots remain pending; no production promotion. Track each surface separately until accepted; no personal data writes.

## Reader-driven product roadmap · 2026-12-07
Retain V40 cumulative release and earlier page acceptance records. Each development batch must contain a coherent functional improvement, regression coverage and a tracker update. Do not mark a feature shipped without build and acceptance evidence. Free resources only; preserve personal libraries, user choices and historical sessions.
Research basis: qualitative Reddit discussions, competitor reviews and feature requests (https://roadmap.hardcover.app/, https://roadmap.thestorygraph.com/, https://www.reddit.com/r/Fantasy/, https://www.reddit.com/r/TheStoryGraph/, https://www.reddit.com/r/RomanceBooks/, https://apps.apple.com/in/app/bookmory-book-tracker-tbr/id1515533482). Demand signals are not representative survey results.
| ID | Initiative | Priority | State | Acceptance |
|---|---|---|---|---|
| R01 | V40 release gates | P0 | In progress | Build, browser screenshots, themes, fresh/populated accounts, sync |
| R02 | Library Health Centre | P0 | Source implemented; QA pending | Read-only anomaly detection first; explicit reviewed repair, undo |
| R03 | Migration assistant | P0 | Planned | Preview mapping/conflicts; preserve dates, rereads, IDs and backup |
| R04 | Edition manager | P0 | Browsing and preferred edition selection implemented; active edition switching pending | Change edition without duplicating works or losing history |
| R05 | Catalogue/search reliability | P0 | Ongoing | Accurate identities, fast results, verified sources |
| R06 | Series Concierge | P1 | Core implemented; QA pending | Separate publication and reading status, correct next unread, abandoned/followed |
| R07 | Release Radar | P1 | Saved evidence and watchlist integrated; QA pending | Verified dates, postponements, optional reminders; no guessed release dates |
| R08 | Advanced Reading Desk | P1 | Core metrics/history implemented; QA pending | Personal pace/remaining time, progress, pause/reread, timer/PDF integration |
| R09 | Bulk library operations | P1 | Native tools enhanced; QA pending | Multi-select, preview, atomic changes, rollback |
| R10 | Smart Shelves | P1 | Named single/dual-rule shelves implemented locally; cloud sync and QA pending | Saved rule filters and deterministic membership |
| R11 | Reading history timeline and tandem | P1 | Planned | Distinct reading attempts, linked formats without double counting |
| R12 | Reader-controlled discovery | P1 | Author exclusions implemented; QA pending | Exclusions, saved preferences, recommendation reasons, verified warnings |
| R13 | Analytics and monthly wrap | P1 | Monthly summary implemented; QA pending | Drilldown to contributing books; accurate period counts |
| R14 | Journal and flexible goals | P1 | Journal consolidated into native reviews route; period goals implemented; newest QA pending | Searchable notes and page/minute/genre goals |
| R15 | Ownership and borrowing | P2 | Ownership editor and loan filters implemented; reminders pending | Separate ownership from shelf; optional due reminders |
| R16 | Spoiler controls and barcode | P2 | Planned | Explicit reveal and ISBN validation |
| R17 | Selective sharing/buddy reads | P3 | Deferred | Private by default; moderation and permission review |
### First reader-driven implementation
- 919e682 / 049e497: Reading Desk estimated remaining reading time, using native session id (with legacy aliases) and positive paired time/page samples for the selected book only. No fabricated fallback speed; no estimate if insufficient data. Existing session logging unchanged. Render signature includes session values so corrections update estimate.
- a8387c3: two additional regression cases for book-specific pace and absent paired samples.
- Prior CI run 47797124578 reported in progress at inspection; new changes require separate verification. No production deployment or personal data writes.

### Combined batches 01 + 02 — Reader toolkit
- d1e4f91: read-only Library Health within existing Library; categorizes possible duplicate editions, missing cover URLs/authors, excess page progress, and missing recorded finish dates. Counts are findings, not confirmed errors. Native detail navigation, category filter, refresh and close. Visible rows only; no automatic merges, deletion or persistence.
- 58df916: book-specific measured pages/hour, paired sample count, remaining-time estimate and latest three dated sessions. Render signature includes session dates.
- 1c13250: responsive diagnostics and recent-session styling.
- 6a0c5f4: regression cases for measured pace, recent history, findings and unchanged input rows. Tests not yet verified by CI.
- Remaining: browser acceptance, missing synopsis/series evidence checks, reviewed repair/undo workflow, pause/reread and edition-aware speed improvements. Next combined batch: Series Concierge + Release Radar, using verified publication evidence only.

### Combined batches 03 + 04 — Series Concierge and Release Radar
- 92c7623 / 8e6e136: native Series page optional Concierge, reading-path categories, next title, series detail navigation, saved announcements with HTTPS source links, chronological personal watchlist with date validation. No change to automatic recommendations or personal data. No inferred dates, live monitoring or follow notifications.
- 95a4c3b: responsive theme-aware controls and rows.
- a8d865f: regression fixture for classification, abandoned exclusion, date ordering and unchanged tracker data; execution pending.
- Previous workflow 47798299254 passed cumulative build; browser stage remained pending at inspection. Next: Library Power Tools + Edition Manager with preview/rollback. Production held.

### Combined batches 05 + 06 — Library Power Tools and Edition Manager
- 92fc093: guarded bulk shelf updates, preserve historical finish counts, rollback on failed save, scope bulk and edition undo to current library; remove internal book IDs from edition review.
- 37363a6 / 3afdceb: consolidate existing bulk, custom shelf and edition tools under Manage library, add missing-description diagnostics, simplify Library Health and release wording.
- d806abe: regression coverage for guarded operations and isolated fixtures. 5a98955: responsive management layout, selection states, touch targets and lighter rows.
- Prior workflow 47798798499 passed cumulative build and browser dependency setup; browser audit was in progress. New batch not yet verified. Smart shelf rules, preferred-edition switching, tandem reading, live release monitoring and earlier visual acceptance remain open. No production promotion or personal library mutation.

### Combined batches 07 + 08 — Discovery and Reading Analytics
- 3337293: optional edition details in Book Details (format, language, publisher, ISBN when available); catalogue repair demoted to advanced controls. No edition switching yet.
- 3337a71: shared author exclusions for Next Reads and Surprise Me, device-local saved author preferences, monthly reading summary with unique titles versus recorded finishes, logged pages/minutes/active days and book drilldown.
- 399d544: responsive styling for edition disclosure, discovery preferences and monthly metrics. New work requires build and browser verification.
## Standing user requirements and change register · 2026-12-07
Maintain this single cumulative tracker for every user-requested current change, future idea, correction, and design preference. Record status (requested / planned / implemented / verified / deferred), dependencies, evidence and remaining scope; do not drop unresolved items when advancing batches. Preserve prior entries and explicitly record superseded decisions. Each substantial batch should update the tracker and distinguish code commits from verified deployment.
| Request | Status / decision |
|---|---|
| Routine catalogue deduplication and edition reconciliation are Storyloom's responsibility, not the reader's | Requested; backend maintenance and reviewed high-confidence repair pending |
| Reader-facing edition information in Book Details, similar in purpose to Goodreads and Hardcover | Initial display committed; edition browsing and safe switching pending |
| Future community reviews | Deferred deliberately; design for work-level reviews, distinct personal/external/community ratings, moderation and spoiler controls; no empty placeholder in current UI |
| Book Details will evolve to accommodate reviews | Planned; preserve responsive layout and readable synopsis, progressively disclose details |
| Avoid unnecessary technical language in UI | Standing acceptance criterion; use reader-facing copy, keep technical diagnostics in advanced tools |
| Senior frontend review of each batch | Standing acceptance criterion; inspect hierarchy, spacing, keyboard access, responsive widths, theme contrast, duplicate content, and fresh/populated states |
| Combine two substantial batches when compatible; also complete pending work | Standing delivery preference; maintain separate acceptance evidence and open issues |
| Update existing tracker with all current requests, future ideas and edits | Standing requirement; this register is the source of truth alongside the roadmap |
- Remaining from prior batches: Smart Shelves, edition switching, tandem reading, live release monitoring, following/notifications, pause/reread, visual acceptance, catalogue maintenance. Next combined batch 09 + 10: Reading Journal and Personal Library.

### Combined batches 09 + 10 — Reading Journal and Personal Library
- 4a17b45: optional My copy section in existing book editor; ownership independent of reading shelf; optional return date for borrowed books.
- 3d071f4: searchable private journal within Reading Journey, reusing book notes, session thoughts and highlights; spoiler text hidden from search until revealed; native note editing.
- a4c2b4f: responsive editorial notebook styling and compact ownership controls.
- Standing user requirement: no duplicate sections, components or functions; each page must have a distinct personality and purpose. Reuse shared data and native actions; secondary surfaces link to the primary owner. Audit existing overlap, including Home notes, Discover collections, Series Radar vs Concierge, Insights vs Journey; do not mark this audit complete until rendered verification. Preserve PDF in-context note editing where needed.
- Primary page identities: Home reading desk; Library organization; Series reading order; Discover personalized discovery; Collections editorial exhibitions; Authors literary directory; Journey memories/journal; Insights analytics; Book Details book profile; PDF Reader distraction-free reading.
- Remaining: loan overview and reminders, ownership filters, smart shelf rules, preferred edition switching, tandem reading, live release monitoring, following, flexible goals, pause/reread, full duplicate cleanup and acceptance. Community reviews deferred. No production deployment or personal data writes.

### Consolidation batch — automatic shelves and duplicate surfaces
- Previous workflow 47800535072: 50/51 tests passed; one fixture crossed into unrelated preference initialization. b0c8bbd isolates the Series fixture; 3a6f563 adds preset shelf regression and corrects fixture lookup.
- b4a0515: Library grid now supports owned, borrowed, wishlist, due within seven days, overdue, short unread, finished unrated presets, independently of reading shelf. Custom named rule persistence remains pending.
- e989fe2: move Library Health into advanced management; prevent simultaneous display of Series Concierge and completion radar. Full site-wide duplication audit remains open.
- c20c884: compact responsive filter and disclosure styling. Senior frontend source review favors existing grid/filter flow over another shelf page, short labels, keyboard-native select and no duplicate results.
- Pending: new build and browser evidence, custom rules, edition switching, tandem reading, return reminders, live release monitoring, flexible goals, pause/reread, catalogue repairs, community reviews deferred. No production promotion or personal library mutation.

### Completion batch — named Smart Shelves and edition browsing
- Prior workflow 47801127345 passed cumulative build and browser dependency setup; browser audit was in progress at inspection.
- 78353ab: remembered smart shelf selection, improved length/rating checks, grouped edition browsing in existing Book Details disclosure; no identity changes.
- 1118f12: named single-rule automatic shelves, save/remove actions with device/profile storage and failed-save handling; no duplicate grid. Compound rules and cloud sync remain pending.
- b4b07cb: compact responsive shelf controls and edition rows; no decorative card proliferation.
- Senior frontend source review: one primary location per feature, concise labels, progressive disclosure, preserve distinct page identities. Rendered acceptance remains open.
- Pending: preferred edition switching with page/PDF safety, tandem reading, flexible goals, live release monitoring, loan reminders, catalogue repair, full duplication audit and new build/browser checks. Community reviews deferred. No production promotion or personal data mutation.

### Major completion batch — browser evidence, edition preference, flexible goals
- Workflow 47801591000: cumulative build passed; browser audit 160/168 passed. Six Standalone checks targeted retired standalonePage while navigation intentionally uses Library; two real narrow-screen overflows (Library 9px and Missing Books 11px at 320px). Screenshots/report artifact 16052030900 retained. effae28 now verifies canonical Library and confirmed standalone filter; 98c46b5 preserves confirmed option with zero matches, includes smart shelf in filter reset and moves technical maintenance controls to advanced repair; 2c9669f addresses measured overflow at controls. Rerun required, no visual inspection claimed.
- f1f3634/b800791 superseded by 272f932 source repair, cfbee22 refinements: native challenge options for logged pages, minutes and active days, monthly/yearly/all-time periods, existing lifetime goals preserved, series goals remain lifetime. Preferred edition selection for known grouped editions only, preserves stable work key, progress, tracking timestamps and PDF bookmarks; preference does not switch the active reading edition or remap page counts. f9c4e18 adds activity-period regression.
- fe48e84: active browser audit no longer canceled by new commits; include editorial runtime and index in triggers.
- Open: latest cumulative CI and rendered acceptance, actual active-edition switching and tandem formats, Journal route reachability (legacy journey redirects to insights), catalogue repairs/data enrichment, live release monitoring, following and reminders, advanced session pause/rereads, compound shelf rules and sync, full duplicate audit, community reviews deferred. No production deployment or personal data writes. Senior frontend source review: reuse Library filters and native goal controls; keep repair work separate from normal reader actions; retain unique page identities, short copy and native keyboard controls.

### Account privacy, guest continuity and journal consolidation — 2026-12-07
**Standing user requirements:** one private library per authenticated account; after sign-out, never show that account's books, notes, PDFs, history, name or account library in the guest selector. Guests may continue reading without registration using a separate local library. An existing account must restore its own library, not silently adopt guest data. Guest migration must be explicitly approved; until a safe transfer UI is verified, retain existing export/import and do not overwrite either library. No duplicate sections, clear reader-facing wording, distinct page identities, ongoing senior frontend review and cumulative tracker maintenance remain acceptance criteria.
- Previous workflow 47802555136 completed successfully across six screen sizes, clearing earlier Standalone and 320px overflow checks.
- fb72de3, 947b433, 28edaba, 7af9f6d, 24c5da4, d3f9f72, e65d952, b57fda1: initial guest/account isolation, separate profile selection, logout guard, release-stage integration and synthetic browser fixtures. Initial build 47805390327 failed because the final build runs newer Firebase/account transformations than raw index.html. ec1c589 adapts the privacy layer to native generated authentication rather than replacing its managed sign-in.
- Verified workflow 47806394836 at ec1c589: 325 upstream tests and 58 cumulative regression tests passed; 169 browser checks passed with zero failures, including synthetic signed-in/guest/sign-out/reload isolation. No production credentials or user records were used.
- c311b56 and 01bce6f: serialize native/legacy account-profile selection where supported, refresh profile directory before selecting existing account, preserve separate guest data, close stale history views, maintain native session renewal and block post-sign-out writes. b2402de updates acceptance assertions. Newest cumulative verification pending. No automatic guest import: legacy initial prototype superseded; explicit migration remains open.
- 6f71223/c7b4c51: replace unreachable duplicate journal with native Reading Journal (reviews route); reading thoughts and search integrated, existing highlight editor moved/returned on navigation, spoiler notes hidden, obsolete duplicate notes list retired. ffb6f98: editorial journal layout, remove duplicate rating analytics. a598f6a: add six-width journal route and canonical-component checks. Latest browser acceptance pending.
- Security boundary: application-level profile isolation and authentication gate, NOT new encryption of local browser records. Existing cached account data remains stored to protect unsynced history; browser-owner/DevTools access to local storage is not prevented. Strong local-at-rest encryption or safe eviction after verified sync, legacy unlabeled profile migration, end-to-end Google/email login and restore on real devices, explicit guest transfer including PDFs, multi-tab/expiry and failure scenarios remain required before claiming full privacy completion. Do not expose real libraries during testing.
- Open work retained: active edition switching, tandem reading, compound shelf rules and cross-device sync, advanced pause/reread, author/series following, live release verification, reminders, catalogue deduplication and synopsis/cover enrichment, full duplication and theme/populated-account visual audit; community reviews deferred. Do not promote unverified cumulative release to production. No production data mutations in this batch.

### Bulk completion and failure repair — 2026-12-07
- Workflow 47807390336: cumulative build passed, 169/175 browser checks passed; six failures all on Reading Journal, horizontal overflow 47/52/64/75/76/77px at 1440/1280/1024/390/360/320px respectively. Account-isolation scenario passed. 0591133 targets journal form and container sizing, grid tracks, input widths and wrapping, without clipping document overflow. b306cef expands diagnostics to the entire document; acceptance thresholds unchanged. Repairs require fresh successful browser run; no visual screenshot inspection claimed.
- 021bf1b: compound Smart Shelves (two compatible AND rules), compatibility with earlier named shelves, edit/reselect existing rules; replaces native custom shelf exact-title prompt with accessible searchable multi-select dialog, stable book IDs, duplicate avoidance, stale-library checks and rollback on save failure. Existing Library grid remains canonical. Device-local rules; cloud synchronization pending. 0591133 adds responsive dialog styling.
- bf5fdf5: tests compound rule membership and invalid rules; ca0b462 adds populated guest-library UI acceptance for adding a book to a custom shelf, saving two-rule filter and restoring selection after reload. Latest workflow pending.
- Remaining completion gates: Journal overflow must pass all six widths; populated-library test, real account/Google sign-in and restore, local-at-rest privacy, explicit guest migration, active edition switching/tandem reading, session management, release following/verification, reminders, catalogue maintenance and full theme/duplication acceptance. Community reviews deferred. No production promotion or personal data mutation. Continue fixing actual failures before release; retain one primary surface per feature, reader-friendly copy and distinct page identities.


### Reader roadmap and cumulative failure repair — 2026-12-07
- Reviewed [Why Tome](https://tome.bndct.sh/why/) and [Kavita](https://www.kavitareader.com/). Why Storyloom is a deferred public editorial page (/why, landing/footer link), with honest strengths, limitations and comparison evidence; no duplicate logged-in navigation. Original design/copy, no unverified claims.
- Native EPUB is recommended, not mandatory PDF conversion. Planned as a single unified Reader with format-specific rendering, preserved original user-owned files, reflow/font/line spacing/theme/chapter navigation, EPUB CFI or equivalent stable location plus percentage, separate edition/format progress and bookmarks, shared session lifecycle and notes. Do not invent PDF-equivalent page totals for EPUB. Evaluate maintained permissively licensed renderer and dependencies; isolate/sanitize untrusted EPUB content, disable scripts and external resources by default, validate archive size/structure and DRM restrictions. Keep guest files separate and account data private; do not promise cross-device file availability until storage/sync is verified. No EPUB implementation in this batch; avoid adding a second reader page or disabled placeholder.
- Workflow [47809061473](https://github.com/Amisha0612/Storyloom/actions/runs/47809061473): cumulative build passed; 169/176 browser checks passed, 7 failed. Previous six Journal overflow values remained identical (47, 52, 64, 75, 76, 77px); new populated-library test timed out waiting for shelf picker. Account isolation passed. Screenshots and report retained as artifact 16055345741. Earlier repair did not resolve the observed failures.
- 0997ffb: expose the existing session guard to native Library operations outside the Undo closure, add plain-language blocked-edit feedback; no bypass of storage/session protections. Candidate fix for picker failure; browser rerun required.
- 6979822: Journal-scoped normal-flow sizing, inline-size containment, control wrapping, constrained moved highlight editor; no document-level clipping or disabled zoom. Candidate repair, not yet verified.
- 0f99ae9: browser fixture closes the second guest tab before writes and explicitly checks save, shared guard, storage and active-session state; adds internal Journal geometry diagnostics. Existing failure assertions retained.
- All prior pending items retained, including explicit guest migration, real two-device/account sync, Smart Shelf sync, local-at-rest privacy, active edition switching, tandem reading, advanced sessions, release following/monitoring, catalogue maintenance, full theme and duplicate review. Community reviews and Why Storyloom deferred. EPUB native reader is a future major batch, after existing regressions are cleared. No production promotion or private data mutation.


## Recommended release sequence
Keep a single cumulative development branch and promote only the newest fully verified release. Do not create separate user-facing pages for overlapping features.

| Order | Release | Scope and exit gate |
|---|---|---|
| 1 | Core completion | Existing regressions, privacy, explicit guest migration, account restore, Smart Shelf sync, page-by-page responsive and visual review, unfinished functionality. All release gates pass before promotion. |
| 2 | Reading Edition | Native EPUB and unified PDF/EPUB Reader, format/edition-specific positions, active edition switching, tandem reading, session pause/resume and notes. Preserve existing PDFs and history. |
| 3 | Independent catalogue | Reviewed deduplication, author bibliographies, metadata coverage, series accuracy and rights/attribution. Separate data maintenance from UI deployment. |
| 4 | Public launch experience | Original public Why Storyloom page, feature comparisons, marketing landing page and new-reader onboarding; only verified feature claims. |
| 5 | Community Edition | Community reviews, author/series following and notifications, moderation and privacy. Verified release monitoring and reminders may be implemented earlier where needed for personal reading. |

## Major page-by-page aesthetic and core completion batch
- Workflow [47810221092](https://github.com/Amisha0612/Storyloom/actions/runs/47810221092) failed the cumulative build at 58/59 release tests (Undo fixture lacked browser window). ee9216b supplied the window fixture and asserted the shared guard identity.
- Workflow [47818171401](https://github.com/Amisha0612/Storyloom/actions/runs/47818171401) passed cumulative build but remained 169/176 browser checks. Internal geometry identified an exact 90px excess in the Journal header at every width. The legacy global header:after decorative circle has right:-90px. The native shelf editor assignment also overrides the early addToCustomShelf replacement; the previous picker never became active.
- f4fe681 consolidates searchable multi-book selection into the final native collection editor (same add/view dialog, retain rename, removal, drag and arrow reordering, stale-owner/save guards and focus return). d45dd12 removes the inherited Journal header ornament at its source and styles the actual shelf editor. e13d9ee updates the browser check to exercise that editor and verify the portable Smart Shelf backup. The former detached picker is superseded. Rerun required.
- 873d19a / 113bfd6: named Smart Shelf definitions now stored in validated tracker data included in the existing library backup, with legacy device-local read fallback, explicit save migration, failed-save rollback and stale-edit detection. Selected shelf remains device-local. a17e143 adds validation and persistence regression coverage. Real two-device cloud transfer and conflict handling require acceptance testing; do not label sync verified.

### Individual page aesthetic register
Each page must receive its own inspection and be marked verified only after rendered light/dark and supported-theme checks with empty and populated data at 320, 360, 390, 1024, 1280, 1440px. Review alignment, gaps, content width, readable typography, touch/keyboard interaction, scroll boundaries, duplication, primary actions and meaningful empty states. No global overflow masking or disabling zoom. Source polish in 7b47e3b / d45dd12 is not visual sign-off.

| Page / surface | Identity and changes in this batch | Acceptance |
|---|---|---|
| Home | Reading desk: one featured gradient surface, quiet statistics, unboxed vertical recent finishes | Source refined; rendered pending |
| Library | Cover-led bookshop, cover rhythm, restrained actions, automatic shelves | Source refined; populated interaction pending |
| Standalone | Same canonical Library filter, no duplicate grid | Shared source refinement; independent route QA pending |
| Bookshelf | Personal shelves and one native multi-book editor | Editor upgraded; rendered pending |
| Favourites | Personal cover gallery | Existing layout retained; dedicated review pending |
| Book tiers | Compact ranked shelves | Source refined; rendered pending |
| Discover | Editorial recommendations, readable introduction, quieter preferences | Source refined; rendered pending |
| Collections | Exhibition plates with varied theme tints, restrained copy | Source refined; rendered pending |
| Collection details | Cover exhibition, native actions | Source refined; rendered pending |
| Series | Chronological rows, cover plates and progress rather than Library-like boxed cards | Source refined; rendered pending |
| Completed series | Same series visual language, distinct status | Source refined; rendered pending |
| Missing books | Spaced progress toolbar and reading gaps | Source refined; rendered pending |
| Series map/explorer | Existing relationship map | Dedicated review pending |
| Series details | Unboxed reading-order rows | Source refined; rendered pending |
| Authors | Portrait-led directory and spotlight | Source refined; rendered pending |
| Author bibliography | Native dialog | Dedicated review pending |
| Book details | Open facts, readable synopsis, edition disclosure | Source refined; rendered pending |
| PDF Reader | Calmer setup, no canvas changes | Source refined; rendered pending |
| Queue | Unboxed ordered rows | Source refined; rendered pending |
| Planner | Compact planning controls | Source refined; rendered pending |
| Reading Journal | Literary notebook, remove inherited masthead decoration | Root-cause repair committed; rerun pending |
| Reading Journey | Quiet metric hierarchy | Source refined; rendered pending |
| Insights | Analytical typography and open metrics | Source refined; rendered pending |
| Reading DNA | Reading profile with restrained narrative surface | Source refined; rendered pending |
| Calendar | Legible date cells | Source refined; rendered pending |
| Year in Books / comparison | Real yearly records, open year surfaces | Source refined; each rendered review pending |
| Awards | Distinct milestone surfaces | Source refined; rendered pending |
| Settings | Simple grouped preferences | Source refined; rendered pending |
| Appearance | Theme consistency | Dedicated theme-by-theme review pending |
| Undo | Plain chronological restore rows | Source refined; fixture corrected; rendered pending |
| Help | Concise guide sections and primary actions | Source refined; rendered pending |
| Navigation / Quick Find / add-import | Existing shared flows | Dedicated interaction and visual review pending |

- Remaining: verify all seven previously observed failures on newest cumulative head, guest transfer, real account and multi-device sync, local-at-rest privacy, edition switching, tandem reading, advanced sessions, catalogue repairs and full visual/duplication review. No production promotion or personal data mutation.

- Intermediate workflow 47818757937 passed 325 upstream tests and 60/61 release tests; the minimal layout fixture lacks the real backup validator. 7e42bb1 and f91c2a5 retain mandatory anchors for the real app while allowing the intentionally minimal layout fixture. These corrections require their own CI run. Earlier browser failures remain open until a new completed successful run; no rendered visual sign-off yet.


## Core completion: verified baseline and next bulk acceptance — 2026-12-07
- **Verified baseline f91c2a5**: [workflow 47819497309](https://github.com/Amisha0612/Storyloom/actions/runs/47819497309) completed successfully. 325/325 upstream tests, 61/61 cumulative tests, 176/176 browser checks. All six previous Journal overflow failures and the populated custom shelf/portable rule test passed. Synthetic account isolation remains green. This establishes a verified baseline, not a production promotion or human visual sign-off.
- **7dd28f0**: upgrade the canonical Series Explorer with title/author search, indexed book lookup, retained selection, meaningful empty/no-match states and reading-order links; [workflow 47820093619](https://github.com/Amisha0612/Storyloom/actions/runs/47820093619) completed successfully. cab93a7 adds functional unit coverage of these interactions.
- **73b296c**: complete secondary page source polish for Favourites, Series Explorer, Author Bibliography and Quick Find (shared dialog), Appearance Studio, and Add/Edit/Session forms. Theme-aware foreground/background, clear headings, touch targets, flexible controls and open page-specific layouts. No additional duplicate page, editor or navigation item.
- **be9dbde / 72664d5**: expanded browser gate retains the original empty-library six-width matrix and synthetic account fixture; adds populated default-theme light/dark passes for all 27 primary routes at all six widths (320/360/390/1024/1280/1440px), shared dialogs (Quick Find, bibliography, add book), and samples the other eleven built-in themes in both modes at 390px. Captures representative desktop/mobile screenshots and every detected failure; verifies fixture/theme loading, native viewport, overflow and runtime errors. Full all-theme/all-width/all-page Cartesian coverage, contrast and manual visual review are not yet claimed.
- **Open gates:** latest expanded audit must pass before release. Native account login and real two-device restoration/Smart Shelf synchronization, explicit guest-to-account transfer, safe cached-private-data handling, active edition switching, tandem reading, advanced sessions and independent catalogue work remain open. Reader Edition (native EPUB), public Why Storyloom and Community Edition retain their established release order; do not introduce placeholders or duplicate pages. No production data writes or deployment.
- Page register update: Favourites, Series Explorer, Author Bibliography, Appearance and Quick Find/add/edit flows now have dedicated source refinements. All visual acceptance entries remain pending actual screenshot inspection; automated checks do not establish aesthetic quality. Import/restore and remaining navigation interactions need dedicated verification.


## Protected V40 preview and bulk completion follow-up — 2026-12-07
- Requested preview of changes completed to date: [protected Vercel preview](https://storyloom-cloud-e1f59hhgk-amishasam80-6545.vercel.app), deployment dpl_BCmLEoeP95ZYtKCu4MHstvFzrb2i, commit 9bf0a3b, READY; preview target only. Production unchanged. No personal library is embedded or transferred; existing-account sign-in and restore must be exercised by the account owner. A ready build is not proof that production-account credentials or data work on a preview origin.
- [Expanded audit 47820663603](https://github.com/Amisha0612/Storyloom/actions/runs/47820663603): build passed, 642/648 browser checks passed. The six failures were Add Book dialog top=-8px at 390/360/320 widths in both light and dark modes. c0714f2 subtracts actual outer safe-area padding from the maximum height and keeps internal scrolling. ea3d594 retains this correction. Repeat the same acceptance thresholds; no clipping or zoom restriction.
- b034966: follow/unfollow saved series using the existing reading-order dialog and Series Concierge, portable stable series IDs, guarded save/rollback, Following filter and clear distinction between saved release evidence and live monitoring. 5f1fe13 / ea3d594 styles the existing actions; 27989c4 / d0cab5b adds follow validation and persistence tests. Author following, external release checking and reminders remain open.
- Intermediate follow run 47821546384 failed a minimal VM fixture because window was absent; 77b4dde guards that event registration. Intermediate PDF attempt 5e4b26f failed an anchor in run 47821838519 because an earlier release stage already implements and tests PDF session controls (log PDF_SESSION_CONTROLS_VERIFIED, 5/5 upstream checks). 77b4dde/d0cab5b/ea3d594 remove the redundant attempted implementation, test and unused style. Retain existing PDF controls; real reader lifecycle and advanced/tandem use still require browser acceptance. No weakened assertions in existing tests.
- New changes after the protected preview are on the cumulative branch; they are not represented in that preview. Latest cumulative verification remains necessary. Remaining release gates: six Add Book checks, real account and multi-device restoration, explicit guest migration, local-at-rest privacy, active edition switching, tandem reading, advanced session integration, live release monitoring, catalogue repair and human visual review. Recommended release sequence retained once, no production promotion or personal data mutation.


## Home refinement: balanced editorial structure — 2026-12-07
- Reader feedback: Home became too unstructured after removing most borders. Use selected frames and quiet section rules rather than either a wall of cards or a completely borderless canvas. Keep the current Home concept, theme settings, custom dashboard selections and data.
- d4862d6: simplify returning-reader Home greeting actions to one Add a book action; remove duplicated next-read and add actions from the reading desk; keep session logging and timer; use a single Insights link when the activity chart is present; clearer Currently reading / No book in progress / Your next reads titles.
- 30d6f56: add an intentional greeting rule, thin reading-desk frame, desktop statistics separator, unboxed metric columns, section dividers for rhythm and recommendations, a quiet activity surface, and selected cover outlines. First-reader introduction receives a lightly framed feature area. Restore Between the Lines rules and recent-finish heading separation when those optional widgets are enabled. Mobile stacks the desk and statistics without a vertical dividing rule; retain responsive widths and safe scrolling. No forced changes to existing dashboard widget selections.
- 3cd56e5: enforce the new Home balance in populated light/dark and sampled theme browser runs (single heading and add action, selected borders, no metric card frames). These changes are committed, not yet visually accepted. Existing 642/648 expanded result and mobile Add Book repair remain the baseline and outstanding rerun respectively.
- Continue the existing Recommended release sequence. Series following and mobile dialog corrections require cumulative verification; no production promotion or personal-library mutation. Previous protected preview is not the new Home build.


## Reading-first adoption and retention review — 7 December 2026
- Previous balanced Home release verified: workflow 47823304929, 648/648 browser checks, 325/325 upstream tests, 63/63 cumulative tests. All six Add Book failures resolved.
- Reference: App Breakdown video NHIq3HnokOI, via the publicly accessible CodeMyPixel article (https://codemypixel.com/blog/how-duolingo-tiktok-tinder-hook-you). Video/transcript could not be directly accessed. Benchmarks: Hardcover, StoryGraph, Bookmory, Fable, Tome. Learn from clear onboarding, meaningful personal history and quick reading actions; reject endless feeds, manipulative streaks and notification pressure.
- Implemented on cumulative branch: 302b4df, bc0cb0e, ab88203, a57c5cd, 178c38a, 83917e0, 303d379. Move the same existing timer to Home reading desk or after guest introduction; restore original placement when Living Library hidden; one manual logging action; start guest without account; clear suggested numbers in manual Home entry; pick most recently logged active book; route selected book to PDF reader (no automatic file-open claim); maximum six eligible next reads with supported reasons. Source styling uses selected borders, restrained theme surfaces and responsive layouts. No duplicate timer logic, no private data mutation.
- New-user lens: one clear add/import path, optional session without a book, helpful guest/sync explanation, browse finite editorial examples without sign-in. Senior frontend lens: native actions and single timer node, no parallel data store, keep dashboard preferences, use explicit source evidence and test responsive behavior. Existing user lens: faster resume, less repeated navigation, real activity only.
- Acceptance: latest browser and unit verification still required; new timer placement/visibility checks and unit coverage for manual input, recent-book selection and finite eligibility. Human visual review, actual account/guest migration, EPUB, advanced sessions and catalogue tasks remain separate pending items. Do not claim latest deployment or verified personalized library. 


## Distinct page identities and personal reading horizon — 2026-12-07
- be84edb: add estimated 3/6/10-hour reading horizons to Discover's existing length filter, using at least two valid paired page/time sessions and ten total minutes; unknown page counts are excluded only for time-budget filters. Shares the existing recommendation and Surprise Me candidate rules, does not loosen completed-series/standalone eligibility, shows the measured pace and sample count, disables time choices when evidence is insufficient. No invented pace or new discovery tab.
- f3f318e: page-specific design rather than a universal card layout. Library is a cover-first bookshelf, Discover uses open magazine-style recommendations, Series uses reading paths with one bounded radar, Collections uses unboxed exhibition plates, Authors uses a portrait directory with a single spotlight, Insights uses an open statistic report, Reader uses a focused workbench, Journal uses a ruled continuous prose layout. Primary pages have intentional heading dividers and theme-aware spacing; mobile recommendations stack in a single readable column.
- 5b2501c / 3f80e0c: add regression tests for measured pace, missing data, boundaries, existing length filters and one-session disabled state in the populated browser matrix.
- Latest verified baseline remains 47823304929 (648/648 browser, 325/325 upstream, 63/63 release checks). Reading-first Home and the current cross-page design and time-filter changes require the newer cumulative audit; intermediate runs were cancelled as newer commits superseded them. Source implementation is not manual visual approval. Keep the previously recommended release sequence, existing dashboard choices and one canonical instance of each feature. No production promotion, personal data writes, or claim of real cross-device validation.


## Core completion: verified redesign and follow-to-calendar workflow — 2026-12-07
- Verified baseline 3f80e0c: [workflow 47825610799](https://github.com/Amisha0612/Storyloom/actions/runs/47825610799) completed successfully, 648/648 browser checks, 325/325 upstream tests, 67/67 release tests. Reading-first Home, page identity changes, and the reading-time horizon acceptance all passed. 345 retained audit files are available in [browser artifact](https://github.com/Amisha0612/Storyloom/actions/runs/47825610799/artifacts/16061079699); automated geometry and behavior checks are not a human visual review.
- 3d260a5 / 1417ad7: reuse the existing portable favouriteAuthors record as Following, with consistent directory and bibliography wording, validated name length and guarded persistence/rollback. Series Concierge now includes saved announcements from followed authors even when a series is not owned, using the existing publication data and exclusion rules. Existing favourite author data is preserved; no second author list, no new page or live release claim.
- 1783387: a dated, non-past manual watchlist entry in Release Radar can export an all-day ICS event. Dates are validated, text escaped, UTF-8 lines folded, and repeat exports use the same UID. Import is voluntary and no calendar account is accessed. Undated or past entries do not get an export action. Live monitoring and automatic notifications remain pending.
- 15801e2: unit coverage for following with failed/stale persistence, followed-author announcement selection and safe calendar serialization. Latest cumulative acceptance pending.
- Remaining core gates: real account and multi-device sync, explicit guest-to-account transfer including local files, local-at-rest privacy, active edition switching, tandem/advanced sessions, live author/series release evidence, catalogue dedup and coverage, human visual review and all-theme accessibility. EPUB remains next Reader Edition stage; Why Storyloom and community follow. No production promotion or library mutation in this batch.


## Account boundary and preferred-copy reliability — 2026-12-07
- 92563af / 2856704: reject malformed or conflicting account-binding markers rather than treating them as valid accounts or ordinary guest profiles; deny profile selector access when binding cannot be verified even if stale authorization exists; do not overwrite the global active pointer for an ambiguously bound profile; recheck account binding on cross-tab marker changes and gate a guest tab when its profile becomes account-bound. Avoid reload loops on blocked storage. Existing account handoff remains intact. This is application-level isolation, not encryption of cached browser data at rest.
- 379f5ac: regression tests for malformed bindings, conflicting markers and failed storage even with stale authorization.
- b98de28 / bbbb2a2: preferred edition now resolves across grouped edition records, displays the selected format/page count/ISBN where known and rolls back failed persistence with a visible status message. A preference may only select an edition within the same work; canonical work identity, recorded reading history, page positions and PDF bookmarks are not migrated. Active edition-specific reading position and file switching remain partial, not complete.
- Prior author/release/calendar audit 47826536027 passed the cumulative build and reached the browser stage at the last observation; no final result yet. Latest privacy and preferred-copy commits require their own audit.
- Remaining: explicit safe guest transfer including files, real sign-in and multi-device restoration, local-at-rest privacy, active edition switching, tandem and advanced session flows, live publication monitoring, catalogue deduplication/enrichment, human visual/accessibility review and the native EPUB release. Keep page identities and existing preferences. No production deployment or private library mutation.


## Advanced reading session and tandem entry — 2026-12-07
- Verified account/edition baseline: workflow 47827133668 passed 648/648 browser, 325/325 upstream, 72/72 cumulative tests. Author/calendar workflow 47826536027 also passed (648 browser, 325 upstream, 69 cumulative). These are synthetic-account and automated layout checks, not proof of live account sync or local encryption.
- afea8c1: extend the canonical session modal with optional activity-only logging and a two-book tandem entry. Separate minutes/pages for each distinct visible book; maximum combined duration 24 hours; no zero-activity entry; thought attached once to the primary entry; existing reading positions and finished-book history remain unchanged when recording activity only. With progress enabled, only to-read/currently-reading books with recorded pages advance. Both records and positions use one rollback-protected save. Existing timer and PDF flows retained; tandem is manual allocation, not an automatic linked-document reader.
- c258385: theme-aware optional disclosure and safe mobile modal height/scrolling without hiding overflow or disabling zoom.
- 746e4c2 / af42e4c: unit coverage for invalid duplicate/empty selections, time allocation, history-only positions and failed atomic saves. Expanded browser matrix opens the tandem form at all six widths in light/dark and records two synthetic entries, checks exact totals and unchanged progress. Latest cumulative verification 47827909976 was in progress when observed; no pass claimed yet.
- Remaining: tandem linked reading plans and simultaneous document switching; advanced session correction and real PDF lifecycle verification; explicit guest migration including files; real sign-in/cross-device sync; private cache at-rest protection; active edition switching; EPUB; live release monitoring; catalogue enrichment/dedup and human visual/accessibility review. No production promotion or personal data mutation.

## Historical session safety follow-up
- e9be0de: selecting a past session date defaults to activity-only; users may explicitly enable progress updates. Added generated-source regression for past/today date transitions. Test execution and browser verification pending.
- Continue on cloud-living-library only; do not merge the stale cumulative-reader-experience-v39 branch. Existing release gates and pending items remain open. No production promotion.

## Reading journal and analytics follow-up
- bf25c835: progressive thought pagination, reset on search/filter changes.
- 5e4efd0: accessible journal result count; defensive reading challenge aggregation and reading pace outlier rejection (over 20 pages/minute excluded from estimates only; stored logs unchanged).
- 02d8edb: regression coverage for malformed activity, pace outliers and absent session data.
- Earlier tandem audit 47827909976: 660 browser checks, 325 upstream tests, 74 cumulative tests passed. Later runs must be independently verified. No production promotion.
- Major pending gates remain: explicit guest migration, real cross-device sync, active edition switching, linked tandem plans, advanced session correction, EPUB, catalogue and human visual review.

## Reading activity correction workflow
- 5c3cf29: in-place thought editing with account guard and rollback.
- 9628dfb: integrated searchable reading activity history, pagination and single-session corrections for date/minutes/pages. Current book positions and completion records unchanged; tandem entries intentionally read-only. Embedded script syntax and three helper smoke cases checked; cumulative regression and browser audit pending. Full linked tandem correction remains open.


## Cumulative Home redesign and sign-in follow-up — 2026-12-07
- 07417c5 / 359215c: reading-first Home, integrated existing timer, editorial cover layout and new-reader composition. Both automated release audits passed (47844660057, 47851014521).
- a4acdc3: distinguishes interrupted Google popup authentication from blocked popups; clearer retry guidance, no changes to account bindings. Audit 47853464896 passed. Actual Google authentication and account restoration remain unverified; error handling alone is not a fix for the underlying failure.
- d5d9a6f: responsive spacing, covers, history rows, controls and narrow-screen refinements. Audit: [{"id":47853863266,"status":"in_progress","conclusion":null}].
- b3edb0c: removes conflicting late Home layout overrides, simplifies timer framing, improves surrounding quote/history alignment, shared page heading and toolbar wrapping, Discover and Collections spacing, PDF controls and book-detail touch targets. Audit: [{"id":47854407982,"status":"pending","conclusion":null}].
- Remaining release gates: current cumulative audit, human visual review, real Google sign-in and cross-device sync, other open reader/catalogue work. No further production promotion or private data mutation.

## Verified cumulative editorial release
- 66d86c6: page-specific spacing, directory rows, report metrics, cover alignment and reader controls.
- 4bf1432: updated acceptance criteria for the intentionally unframed reading desk; added checks for section bounds, gaps, cover proportions, touch targets and timer nesting. Workflow 47856785462 completed successfully: 672 browser checks, 325 upstream tests and 77 cumulative tests, zero failures. Earlier 34 failures were obsolete framed-desk expectations, not confirmed functional failures.
- Production remains on the previously deployed commit. Real Firebase authentication, cross-device restoration, physical-device visual review and other outstanding reader/catalogue tasks remain release gates. Do not describe the offline fixture audit as verification of real account login.


## Deferred design and component backlog — 2026-12-08
**Status: parked. Active priority: Series Atlas only.** Do not implement the items below or redesign unrelated pages until the user chooses the next scope.

### Design-first workflow agreed with the user
- Use MagicPath (referred to as Mindpath by the user) and Figma for design exploration and approval before converting selected designs to code.
- Preserve existing functionality, account/library isolation, book IDs, reading history, themes and responsive behavior. Compare the implemented desktop and phone pages against approved designs, rather than treating a prototype as production code.
- Use the reference libraries selectively; verify the license of each actual component and retain required notices. Adapt to the existing JavaScript/CSS architecture where appropriate. Do not import entire frameworks or proprietary artwork merely for visual effects.
- Maintain a shared DESIGN.md when the broader design-system work is approved.

| Deferred idea | Reference | Intended area |
| --- | --- | --- |
| Reading Island / expandable active session | Cult UI Dynamic Island, Timer | Persistent reading session controls |
| Command search and natural-language filter shortcuts | Watermelon UI, Manus | Global book, author and series search |
| Direction-aware tabs / restrained transitions | Cult UI | Navigation across Series, Discover and Library (only after design approval) |
| Sortable lists | Cult UI | Dashboard customization and personal queue |
| Intro disclosure and action-first onboarding | Cult UI, Manus | New-reader experience |
| Responsive sheets | Watermelon UI | Mobile filters and book details |
| Scrub slider | Watermelon UI | Reading progress and PDF/EPUB navigation |
| Revealing cards and cover-only motion | Watermelon UI, Cult UI | Discovery and book browsing |
| Editorial analytics and page-specific compositions | Refero Styles (Steep, Linear) | Insights, Home, Authors, Collections, Journal, Library, Settings |
| Consistent spacing, type, theme, motion and component system | Refero Styles + approved Figma designs | Shared design system |

Reference links: https://ui.watermelon.sh/ ; https://manus.im/ ; https://www.cult-ui.com/ ; https://styles.refero.design/

**Next scope:** finish the approved Series Atlas design, review rendered desktop/mobile pages with the user, and obtain approval before production promotion. Home and Discover redesigns and all deferred ideas remain out of scope.
