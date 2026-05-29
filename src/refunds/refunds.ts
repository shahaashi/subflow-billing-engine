import { createId } from "../shared/ids.js";
import type { AuditLogService } from "../audit/audit-log.js";
import type { InvoiceService } from "../invoices/invoices.js";
import type { Refund } from "../shared/types.js";

export class RefundService {
  private readonly refunds = new Map<string, Refund>();

  constructor(
    private readonly invoices: InvoiceService,
    private readonly audit: AuditLogService
  ) {}

  refundInvoice(invoiceId: string, at: Date): Refund {
    const invoice = this.invoices.getInvoice(invoiceId);
    if (invoice.status !== "paid") {
      throw new Error("Only paid invoices can be refunded");
    }

    this.invoices.markRefunded(invoiceId, at);
    this.invoices.reverseCreditsFromInvoice(invoiceId, at);

    const refund: Refund = {
      id: createId("refund"),
      accountId: invoice.accountId,
      invoiceId,
      amountCents: invoice.totalCents,
      createdAt: at
    };
    this.refunds.set(refund.id, refund);
    this.audit.record({
      accountId: invoice.accountId,
      type: "refund.created",
      message: "Refunded invoice",
      metadata: { invoiceId, refundId: refund.id, amountCents: refund.amountCents },
      now: at
    });
    return refund;
  }

  listForAccount(accountId: string): Refund[] {
    return [...this.refunds.values()].filter((refund) => refund.accountId === accountId);
  }
}
