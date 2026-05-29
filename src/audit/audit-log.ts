import { createId } from "../shared/ids.js";
import type { AuditEventType, AuditLog } from "../shared/types.js";

export class AuditLogService {
  private readonly logs: AuditLog[] = [];

  record(input: {
    accountId: string;
    type: AuditEventType;
    message: string;
    metadata?: Record<string, unknown>;
    now?: Date;
  }): AuditLog {
    const log: AuditLog = {
      id: createId("audit"),
      accountId: input.accountId,
      type: input.type,
      message: input.message,
      metadata: input.metadata ?? {},
      createdAt: input.now ?? new Date()
    };
    this.logs.push(log);
    return log;
  }

  listForAccount(accountId: string): AuditLog[] {
    return this.logs.filter((log) => log.accountId === accountId);
  }
}
