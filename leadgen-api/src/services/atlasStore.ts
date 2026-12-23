import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type AtlasRole = "customer" | "admin";
export type PayoutStatus = "pending" | "approved" | "rejected";

export type AtlasUser = {
  id: string;
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  country: string;
  currency: string;
  kycStatus: "pending";
  role: AtlasRole;
  createdAt: string;
};

export type AtlasAccount = {
  id: string;
  userId: string;
  currency: string;
  balanceMinor: number;
  accountReference: string;
  status: "active";
  createdAt: string;
};

export type AtlasLedgerEntry = {
  id: string;
  debitAccountId: string;
  creditAccountId: string;
  amountMinor: number;
  currency: string;
  type: "opening" | "sandbox_deposit" | "sandbox_payout" | "payout_reversal";
  status: "settled" | "pending";
  reference: string;
  createdAt: string;
};

export type AtlasPayout = {
  id: string;
  userId: string;
  accountId: string;
  recipientName: string;
  bankName: string;
  destinationAccountLastFour: string;
  amountMinor: number;
  currency: string;
  status: PayoutStatus;
  reference: string;
  idempotencyKey: string;
  createdAt: string;
  reviewedAt?: string;
};

export type AtlasDatabase = {
  users: AtlasUser[];
  accounts: AtlasAccount[];
  ledger: AtlasLedgerEntry[];
  payouts: AtlasPayout[];
  idempotency: Record<string, string>;
};

const emptyDatabase = (): AtlasDatabase => ({ users: [], accounts: [], ledger: [], payouts: [], idempotency: {} });

export class AtlasStore {
  private data: AtlasDatabase;
  private readonly filePath: string;

  constructor(filePath = path.join(process.cwd(), "data", "atlas-mvp.json")) {
    this.filePath = filePath;
    this.data = this.load();
  }

  private load(): AtlasDatabase {
    try {
      if (fs.existsSync(this.filePath)) {
        return JSON.parse(fs.readFileSync(this.filePath, "utf8")) as AtlasDatabase;
      }
    } catch {
      return emptyDatabase();
    }
    return emptyDatabase();
  }

