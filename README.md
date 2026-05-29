# Subflow Billing Engine

A backend engine for subscription plans, usage limits, invoice generation, billing cycles, account access, and audit-safe entitlement changes.

## What It Covers

- Accounts with billing profiles, statuses, timezones, and access state.
- Plans with prices, usage limits, seat limits, feature entitlements, billing intervals, and grace periods.
- Subscriptions with trials, active periods, scheduled downgrades, failed-payment retry state, cancellations, and renewals.
- Usage tracking with account-timezone monthly reset behavior.
- Billing with invoices, credits, proration, simulated tax, and retry state.
- Refunds that reverse ledger credits safely.
- Audit records for subscription, invoice, refund, and manual adjustment events.

## Scripts

```bash
npm run build
npm test
```

## Example

```ts
import { createBillingEngine } from "./src/index.js";

const engine = createBillingEngine();
const account = engine.accounts.createAccount({
  name: "Acme Ops",
  timezone: "Asia/Calcutta"
});

engine.subscriptions.startSubscription({
  accountId: account.id,
  planCode: "PRO",
  startsAt: new Date("2026-01-01T00:00:00.000Z")
});
```
