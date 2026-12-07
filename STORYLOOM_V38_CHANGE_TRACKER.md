# Storyloom V38 change tracker
Baseline: production V37, commit 298c8e83bc6de6cb93a452764dbc5e9ddf0f65ce, deployment dpl_4UpZyDUEWNN8gWXvPwQxMuNmg8k5.
User direction: retain existing themes, desktop vertical navigation and mobile bottom navigation. No extra artwork. Preserve data and Customize dashboard. Batch release.
| ID | Request | Implementation | Verification |
|---|---|---|---|
| H01 | Keep only Your reading journey continues | Retire Discovery spotlight and Next-read advantage; show native Daily Chapter and migrate existing layout once | Actual V37 anchor and syntax preflight passed; visual pending |
| H02 | Shorten Currently reading | Compact featured reading card as well as normal rows | Source implemented; responsive visual pending |
| H03 | Separator for Between the Lines | Theme-aware top rule without outer border | Source implemented |
| H04 | Remove Shortcuts | Remove from widget registration and customization | Source implemented |
| H05 | Remove Book notes from Home | Exclude Home widget only; preserve notes DOM/data/editor and reading records | Source implemented |
| A01 | Books by this author to right of spotlight | Move cover strip into third column; stack on smaller screens | Source implemented; visual pending |
| C01 | Collection/explore loading | No detached Explore paint; compute three Home collections instead of all 50 when hub detached; skip detached gallery builds, debounce search and avoid re-mount | Source implemented; real timing and network profiling pending |
| C02 | Previous / Page / Next / Explore more books inline | Shared pagination row, wrap only very narrow phones | Source implemented |
| D01 | Remove Explore Books; Collections tab in Discover | Old discover navigation aliases Next Reads; dedicated Collections secondary tab; existing data/controls retained | Source implemented; route regression pending |
| M01 | Discover motion on Queue | Existing staggered soft reveal on first visible queue rows | Source implemented |
| M02 | Prioritize book-cover motion across pages | Theme-motion-aware hinge animation, reduced-motion fallback, suppress competing parent lifts on selected cards | Source implemented; exact animation user meant not confirmed, visual pending |
| J01 | Widen genres, top authors, shelves | Full-width charts; more bar width; shelf donut with legend alongside when space permits | Source implemented |
| S01 | Series reading-order oversized cover | Compact cover strip and intro, no stretched cover | Source implemented |
| S02 | Consistent binge planner | Single eligibility evaluation, compact unavailable state, strict guard retained | Source implemented |
| S03 | Widen Browse covers | Wide adaptive cover gallery with mobile grid | Source implemented |
Release gate: full build, targeted regression tests, live domain identity, responsive signed-in visual check and performance measurements. No claim of live release before verification.

## V39 cumulative reader experience
Branch: cumulative-reader-experience-v39. Main unchanged. Existing lite-safeguards-v39 branch not merged or verified.
| Area | Source status | Verification |
|---|---|---|
| Home separators and rhythm | CSS implemented | Visual pending |
| Book and author details | Metadata and synopsis declutter; mobile safe-area sizing | Visual pending |
| Authors and Series | Directory and reading-order row styling | Visual pending |
| Keyboard and touch | Focus and target improvements | Interaction pending |
| Motion | Distinct balanced/high cover behavior on selected covers | Visual pending |
| Regression | Generated HTML marker assertions added | Not executed |
| Account/guest isolation, sync | Pending | Must test account transitions |
| Catalogue enrichment and deduplication | Pending | No DB writes |
| New-reader empty states and reading timer | Pending | Functional review required |
| Previous V38 partial work | Remains open | Browser and performance checks required |
Production gate: build, tests, mobile and desktop browser checks, signed-in/guest isolation. No deployment yet.
