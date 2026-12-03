# Storyloom development tracker
Updated 2026-12-03. Statuses distinguish fixture verification from integrated and released work.

## Baseline
- Production deployment dpl_6Jg1gNDpJVyuv8duKr2JL5p72eHL previously verified READY and assigned storyloom-cloud.vercel.app.
- Source reference dpl_EHKR877J9dgBQJYuPQHc1bKQNL83.
- 514 source hashes recorded in recovery/deployed-source.sha1.
- Private repository and develop branch established. Main remains initial repository, not a production source snapshot.
- No automatic deployments configured by this work.

## Work register
| ID | Work | Status | Acceptance / next step |
|---|---|---|---|
| SRC-01 | Source recovery | Inventory committed | Recover full bytes; verify SHA-1; reject truncation; exclude credentials and personal records |
| SRC-02 | Import exact baseline | Pending | Full sanitized source on develop, reproducible build |
| INT-01 | Integrate cumulative patches | Pending | Apply in build order, preserve latest functions, test complete app |
| UX-01 | Collections | Fixture tested | Moderate 2:3 covers, equal rows, responsive grid, top-right cross, no Done, search and pagination |
| UX-02 | Discover | Fixture tested | No orphan heading, preserved completed-series/standalone eligibility |
| UX-03 | Reading queue | Fixture tested | Short aligned instructions; preserve manual order and eligibility |
| UX-04 | Recently finished | Fixture tested | Swipeable mobile shelf, no accidental navigation, consistent covers, desktop preservation |
| NAV-01 | Detail pages | Component tested | Book, author, series and collection pages; contextual back, browser history, scroll/filter restoration, optional new tabs |
| DASH-01 | Dashboard customization | Staged | Drag/drop, keyboard reorder, saved preferences, existing widgets retained |
| READ-01 | Session logging | Staged | Compact dashboard widget, native timer, safe manual logging, no duplicate sessions |
| READ-02 | Reading rhythm | Staged | Valid seven-day totals and pace; empty states |
| CAT-01 | Explore | Staged | Independent discovery, remote and library books, deduplication, bounded search and retries |
| CAT-02 | Covers/descriptions | Pending | Verified matching, lawful provenance, bulk enrichment and measurable coverage |
| CAT-03 | Authors and collections | Staged | Useful distinct layouts, integrated catalogue results |
| UX-05 | Site-wide content audit | Partial | Inspect actual rendered pages, eliminate duplicate sections and technical text |
| QA-01 | Responsive and accessibility | Partial | Check all pages at 320/390/768/1280/1440 widths, light/dark, keyboard, focus, overflow |
| QA-02 | Functional regression | Pending | Test all actual links, controls, sorting, filters, loading/errors, PDF and sessions |
| QA-03 | New user experience | Pending | Empty, single-book and large libraries; no mandatory import |
| SYNC-01 | Account and device sync | Pending | Same account same library; preserve records, no redundant conflict prompts |
| RIGHTS-01 | Copyright and licensing | Partial | Field-level rights evidence, renderer enforcement, unresolved gate remains blocking |
| REL-01 | Release | Pending | Integrated build, regression results, preview validation, explicit production decision, rollback reference |
| GIT-01 | Repository setup | Done | Private repo and develop branch verified; no source-complete claim |

## Page audit acceptance
Dashboard: actionable reading activity, balanced widgets. Library: efficient finding and organizing. Discover: eligible next reads, distinct from Explore. Explore: catalogue discovery for new and established users. Collections: aligned bookshelf and clear close. Series: reading order and gaps. Authors: organized bibliography. Reading Journey: full session history. Insights: meaningful reading patterns. Queue: priority and reorder. PDF reader: usable reading area, orientation and resume. Settings: simple preferences and account controls. All pages: spacing, responsive layout, focus, loading and error states, content relevance, no duplicate functionality.

## Release discipline
Do not mark fixture tests as full-app tests. Do not promote incomplete packages. No secrets, personal backups, recovery keys, or private reading records in Git. Prior recorded staged unit results 41/41 are historical, not rerun by this commit. Source retrieval remains blocked by truncated large-file responses.


