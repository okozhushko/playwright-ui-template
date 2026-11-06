#!/usr/bin/env node
/**
 * Flags every test that only passed after a retry, as a warning annotation
 * plus a job-summary table.
 *
 * A warning rather than a failure because the worked example's target has
 * known external rate limiting that retries legitimately absorb. Set
 * `process.exitCode = 1` at the end once your suite has no such source.
 */
const fs = require('node:fs');
const { readJsonReport } = require('./lib/results-summary');

const resultsPath = process.argv[2] ?? 'reports/results.json';

const report = readJsonReport(resultsPath);
if (!report) {
  console.log(`No ${resultsPath} found — skipping flaky-pass check.`);
  process.exit(0);
}

const flakyPasses = [];

function walkSuites(suites) {
  for (const suite of suites) {
    walkSuites(suite.suites ?? []);
    for (const spec of suite.specs) {
      for (const test of spec.tests) {
        if (test.status === 'flaky') {
          flakyPasses.push({ title: spec.title, file: spec.file, project: test.projectName, attempts: test.results.length });
        }
      }
    }
  }
}

walkSuites(report.suites);

if (flakyPasses.length === 0) {
  console.log('No tests needed a retry to pass.');
  process.exit(0);
}

let summary = '### ⚠️ Tests that only passed after a retry\n\n';
summary += '| Test | Project | File | Attempts |\n|---|---|---|---|\n';

for (const { title, file, project, attempts } of flakyPasses) {
  console.log(`::warning file=${file}::"${title}" [${project}] only passed after ${attempts} attempts.`);
  summary += `| ${title} | ${project} | ${file} | ${attempts} |\n`;
}

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
}
