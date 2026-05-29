import { describe, expect, it } from "vitest";
import { freshEngine } from "../helpers/engine.js";

describe("refund credit ledger", () => {
  it("reverses credits created from a refunded invoice so future invoices cannot reuse them", () => {
    const engine = freshEngine();
    const account = engine.accounts.createAccount({ name: "Ledger Co", timezone: "UTC" });
    const subscription = engine.subscriptions.startSubscription({
      accountId: account.id,
      planCode: "PRO",
      startsAt: new Date("2026-01-01T00:00:00.000Z")
    });
    const invoice = engine.invoices.createInvoice({
      accountId: account.id,
      subscriptionId: subscription.id,
      periodStart: subscription.currentPeriodStart,
      periodEnd: subscription.currentPeriodEnd,
      lines: [{ description: "Manual adjustment", amountCents: 10_000 }],
      taxRate: 0,
      now: new Date("2026-01-02T00:00:00.000Z")
    });
    engine.invoices.markPaid(invoice.id, new Date("2026-01-02T00:05:00.000Z"));
    engine.invoices.addCredit({
      accountId: account.id,
      invoiceId: invoice.id,
      amountCents: 2_000,
      description: "Service credit from paid invoice",
      createdAt: new Date("2026-01-03T00:00:00.000Z")
    });

    expect(engine.invoices.creditBalance(account.id)).toBe(2_000);

    engine.refunds.refundInvoice(invoice.id, new Date("2026-01-04T00:00:00.000Z"));

    expect(engine.invoices.creditBalance(account.id)).toBe(0);
    expect(engine.invoices.listLedger(account.id).map((entry) => entry.type)).toEqual([
      "credit",
      "refund_reversal"
    ]);
  });
});