## Deployment reconciliation — current checkpoint
- Live dpl_H4rMi3NJGh9YP7DU4c7tpYawRgDW: initial UX/motion overlay. Production HTTP 200 verified; live HTML contains shortened Queue instructions. Full visual checks not performed.
- UX-02 reopened: user reports hanging Discover heading. Delivered HTML confirms legacy shared header, separate Explore and Next reads sections. Prior conditional fix insufficient.
- Motion settings reopened: delivered HTML moves sl104Palette into .sl40-settings-section, but initial overlay targets .sl104-setting-card. Actual settings control availability not confirmed.
- dpl_3hWPPxLj9KnnP9KPWfPHzqkh2abg: Collections close and living bookshelf preview READY; browser behavior not verified.
- dpl_FcRetQvB8trpBYpoUbBMyGJmYE9x: cumulative preview READY; 319 tests passed, zero failures; native timer, detail and celebration hooks matched in build. Production not promoted; effects not browser-verified.
- dpl_wnxKuXG5r3zPrSFeWEhJZvgiVZ43: submitted cumulative repair preview; route-specific header suppression preserves legacy DOM and eligible-read logic, corrects Appearance mount, improves responsive Explore controls. Build and rendered behavior pending.
- Still not integrated: DASH-01, READ-01 compact session widget, READ-02, NAV-01 dedicated detail pages, PDF flip, cross-device motion preference, broader catalogue enrichment and complete rights clearance. Do not infer completed from old patch files.
- SHA-reference redeploy approach preserves latest deployed source inventory and enables guarded build overlays. Exact editable baseline in Git remains incomplete.
- Release gate: check actual served HTML for new marker and repaired mount, then test Discover/Next reads and Appearance in real browser before promoting; repeat across Collections, Queue and dashboard. Do not treat READY alone as feature verification.

## Cumulative release checkpoint
- dpl_EYF5cDqRja3BNW28xuBzPZFQ2X18: production READY at last verified rollout, Discover repair, Collections and native motion included.
- dpl_8zqWu9fAz4hzzcgVovEKCAiPrVQS: dashboard bulk and fast feedback preview READY, 319 baseline tests passed; build integration markers verified, browser interactions still pending.
- dpl_CS3rNQ5Zm8BmiSDkLDc32buC1LvZ: production redeploy of dashboard preview requested; verify live alias before claiming active.
- Source listing truncated by one file; recovered src/source/scripts/091-inline.js from preceding complete inventory; shared hashes unchanged except vercel.json.
- dpl_AcwugzpSY48bwmTqZRNb9ABM4QUH: cumulative reader/navigation preview submitted. PDF post-commit page animation, context back buttons and focus/scroll return hooks. Build and browser verification pending.
- Dedicated URL detail pages, browser history, author and collection routing, cross-device preference sync, catalogue enrichment, rights gate and comprehensive UX/QA remain pending. Contextual modal controls are not full detail-page navigation.

## Consolidated release queue — V10
- Production alias confirmed on dpl_CS3rNQ5Zm8BmiSDkLDc32buC1LvZ (Dashboard Bulk V7, Fast Feedback V6, earlier Discover/Collections/native motion layers).
- V8 dpl_AcwugzpSY48bwmTqZRNb9ABM4QUH READY: 319 baseline tests passed and reader navigation build marker confirmed; PDF post-save motion, book/series back controls and focus/scroll restoration remain preview-only.
- V9 dpl_HauhNSvQFiM9XRiGSS5BE4uHopfA READY: full viewport book/series views and history hooks, browser verification pending.
- V10 dpl_HiHA8jJCzs4saz56kujuYidz5i6z submitted: cumulative V8/V9 plus direct-link reload attempt and full viewport personal/editorial collection layout. Six omitted source references recovered from complete earlier inventory with shared hashes checked; configuration is the only changed shared file. Build and feature verification pending.
- Release target: newest successful cumulative preview, not isolated older previews. User has authorized production push; verify build and release markers and actual interactions before promotion, then confirm live alias. Do not count previews as live.
- Remaining: dedicated author route; collection URL/history; reliable reload for authenticated/external books; cross-device preferences; full browser regression (including mobile, dark/light, new reader and navigation); independent catalogue enrichment and licensing clearance. No database mutation in this batch.

