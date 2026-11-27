import { render, rows, SOURCE, READ, type Billing } from "./plan.ts";

function arg(name: string, def?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
}

const seats = Number(arg("seats", "1"));
const records = Number(arg("records", "0"));
const billing = (arg("billing", "annual") ?? "annual") as Billing;
if (!Number.isInteger(seats) || seats < 1 || !Number.isFinite(records) || records < 0 || !["annual", "monthly"].includes(billing)) {
  console.error("usage: bun run src/cli.ts --seats N --records N [--billing annual|monthly] [--json]");
  process.exit(2);
}
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ source: SOURCE, read: READ, seats, records, billing, rows: rows(seats, records, billing) }, null, 2));
} else {
  console.log(render(seats, records, billing));
}
