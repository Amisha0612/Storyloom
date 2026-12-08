import {execFileSync} from 'node:child_process';

// Existing production transformation sequence retained; the new UX layer runs
// after Work's verified appearance/search changes, never on stale source modules.
const stages = [
  'storyloom-navigation-release.mjs',
  'storyloom-release-overlay.mjs',
  'storyloom-collection-finish.mjs',
  'storyloom-native-motion.mjs',
  'storyloom-discover-layout-repair.mjs',
  'storyloom-fast-feedback.mjs',
  'storyloom-dashboard-bulk.mjs',
  'storyloom-reader-navigation.mjs',
  'storyloom-detail-routes.mjs',
  'storyloom-detail-stability.mjs',
  'storyloom-major-experience.mjs',
  'storyloom-portable-experience.mjs',
  'storyloom-collection-navigation.mjs',
  'storyloom-editorial-redesign.mjs',
  'storyloom-editorial-accessibility.mjs',
  'storyloom-collection-shelf.mjs',
  'storyloom-collection-polish.mjs',
  'storyloom-public-history.mjs',
  'storyloom-about.mjs',
  'storyloom-tropes-collections.mjs',
  'storyloom-detail-design.mjs',
  'storyloom-author-speed.mjs',
  'storyloom-compact-book-details.mjs',
  'storyloom-sidebar-az.mjs',
  'storyloom-dialog-consistency.mjs',
  'storyloom-shared-synopsis.mjs',
  'storyloom-author-handoff.mjs',
  'storyloom-synopsis-motion.mjs',
  'storyloom-motion-polish.mjs',
  'storyloom-catalogue-repair.mjs',
  'storyloom-appearance-repair.mjs',
  'storyloom-search-navigation.mjs',
  'storyloom-next-ux.mjs',
  'storyloom-home-polish.mjs',
  'storyloom-refinements-v38.mjs',
  'storyloom-living-library.mjs','storyloom-page-guidance.mjs',
  'storyloom-reliability-v40.mjs','storyloom-editorial-v40.mjs','storyloom-account-privacy.mjs',
];

const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'});
for(const stage of stages)run(stage);
run('storyloom-origin-transfer.mjs');
run('--test','tests/catalogue-transfer.test.mjs','tests/catalogue-response-cache.test.mjs','tests/catalogue-search-service.test.mjs');
run('--test','qa/account-privacy.test.mjs','qa/editorial-v40.test.mjs','qa/page-guidance.test.mjs','qa/refinements-v38.test.mjs','qa/home-polish.test.mjs','qa/storyloom-next-ux.test.mjs','tests/actual-component-motion-v3.test.mjs','tests/motion-rhythm-v2.test.mjs','tests/dashboard-layout.test.mjs','tests/catalogue-canonical.test.mjs');
run('smoke-pdf.mjs');
run('build.mjs'); // build.mjs verifies asset and offline-cache integrity before publishing dist.
// Catalogue maintenance is executed separately from this UI release.
// Do not mutate production data from a preview or an ordinary asset build.
