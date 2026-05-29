import { AccountService } from "./accounts/accounts.js";
import { AuditLogService } from "./audit/audit-log.js";
import { BillingService } from "./billing/billing.js";
import { EntitlementService } from "./entitlements/entitlements.js";
import { InvoiceService } from "./invoices/invoices.js";
import { RefundService } from "./refunds/refunds.js";
import { SubscriptionService } from "./subscriptions/subscriptions.js";
import { UsageService } from "./usage/usage.js";

export function createBillingEngine() {
  const audit = new AuditLogService();
  const accounts = new AccountService();
  const subscriptions = new SubscriptionService(audit);
  const entitlements = new EntitlementService();
  const invoices = new InvoiceService(audit);
  const billing = new BillingService(invoices);
  const usage = new UsageService(accounts, subscriptions, entitlements, audit);
  const refunds = new RefundService(invoices, audit);

  return {
    accounts,
    audit,
    billing,
    entitlements,
    invoices,
    refunds,
    subscriptions,
    usage
  };
}

export * from "./shared/types.js";
