import { expect, test } from "bun:test";
import { PLANS, load, render, rows } from "../src/plan.ts";

const get = (name: string) => PLANS.find((p) => p.name === name)!;

test("Attio Free fits 3 seats and 50,000 records, not 4 seats", () => {
  const r = rows(3, 50000, "annual").find((x) => x.plan.name === "Free")!;
  expect(r.fits).toBe(true);
  const r4 = rows(4, 1000, "annual").find((x) => x.plan.name === "Free")!;
  expect(r4.fits).toBe(false);
  expect(r4.why).toContain("seat cap 3");
});

test("Attio Plus annual price is seats x 35 x 12", () => {
  const r = rows(5, 1000, "annual").find((x) => x.plan.name === "Plus")!;
  expect(r.perYear).toBe(5 * 35 * 12);
});

test("Attio Plus monthly billing uses 44", () => {
  const r = rows(2, 1000, "monthly").find((x) => x.plan.name === "Plus")!;
  expect(r.perYear).toBe(2 * 44 * 12);
});

test("Attio Plus does not fit more than 250,000 records", () => {
  const r = rows(2, 250001, "annual").find((x) => x.plan.name === "Plus")!;
  expect(r.fits).toBe(false);
});

test("Attio loads one record per call at 25 writes a second", () => {
  const l = load(get("Plus"), 5000);
  expect(l.calls).toBe(5000);
  expect(l.seconds).toBe(200);
});

test("Attio Enterprise is quote only", () => {
  const r = rows(2, 10, "annual").find((x) => x.plan.name === "Enterprise")!;
  expect(r.perYear).toBeNull();
  expect(r.fits).toBe(false);
});

test("HubSpot Free tools hold 1,000 contacts and 2 users", () => {
  expect(rows(2, 1000, "annual").find((x) => x.plan.name === "Free tools")!.fits).toBe(true);
  expect(rows(2, 1001, "annual").find((x) => x.plan.name === "Free tools")!.fits).toBe(false);
  expect(rows(3, 10, "annual").find((x) => x.plan.name === "Free tools")!.fits).toBe(false);
});

test("HubSpot Professional adds the $1,500 onboarding once", () => {
  const r = rows(2, 100, "annual").find((x) => x.plan.name === "Sales Hub Professional")!;
  expect(r.perYear).toBe(2 * 90 * 12 + 1500);
  const m = rows(2, 100, "monthly").find((x) => x.plan.name === "Sales Hub Professional")!;
  expect(m.perYear).toBe(2 * 100 * 12 + 1500);
});

test("HubSpot Enterprise is annual billing only", () => {
  const m = rows(2, 100, "monthly").find((x) => x.plan.name === "Sales Hub Enterprise")!;
  expect(m.perYear).toBeNull();
  expect(m.why).toContain("annual billing only");
  const a = rows(2, 100, "annual").find((x) => x.plan.name === "Sales Hub Enterprise")!;
  expect(a.perYear).toBe(2 * 150 * 12 + 3500);
});

test("HubSpot batches 100 per call and 100 calls per 10 s on Starter", () => {
  const l = load(get("Sales Hub Starter"), 100000);
  expect(l.calls).toBe(1000);
  expect(l.seconds).toBe(100);
  expect(l.days).toBe(1);
});

test("HubSpot Free and Starter daily cap of 250,000 calls gives 2 days for 30,000,000 records", () => {
  const l = load(get("Sales Hub Starter"), 30000000);
  expect(l.calls).toBe(300000);
  expect(l.days).toBe(2);
});

test("HubSpot Professional daily cap is not used", () => {
  expect(load(get("Sales Hub Professional"), 1000).days).toBeNull();
});

test("render names the source and read date", () => {
  const t = render(2, 1000, "annual");
  expect(t).toContain("attio-vs-hubspot");
  expect(t).toContain("read 28 Nov 2026");
});