## Major release policy
V10 production deployment dpl_CYVAFxQUhRy9osfF3TccDYcppzfd: BUILDING; live alias observed dpl_CS3rNQ5Zm8BmiSDkLDc32buC1LvZ. User requests no more small releases. After confirming V10 production activation, group remaining author/collection navigation, direct-link/history reliability, portable preferences, catalogue/new-reader improvements, site-wide UI and accessibility, licensing and functional QA into a major cumulative release. Maintain preview-only inventory and promote the combined verified release once, not per patch. Do not claim browser verification from baseline test counts alone.

## Major release inventory — V13
- V10 production dpl_CYVAFxQUhRy9osfF3TccDYcppzfd confirmed live in earlier check.
- V11 dpl_GctKJMz6sa1tw1XuwacKWjcvf24m READY: full viewport author bibliography, detail-first public discovery, mobile history coordination, pointer feedback fix, responsive/accessibility refinements.
- V12 dpl_9ynPBeirtCgG6gcnwi32mU8SEsWJ READY: per-profile motion preference in backup/restore, responsive collection controls; 319 baseline regression tests and seven added preference assertions passed. Real two-device sync verification pending.
- V13 dpl_6bS6diZ7UQ5zoUepvVXWjwWpdGJv submitted: cumulative V11/V12 plus public author and editorial collection direct-link restore attempt, open in new tab/copy link, responsive collection grid and cover dimensions, six new route parser assertions. Personal collections excluded from new public link mechanism. Build/browser verification pending. Source inventory recovered 13 omitted references from prior complete inventory; unchanged shared hashes except build configuration.
- Hold production for combined major release; preserve V11–V13 together. Outstanding: same-tab collection/author history, authenticated reload paths, catalogue enrichment with evidence, rights clearance, cross-device checks, new-user and comprehensive browser QA. No catalogue/database mutation in this batch.

## Major editorial redesign — V14
- V10 production remains dpl_CYVAFxQUhRy9osfF3TccDYcppzfd, verified READY and live alias.
- V13 dpl_6bS6diZ7UQ5zoUepvVXWjwWpdGJv READY; public route parser six assertions passed. Browser verification pending.
- V14 dpl_C6U6spW7Kawaxf9hdWhChvyuVJTp submitted, includes every V11–V13 preview layer. Approved changes: desktop/mobile Discover defaults to Next Reads with Explore Books second; Authors editorial spotlight, quick filters, A–Z, clickable existing library book previews and favourite controls; editorial and personal collection cover heroes, full viewport, six-column desktop/two-column mobile grid, related editorial collections. Existing native filters, save, pagination, and private collection protections retained by source patches. Build-time guarded anchors and script syntax checks added. No database or catalogue mutation. 
- Do not claim visual or functional acceptance until actual browser checks. Verify contrast, responsive widths, close controls and related collection transitions, author spotlight with empty library, author filter keyboard focus, Next Reads for empty profiles and desktop/mobile tab behavior. Proposed hover bibliography and themed sidebar not implemented; avoid redundant sections and controls. Preserve completed-series/standalone eligibility for Next Reads.
- Single major release: promote newest verified cumulative candidate once. Pending catalogue enrichment, rights audit, cross-device sync, complete route/history verification, comprehensive browser QA.

## V15–V16 cumulative preview checkpoint
- V15 dpl_HvxHGvKxv1ndhEdwWSU7opartPcW READY; build log confirms editorial accessibility overlay, responsive author cover interactions and filter labels. Browser validation outstanding.
- V16 dpl_A382Eb955qtwFB4jb7SV2J6Zn7k8 submitted; collection shelf filter matches displayed cards only, live match count, responsive close and detail-link controls, keyboard focus and title overflow handling. Existing collection search/pagination retained; check for duplicate search controls before acceptance. Recovered 18 omitted source references from complete earlier inventory, shared hashes checked except configuration. Build and browser validation pending.
- Production held; no data mutation. Do not close remaining navigation, rights, catalogue, cross-device or full QA items yet.

