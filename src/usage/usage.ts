import type { AccountService } from "../accounts/accounts.js";
import type { AuditLogService } from "../audit/audit-log.js";
import type { EntitlementService } from "../entitlements/entitlements.js";
import type { SubscriptionService } from "../subscriptions/subscriptions.js";
import { createId } from "../shared/ids.js";
import { billingMonthKey } from "../shared/time.js";
import type { UsageCounter } from "../shared/types.js";

export class UsageService {
  private readonly counters = new Map<string, UsageCounter>();

  constructor(
    private readonly accounts: AccountService,
    private readonly subscriptions: SubscriptionService,
    private readonly entitlements: EntitlementService,
    private readonly audit: AuditLogService
  ) {}

  recordApiCalls(accountId: string, quantity: number, at: Date): UsageCounter {
    const account = this.accounts.getAccount(accountId);
    const subscription = this.subscriptions.findActiveForAccount(accountId);
    if (!subscription) {
      throw new Error("No active subscription");
    }

    const periodKey = billingMonthKey(at, account.timezone);
    const key = `${accountId}:api_calls:${periodKey}`;
    const current =
      this.counters.get(key) ??
      ({
        accountId,
        metric: "api_calls",
        quantity: 0,
        periodKey,
        updatedAt: at
      } satisfies UsageCounter);

    const nextQuantity = current.quantity + quantity;
    const limit = this.entitlements.effectiveUsageLimit(subscription);
    if (nextQuantity > limit) {
      throw new Error(`Usage limit exceeded for ${periodKey}`);
    }

    const next = { ...current, quantity: nextQuantity, updatedAt: at };
    this.counters.set(key, next);
    this.audit.record({
      accountId,
      type: "usage.recorded",
      message: "Recorded API usage",
      metadata: { usageId: createId("usage"), quantity, periodKey },
      now: at
    });
    return next;
  }

  getApiUsage(accountId: string, at: Date): UsageCounter | undefined {
    const account = this.accounts.getAccount(accountId);
    return this.counters.get(`${accountId}:api_calls:${billingMonthKey(at, account.timezone)}`);
  }
}
