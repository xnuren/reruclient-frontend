/**
 * Dashboard metrics (preview data). Real API wiring lands later; the
 * shapes here mirror what the backend will return per view × range.
 */

export type DashboardView = "overview" | "validation" | "warmup" | "spam";
export type RangeKey = "1h" | "24h" | "7d" | "30d" | "lifetime";

export const RANGES: { key: RangeKey; label: string; short: string }[] = [
  { key: "1h", label: "Last 1 hour", short: "1H" },
  { key: "24h", label: "Last 24 hours", short: "1D" },
  { key: "7d", label: "Last 7 days", short: "7D" },
  { key: "30d", label: "Last 30 days", short: "30D" },
  { key: "lifetime", label: "Lifetime", short: "ALL" },
];

/** Same point count on every range so the chart path can morph in place. */
export const RANGE_POINTS: Record<RangeKey, number> = {
  "1h": 24,
  "24h": 24,
  "7d": 24,
  "30d": 24,
  lifetime: 24,
};

/** Price per validated email, shown under Total Charged. */
export const VALIDATION_CHARGE_PER_EMAIL = 0.004;
export const SPAM_CHARGE_PER_TEST = 0.05;
export const WARMUP_CHARGE_PER_EMAIL = 0.001;

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic chart series: `hump` rises mid-period then settles
 * (volume shapes), `trend` climbs steadily, `flat` wobbles around base.
 */
export function makeSeries(
  seedKey: string,
  points: number,
  base: number,
  shape: "hump" | "trend" | "flat",
  volatility = 0.22,
): number[] {
  const rnd = mulberry32(hashSeed(seedKey));
  return Array.from({ length: points }, (_, i) => {
    const t = points === 1 ? 1 : i / (points - 1);
    const wave =
      shape === "hump"
        ? 1 + 0.55 * Math.sin(Math.PI * t) ** 1.5
        : shape === "trend"
          ? 0.72 + 0.55 * t
          : 1;
    const jitter = 1 + (rnd() - 0.5) * 2 * volatility;
    return Math.max(base * 0.08, base * wave * jitter);
  });
}

const LABEL_LOCALE = "en-US";

