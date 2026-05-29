export type AccountStatus = "active" | "suspended" | "closed";
export type BillingInterval = "monthly";
export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "payment_retry"
  | "paused"
  | "cancelled"
  | "expired";

export type InvoiceStatus = "draft" | "open" | "paid" | "refunded" | "void";
export type LedgerEntryType = "credit" | "debit" | "refund_reversal";
export type AuditEventType =
  | "subscription.created"
  | "subscription.plan_changed"
  | "subscription.payment_failed"
  | "invoice.created"
  | "invoice.paid"
  | "refund.created"
  | "usage.recorded"
  | "manual.adjustment";

export interface Account {
  id: string;
  name: string;
  status: AccountStatus;
  timezone: string;
  billingEmail?: string;
  createdAt: Date;
}

export interface Plan {
  code: "FREE" | "STARTER" | "PRO" | "BUSINESS";
  monthlyPriceCents: number;
  monthlyUsageLimit: number;
  seatLimit: number;
  features: string[];
  billingInterval: BillingInterval;
  gracePeriodDays: number;
}

export interface PendingPlanChange {
  planCode: Plan["code"];
  effectiveAt: Date;
  requestedAt: Date;
}

export interface Subscription {
  id: string;
  accountId: string;
  planCode: Plan["code"];
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  trialEndsAt?: Date;
  cancelAtPeriodEnd: boolean;
  pendingPlanChange?: PendingPlanChange;
  paymentFailedAt?: Date;
  retryUntil?: Date;
}

export interface UsageCounter {
  accountId: string;
  metric: "api_calls" | "storage_mb" | "team_seats";
  quantity: number;
  periodKey: string;
  updatedAt: Date;
}

export interface InvoiceLine {
  description: string;
  amountCents: number;
}

export interface Invoice {
  id: string;
  accountId: string;
  subscriptionId: string;
  status: InvoiceStatus;
  periodStart: Date;
  periodEnd: Date;
  lines: InvoiceLine[];
  subtotalCents: number;
  taxCents: number;
  creditsAppliedCents: number;
  totalCents: number;
  paidAt?: Date;
  refundedAt?: Date;
}

export interface LedgerEntry {
  id: string;
  accountId: string;
  invoiceId?: string;
  type: LedgerEntryType;
  amountCents: number;
  createdAt: Date;
  description: string;
}

export interface Refund {
  id: string;
  accountId: string;
  invoiceId: string;
  amountCents: number;
  createdAt: Date;
}

export interface AuditLog {
  id: string;
  accountId: string;
  type: AuditEventType;
  message: string;
  createdAt: Date;
  metadata: Record<string, unknown>;
}
