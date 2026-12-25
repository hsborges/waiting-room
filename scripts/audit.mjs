// Fails when a dependency has a high or critical advisory without a valid exception in audit-exceptions.json.
// Yarn 1 has no exception list, and it exits with 1 both for "info" advisories and when the registry fails.
// Audit: yarn audit:check. Self-check, without network: node scripts/audit.mjs --self-check
import assert from "node:assert";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Any other severity fails, also one that this script does not know.
const ALLOWED = ["info", "low", "moderate"];

// Returns the reasons to fail. `output` is the result of `yarn audit --json`: one JSON object per line.
function check(output, exceptions, today) {
  const errors = [];
  for (const { id, reason, expires } of exceptions) {
    if (!/^GHSA(-[a-z0-9]{4}){3}$/.test(id) || !reason?.trim()) {
      errors.push(`exception ${id}: needs a GHSA id and a reason`);
    }
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(expires) ||
      new Date(expires).toJSON()?.slice(0, 10) !== expires // 2027-02-30 becomes 2027-03-02
    ) {
      errors.push(
        `exception ${id}: expires must be a real date, as YYYY-MM-DD`
      );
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

  const advisories = events
    .filter(({ type }) => type === "auditAdvisory")
    .map(({ data }) => data);
  // Yarn lists one advisory per package path, and the summary counts them the same way.
  const { vulnerabilities } = summary;
  const listed = advisories.map(({ advisory }) => advisory.severity);
  for (const severity of new Set([
    ...ALLOWED,
    "high",
    "critical",
    ...Object.keys(vulnerabilities),
    ...listed
  ])) {
    const count = listed.filter(item => item === severity).length;
    if (vulnerabilities[severity] !== count) {
      errors.push(
        `the summary counts ${vulnerabilities[severity]} ${severity} advisories, but ${count} were listed`
      );
    }
  }

  const accepted = new Set(exceptions.map(({ id }) => id));
  for (const { advisory, resolution } of advisories) {
    if (
      ALLOWED.includes(advisory.severity) ||
      accepted.has(advisory.github_advisory_id)
    )
      continue;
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
  // One advisory of the given severity, and a summary that agrees with it, except for `counts`.
  const output = (severity, counts) =>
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
        data: {
          vulnerabilities: {
            info: 0,
            low: 0,
            moderate: 0,
            high: 0,
            critical: 0,
            [severity]: 1,
            ...counts
          },
          totalDependencies: 2
        }
      }
    ]
      .map(event => JSON.stringify(event))
      .join("\n");
  const fails = (pattern, ...args) =>
    assert.match(check(...args, today).join("\n"), pattern);

  assert.deepEqual(check(output("moderate"), [], today), []);
  assert.deepEqual(check(output("high"), [exception], today), []);
  fails(
    /^high: GHSA-aaaa-bbbb-cccc in a>b, fixed in >=2\.0\.0$/,
    output("high"),
    []
  );
  fails(/^critical: /, output("critical"), []);
  fails(/^high: /, output("high"), [
    { ...exception, id: "GHSA-dddd-eeee-ffff" }
  ]);

  fails(/^HIGH: /, output("HIGH"), []);
  fails(/^severe: /, output("severe"), []);
  fails(
    /counts 1 severe advisories, but 0/,
    output("moderate", { severe: 1 }),
    []
  );
  fails(/counts 2 high advisories, but 1/, output("high", { high: 2 }), [
    exception
  ]);
  fails(/counts 0 high advisories, but 1/, output("high", { high: 0 }), [
    exception
  ]);
  fails(
    /counts undefined critical/,
    output("moderate", { critical: undefined }),
    []
  );

  fails(/expired on 2026-01-09/, output("moderate"), [
    { ...exception, expires: "2026-01-09" }
  ]);
  for (const expires of [
    undefined,
    "2026-99-99",
    "2027-02-30",
    "2027-02-29",
    "2027-1-1"
  ]) {
    fails(/real date/, output("moderate"), [{ ...exception, expires }]);
  }
  assert.deepEqual(
    check(output("high"), [{ ...exception, expires: "2028-02-29" }], today),
    []
  );
  fails(/reason/, output("moderate"), [{ ...exception, reason: " " }]);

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
