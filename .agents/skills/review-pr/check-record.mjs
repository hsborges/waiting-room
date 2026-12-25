// Checks a review record against the format in docs/agent-review.md.
// Usage: node check-record.mjs <record.md> <head SHA of the PR>
// Self-check with the examples of the protocol: node check-record.mjs --self-check
import assert from "node:assert";
import { readFileSync } from "node:fs";

const CATEGORY = "(workflows|dependências|segurança|AGENTS\\.md|skills)";
const STATUS_FIELD = "Situação das observações anteriores";

// [name, separator and value, item of the list]
const FIELDS = [
  ["Autor", /^: [^,]+, .+$/],
  ["Revisor", /^: [^,]+, .+$/],
  ["Cliente e modelo distintos do autor?", /^ (sim|não: .+)$/],
  ["SHA revisado", /^: `[0-9a-f]{40}`$/],
  ["Veredito", /^: (APROVADO|REPROVADO)$/],
  ["Revisão do mantenedor", RegExp(`^: (não|sim: ${CATEGORY}(, ${CATEGORY})*)$`)],
  ["Critérios de aceite", /^:$/, /^ {2}- .+: \*\*(atendido|não atendido|não verificado)\*\* — .+$/],
  [STATUS_FIELD, /^:$/, /^ {2}- \*\*[1-9]\d* \((resolvida|justificada|pendente)\)\*\* .+$/],
  ["Observações", /^:( nenhuma)?$/, /^ {2}- \*\*[1-9]\d* \((crítica|maior|menor)\)\*\* .+$/]
];

function check(record, headSha) {
  const [title, ...rest] = record.split(/\r?\n/).map(line => line.trimEnd());
  const end = rest.indexOf("");
  const lines = rest.slice(0, end < 0 ? rest.length : end);
  const fields = lines.join("\n");
  const errors = [];
  if (title !== "## Revisão de agente") errors.push("first line is not exactly '## Revisão de agente'");

  for (const [name, value, item] of FIELDS) {
    if (!lines[0]?.startsWith(`- ${name}`)) {
      if (name === STATUS_FIELD) continue;
      return [...errors, `expected field '${name}', found '${lines[0] ?? "end of the fields"}'`];
    }
    const text = lines.shift().slice(name.length + 2);
    if (!value.test(text)) errors.push(`invalid value in '${name}':${text}`);
    const items = [];
    while (lines[0]?.startsWith(" ")) items.push(lines.shift());
    for (const line of items) if (!item?.test(line)) errors.push(`invalid item in '${name}': ${line}`);
    if (item && (items.length === 0) !== text.endsWith("nenhuma"))
      errors.push(`'${name}' needs either items or, only in 'Observações', 'nenhuma'`);
  }
  if (lines.length) errors.push(`unexpected line after the fields: ${lines[0]}`);

  if (!fields.includes(`- SHA revisado: \`${headSha}\``)) errors.push(`SHA revisado is not the current head, ${headSha}`);
  if (/^- Veredito: APROVADO$/m.test(fields) && /^ {2}- (\*\*\d+ \((pendente|crítica|maior|menor)\)|.+: \*\*não atendido\*\* — )/m.test(fields))
    errors.push("APROVADO with a pending observation or a criterion not met");
  return errors;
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
    "approved with a new observation": approved.replace(" nenhuma", "\n  - **3 (menor)** texto"),
    "approved with a pending one": approved.replace("(resolvida)", "(pendente)"),
    "approved with a criterion not met": approved.replace("**atendido**", "**não atendido**")
  };
  for (const [name, text] of Object.entries(broken)) {
    assert.notEqual(text, approved, name);
    assert.notDeepEqual(check(text, sha(approved)), [], name);
  }
  console.log("self-check ok");
}

const [file, headSha] = process.argv.slice(2);
if (file === "--self-check") selfCheck();
else {
  const errors = file && headSha ? check(readFileSync(file, "utf8"), headSha) : ["usage: node check-record.mjs <record.md> <head SHA>"];
  for (const error of errors) console.error(error);
  process.exitCode = errors.length ? 1 : 0;
}
