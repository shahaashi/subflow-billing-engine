import { describe, expect, it } from "vitest";
import { freshEngine } from "../helpers/engine.js";

describe("scheduled downgrades", () => {
  it("keeps current paid entitlements until the period-end downgrade becomes effective", () => {
    const engine = freshEngine();
    const account = engine.accounts.createAccount({ name: "Ops", timezone: "UTC" });
    const subscription = engine.subscriptions.startSubscription({
      accountId: account.id,
      planCode: "PRO",
      startsAt: new Date("2026-01-01T00:00:00.000Z")
    });

    const scheduled = engine.subscriptions.schedulePlanChange({
      subscriptionId: subscription.id,
      planCode: "STARTER",
      effective: "period_end",
      requestedAt: new Date("2026-01-10T00:00:00.000Z")
    });

    expect(
      engine.entitlements.canAccessFeature(
        scheduled,
        "advanced_reports",
        new Date("2026-01-20T00:00:00.000Z")
      )
    ).toBe(true);
    expect(engine.entitlements.effectiveUsageLimit(scheduled)).toBe(150_000);

    const renewed = engine.subscriptions.renew(subscription.id, new Date("2026-02-01T00:00:00.000Z"));
    expect(renewed.planCode).toBe("STARTER");
    expect(
      engine.entitlements.canAccessFeature(
        renewed,
        "advanced_reports",
        new Date("2026-02-01T00:00:01.000Z")
      )
    ).toBe(false);
  });
});
