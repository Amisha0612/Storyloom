import {execFileSync} from 'node:child_process';

// The V30 preparation stages transform the source in order before asset verification.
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
  'ops/repair-reviewed-catalogue.mjs',
  'build.mjs',
];

for (const stage of stages) {
  execFileSync(process.execPath, [stage], {stdio:'inherit'});
}
