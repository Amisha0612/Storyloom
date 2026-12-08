# Series Atlas production candidate

Baseline: d9e67cd39dd7257c1700f3c0a08f94cdd04e8e73
Preview source: 335175bb4f2255f3573b5c55c3922a3826c106e0

Scope: overview, Map, Index, Gallery, reading sequence and Series navigation. Home and Library renderers retained from production. Native Publication Complete and Missing Books rendering retained; shared reading-order destination intentionally uses the approved new detail. Candidate CI must pass before production promotion. No database migration or data write.

Browser audit 48106405606: 18 legacy graph route expectation failures, one hidden shelf editor. Preserve all 18 route cases by asserting the approved redirect to Atlas, and remove the out-of-scope Library rearrangement rather than opening the new wrapper in the test. Verify the original visible shelf editor and saved rules through reload. Rerun both gates before release.
