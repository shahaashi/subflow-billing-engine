import { createId } from "../shared/ids.js";
import { addDays, addMonthsUtc } from "../shared/time.js";
import type { AuditLogService } from "../audit/audit-log.js";
import { getPlan } from "../plans/plans.js";
import type { Plan, Subscription } from "../shared/types.js";

export class SubscriptionService {
  private readonly subscriptions = new Map<string, Subscription>();

  constructor(private readonly audit: AuditLogService) {}

  startSubscription(input: {
    accountId: string;
    planCode: Plan["code"];
    startsAt: Date;
    trialDays?: number;
  }): Subscription {
    const periodEnd = addMonthsUtc(input.startsAt, 1);
    const subscription: Subscription = {
      id: createId("sub"),
      accountId: input.accountId,
      planCode: input.planCode,
      status: input.trialDays && input.trialDays > 0 ? "trialing" : "active",
      currentPeriodStart: input.startsAt,
      currentPeriodEnd: periodEnd,
      trialEndsAt: input.trialDays ? addDays(input.startsAt, input.trialDays) : undefined,
      cancelAtPeriodEnd: false
    };
    this.subscriptions.set(subscription.id, subscription);
    this.audit.record({
      accountId: input.accountId,
      type: "subscription.created",
      message: `Started ${input.planCode} subscription`,
      metadata: { subscriptionId: subscription.id, planCode: input.planCode },
      now: input.startsAt
    });
    return subscription;
  }

  getSubscription(subscriptionId: string): Subscription {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) {
      throw new Error(`Subscription ${subscriptionId} not found`);
    }
    return subscription;
  }

  findActiveForAccount(accountId: string): Subscription | undefined {
    return [...this.subscriptions.values()].find(
      (subscription) =>
        subscription.accountId === accountId &&
        ["trialing", "active", "payment_retry", "paused"].includes(subscription.status)
    );
  }

  schedulePlanChange(input: {
    subscriptionId: string;
    planCode: Plan["code"];
    effective: "immediate" | "period_end";
    requestedAt: Date;
  }): Subscription {
    const current = this.getSubscription(input.subscriptionId);
    const next: Subscription =
      input.effective === "period_end"
        ? {
            ...current,
            cancelAtPeriodEnd: true,
            pendingPlanChange: {
              planCode: input.planCode,
              effectiveAt: current.currentPeriodEnd,
              requestedAt: input.requestedAt
            }
          }
        : {
            ...current,
            planCode: input.planCode,
            cancelAtPeriodEnd: false,
            pendingPlanChange: undefined
          };

    this.subscriptions.set(next.id, next);
    this.audit.record({
      accountId: next.accountId,
      type: "subscription.plan_changed",
      message:
        input.effective === "period_end"
          ? `Scheduled ${input.planCode} for period end`
          : `Changed plan to ${input.planCode}`,
      metadata: { subscriptionId: next.id, planCode: input.planCode, effective: input.effective },
      now: input.requestedAt
    });
    return next;
  }

  markPaymentFailed(subscriptionId: string, failedAt: Date): Subscription {
    const current = this.getSubscription(subscriptionId);
    const plan = getPlan(current.planCode);
    const next: Subscription = {
      ...current,
      status: "payment_retry",
      paymentFailedAt: failedAt,
      retryUntil: addDays(failedAt, plan.gracePeriodDays)
    };
    this.subscriptions.set(next.id, next);
    this.audit.record({
      accountId: next.accountId,
      type: "subscription.payment_failed",
      message: "Renewal payment failed",
      metadata: { subscriptionId: next.id, retryUntil: next.retryUntil?.toISOString() },
      now: failedAt
    });
    return next;
  }

  renew(subscriptionId: string, renewedAt: Date): Subscription {
    const current = this.getSubscription(subscriptionId);
    const planCode =
      current.pendingPlanChange && renewedAt >= current.pendingPlanChange.effectiveAt
        ? current.pendingPlanChange.planCode
        : current.planCode;
    const next: Subscription = {
      ...current,
      planCode,
      status: "active",
      currentPeriodStart: renewedAt,
      currentPeriodEnd: addMonthsUtc(renewedAt, 1),
      cancelAtPeriodEnd: false,
      pendingPlanChange: undefined,
      paymentFailedAt: undefined,
      retryUntil: undefined
    };
    this.subscriptions.set(next.id, next);
    return next;
  }
}
