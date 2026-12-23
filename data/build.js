// Run with Node after editing the reference CSV. The current fields contain no embedded newlines.
const fs = require("node:fs");
const path = require("node:path");
const lines = fs.readFileSync(path.join(__dirname, "alchemy.csv"), "utf8").trimEnd().split(/\r?\n/);
const headers = lines.shift().split(",");
const rows = lines.map(line => {
  const fields = Array.from((line + ",").matchAll(/(?:"((?:[^"]|"")*)"|([^,]*)),/g),
    m => (m[1] ?? m[2]).replaceAll('""', '"'));
  if (fields.length !== headers.length) throw Error("Malformed record: " + line);
  return Object.fromEntries(headers.map((key, i) => {
    const raw = fields[i];
    if (key === "positive") return [key, raw.toLowerCase() === "true"];
    if (/^(priority|base_.*|value|.*_multiplier)$/.test(key)) return [key, Number(raw)];
    return [key, raw];
  }));
});
fs.writeFileSync(path.join(__dirname, "alchemy.js"),
  "// Generated from alchemy.csv. UESP contributors, CC BY-SA 2.5. See data/README.md.\n" +
  "const alchemyRows = [\n" + rows.map(r => JSON.stringify(r)).join(",\n") +
  "\n];\nif (typeof module !== 'undefined') module.exports = alchemyRows;\n");
