const fs = require("fs");
const data = JSON.parse(fs.readFileSync("test-results.json", "utf8"));
const escape = (text) => String(text).replace(/\|/g, "\\|");

let md = "# NoQs API: Test Results Sheet\n\n";
md += `Generated: ${new Date().toISOString()}\n\n`;
md += "| Suites | Tests | Passed | Failed |\n|---|---|---|---|\n";
md += `| ${data.numTotalTestSuites} | ${data.numTotalTests} | ${data.numPassedTests} | ${data.numFailedTests} |\n\n`;

for (const suite of data.testResults) {
  const name = suite.name.split(/[\\/]/).slice(-2).join("/");
  md += `## ${name}\n\n| Result | Test | ms |\n|---|---|---|\n`;
  for (const t of suite.assertionResults) {
    const mark = t.status === "passed" ? "PASS" : "FAIL";
    md += `| ${mark} | ${escape(t.fullName)} | ${t.duration ?? 0} |\n`;
  }
  md += "\n";
}

fs.writeFileSync("TEST_REPORT.md", md);
console.log(`Wrote TEST_REPORT.md (${data.numPassedTests}/${data.numTotalTests} passed)`);