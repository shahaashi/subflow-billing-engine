import { getPlan } from "../plans/plans.js";
import type { Subscription } from "../shared/types.js";

export class EntitlementService {
  canAccessFeature(subscription: Subscription | undefined, feature: string, at: Date): boolean {
    if (!subscription) {
      return false;
    }

    if (subscription.status === "cancelled" || subscription.status === "expired") {
      return false;
    }

    if (subscription.status === "payment_retry" && subscription.retryUntil && at > subscription.retryUntil) {
      return false;
    }

    const activePlan = getPlan(subscription.planCode);
    return activePlan.features.includes(feature);
  }

  effectiveUsageLimit(subscription: Subscription): number {
    return getPlan(subscription.planCode).monthlyUsageLimit;
  }
}
