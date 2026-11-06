#!/usr/bin/env node
/**
 * Appends this CI run's counts to a history file. Called by
 * publish-test-history.sh against a checkout of the `test-history` branch.
 */
const fs = require('node:fs');
const { summarize } = require('./lib/results-summary');

// Keeps the file bounded. The dashboard charts only the latest 50 runs; the
// rest is kept for anyone who wants a longer trend from the raw JSON.
const MAX_HISTORY_ENTRIES = 500;

const [resultsPath, historyPath] = process.argv.slice(2);

const history = fs.existsSync(historyPath) ? JSON.parse(fs.readFileSync(historyPath, 'utf8')) : [];
const { total, passed, failed, skipped, flaky, durationMs } = summarize(JSON.parse(fs.readFileSync(resultsPath, 'utf8')));

history.push({
  timestamp: new Date().toISOString(),
  sha: process.env.GITHUB_SHA,
  branch: process.env.GITHUB_REF_NAME,
  testEnv: process.env.TEST_ENV,
  total,
  passed,
  failed,
  skipped,
  flaky,
  durationMs: Math.round(durationMs),
});

const trimmed = history.slice(-MAX_HISTORY_ENTRIES);
fs.writeFileSync(historyPath, JSON.stringify(trimmed, null, 2) + '\n');

console.log(`Appended run to ${historyPath} (${trimmed.length} records).`);
