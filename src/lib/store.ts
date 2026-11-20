/**
 * Server-side JSON file store — the app's persistent data layer.
 *
 * The platform has no database; identity lives in a signed cookie and learning
 * progress lives in the student's browser. This store persists on the SERVER
 * the data we actually collect from users:
 *
 *  - Registered accounts (captured at login/signup from the session route)
 *  - Subscription entitlements granted through voucher redemption
 *  - Voucher usage counters (previously in-memory, lost on every restart)
 *  - Admin-set subscription prices (overrides on top of the bundled defaults)
 *
 * Data lives in `.data/store.json` (gitignored). Writes are serialized through
 * a promise queue so concurrent route handlers never clobber each other.
 */
import { promises as fs } from 'fs';
import path from 'path';

export interface StoredUser {
  email: string;
  name: string;
  role: 'student' | 'admin';
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
  createdAt: string;
  lastLoginAt: string;
}

export interface VoucherUsage {
  usedCount: number;
  maxUses: number;
  plan: 'term' | 'unit';
  lastUsedAt: string | null;
}

export interface GradePricingOverride {
  perUnitPrice?: number;
  termPrice?: number;
  /** Practical-track item prices keyed by item id (e.g. python, javascript). */
  itemPrices?: Record<string, number>;
}

export interface AdminStore {
  users: StoredUser[];
  voucherUsage: Record<string, VoucherUsage>;
  pricing: Record<string, GradePricingOverride>;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

const EMPTY_STORE: AdminStore = { users: [], voucherUsage: {}, pricing: {} };

let cache: AdminStore | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function readFromDisk(): Promise<AdminStore> {
  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminStore>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      voucherUsage: parsed.voucherUsage && typeof parsed.voucherUsage === 'object' ? parsed.voucherUsage : {},
      pricing: parsed.pricing && typeof parsed.pricing === 'object' ? parsed.pricing : {},
    };
  } catch {
    // Missing or corrupt file — start from an empty store (data file is recoverable only from backups).
    return { ...EMPTY_STORE, users: [], voucherUsage: {}, pricing: {} };
  }
}

export async function loadStore(): Promise<AdminStore> {
  if (cache) return cache;
  cache = await readFromDisk();
  return cache;
}

async function mutate<T>(fn: (store: AdminStore) => T | Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const store = await loadStore();
    const result = await fn(store);
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
    } catch (e) {
      // Never let a disk failure crash a route; the in-memory cache stays authoritative.
      console.error('store: failed to persist', e);
    }
    return result;
  };
  const next = writeQueue.then(run, run);
  writeQueue = next.then(() => undefined, () => undefined);
  return next;
}

/* ------------------------------- Users ------------------------------- */

export interface UserUpsertInput {
  email: string;
  name?: string;
  role: 'student' | 'admin';
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
}

/** Register or refresh a user on every successful login/signup. */
export async function upsertUser(input: UserUpsertInput): Promise<StoredUser> {
  const email = input.email.trim().toLowerCase();
  const now = new Date().toISOString();
  return mutate(store => {
    const existing = store.users.find(u => u.email === email);
    if (existing) {
      if (input.name && input.name.trim()) existing.name = input.name.trim();
      existing.role = input.role;
      if (input.gradeId) existing.gradeId = input.gradeId;
      if (input.studentPhone) existing.studentPhone = input.studentPhone;
      if (input.parentPhone) existing.parentPhone = input.parentPhone;
      existing.lastLoginAt = now;
      return existing;
    }
    const created: StoredUser = {
      email,
      name: input.name?.trim() || (input.role === 'admin' ? 'مشرف المنصة' : 'طالب'),
      role: input.role,
      gradeId: input.gradeId,
      studentPhone: input.studentPhone,
      parentPhone: input.parentPhone,
      subscriptionType: 'none',
      subscribedUnitIds: [],
      createdAt: now,
      lastLoginAt: now,
    };
    store.users.push(created);
    return created;
  });
}

/** Persist a subscription entitlement granted through voucher redemption. */
export async function updateUserSubscription(
  email: string,
  subscriptionType: 'none' | 'unit' | 'term',
  subscribedUnitIds: string[]
): Promise<void> {
  const key = email.trim().toLowerCase();
  await mutate(store => {
    const user = store.users.find(u => u.email === key);
    if (user) {
      user.subscriptionType = subscriptionType;
      user.subscribedUnitIds = subscribedUnitIds;
    }
  });
}

/* ------------------------------ Vouchers ----------------------------- */

export async function getVoucherUsage(code: string): Promise<VoucherUsage | null> {
  const store = await loadStore();
  return store.voucherUsage[code] || null;
}

export async function recordVoucherUse(code: string, plan: 'term' | 'unit', maxUses: number): Promise<number> {
  return mutate(store => {
    const existing = store.voucherUsage[code];
    const usedCount = (existing?.usedCount || 0) + 1;
    store.voucherUsage[code] = {
      usedCount,
      maxUses,
      plan,
      lastUsedAt: new Date().toISOString(),
    };
    return usedCount;
  });
}

/* ------------------------------- Pricing ----------------------------- */

export async function getPricingOverrides(): Promise<Record<string, GradePricingOverride>> {
  const store = await loadStore();
  return store.pricing;
}

export async function setPricingOverrides(
  pricing: Record<string, GradePricingOverride>
): Promise<Record<string, GradePricingOverride>> {
  return mutate(store => {
    store.pricing = pricing;
    return store.pricing;
  });
}
