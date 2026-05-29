import { z } from "zod";
import { createId } from "../shared/ids.js";
import type { Account } from "../shared/types.js";

const createAccountSchema = z.object({
  name: z.string().min(1),
  timezone: z.string().min(1).default("UTC"),
  billingEmail: z.string().email().optional()
});

export class AccountService {
  private readonly accounts = new Map<string, Account>();

  createAccount(input: z.input<typeof createAccountSchema>): Account {
    const data = createAccountSchema.parse(input);
    const account: Account = {
      id: createId("acct"),
      name: data.name,
      status: "active",
      timezone: data.timezone,
      billingEmail: data.billingEmail,
      createdAt: new Date()
    };
    this.accounts.set(account.id, account);
    return account;
  }

  getAccount(accountId: string): Account {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new Error(`Account ${accountId} not found`);
    }
    return account;
  }

  updateStatus(accountId: string, status: Account["status"]): Account {
    const current = this.getAccount(accountId);
    const account = { ...current, status };
    this.accounts.set(accountId, account);
    return account;
  }
}
