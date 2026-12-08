# Series Atlas production candidate

Baseline: d9e67cd39dd7257c1700f3c0a08f94cdd04e8e73
Preview source: 335175bb4f2255f3573b5c55c3922a3826c106e0

Scope: overview, Map, Index, Gallery, reading sequence and Series navigation. Home and Library renderers retained from production. Native Publication Complete and Missing Books rendering retained; shared reading-order destination intentionally uses the approved new detail. Candidate CI must pass before production promotion. No database migration or data write.

Browser audit 48106405606: 18 legacy graph route expectation failures, one hidden shelf editor. Preserve all 18 route cases by asserting the approved redirect to Atlas, and remove the out-of-scope Library rearrangement rather than opening the new wrapper in the test. Verify the original visible shelf editor and saved rules through reload. Rerun both gates before release.

Reconciliation: parent c179e2ffdf1a771b3c48db15ce5651162a167b9a; deferred source preserved on deferred-redesigns-c179e2f. The approved tested Atlas tree 619c407b599f559e57b3f4fa2084f90875758e71 is the release target. Restore live Home, Library, Queue and common header behavior, keeping the 25 intervening commits in ancestry but not shipping deferred visual changes. Rerun both gates on this exact candidate and require guarded fast-forward from c179e2ffdf1a771b3c48db15ce5651162a167b9a only after confirming live alias remains d9e67cd39dd7257c1700f3c0a08f94cdd04e8e73.
