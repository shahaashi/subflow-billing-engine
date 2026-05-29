import { createId } from "../shared/ids.js";
import type { AuditLogService } from "../audit/audit-log.js";
import type { Invoice, InvoiceLine, LedgerEntry } from "../shared/types.js";

export class InvoiceService {
  private readonly invoices = new Map<string, Invoice>();
  private readonly ledger: LedgerEntry[] = [];

  constructor(private readonly audit: AuditLogService) {}

  createInvoice(input: {
    accountId: string;
    subscriptionId: string;
    periodStart: Date;
    periodEnd: Date;
    lines: InvoiceLine[];
    creditsAppliedCents?: number;
    taxRate?: number;
    now?: Date;
  }): Invoice {
    const subtotalCents = input.lines.reduce((sum, line) => sum + line.amountCents, 0);
    const creditsAppliedCents = Math.min(input.creditsAppliedCents ?? 0, Math.max(0, subtotalCents));
    const taxableCents = Math.max(0, subtotalCents - creditsAppliedCents);
    const taxCents = Math.round(taxableCents * (input.taxRate ?? 0.08));
    const invoice: Invoice = {
      id: createId("inv"),
      accountId: input.accountId,
      subscriptionId: input.subscriptionId,
      status: "open",
      periodStart: input.periodStart,
      periodEnd: input.periodEnd,
      lines: input.lines,
      subtotalCents,
      taxCents,
      creditsAppliedCents,
      totalCents: taxableCents + taxCents
    };
    this.invoices.set(invoice.id, invoice);
    this.audit.record({
      accountId: input.accountId,
      type: "invoice.created",
      message: "Created invoice",
      metadata: { invoiceId: invoice.id, totalCents: invoice.totalCents },
      now: input.now ?? new Date()
    });
    return invoice;
  }

  getInvoice(invoiceId: string): Invoice {
    const invoice = this.invoices.get(invoiceId);
    if (!invoice) {
      throw new Error(`Invoice ${invoiceId} not found`);
    }
    return invoice;
  }

  markPaid(invoiceId: string, paidAt: Date): Invoice {
    const current = this.getInvoice(invoiceId);
    const next = { ...current, status: "paid" as const, paidAt };
    this.invoices.set(invoiceId, next);
    this.audit.record({
      accountId: next.accountId,
      type: "invoice.paid",
      message: "Invoice paid",
      metadata: { invoiceId },
      now: paidAt
    });
    return next;
  }

  addCredit(input: {
    accountId: string;
    invoiceId?: string;
    amountCents: number;
    description: string;
    createdAt: Date;
  }): LedgerEntry {
    const entry: LedgerEntry = {
      id: createId("ledger"),
      accountId: input.accountId,
      invoiceId: input.invoiceId,
      type: "credit",
      amountCents: input.amountCents,
      createdAt: input.createdAt,
      description: input.description
    };
    this.ledger.push(entry);
    return entry;
  }

  addDebit(input: {
    accountId: string;
    invoiceId?: string;
    amountCents: number;
    description: string;
    createdAt: Date;
  }): LedgerEntry {
    const entry: LedgerEntry = {
      id: createId("ledger"),
      accountId: input.accountId,
      invoiceId: input.invoiceId,
      type: "debit",
      amountCents: input.amountCents,
      createdAt: input.createdAt,
      description: input.description
    };
    this.ledger.push(entry);
    return entry;
  }

  reverseCreditsFromInvoice(invoiceId: string, at: Date): LedgerEntry[] {
    const sourceCredits = this.ledger.filter(
      (entry) => entry.invoiceId === invoiceId && entry.type === "credit"
    );

    return sourceCredits.map((credit) => {
      const reversal: LedgerEntry = {
        id: createId("ledger"),
        accountId: credit.accountId,
        invoiceId,
        type: "refund_reversal",
        amountCents: credit.amountCents,
        createdAt: at,
        description: `Reversal for refunded credit ${credit.id}`
      };
      this.ledger.push(reversal);
      return reversal;
    });
  }

  creditBalance(accountId: string): number {
    return this.ledger
      .filter((entry) => entry.accountId === accountId)
      .reduce((sum, entry) => {
        if (entry.type === "credit") {
          return sum + entry.amountCents;
        }
        return sum - entry.amountCents;
      }, 0);
  }

  listLedger(accountId: string): LedgerEntry[] {
    return this.ledger.filter((entry) => entry.accountId === accountId);
  }

  markRefunded(invoiceId: string, refundedAt: Date): Invoice {
    const current = this.getInvoice(invoiceId);
    const next = { ...current, status: "refunded" as const, refundedAt };
    this.invoices.set(invoiceId, next);
    return next;
  }
}