/** X-axis labels (oldest → newest) formatted for the range. */
export function seriesLabels(
  range: RangeKey,
  points: number,
  nowMs: number,
): string[] {
  const now = new Date(nowMs);
  const fmtTime = (d: Date) =>
    d.toLocaleTimeString(LABEL_LOCALE, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  const fmtHour = (d: Date) =>
    d.toLocaleTimeString(LABEL_LOCALE, { hour: "2-digit", hour12: false });
  const fmtDay = (d: Date) =>
    d.toLocaleDateString(LABEL_LOCALE, { month: "short", day: "numeric" });
  const fmtMonth = (d: Date) =>
    d.toLocaleDateString(LABEL_LOCALE, { month: "short", year: "2-digit" });

  return Array.from({ length: points }, (_, i) => {
    const d = new Date(now);
    const fromEnd = points - 1 - i;
    switch (range) {
      case "1h":
        d.setMinutes(d.getMinutes() - fromEnd * 2.5);
        return fmtTime(d);
      case "24h":
        d.setHours(d.getHours() - fromEnd);
        return fmtHour(d);
      case "7d":
        d.setDate(d.getDate() - fromEnd * 0.25);
        return fmtDay(d);
      case "30d":
        d.setDate(d.getDate() - fromEnd);
        return fmtDay(d);
      case "lifetime":
        d.setMonth(d.getMonth() - fromEnd);
        return fmtMonth(d);
    }
  });
}

export function chartPoints(
  seedKey: string,
  range: RangeKey,
  base: number,
  shape: "hump" | "trend" | "flat",
  volatility?: number,
  nowMs = 0,
): { label: string; value: number }[] {
  const points = RANGE_POINTS[range];
  const values = makeSeries(seedKey, points, base, shape, volatility);
  const labels =
    nowMs > 0
      ? seriesLabels(range, points, nowMs)
      : values.map((_, i) => String(i + 1));
  return values.map((value, i) => ({ label: labels[i], value }));
}

// ---------------- Email validation ----------------

export type ValidationStats = {
  total: number;
  valid: number;
  invalid: number;
  disposable: number;
  charged: number;
  delta: number;
};

const VALIDATION_TABLE: Record<
  RangeKey,
  Omit<ValidationStats, "charged">
> = {
  "1h": { total: 1284, valid: 1102, invalid: 141, disposable: 41, delta: 4.7 },
  "24h": { total: 18430, valid: 15902, invalid: 1987, disposable: 541, delta: 8.2 },
  "7d": { total: 112806, valid: 97410, invalid: 11860, disposable: 3536, delta: 12.4 },
  "30d": { total: 486215, valid: 419802, invalid: 50711, disposable: 15702, delta: 9.8 },
  lifetime: { total: 1248930, valid: 1078420, invalid: 131208, disposable: 39302, delta: 18.6 },
};

export function validationStats(range: RangeKey): ValidationStats {
  const row = VALIDATION_TABLE[range];
  return { ...row, charged: row.total * VALIDATION_CHARGE_PER_EMAIL };
}

export type ValidationRow = {
  email: string;
  source: string;
  result: "Valid" | "Invalid" | "Disposable";
  time: string;
};

export const RECENT_VALIDATIONS: ValidationRow[] = [
  { email: "anna.meier@outlook.com", source: "API", result: "Valid", time: "2m ago" },
  { email: "test@mailinator.com", source: "API", result: "Disposable", time: "9m ago" },
  { email: "bob+promos@gmail.com", source: "CSV import", result: "Valid", time: "24m ago" },
  { email: "x@nonexistent-domain.io", source: "API", result: "Invalid", time: "41m ago" },
  { email: "team@startup.co", source: "Playground", result: "Valid", time: "1h ago" },
  { email: "fake@tempmail.dev", source: "API", result: "Disposable", time: "2h ago" },
];

// ---------------- Spam tests ----------------

export type SpamStats = {
  ran: number;
  seedsPerTest: number;
  totalSeeds: number;
  inbox: number;
  spam: number;
  promo: number;
  inboxRatio: number;
  pending: number;
  charged: number;
  delta: number;
};

const SPAM_TABLE: Record<
  RangeKey,
  { ran: number; inboxPct: number; spamPct: number; pending: number; delta: number }
> = {
  "1h": { ran: 12, inboxPct: 86.2, spamPct: 9.1, pending: 1, delta: 1.8 },
  "24h": { ran: 148, inboxPct: 87.4, spamPct: 8.3, pending: 3, delta: 2.4 },
  "7d": { ran: 912, inboxPct: 88.1, spamPct: 7.6, pending: 5, delta: 4.1 },
  "30d": { ran: 3864, inboxPct: 87.9, spamPct: 8.1, pending: 8, delta: 3.3 },
  lifetime: { ran: 15208, inboxPct: 87.2, spamPct: 8.4, pending: 8, delta: 6.9 },
};

export function spamStats(range: RangeKey): SpamStats {
  const row = SPAM_TABLE[range];
  const seedsPerTest = 25;
  const totalSeeds = row.ran * seedsPerTest;
  const inbox = Math.round((totalSeeds * row.inboxPct) / 100);
  const spam = Math.round((totalSeeds * row.spamPct) / 100);
  return {
    ran: row.ran,
    seedsPerTest,
    totalSeeds,
    inbox,
    spam,
    promo: totalSeeds - inbox - spam,
    inboxRatio: totalSeeds ? (inbox / totalSeeds) * 100 : 0,
    pending: row.pending,
    charged: row.ran * SPAM_CHARGE_PER_TEST,
    delta: row.delta,
  };
}

export type SpamRunRow = {
  name: string;
  seeds: number;
  inboxPct: number;
  status: "Completed" | "Pending";
  time: string;
};

export const RECENT_SPAM_RUNS: SpamRunRow[] = [
  { name: "Spring launch — Gmail seeds", seeds: 250, inboxPct: 91, status: "Completed", time: "12m ago" },
  { name: "Black Friday warmup check", seeds: 250, inboxPct: 84, status: "Completed", time: "2h ago" },
  { name: "Outreach sequence A", seeds: 250, inboxPct: 0, status: "Pending", time: "Queued" },
  { name: "Product update blast", seeds: 250, inboxPct: 88, status: "Completed", time: "Yesterday" },
  { name: "Reactivation campaign", seeds: 250, inboxPct: 79, status: "Completed", time: "2d ago" },
];

// ---------------- Mailbox warmup ----------------

export type Mailbox = {
  id: string;
  email: string;
  provider: string;
  health: string;
  sent30d: number;
  split: { inbox: number; promo: number; spam: number };
  delta: number;
};

export const MAILBOXES: Mailbox[] = [
  {
    id: "hello",
    email: "hello@reru.io",
    provider: "Google Workspace",
    health: "Warming · Day 14",
    sent30d: 28400,
    split: { inbox: 78, promo: 15, spam: 7 },
    delta: 12.6,
  },
  {
    id: "sales",
    email: "sales@company.com",
    provider: "Microsoft 365",
    health: "Warming · Day 9",
    sent30d: 17350,
    split: { inbox: 71, promo: 19, spam: 10 },
    delta: 6.3,
  },
  {
    id: "support",
    email: "support@company.com",
    provider: "Google Workspace",
    health: "Warming · Day 21",
    sent30d: 33980,
    split: { inbox: 84, promo: 11, spam: 5 },
    delta: 9.4,
  },
];

const WARMUP_RANGE_FACTOR: Record<RangeKey, number> = {
  "1h": 0.004,
  "24h": 0.058,
  "7d": 0.24,
  "30d": 1,
  lifetime: 11.4,
};

export type WarmupStats = {
  sent: number;
  inbox: number;
  promo: number;
  spam: number;
  charged: number;
  delta: number;
};

export type OverviewStats = {
  validated: number;
  sent: number;
  spamRan: number;
  charged: number;
  delta: number;
};

export function overviewStats(range: RangeKey): OverviewStats {
  const validation = validationStats(range);
  const spam = spamStats(range);
  const sent = MAILBOXES.reduce(
    (sum, mailbox) => sum + warmupStats(mailbox, range).sent,
    0,
  );
  const warmupCharged = MAILBOXES.reduce(
    (sum, mailbox) => sum + warmupStats(mailbox, range).charged,
    0,
  );
  return {
    validated: validation.total,
    sent,
    spamRan: spam.ran,
    charged: validation.charged + spam.charged + warmupCharged,
    delta: validation.delta,
  };
}

export function warmupStats(mailbox: Mailbox, range: RangeKey): WarmupStats {
  const sent = Math.round(mailbox.sent30d * WARMUP_RANGE_FACTOR[range]);
  return {
    sent,
    inbox: Math.round((sent * mailbox.split.inbox) / 100),
    promo: Math.round((sent * mailbox.split.promo) / 100),
    spam: Math.round((sent * mailbox.split.spam) / 100),
    charged: sent * WARMUP_CHARGE_PER_EMAIL,
    delta: mailbox.delta,
  };
}

export type WarmupActivity = {
  kind: "sent" | "inbox" | "promo" | "spam" | "reply" | "opened";
  text: string;
  detail: string;
  placement: "Sent" | "Inbox" | "Promotions" | "Spam" | "Reply";
  time: string;
};

export const LATEST_ACTIVITIES: WarmupActivity[] = [
  { kind: "sent", text: "Sent warmup email", detail: "to maria.r@outlook.com", placement: "Sent", time: "2m ago" },
  { kind: "inbox", text: "Moved to Inbox", detail: "maria.r@outlook.com opened the email", placement: "Inbox", time: "6m ago" },
  { kind: "reply", text: "Reply received", detail: "“Sounds good, thanks!” — james@company.com", placement: "Reply", time: "14m ago" },
  { kind: "promo", text: "Landed in Promotions", detail: "to deals.weekly@gmail.com", placement: "Promotions", time: "31m ago" },
  { kind: "sent", text: "Sent warmup email", detail: "to alex.k@proton.me", placement: "Sent", time: "48m ago" },
  { kind: "spam", text: "Moved to Spam", detail: "to promo.blast@mail.com — flagged by filter", placement: "Spam", time: "1h ago" },
  { kind: "opened", text: "Opened from Inbox", detail: "sara@startup.co opened twice", placement: "Inbox", time: "2h ago" },
];

// ---------------- Formatting ----------------

export const formatInt = (n: number) => Math.round(n).toLocaleString("en-US");

export const formatMoney = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatPercent = (n: number, digits = 1) => `${n.toFixed(digits)}%`;
