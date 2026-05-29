import { describe, expect, it } from "vitest";
import { freshEngine } from "../helpers/engine.js";

describe("upgrade proration", () => {
  it("credits the currently active plan when upgrading before a scheduled downgrade takes effect", () => {
    const engine = freshEngine();
    const account = engine.accounts.createAccount({ name: "Proration Ltd", timezone: "UTC" });
    const subscription = engine.subscriptions.startSubscription({
      accountId: account.id,
      planCode: "PRO",
      startsAt: new Date("2026-01-01T00:00:00.000Z")
    });

    const scheduled = engine.subscriptions.schedulePlanChange({
      subscriptionId: subscription.id,
      planCode: "STARTER",
      effective: "period_end",
      requestedAt: new Date("2026-01-05T00:00:00.000Z")
    });

    const invoice = engine.billing.generateUpgradeInvoice({
      subscription: scheduled,
      newPlanCode: "BUSINESS",
      upgradedAt: new Date("2026-01-16T12:00:00.000Z")
    });

    expect(invoice.lines[0]).toMatchObject({
      description: "Unused PRO credit",
      amountCents: -4_950
    });
    expect(invoice.lines[1]).toMatchObject({
      description: "BUSINESS upgrade charge",
      amountCents: 12_450
    });
  });
});
