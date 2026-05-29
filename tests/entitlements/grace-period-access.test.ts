import { describe, expect, it } from "vitest";
import { freshEngine } from "../helpers/engine.js";

describe("failed-payment grace period access", () => {
  it("keeps paid entitlements during retry grace and blocks after grace expiry", () => {
    const engine = freshEngine();
    const account = engine.accounts.createAccount({ name: "Retry Corp", timezone: "UTC" });
    const subscription = engine.subscriptions.startSubscription({
      accountId: account.id,
      planCode: "PRO",
      startsAt: new Date("2026-03-01T00:00:00.000Z")
    });

    const retrying = engine.subscriptions.markPaymentFailed(
      subscription.id,
      new Date("2026-03-31T00:00:00.000Z")
    );

    expect(
      engine.entitlements.canAccessFeature(
        retrying,
        "api_access",
        new Date("2026-04-06T23:59:59.000Z")
      )
    ).toBe(true);
    expect(
      engine.entitlements.canAccessFeature(
        retrying,
        "api_access",
        new Date("2026-04-08T00:00:00.000Z")
      )
    ).toBe(false);
  });
});