## V17 checkpoint
- V16 READY. V17 dpl_8nGWREK6d1cac7ceQ5RB6z3UcfPn submitted: prioritize native collection search and suppress duplicate shelf filter, clear hidden filter state, improve mobile controls, accessible dialog headings and Escape handling for non-native collection dialogs. Recovered 19 omitted source references; shared baseline hashes matched except build configuration. Build/browser acceptance pending. Production unchanged. Remaining full route/history, catalogue rights/enrichment, cross-device and comprehensive QA gates stay open.

## V17 automated regression audit
- V17 READY, delivered preview HTTP 200. Static delivered HTML audit excludes script/style/comment contents: 302 IDs, no duplicates; 22/22 explicit label targets exist; 109 static buttons identified (not click tested); all 15 cumulative style markers present.
- Seven of eight static fragment targets resolve; #home is intentionally intercepted by inline sw878Navigate('reading') handler, so not a missing static anchor defect. Runtime handler behavior still untested.
- V17 build logs confirm seven motion-preference assertions, six public route assertions, one four-test baseline group with zero failures, V17 integration marker and completed build. Log sampling prevents asserting an exhaustive regression count.
- Full browser QA, live button clicks, layout/contrast, animation timing, authenticated flows and two-device sync remain open. No production or data mutation.

## V17 production release request
- User explicitly requested production release of latest preview. V10 dpl_CYVAFxQUhRy9osfF3TccDYcppzfd confirmed as prior live alias and rollback reference; V17 preview dpl_8nGWREK6d1cac7ceQ5RB6z3UcfPn READY with static and sampled build regression evidence. Production redeploy dpl_ExC2x9eNsJZHAngXHGMe7NLbexmG submitted, initially INITIALIZING; verify READY and live alias before claiming release. Full browser verification and catalogue enrichment remain outstanding. No intentional database mutation.

## V18 public detail history
- V18 dpl_2bR196gBFENWhnjkxjmPJmRNJkD9 submitted: same-tab public author/editorial collection history, popstate restoration and close handling. Private collections excluded from new public route hook. Recovered 20 omitted source references; original shared hashes matched except configuration; reconstructed truncated build command from known cumulative stages. Syntax/build guard added; browser behavior and build completion not yet verified. Remaining authenticated reload, cross-device, full QA, catalogue enrichment and licensing gates stay open.

## V19 universal About section
- V19 dpl_XA4Uec8AyauFkXkqp5n9cz4fq2sv submitted on cumulative V18 source. Live HTML audit identified shared synopsis renderer hiding empty descriptions and external author/Quick Find renderer independently hiding its heading and body. Guarded build patch keeps both sections visible, standardizes heading, preserves existing safe rich-text rendering and detail refresh, and shows honest unavailable-synopsis fallback. No fabricated descriptions or database mutation. Build and route-by-route browser acceptance pending. Catalogue coverage remains outstanding.

## V20 visual trope explorer and collection consistency
- V20 dpl_3XPCiPVtL2JmNwvb4NPCNU5D1xwE submitted on V19 cumulative source. Approved categorized swipeable visual trope tiles replace dropdown, with existing category/icon/count data, multi-selection, match-all/any, expandable searchable all-trope view and unclassified state. No redundant Explore text. Collection toolbar and detail filters changed to nonsticky layout, responsive grid spacing and bounded desktop content. Corrected passport and completion totals to use blended lists plus loaded catalogue rows, deduplicating by resolved local book identity or normalized title/author; refresh totals after expansion. User-specific count not verified; full browser layout, keyboard interaction, all-page audit and earlier release gates remain pending. No database writes.

## V21 series, authors and book-detail visual redesign
- V21 dpl_4DfQ6GFjHfi4KDgtMfkNAs12h87W submitted cumulatively on V20. Reworded missing main-book passport metric without changing its calculation. Refined series page alignment, reading-order responsive two-column/one-column cards, compact covers, wrapped controls and collapsible source notes. Removed author directory cover strips; spotlight now portrait-first with existing curated Wikimedia portrait map and initials fallback. Both library and external book detail layouts receive responsive cover, metadata, action and synopsis styling; retain V19 About requirement. New portrait sourcing and verification remain outstanding, as do full browser acceptance and site-wide audit. No database mutation. Guarded build script submitted; build completion pending.