  private persist(): void {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.tmp`;
    fs.writeFileSync(temporaryPath, JSON.stringify(this.data, null, 2), "utf8");
    fs.renameSync(temporaryPath, this.filePath);
  }

  private mutate<T>(operation: () => T): T {
    const result = operation();
    this.persist();
    return result;
  }

  hashPassword(password: string): { salt: string; hash: string } {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return { salt, hash };
  }

  verifyPassword(password: string, salt: string, expectedHash: string): boolean {
    const actualHash = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, "hex");
    return expected.length === actualHash.length && crypto.timingSafeEqual(expected, actualHash);
  }

  createUser(input: {
    name: string;
    email: string;
    password: string;
    country: string;
    currency: string;
  }): { user: AtlasUser; account: AtlasAccount } {
    return this.mutate(() => {
      const email = input.email.trim().toLowerCase();
      if (this.data.users.some((user) => user.email === email)) {
        throw new Error("EMAIL_EXISTS");
      }

      const password = this.hashPassword(input.password);
      const userId = crypto.randomUUID();
      const accountId = crypto.randomUUID();
      const accountReference = `ATL-${crypto.randomInt(100000, 999999)}-NG`;
      const now = new Date().toISOString();
      const user: AtlasUser = {
        id: userId,
        name: input.name.trim(),
        email,
        passwordSalt: password.salt,
        passwordHash: password.hash,
        country: input.country,
        currency: input.currency,
        kycStatus: "pending",
        role: "customer",
        createdAt: now,
      };
      const account: AtlasAccount = {
        id: accountId,
        userId,
        currency: input.currency,
        balanceMinor: 0,
        accountReference,
        status: "active",
        createdAt: now,
      };
      this.data.users.push(user);
      this.data.accounts.push(account);
      this.data.ledger.push({
        id: crypto.randomUUID(),
        debitAccountId: "atlas-system-clearance",
        creditAccountId: accountId,
        amountMinor: 0,
        currency: input.currency,
        type: "opening",
        status: "settled",
        reference: `OPEN-${accountReference}`,
        createdAt: now,
      });
      return { user, account };
    });
  }

  findUserByEmail(email: string): AtlasUser | undefined {
    return this.data.users.find((user) => user.email === email.trim().toLowerCase());
  }

  findUserById(userId: string): AtlasUser | undefined {
    return this.data.users.find((user) => user.id === userId);
  }

  getAccount(userId: string): AtlasAccount | undefined {
    return this.data.accounts.find((account) => account.userId === userId);
  }

  getLedger(userId: string): AtlasLedgerEntry[] {
    const account = this.getAccount(userId);
    if (!account) return [];
    return this.data.ledger
      .filter((entry) => entry.debitAccountId === account.id || entry.creditAccountId === account.id)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  getPayouts(userId?: string): AtlasPayout[] {
    const payouts = userId
      ? this.data.payouts.filter((payout) => payout.userId === userId)
      : this.data.payouts;
    return [...payouts].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  createSandboxDeposit(input: { userId: string; amountMinor: number; idempotencyKey: string }): { account: AtlasAccount; entry: AtlasLedgerEntry } {
    return this.mutate(() => {
      const account = this.getAccount(input.userId);
      if (!account) throw new Error("ACCOUNT_NOT_FOUND");
      if (input.amountMinor <= 0) throw new Error("INVALID_AMOUNT");

      const existingReference = this.data.idempotency[input.idempotencyKey];
      if (existingReference) {
        const existing = this.data.ledger.find((entry) => entry.reference === existingReference);
        if (existing) return { account, entry: existing };
      }

      const reference = `ATLAS-IN-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
      const now = new Date().toISOString();
      account.balanceMinor += input.amountMinor;
      const entry: AtlasLedgerEntry = {
        id: crypto.randomUUID(),
        debitAccountId: "atlas-sandbox-provider",
        creditAccountId: account.id,
        amountMinor: input.amountMinor,
        currency: account.currency,
        type: "sandbox_deposit",
        status: "settled",
        reference,
        createdAt: now,
      };
      this.data.ledger.push(entry);
      this.data.idempotency[input.idempotencyKey] = reference;
      return { account, entry };
    });
  }

  createPayout(input: {
    userId: string;
    recipientName: string;
    bankName: string;
    destinationAccountLastFour: string;
    amountMinor: number;
    idempotencyKey: string;
  }): AtlasPayout {
    return this.mutate(() => {
      const account = this.getAccount(input.userId);
      if (!account) throw new Error("ACCOUNT_NOT_FOUND");
      if (input.amountMinor <= 0) throw new Error("INVALID_AMOUNT");
      if (!/^\d{4}$/.test(input.destinationAccountLastFour)) throw new Error("INVALID_DESTINATION");

      const existingReference = this.data.idempotency[input.idempotencyKey];
      if (existingReference) {
        const existing = this.data.payouts.find((payout) => payout.reference === existingReference);
        if (existing) return existing;
      }

      if (account.balanceMinor < input.amountMinor) throw new Error("INSUFFICIENT_FUNDS");

      const reference = `ATLAS-OUT-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
      const now = new Date().toISOString();
      account.balanceMinor -= input.amountMinor;
      const payout: AtlasPayout = {
        id: crypto.randomUUID(),
        userId: input.userId,
        accountId: account.id,
        recipientName: input.recipientName,
        bankName: input.bankName,
        destinationAccountLastFour: input.destinationAccountLastFour,
        amountMinor: input.amountMinor,
        currency: account.currency,
        status: "pending",
        reference,
        idempotencyKey: input.idempotencyKey,
        createdAt: now,
      };
      this.data.payouts.push(payout);
      this.data.ledger.push({
        id: crypto.randomUUID(),
        debitAccountId: account.id,
        creditAccountId: "atlas-payout-reserve",
        amountMinor: input.amountMinor,
        currency: account.currency,
        type: "sandbox_payout",
        status: "pending",
        reference,
        createdAt: now,
      });
      this.data.idempotency[input.idempotencyKey] = reference;
      return payout;
    });
  }

  reviewPayout(payoutId: string, status: "approved" | "rejected"): AtlasPayout {
    return this.mutate(() => {
      const payout = this.data.payouts.find((item) => item.id === payoutId);
      if (!payout) throw new Error("PAYOUT_NOT_FOUND");
      if (payout.status !== "pending") throw new Error("PAYOUT_ALREADY_REVIEWED");

      const account = this.data.accounts.find((item) => item.id === payout.accountId);
      if (!account) throw new Error("ACCOUNT_NOT_FOUND");

      payout.status = status;
      payout.reviewedAt = new Date().toISOString();
      const ledgerEntry = this.data.ledger.find((entry) => entry.reference === payout.reference);
      if (ledgerEntry) ledgerEntry.status = status === "approved" ? "settled" : "settled";

      if (status === "rejected") {
        account.balanceMinor += payout.amountMinor;
        this.data.ledger.push({
          id: crypto.randomUUID(),
          debitAccountId: "atlas-payout-reserve",
          creditAccountId: account.id,
          amountMinor: payout.amountMinor,
          currency: payout.currency,
          type: "payout_reversal",
          status: "settled",
          reference: `REV-${payout.reference}`,
          createdAt: new Date().toISOString(),
        });
      }
      return payout;
    });
  }

  summary(): {
    customerCount: number;
    totalBalanceMinor: number;
    pendingPayoutMinor: number;
    ledgerCount: number;
  } {
    const pendingPayoutMinor = this.data.payouts
      .filter((payout) => payout.status === "pending")
      .reduce((total, payout) => total + payout.amountMinor, 0);
    return {
      customerCount: this.data.users.length,
      totalBalanceMinor: this.data.accounts.reduce((total, account) => total + account.balanceMinor, 0),
      pendingPayoutMinor,
      ledgerCount: this.data.ledger.length,
    };
  }
}
