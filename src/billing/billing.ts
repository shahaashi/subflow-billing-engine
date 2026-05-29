import { getPlan } from "../plans/plans.js";
import { daysBetween } from "../shared/time.js";
import type { InvoiceService } from "../invoices/invoices.js";
import type { Plan, Subscription } from "../shared/types.js";

export class BillingService {
  constructor(private readonly invoices: InvoiceService) {}

  generateRenewalInvoice(subscription: Subscription, at: Date) {
    const plan = getPlan(subscription.planCode);
    return this.invoices.createInvoice({
      accountId: subscription.accountId,
      subscriptionId: subscription.id,
      periodStart: subscription.currentPeriodStart,
      periodEnd: subscription.currentPeriodEnd,
      lines: [{ description: `${plan.code} monthly subscription`, amountCents: plan.monthlyPriceCents }],
      creditsAppliedCents: this.invoices.creditBalance(subscription.accountId),
      now: at
    });
  }

  generateUpgradeInvoice(input: {
    subscription: Subscription;
    newPlanCode: Plan["code"];
    upgradedAt: Date;
  }) {
    const currentPlan = getPlan(input.subscription.planCode);
    const newPlan = getPlan(input.newPlanCode);
    const totalDays = daysBetween(input.subscription.currentPeriodStart, input.subscription.currentPeriodEnd);
    const remainingDays = daysBetween(input.upgradedAt, input.subscription.currentPeriodEnd);
    const remainingRatio = totalDays === 0 ? 0 : remainingDays / totalDays;
    const creditCents = Math.round(currentPlan.monthlyPriceCents * remainingRatio);
    const chargeCents = Math.round(newPlan.monthlyPriceCents * remainingRatio);

    return this.invoices.createInvoice({
      accountId: input.subscription.accountId,
      subscriptionId: input.subscription.id,
      periodStart: input.upgradedAt,
      periodEnd: input.subscription.currentPeriodEnd,
      lines: [
        { description: `Unused ${currentPlan.code} credit`, amountCents: -creditCents },
        { description: `${newPlan.code} upgrade charge`, amountCents: chargeCents }
      ],
      now: input.upgradedAt
    });
  }
}
