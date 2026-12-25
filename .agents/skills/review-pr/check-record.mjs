// Checks review records against docs/agent-review.md.
// One record, before posting it: node check-record.mjs <record.md> <head SHA of the PR>
// All records of a PR, as the agent-review workflow does: node check-record.mjs --pr <N> <head SHA of the PR>
// Self-check with the examples of the protocol: node check-record.mjs --self-check
import assert from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const TITLE = "## Revisão de agente";
const CATEGORY = "(workflows|dependências|segurança|AGENTS\\.md|skills)";
const STATUS_FIELD = "Situação das observações anteriores";

// [name, separator and value, item of the list]
const FIELDS = [
  ["Autor", /^: [^,]+, .+$/],
  ["Revisor", /^: [^,]+, .+$/],
  ["Cliente e modelo distintos do autor?", /^ (sim|não: .+)$/],
  ["SHA revisado", /^: `([0-9a-f]{40})`$/],
  ["Veredito", /^: (APROVADO|REPROVADO)$/],
  ["Revisão do mantenedor", RegExp(`^: (não|sim: ${CATEGORY}(, ${CATEGORY})*)$`)],
  ["Critérios de aceite", /^:$/, /^ {2}- .+?: \*\*(atendido|não atendido|não verificado)\*\* — .+$/],
  [STATUS_FIELD, /^:$/, /^ {2}- \*\*([1-9]\d*) \((resolvida|justificada|pendente)\)\*\* .+$/],
  ["Observações", /^:( nenhuma)?$/, /^ {2}- \*\*([1-9]\d*) \((crítica|maior|menor)\)\*\* .+$/]
];

// Reads the fields and reports only format errors.
function parse(record) {
  const [title, ...rest] = record.split(/\r?\n/).map(line => line.trimEnd());
  const end = rest.indexOf("");
  const lines = rest.slice(0, end < 0 ? rest.length : end);
  const errors = [];
  const values = {};
  const observations = new Map(); // number -> severity or status
  let unmet = false;
  const parsed = () => ({ errors, sha: values["SHA revisado"], verdict: values.Veredito, observations, unmet });
  if (title !== TITLE) errors.push(`first line is not exactly '${TITLE}'`);

  for (const [name, value, item] of FIELDS) {
    if (!lines[0]?.startsWith(`- ${name}`)) {
      if (name === STATUS_FIELD) continue;
      errors.push(`expected field '${name}', found '${lines[0] ?? "end of the fields"}'`);
      return parsed();
    }
    const text = lines.shift().slice(name.length + 2);
    const match = text.match(value);
    if (match) values[name] = match[1];
    else errors.push(`invalid value in '${name}':${text}`);
    const items = [];
    while (lines[0]?.startsWith(" ")) items.push(lines.shift());
    for (const line of items) {
      const [, first, second] = (item && line.match(item)) ?? [];
      if (!first) errors.push(`invalid item in '${name}': ${line}`);
      else if (!second) unmet ||= first === "não atendido";
      else if (observations.has(first)) errors.push(`observation ${first} appears twice`);
      else observations.set(first, second);
    }
    if (item && (items.length === 0) !== text.endsWith("nenhuma"))
      errors.push(`'${name}' needs either items or, only in 'Observações', 'nenhuma'`);
  }
  if (lines.length) errors.push(`unexpected line after the fields: ${lines[0]}`);
  return parsed();
}

const isPending = status => !["resolvida", "justificada"].includes(status);

function check(record, headSha) {
  const { errors, sha, verdict, observations, unmet } = parse(record);
  if (sha !== headSha) errors.push(`SHA revisado is not the current head, ${headSha}`);
  if (verdict === "APROVADO" && (unmet || [...observations.values()].some(isPending)))
    errors.push("APROVADO with a pending observation or a criterion not met");
  return errors;
}

// Why the PR is not approved; empty if it is. `comments` is in creation order, as the API returns it.
function checkPr(comments, headSha, canWrite) {
  const records = comments
    .filter(({ body, user }) => body?.split(/\r?\n/)[0].trimEnd() === TITLE && user && canWrite(user.login))
    .map(({ body }) => body);
  if (!records.length) return ["no review record from an account with write permission"];

  const pending = new Set();
  for (const { errors, observations } of records.map(parse)) {
    if (errors.length) continue;
    for (const [number, status] of observations) isPending(status) ? pending.add(number) : pending.delete(number);
  }
  const last = records[records.length - 1];
  const reasons = check(last, headSha);
  if (parse(last).verdict === "REPROVADO") reasons.push("the last record is REPROVADO");
  if (pending.size) reasons.push(`pending observations: ${[...pending].join(", ")}`);
  return reasons;
}

// Without a shell, and gh fills in {owner} and {repo}.
const api = (path, ...args) =>
  JSON.parse(
    execFileSync("gh", ["api", `repos/{owner}/{repo}/${path}`, ...args], { encoding: "utf8", maxBuffer: Infinity })
  );

