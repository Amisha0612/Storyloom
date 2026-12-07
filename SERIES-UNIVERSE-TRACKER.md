# Storyloom · Series Universe
Design studio: MagicPath project 480758041378172928, concept 05, component 480766106232033280, revision 480767486598459392.
Scope: Series overview, individual series, book-to-series navigation. Keep Home, Discover, authentication, library ownership and production untouched.

| Phase | Status | Acceptance gate |
| --- | --- | --- |
| 1. Design exploration | Complete | Four independent concepts retained; Living Universe selected, combined with Observatory, Story Worlds and Archive. |
| 2. Combined interactive prototype | Built; desktop render inspected | Three overview modes, searchable map, grouping, zoom/pan/focus, selected-world inspector, individual book marking, reading path, shelf, timeline, missing titles, related series, pace estimates, guest switch and theme switch. Two renders inspected; crowded layout corrected. Actual covers observed for several series; sample jackets remain. |
| 3. Visual and interaction refinement | Partial | Inspect phone and detail renders; verify light/dark, controls, touch/keyboard, selection on filtering, map density and focus. Replace generic icon/glyph fallbacks and ensure accurate series data. |
| 4. Real Storyloom integration | Pending | Reuse existing series and book IDs, progress, evidence, library privacy and navigation. Use verified publication data, current theme tokens and actual catalogue covers. No sample data in production. |
| 5. Large-library and accessibility QA | Pending | Test hundreds of series, grouped map pagination/virtualization, empty guest, populated account, logout isolation, mobile widths, reduced motion, keyboard and contrast. |
| 6. Preview acceptance | Pending | Render desktop and phone screenshots, compare with approved prototype, share preview and test results. Production on hold until approval. |

## Design rules
- Universe is the signature; Archive serves efficient browsing; Observatory serves actionable reading insights. Avoid duplicating sections between views.
- Detail pages prioritize the cover-led world header and interactive reading order. Publication evidence and relationship data must not be inferred.
- Guest browsing never reveals private reading history or membership. One private library per account.
- Aesthetic acceptance requires actual rendered comparison, not only a passing build or screenshots of mockups.
- Sample reading data and estimated page counts in MagicPath are for design evaluation only. Individual book state must remain independent; no inferred completion or ownership of preceding books.

## Current evidence
Two completed MagicPath builds of concept 05. Latest desktop render inspected: populated universe, theme styling and real cover images visible; rows no longer overlap in inspected top portion. Full-screen, mobile, detail interaction and live catalogue integration not verified.
