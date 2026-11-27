// Seats, yearly price, record fit and API load time for Attio and HubSpot.
// Every rule comes from https://www.onegtmlab.dev/tool-directory/compare/attio-vs-hubspot
// (page verified 25 Oct 2026, read 28 Nov 2026). Anything the page does not state is null
// and printed as "not stated". No dependencies.

export const SOURCE = "https://www.onegtmlab.dev/tool-directory/compare/attio-vs-hubspot";
export const READ = "page verified 25 Oct 2026, read 28 Nov 2026";

export type Billing = "annual" | "monthly";

export interface Plan {
  tool: "Attio" | "HubSpot";
  name: string;
  annualPerSeat: number | null; // USD per seat per month when billed annually
  monthlyPerSeat: number | null; // USD per seat per month when billed monthly
  oneTimeOnboarding: number; // USD, one time
  maxSeats: number | null; // null = not stated or unlimited (see seatNote)
  maxRecords: number | null; // null = not stated
  quoteOnly?: boolean;
  note?: string;
}

export const PLANS: Plan[] = [
  { tool: "Attio", name: "Free", annualPerSeat: 0, monthlyPerSeat: 0, oneTimeOnboarding: 0, maxSeats: 3, maxRecords: 50000 },
  { tool: "Attio", name: "Plus", annualPerSeat: 35, monthlyPerSeat: 44, oneTimeOnboarding: 0, maxSeats: 10, maxRecords: 250000 },
  { tool: "Attio", name: "Pro", annualPerSeat: 79, monthlyPerSeat: 99, oneTimeOnboarding: 0, maxSeats: null, maxRecords: 1000000, note: "unlimited seats" },
  { tool: "Attio", name: "Enterprise", annualPerSeat: null, monthlyPerSeat: null, oneTimeOnboarding: 0, maxSeats: null, maxRecords: null, quoteOnly: true },
  { tool: "HubSpot", name: "Free tools", annualPerSeat: 0, monthlyPerSeat: 0, oneTimeOnboarding: 0, maxSeats: 2, maxRecords: 1000, note: "contacts" },
  { tool: "HubSpot", name: "Sales Hub Starter", annualPerSeat: 20, monthlyPerSeat: 20, oneTimeOnboarding: 0, maxSeats: null, maxRecords: 15000000, note: "list price; the limited-time new-customer offer is not used" },
  { tool: "HubSpot", name: "Sales Hub Professional", annualPerSeat: 90, monthlyPerSeat: 100, oneTimeOnboarding: 1500, maxSeats: null, maxRecords: 15000000, note: "monthly is still a one-year commitment" },
  { tool: "HubSpot", name: "Sales Hub Enterprise", annualPerSeat: 150, monthlyPerSeat: null, oneTimeOnboarding: 3500, maxSeats: null, maxRecords: 15000000, note: "annual billing only" },
];

export interface Load {
  calls: number;
  recordsPerCall: number;
  seconds: number | null;
  days: number | null;
  note: string;
}

const ceilDiv = (a: number, b: number) => Math.ceil(a / b);

/** Time to write `records` through the API. Attio has no batch endpoint, 25 writes a second.
 *  HubSpot batches 100 per call; 100 calls per 10 s per app on Free and Starter, 190 on Professional and Enterprise;
 *  250,000 calls a day on Free and Starter, 1,000,000 on Enterprise, and for Professional the page gives two figures. */
export function load(plan: Plan, records: number): Load {
  if (plan.quoteOnly) return { calls: 0, recordsPerCall: 0, seconds: null, days: null, note: "not stated" };
  if (plan.tool === "Attio") {
    return { calls: records, recordsPerCall: 1, seconds: records / 25, days: null, note: "one record per call, 25 writes a second; daily cap not stated" };
  }
  const calls = ceilDiv(records, 100);
  const perTen = plan.name === "Free tools" || plan.name === "Sales Hub Starter" ? 100 : 190;
  const daily = plan.name === "Sales Hub Professional" ? null : plan.name === "Sales Hub Enterprise" ? 1000000 : 250000;
  return {
    calls,
    recordsPerCall: 100,
    seconds: (calls / perTen) * 10,
    days: daily === null ? null : ceilDiv(calls, daily),
    note: daily === null ? "daily cap: two different figures on the page, not used" : `${perTen} calls per 10 s per app, ${daily.toLocaleString("en-US")} calls a day`,
  };
}

export interface Row {
  plan: Plan;
  fits: boolean;
  why: string[];
  perYear: number | null;
  load: Load;
}

export function rows(seats: number, records: number, billing: Billing): Row[] {
  return PLANS.map((p) => {
    const why: string[] = [];
    const rate = billing === "annual" ? p.annualPerSeat : p.monthlyPerSeat;
    if (p.quoteOnly) why.push("quote only");
    else if (rate === null) why.push("annual billing only");
    if (p.maxSeats !== null && seats > p.maxSeats) why.push(`seat cap ${p.maxSeats}`);
    if (p.maxRecords !== null && records > p.maxRecords) why.push(`record cap ${p.maxRecords.toLocaleString("en-US")}`);
    const perYear = rate === null ? null : rate * seats * 12 + p.oneTimeOnboarding;
    return { plan: p, fits: why.length === 0, why, perYear, load: load(p, records) };
  });
}

const fmtTime = (s: number | null) =>
  s === null ? "not stated" : s < 120 ? `${s.toFixed(0)} s` : s < 7200 ? `${(s / 60).toFixed(1)} min` : `${(s / 3600).toFixed(1)} h`;

export function render(seats: number, records: number, billing: Billing): string {
  const out = [`Source: ${SOURCE} (${READ})`, `Seats: ${seats}, records: ${records.toLocaleString("en-US")}, billing: ${billing}`, ""];
  for (const r of rows(seats, records, billing)) {
    const price = r.perYear === null ? "not stated" : `$${r.perYear.toLocaleString("en-US")} a year`;
    const days = r.load.days === null ? "" : `, ${r.load.days} day(s) at the daily cap`;
    out.push(`${r.plan.tool.padEnd(8)} ${r.plan.name.padEnd(24)} ${r.fits ? "fits  " : "no fit "} ${price.padEnd(22)} load: ${r.plan.quoteOnly ? "not stated" : r.load.calls.toLocaleString("en-US") + " calls, " + fmtTime(r.load.seconds) + days}`);
    if (!r.fits) out.push(`         ${"".padEnd(24)} because: ${r.why.join(", ")}`);
  }
  out.push("", "Attio: duplicates on domain and email are rejected on create; a PUT upsert updates the match.");
  out.push("HubSpot: contacts dedupe on email; companies created through the API are not deduplicated by domain.");
  return out.join("\n");
}
