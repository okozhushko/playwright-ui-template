#!/usr/bin/env node
/** Writes the run's headline counts to the GitHub Actions job summary. */
const fs = require('node:fs');
const { readJsonReport, summarize } = require('./lib/results-summary');

const resultsPath = process.argv[2] ?? 'reports/results.json';

const report = readJsonReport(resultsPath);
if (!report) {
  console.log(`No ${resultsPath} found — skipping job summary.`);
  process.exit(0);
}

const { passed, failed, skipped, flaky, durationMs } = summarize(report);

const summary = `### Playwright results

| Passed | Failed | Skipped | Flaky | Duration |
|---|---|---|---|---|
| ${passed} | ${failed} | ${skipped} | ${flaky} | ${(durationMs / 1000).toFixed(1)}s |

The HTML report, JUnit results, and failure traces/screenshots/videos are attached as artifacts.
`;

console.log(summary);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
}
