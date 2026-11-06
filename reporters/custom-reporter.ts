import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestError,
  TestResult,
  TestStep,
} from '@playwright/test/reporter';

/**
 * Terminal reporter used instead of the built-in `list`, which cannot be
 * configured to (a) print each test's identity once rather than again in a
 * final failure summary, or (b) print the code frame before the
 * Expected/Received message. Also prints `test.step()` titles live and a
 * clickable screenshot link on failure.
 */

const STATUS_ICON: Record<TestResult['status'], string> = {
  passed: '✓',
  failed: '✘',
  timedOut: '✘',
  interrupted: '✘',
  skipped: '-',
};

// OSC 8 terminal hyperlink. Only emitted on a TTY: a piped log or CI viewer
// would show the raw escape bytes.
function terminalLink(absolutePath: string): string {
  if (!process.stdout.isTTY) {
    return absolutePath;
  }
  const osc8 = '\x1B]8;;';
  const bel = '\x07';
  return `${osc8}${pathToFileURL(absolutePath).href}${bel}${absolutePath}${osc8}${bel}`;
}

function relative(file: string): string {
  return path.relative(process.cwd(), file);
}

function formatDuration(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

function indent(text: string): string {
  return text
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n');
}

// titlePath() is [root, project, file, ...describes, title]. The file is
// dropped because a failure already prints `error.location`.
function describeTest(test: TestCase): { project: string; title: string } {
  const titlePath = test.titlePath();
  return { project: titlePath[1], title: titlePath.slice(3).join(' › ') };
}

export default class CustomReporter implements Reporter {
  private rootSuite: Suite | undefined;
  private testCount = 0;

  onBegin(_config: FullConfig, suite: Suite): void {
    this.rootSuite = suite;
  }

  // Only explicit `test.step()` calls; Playwright's internal API/hook steps
  // would drown them out.
  onStepEnd(_test: TestCase, _result: TestResult, step: TestStep): void {
    if (step.category === 'test.step') {
      console.log(`    › ${step.title} (${formatDuration(step.duration)})`);
    }
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.testCount += 1;

    const { project, title } = describeTest(test);
    const retrySuffix = result.retry > 0 ? ` (retry #${result.retry})` : '';
    const durationSuffix = result.status === 'skipped' ? '' : ` (${formatDuration(result.duration)})`;
    console.log(`\n${STATUS_ICON[result.status]} ${this.testCount} [${project}] ${title}${retrySuffix}${durationSuffix}`);

    for (const error of result.errors) {
      this.printError(error);
    }

    const screenshot = result.attachments.find((attachment) => attachment.name === 'screenshot' && attachment.path);
    if (screenshot?.path) {
      console.log(`\n  📸 Screenshot: ${terminalLink(screenshot.path)}`);
    }
  }

  private printError(error: TestError): void {
    if (error.location) {
      console.log(`\n  at ${relative(error.location.file)}:${error.location.line}:${error.location.column}`);
    }
    if (error.snippet) {
      console.log(`\n${indent(error.snippet)}`);
    }
    if (error.message) {
      console.log(`\n${indent(error.message.trimEnd())}`);
    }
  }

  onEnd(result: FullResult): void {
    const tests = this.rootSuite?.allTests() ?? [];

    // `playwright test --list` calls onEnd without ever calling onTestEnd, and
    // exposes no flag for it to custom reporters. Print the listing instead
    // of a "0 passed, N skipped" summary.
    if (this.testCount === 0 && tests.length > 0) {
      this.printList(tests);
      return;
    }

    const counts = { passed: 0, failed: 0, skipped: 0, flaky: 0 };
    for (const test of tests) {
      const outcome = test.outcome();
      if (outcome === 'expected') counts.passed += 1;
      else if (outcome === 'unexpected') counts.failed += 1;
      else if (outcome === 'skipped') counts.skipped += 1;
      else counts.flaky += 1;
    }

    console.log(
      `\n${counts.passed} passed, ${counts.failed} failed, ${counts.skipped} skipped, ${counts.flaky} flaky (${formatDuration(result.duration)})`
    );
  }

  private printList(tests: TestCase[]): void {
    for (const test of tests) {
      const { project, title } = describeTest(test);
      const { file, line, column } = test.location;
      console.log(`  [${project}] › ${relative(file)}:${line}:${column} › ${title}`);
    }
    const fileCount = new Set(tests.map((test) => test.location.file)).size;
    console.log(`\nTotal: ${tests.length} test${tests.length === 1 ? '' : 's'} in ${fileCount} file${fileCount === 1 ? '' : 's'}`);
  }

  printsToStdio(): boolean {
    return true;
  }
}