## V22 author navigation speed and decluttering
- V22 dpl_C9WAmXM89koH5VwqA6yTVD5stTAn submitted on V21 cumulative source. Removed public author/editorial collection open-new-tab and copy-link UI while retaining V18 route decoration hook. Direct author opens skip empty Quick Find render, explicit searches bypass 250ms debounce and redundant bibliography detection, and existing author results remain in place while network search begins. Existing cached search, automatic online lookup, stale-result protection retained. Guarded source patch and syntax checks configured; build and actual latency/browser verification pending. No DB mutation.

## V23–V24 compact details and production release
- V23 dpl_CuNMxT23UwAC8XBwqYDmoRkPpgEG restores centered, bounded book details popup on desktop/mobile for both detail renderers, preserves About and all actions, does not change author bibliography or series layout. V24 dpl_HR5nh5AKzUzyzQjBCMvK3Xb3aeDx submitted directly to production on explicit user request because preview origin does not expose their existing library. Home first, all other sidebar groups sorted alphabetically, internal tabs unchanged. Build-time order assertion configured. Production release initially INITIALIZING; verify alias and build before claiming live. V17 prior production rollback reference dpl_ExC2x9eNsJZHAngXHGMe7NLbexmG. No database writes; browser and account-specific verification pending.

## V25 bounded dialogs and author spotlight
- V24 confirmed READY and live alias. V25 dpl_5jr7gezEF2V8UgBNHwxJ8WVawv9y submitted to production cumulatively on V24. Centered bounded author bibliography (1000px), series (1080px), collection (1120px), desktop book detail (820px, up from 760px); mobile responsive limits; internal scrolling. Author spotlight regains up to four compact clickable library covers beside portrait; directory cards remain portrait-first. Shared page header/tool alignment and overflow CSS applied. No database writes. Production activation and browser layout acceptance pending; broader QA and portrait sourcing remain outstanding. V24 is rollback reference.

## V26 shared synopsis recovery
- V25 confirmed READY and live. V26 dpl_Fixq1G7Kca5ihu7SyMS3peCBXv8Y submitted to production on V25 cumulative source. Shared catalogue lookup by Goodreads ID and title/author, positive-only memoization, ambiguity guard, external incomplete-cache retry, verified Open Library search fallback, placeholder rejection and refresh feedback across shared book detail loaders. Existing production API tested with Hobbit/Tolkien exact result and description present. Build-time syntax and validation assertions configured, not yet observed. Browser route-specific verification and catalogue coverage still pending. No database mutations or fabricated descriptions; V25 rollback reference.

## V27 author navigation and discovery labels
- V26 production confirmed READY and live. V27 dpl_5VxuULoApjD77UZab8KdfmJMzS4v submitted to production cumulatively. Explicit detail-to-author handoff removes stale detail route state before closing book/series, public history entries omit stale slDetail, bibliography heading renamed Author books and dialog height increased to 860px/90dvh. Smart Discovery collection filter renamed Reading picks (library-only dynamic filters distinct from sidebar editorial/personal collections). Build and browser navigation acceptance pending. No database mutation; V26 rollback reference.

## V28–V29 synopsis and motion polish
- V28 dpl_5t9QPZx4LB6uydWVoCiTNrF8h6cH verified READY and live, shared More/Less synopsis and standard Explore popup, ten reel-inspired motion variants. V29 dpl_7bTjx3iFbdoqWLh81jbmBMJGRBH2 submitted to production with 250ms ripple, 320ms cleanup, 180ms press, single 360ms High page motion, author/next-read route mapping, progress shimmer, spotlight stagger, cover flip, pointer-follow heading, mobile glass, stronger spotlight, and High motion preview. Source anchor checks passed before submission; build syntax assertions configured. Container Chromium available but production hostname DNS resolution unavailable; no live browser execution or visual acceptance. V28 rollback reference. No library or database mutations.
