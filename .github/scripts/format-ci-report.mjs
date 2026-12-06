import fs from 'node:fs';
import path from 'node:path';

const MARKER = '<!-- fireblog-ci-report -->';
const rootDir = process.cwd();
const testResultsPath = path.join(rootDir, 'coverage', 'test-results.json');
const coverageSummaryPath = path.join(rootDir, 'coverage', 'fireblog', 'coverage-summary.json');
const reportOutPath = path.join(rootDir, 'coverage', 'ci-report.md');

const badge = (outcome) => {
  if (outcome === 'success') return '✅ Passed';
  if (outcome === 'failure') return '❌ Failed';
  if (outcome === 'skipped') return '⏭️ Skipped';
  return outcome || '—';
};

const lines = [MARKER, '## FireBlog CI Report', ''];

const typecheckOutcome = process.env.TYPECHECK_OUTCOME;
const testOutcome = process.env.TEST_OUTCOME;
const buildOutcome = process.env.BUILD_OUTCOME;

if (typecheckOutcome || testOutcome || buildOutcome) {
  lines.push('| Step | Status |');
  lines.push('| :--- | :--- |');
  lines.push(`| Typecheck | ${badge(typecheckOutcome)} |`);
  lines.push(`| Unit Tests & Coverage Thresholds | ${badge(testOutcome)} |`);
  lines.push(`| Production Build | ${badge(buildOutcome)} |`);
  lines.push('');
}

if (fs.existsSync(testResultsPath)) {
  const results = JSON.parse(fs.readFileSync(testResultsPath, 'utf8'));
  const totalFiles = results.testResults?.length ?? 0;
  const passedFiles = (results.testResults ?? []).filter((r) => r.status === 'passed').length;
  const passedTests = results.numPassedTests ?? 0;
  const failedTests = results.numFailedTests ?? 0;
  const totalTests = results.numTotalTests ?? 0;

  lines.push(
    `### Unit Tests: ${failedTests === 0 ? '✅' : '❌'} ${passedTests}/${totalTests} passed (${passedFiles}/${totalFiles} files)`,
  );
  lines.push('');

  const failures = [];
  for (const suite of results.testResults ?? []) {
    for (const assertion of suite.assertionResults ?? []) {
      if (assertion.status === 'failed') {
        failures.push({
          file: path.relative(rootDir, suite.name),
          name: assertion.fullName,
          message: (assertion.failureMessages ?? []).join('\n').split('\n')[0] || 'Test failed',
        });
      }
    }
  }

  if (failures.length > 0) {
    lines.push('#### Failed Tests');
    for (const fail of failures) {
      lines.push(`- \`${fail.file}\` — **${fail.name}**: \`${fail.message}\``);
    }
    lines.push('');
  }
}

if (fs.existsSync(coverageSummaryPath)) {
  const summary = JSON.parse(fs.readFileSync(coverageSummaryPath, 'utf8'));
  const total = summary.total;

  const fmt = (metric) => `${metric.pct.toFixed(2)}% (${metric.covered}/${metric.total})`;

  lines.push('### Code Coverage (V8)');
  lines.push('');
  lines.push('| Metric | Coverage | Threshold |');
  lines.push('| :--- | ---: | ---: |');
  lines.push(`| Statements | **${fmt(total.statements)}** | 80% |`);
  lines.push(`| Branches | **${fmt(total.branches)}** | 75% |`);
  lines.push(`| Lines | **${fmt(total.lines)}** | 80% |`);
  lines.push(`| Functions | ${fmt(total.functions)} | — |`);
  lines.push('');

  const files = Object.entries(summary)
    .filter(([key]) => key !== 'total')
    .map(([filePath, metrics]) => ({
      file: path.relative(rootDir, filePath),
      metrics,
    }))
    .sort((a, b) => a.file.localeCompare(b.file));

  if (files.length > 0) {
    lines.push('<details>');
    lines.push('<summary>Per-file coverage breakdown</summary>');
    lines.push('');
    lines.push('| File | Statements | Branches | Lines | Functions |');
    lines.push('| :--- | ---: | ---: | ---: | ---: |');
    for (const { file, metrics } of files) {
      lines.push(
        `| \`${file}\` | ${metrics.statements.pct.toFixed(1)}% | ${metrics.branches.pct.toFixed(1)}% | ${metrics.lines.pct.toFixed(1)}% | ${metrics.functions.pct.toFixed(1)}% |`,
      );
    }
    lines.push('');
    lines.push('</details>');
    lines.push('');
  }
}

const markdown = `${lines.join('\n')}\n`;
fs.mkdirSync(path.dirname(reportOutPath), { recursive: true });
fs.writeFileSync(reportOutPath, markdown, 'utf8');

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown, 'utf8');
} else {
  process.stdout.write(markdown);
}
