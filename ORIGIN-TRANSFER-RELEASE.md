# Storyloom cumulative origin transfer release

Baseline: production 9e03a6ea91adff2a24f96d3a2df0c85075c654b8. Includes the Series Atlas quality candidate ab74d73f282ba0c458926348d6894b77f39e8613 (both prior workflows successful), and the transfer changes on the live baseline. No production promotion without new explicit approval.

Public catalogue list GETs use a 60-second CDN TTL and 15-second browser TTL only for successful nonempty, nonlimited results. No shared caching for explicit refresh, credentials, errors, unknown parameters or detail lookups. Full metadata remains on detail paths, with exact work-ID lookup and existing fallbacks. The indexed collection endpoint already returns a list projection; its catalogue fallback now requests list view. Fresh complete author pages are reused for up to 24 hours, with incomplete provider pages retried and manual refresh bypassing the local and CDN caches.

Local targeted fixtures: 6 passed; synthetic gzip 449 to 317 bytes, Brotli 344 to 258 bytes. Full build, browser and CDN validation are separate gates. Compare live and candidate with identical queries and compression, check repeat x-vercel-cache HIT, check guest/signed-in isolation using test accounts, and check all exact-SHA quality workflows. Never claim team savings from synthetic or decoded byte counts.
