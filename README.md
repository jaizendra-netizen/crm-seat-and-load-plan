# crm-seat-and-load-plan

A small TypeScript command-line tool (Bun, no dependencies) for the comparison
[Attio vs HubSpot](https://www.onegtmlab.dev/tool-directory/compare/attio-vs-hubspot) in the OneGTMLab tool directory.
Give it a number of seats and records and it shows, plan by plan, whether the plan fits, the price for a year, and how long loading the records through the API takes.
The page was verified on 25 Oct 2026 and read again on 28 Nov 2026; where it is silent the tool prints "not stated".

What the page says, and what the tool does with it:

- **Attio:** Free (3 seats, 50,000 records, 3 objects), Plus ($35 a user a month annual, $44 monthly, up to 10 seats and 250,000 records),
  Pro ($79 annual, $99 monthly, unlimited seats, 1,000,000 records, custom objects), Enterprise (custom quote). API on every plan.
- **HubSpot:** Free tools (2 users, 1,000 contacts), Sales Hub Starter ($20 a seat list price), Professional ($90 annual, $100 monthly on a one-year commitment, plus $1,500 onboarding),
  Enterprise ($150 annual only, plus $3,500 onboarding). Paid accounts hold up to 15 million contacts. The limited-time new-customer offer on Starter is not used.
- **Loading records:** Attio has no batch endpoint, one record per call, 25 writes a second. HubSpot batch-writes 100 records per call, 100 calls per 10 seconds per app on Free and Starter and 190 on Professional and Enterprise;
  250,000 calls a day on Free and Starter and 1,000,000 on Enterprise. For Professional the page gives two different daily figures, so the tool does not use one.
- **Duplicates:** Attio rejects a create with an existing domain or email and a PUT upsert updates the match; HubSpot contacts dedupe on email, but companies created through the API are not deduplicated by domain.
  The tool prints both notes under the table.

```bash
bun run src/cli.ts --seats 4 --records 20000 --billing annual
bun run src/cli.ts --seats 12 --records 300000 --billing monthly
bun run src/cli.ts --seats 3 --records 900 --json
```

Prices change; re-read the page before you rely on a figure. Records for HubSpot means contacts; for Attio, all records.

## Test

```bash
bun test
```

The seat and record counts in `examples/` are made up for illustration. MIT licensed.
