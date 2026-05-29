import { describe, expect, it } from "vitest";
import { freshEngine } from "../helpers/engine.js";

describe("billing timezone usage windows", () => {
  it("keeps usage in the previous billing month until the account timezone reaches month end", () => {
    const engine = freshEngine();
    const account = engine.accounts.createAccount({ name: "Pacific Team", timezone: "America/Los_Angeles" });
    engine.subscriptions.startSubscription({
      accountId: account.id,
      planCode: "STARTER",
      startsAt: new Date("2026-01-01T00:00:00.000Z")
    });

    engine.usage.recordApiCalls(account.id, 100, new Date("2026-02-01T07:30:00.000Z"));
    engine.usage.recordApiCalls(account.id, 50, new Date("2026-02-01T07:45:00.000Z"));

    const januaryUsage = engine.usage.getApiUsage(account.id, new Date("2026-01-31T23:50:00-08:00"));
    expect(januaryUsage?.periodKey).toBe("2026-01");
    expect(januaryUsage?.quantity).toBe(150);

    engine.usage.recordApiCalls(account.id, 25, new Date("2026-02-01T08:01:00.000Z"));
    const februaryUsage = engine.usage.getApiUsage(account.id, new Date("2026-02-01T00:01:00-08:00"));
    expect(februaryUsage?.periodKey).toBe("2026-02");
    expect(februaryUsage?.quantity).toBe(25);
  });
});
