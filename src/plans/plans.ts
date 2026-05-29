import type { Plan } from "../shared/types.js";

export const plans: Record<Plan["code"], Plan> = {
  FREE: {
    code: "FREE",
    monthlyPriceCents: 0,
    monthlyUsageLimit: 1_000,
    seatLimit: 1,
    features: ["core"],
    billingInterval: "monthly",
    gracePeriodDays: 0
  },
  STARTER: {
    code: "STARTER",
    monthlyPriceCents: 2_900,
    monthlyUsageLimit: 25_000,
    seatLimit: 3,
    features: ["core", "exports"],
    billingInterval: "monthly",
    gracePeriodDays: 3
  },
  PRO: {
    code: "PRO",
    monthlyPriceCents: 9_900,
    monthlyUsageLimit: 150_000,
    seatLimit: 15,
    features: ["core", "exports", "advanced_reports", "api_access"],
    billingInterval: "monthly",
    gracePeriodDays: 7
  },
  BUSINESS: {
    code: "BUSINESS",
    monthlyPriceCents: 24_900,
    monthlyUsageLimit: 1_000_000,
    seatLimit: 75,
    features: ["core", "exports", "advanced_reports", "api_access", "sso", "priority_support"],
    billingInterval: "monthly",
    gracePeriodDays: 14
  }
};

export function getPlan(code: Plan["code"]): Plan {
  return plans[code];
}
