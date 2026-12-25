// Fails when a dependency has a high or critical advisory without a valid exception in audit-exceptions.json.
// Yarn 1 has no exception list, and it exits with 1 both for "info" advisories and when the registry fails.
// Audit: yarn audit:check. Self-check, without network: node audit.mjs --self-check
import assert from "node:assert";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const BLOCKED = ["high", "critical"];

// Returns the reasons to fail. `output` is the result of `yarn audit --json`: one JSON object per line.
function check(output, exceptions, today) {
  const errors = [];
  for (const { id, reason, expires } of exceptions) {
    if (!/^GHSA(-[a-z0-9]{4}){3}$/.test(id) || !reason?.trim()) {
      errors.push(`exception ${id}: needs a GHSA id and a reason`);
    }
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(expires) ||
      Number.isNaN(Date.parse(expires))
    ) {
      errors.push(`exception ${id}: expires must be a YYYY-MM-DD date`);
    } else if (expires < today) {
      errors.push(`exception ${id}: expired on ${expires}`);
    }
  }

  const events = output
    .split("\n")
    .filter(Boolean)
    .map(line => JSON.parse(line));
  const summary = events.find(({ type }) => type === "auditSummary")?.data;
  // Without the summary, the registry did not answer: it is not the same as "no vulnerabilities".
  if (!(summary?.totalDependencies > 0))
    return [...errors, "the audit did not complete"];

  const advisories = events.filter(
    ({ type, data }) =>
      type === "auditAdvisory" && BLOCKED.includes(data.advisory.severity)
  );
  if (
    !advisories.length &&
    BLOCKED.some(severity => summary.vulnerabilities[severity] !== 0)
  ) {
    errors.push(
      "the summary has high or critical advisories that were not listed"
    );
  }

  const accepted = new Set(exceptions.map(({ id }) => id));
  for (const { advisory, resolution } of advisories.map(({ data }) => data)) {
    if (accepted.has(advisory.github_advisory_id)) continue;
    errors.push(
      `${advisory.severity}: ${advisory.github_advisory_id} in ${resolution.path}, fixed in ${advisory.patched_versions}`
    );
  }
  return [...new Set(errors)];
}

function selfCheck() {
  const id = "GHSA-aaaa-bbbb-cccc";
  const today = "2026-01-10";
  const exception = { id, reason: "not reachable", expires: today };
  const output = (severity, high = 0) =>
    [
      {
        type: "auditAdvisory",
        data: {
          resolution: { path: "a>b" },
          advisory: {
            severity,
            github_advisory_id: id,
            patched_versions: ">=2.0.0"
          }
        }
      },
      {
        type: "auditSummary",
        data: { vulnerabilities: { high, critical: 0 }, totalDependencies: 2 }
      }
    ]
      .map(event => JSON.stringify(event))
      .join("\n");
  const fails = (pattern, ...args) =>
    assert.match(check(...args, today).join("\n"), pattern);

  assert.deepEqual(check(output("moderate"), [], today), []);
  assert.deepEqual(check(output("high", 1), [exception], today), []);
  fails(
    /^high: GHSA-aaaa-bbbb-cccc in a>b, fixed in >=2\.0\.0$/,
    output("high", 1),
    []
  );
  fails(/^critical: /, output("critical"), []);
  fails(/^high: /, output("high", 1), [
    { ...exception, id: "GHSA-dddd-eeee-ffff" }
  ]);
  fails(/expired on 2026-01-09/, output("moderate"), [
    { ...exception, expires: "2026-01-09" }
  ]);
  fails(/YYYY-MM-DD/, output("moderate"), [{ id, reason: "x" }]);
  fails(/YYYY-MM-DD/, output("moderate"), [
    { ...exception, expires: "2026-99-99" }
  ]);
  fails(/reason/, output("moderate"), [{ ...exception, reason: " " }]);
  fails(/not listed/, output("moderate", 1), []);
  fails(/did not complete/, "", []);
  fails(/did not complete/, '{"type":"error","data":"503"}', []);
}

if (process.argv[2] === "--self-check") {
  selfCheck();
} else {
  const { stdout, stderr, error } = spawnSync("yarn", ["audit", "--json"], {
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY
  });
  if (error) throw error;
  const exceptions = JSON.parse(
    readFileSync(new URL("audit-exceptions.json", import.meta.url), "utf8")
  );
  const errors = check(
    stdout,
    exceptions,
    new Date().toISOString().slice(0, 10)
  );
  if (errors.length) {
    console.error([...errors, stderr].join("\n"));
    process.exitCode = 1;
  } else {
    console.log("No high or critical advisory without a valid exception");
  }
}
