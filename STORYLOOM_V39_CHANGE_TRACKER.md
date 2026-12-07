# V39 Feature Parity & Reliability
Production remains on hold. No catalogue writes or account migrations in this release.
Baseline: V38 main 7b6625a9a9a409891bb754dd28230fde253367d1.
| Module | Evidence / status | Remaining verification |
|---|---|---|
| PDF bookmarks | Scope checks, page validation, save rollback inspected | Browser PDF switching and stale callbacks |
| Bookshelf Studio | Earlier implementation reported | Lite comparison, ordering and sync |
| Collections | Merge helpers inspected; behavioral tests added | Browser merge and persistence |
| Backup | Bookmark validation inspected | Malformed restore and recovery tests |
| Discover | Eligibility and hidden queue checks inspected | Completed-only and empty-library scenarios |
| Reading calendar | Save rollback and eligibility recheck inspected | Browser calendar and timezone |
| Tier list | Earlier implementation reported | Lite comparison and persistence |
| Queue | Reordering rollback inspected | Keyboard, drag, sync |
| Waiting Room | Status separation inspected; behavioral tests added | Verified completion metadata and browser |
| Undo Centre | Stale profile guard inspected; bulk shelf save rollback added | Actual undo and profile-switch browser tests |
| Reading Insights | All-time/current year/current month implemented | Behavioral tests added; execution and visual checks pending |
| V38 | Existing release suite retained | Build and visual checks |
| Lite parity | Latest Lite source not yet located | Full function-by-function comparison |
| Release | Dedicated V39 suite wired into release-production.mjs | Successful preview build, browser verification, approval before production |
