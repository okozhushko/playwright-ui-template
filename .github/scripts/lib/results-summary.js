/**
 * Shared reader for the JSON reporter output (reports/results.json), so the
 * CI scripts agree on what each count means.
 */
const fs = require('node:fs');

/** Returns null when the test step never got far enough to write a report. */
function readJsonReport(resultsPath) {
  if (!fs.existsSync(resultsPath)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
}

function summarize(report) {
  const { expected, unexpected, skipped, flaky, duration } = report.stats;
  return {
    total: expected + unexpected + skipped + flaky,
    passed: expected,
    failed: unexpected,
    skipped,
    flaky,
    durationMs: duration,
  };
}

module.exports = { readJsonReport, summarize };