const permissions = new Map();
function canWrite(login) {
  if (!permissions.has(login)) {
    let permission;
    try {
      ({ permission } = api(`collaborators/${encodeURIComponent(login)}/permission`));
    } catch (error) {
      if (!/HTTP 404/.test(error.stderr)) throw error; // 404: the account no longer exists
    }
    permissions.set(login, ["admin", "write"].includes(permission));
  }
  return permissions.get(login);
}

function selfCheck() {
  const doc = readFileSync(new URL("../../../docs/agent-review.md", import.meta.url), "utf8");
  const examples = [...doc.matchAll(/```markdown\n(## Revisão de agente\n[^]*?)\n```/g)]
    .map(match => match[1])
    .filter(text => !text.includes("<cliente>"));
  assert.equal(examples.length, 2);
  const [rejected, approved] = examples;
  const sha = text => text.match(/[0-9a-f]{40}/)[0];
  for (const text of examples) assert.deepEqual(check(text, sha(text)), []);
  assert.deepEqual(check(`${approved}\n\nTexto livre.`, sha(approved)), []);

  const broken = {
    title: approved.replace("## Revisão", "# Revisão"),
    "old SHA": approved.replace(/2{40}/, sha(rejected)),
    "short SHA": approved.replace(/2{40}/, "2222222"),
    "missing field": approved.replace(/- Veredito.*\n/, ""),
    order: approved.replace(/(- Autor.*\n)(- Revisor.*\n)/, "$2$1"),
    "repeated field": approved.replace(/(- Autor.*\n)/, "$1$1"),
    category: approved.replace("mantenedor: não", "mantenedor: sim: outra"),
    "no criteria": approved.replace(/ {2}- .*\*\*atendido.*\n/g, ""),
    "no observations": approved.replace(" nenhuma", ""),
    severity: approved.replace(" nenhuma", "\n  - **3 (grave)** texto"),
    "repeated new observation": rejected.replace("**2 (menor)", "**1 (menor)"),
    "repeated status": approved.replace("**2 (justificada)", "**1 (justificada)"),
    "new observation that also has a status": approved
      .replace("APROVADO", "REPROVADO")
      .replace(" nenhuma", "\n  - **2 (menor)** texto"),
    "SHA only in the text of another field": approved
      .replace(/2{40}/, sha(rejected))
      .replace("- Autor: ", `- Autor: - SHA revisado: \`${sha(approved)}\` `),
    "approved with a new observation": approved.replace(" nenhuma", "\n  - **3 (menor)** texto"),
    "approved with a pending one": approved.replace("(resolvida)", "(pendente)"),
    "approved with a criterion not met": approved.replace("**atendido**", "**não atendido**")
  };
  for (const [name, text] of Object.entries(broken)) {
    assert.notEqual(text, approved, name);
    assert.notDeepEqual(check(text, name === "repeated new observation" ? sha(rejected) : sha(approved)), [], name);
  }

  const head = sha(approved);
  const reasons = (...bodies) =>
    checkPr(
      bodies.map(body => (typeof body === "string" ? { body, user: { login: "writer" } } : body)),
      head,
      login => login === "writer"
    ).join("; ");
  const visitor = body => ({ body, user: { login: "visitor" } });
  const silent = approved.replace(/- Situação.*\n( {2}- .*\n)+/, "");
  const malformed = approved.replace(/- Veredito.*\n/, "");
  const cases = [
    [/^$/, rejected, "Resposta à revisão", approved],
    [/^$/, approved.replace(/\n/g, "\r\n")],
    [/^$/, approved, visitor(rejected)],
    [/^$/, malformed, approved],
    [/^$/, rejected.replace("**2 (menor)", "**1 (menor)"), silent],
    [/^no review record/],
    [/^no review record/, "LGTM", ` ${approved}`, visitor(approved), { body: approved, user: null }],
    [/not the current head/, approved.replace(head, "3".repeat(40))],
    [/REPROVADO; pending observations: 1, 2$/, rejected.replace(sha(rejected), head)],
    [/^the last record is REPROVADO$/, approved, approved.replace("APROVADO", "REPROVADO")],
    [/^pending observations: 1, 2$/, rejected, silent],
    [/pending observations: 1$/, rejected, approved.replace("(resolvida)", "(pendente)"), silent],
    [/^expected field 'Veredito'/, approved, malformed]
  ];
  for (const [expected, ...bodies] of cases) assert.match(reasons(...bodies), expected);
  console.log("self-check ok");
}

const [file, ...args] = process.argv.slice(2);
if (file === "--self-check") selfCheck();
else if (file === "--pr" && /^\d+$/.test(args[0]) && args[1]) {
  const comments = api(`issues/${args[0]}/comments?per_page=100`, "--paginate", "--slurp").flat();
  const reasons = checkPr(comments, args[1], canWrite);
  console.log(reasons.join("; ") || "approved at the current head");
  process.exitCode = reasons.length ? 1 : 0;
} else {
  const errors =
    file && args[0]
      ? check(readFileSync(file, "utf8"), args[0])
      : ["usage: node check-record.mjs <record.md> <head SHA> | --pr <N> <head SHA> | --self-check"];
  for (const error of errors) console.error(error);
  process.exitCode = errors.length ? 1 : 0;
}
