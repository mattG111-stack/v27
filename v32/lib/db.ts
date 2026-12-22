import { apexSources, type Referral } from "@/lib/referral";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

/**
 * Storage for analytics events + leads, using Node's built-in SQLite
 * (zero native deps; Node >= 22 required — see package.json engines).
 *
 * The DB lives at ./data/trademycar.db. That's perfect for a VPS /
 * Docker / long-running host. If you deploy to a serverless platform
 * (e.g. Vercel), the filesystem is ephemeral — swap this module for
 * Postgres/Turso; the rest of the app only talks to the functions
 * exported here.
 */

// Where all data lives (SQLite file + uploaded photos). This MUST match
// the Railway Volume mount path so data survives restarts and deploys.
// On Railway the volume is mounted at /app/data; DATA_DIR env can override
// it anywhere else. Falls back to a local ./data folder in development.
const DATA_DIR =
  process.env.DATA_DIR ||
  (fs.existsSync("/app/data")
    ? "/app/data"
    : path.join(process.cwd(), "data"));

let db: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const dbPath = path.join(DATA_DIR, "trademycar.db");
  // One-time startup line so the logs prove exactly where data is written.
  console.log(`[db] using database at ${dbPath}`);
  db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      event TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_events_event ON events(event);
    CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      session_id TEXT,
      plate TEXT,
      name TEXT,
      phone TEXT,
      email TEXT,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      pass_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      is_owner INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL
    );
  `);
  // Older records keep NULL. The browser can only supply evidence going forward.
  for (const table of ["leads", "messages"]) {
    const fields = db.prepare(`PRAGMA table_info(${table})`).all();
    for (const field of ["referral", "referred_at"]) {
      if (!fields.some(col => col.name === field)) {
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${field} TEXT`);
      }
    }
  }
  // Deal-tracking columns (added later; safe to re-run).
  for (const col of [
    "status TEXT NOT NULL DEFAULT 'new'",
    "paid_amount REAL",
    "sold_amount REAL",
    "sold_to TEXT",
    "bought_at TEXT",
    "assigned_to TEXT",
  ]) {
    try {
      db.exec(`ALTER TABLE leads ADD COLUMN ${col}`);
    } catch {
      /* column already exists */
    }
  }
  for (const [table, col] of [
    ["users", "role TEXT NOT NULL DEFAULT 'buyer'"],
    ["sessions", "role TEXT NOT NULL DEFAULT 'buyer'"],
  ] as const) {
    try {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${col}`);
    } catch {
      /* column already exists */
    }
  }
  return db;
}

export type LeadStatus = "new" | "bought" | "lost";
export type UserRole = "admin" | "buyer";

/** Funnel stages, in order. Keep in sync with client tracking. */
export const FUNNEL_STAGES = [
  { event: "visit", label: "Visited the site" },
  { event: "flow_started", label: "Entered a plate" },
  { event: "vehicle_confirmed", label: "Confirmed their car" },
  { event: "contact_completed", label: "Left contact details" },
  { event: "offer_step_completed", label: "Passed the trade-in step" },
  { event: "submitted", label: "Submitted (lead!)" },
] as const;

const VALID_EVENTS = new Set(FUNNEL_STAGES.map((s) => s.event));

export function recordEvent(sessionId: string, event: string) {
  if (!VALID_EVENTS.has(event as (typeof FUNNEL_STAGES)[number]["event"]))
    return;
  getDb()
    .prepare("INSERT INTO events (session_id, event) VALUES (?, ?)")
    .run(sessionId, event);
}

export function hasSavedOffer(id: string, sessionId: string): boolean {
  return !!getDb().prepare("SELECT 1 FROM leads WHERE id = ? AND session_id = ?").get(id, sessionId);
}

export function saveLead(lead: {
  id: string;
  sessionId: string;
  plate: string;
  name: string;
  phone: string;
  email: string;
  payload: unknown;
  referral: Referral;
}) {
  getDb()
    .prepare(
      `INSERT INTO leads (id, session_id, plate, name, phone, email, payload, referral, referred_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      lead.id,
      lead.sessionId,
      lead.plate,
      lead.name,
      lead.phone,
      lead.email,
      JSON.stringify(lead.payload),
      lead.referral.source,
      lead.referral.referredAt,
    );
}

export type FunnelRow = {
  event: string;
  label: string;
  sessions: number;
  /** % of the previous stage that made it here (100 for the first stage). */
  stepRate: number | null;
  /** % of stage-1 sessions that made it here. */
  overallRate: number | null;
};

export type LeadRow = {
  referral: string | null;
  referredAt: string | null;
  id: string;
  plate: string;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
  vehicle: {
    make?: string;
    model?: string;
    spec?: string;
    year?: string;
    km?: string;
    fuel?: string;
    drive?: string;
  } | null;
  finance: string;
  offerAmount: string;
  offerDealer: string;
  /** Uploaded files in data/uploads/<id>/ — photos + offer document. */
  files: { name: string; isImage: boolean; isOfferDoc: boolean }[];
  status: LeadStatus;
  paidAmount: number | null;
  soldAmount: number | null;
  soldTo: string;
  assignedTo: string | null;
};

export type DashboardStats = {
  funnel: FunnelRow[];
  totalVisits: number;
  totalLeads: number;
  conversionRate: number | null;
  visitsByDay: { day: string; visits: number; leads: number }[];
  leads: LeadRow[];
};

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|heic|heif|avif)$/i;

type RawLeadRow = {
  referral: string | null;
  referredAt: string | null;
  id: string;
  plate: string;
  name: string;
  phone: string;
  email: string;
  payload: string;
  createdAt: string;
  status: string;
  paidAmount: number | null;
  soldAmount: number | null;
  soldTo: string | null;
  assignedTo: string | null;
};

function mapLeadRow(l: RawLeadRow): LeadRow {
  let p: Record<string, unknown> = {};
  try {
    p = JSON.parse(l.payload);
  } catch {
    /* keep empty */
  }
  return {
    id: l.id,
    referral: l.referral,
    referredAt: l.referredAt,
    plate: l.plate,
    name: l.name,
    phone: l.phone,
    email: l.email,
    createdAt: l.createdAt,
    vehicle: (p.vehicle as LeadRow["vehicle"]) ?? null,
    finance: String(p.finance ?? ""),
    offerAmount: String(p.offerAmount ?? ""),
    offerDealer: String(p.offerDealer ?? ""),
    files: listLeadFiles(l.id),
    status: (["new", "bought", "lost"].includes(l.status)
      ? l.status
      : "new") as LeadStatus,
    paidAmount: l.paidAmount,
    soldAmount: l.soldAmount,
    soldTo: l.soldTo ?? "",
    assignedTo: l.assignedTo,
  };
}

/** One lead with everything, for the lead detail page. */
export function getLead(id: string): LeadRow | null {
  const row = getDb()
    .prepare(
      `SELECT id, plate, name, phone, email, payload, created_at AS createdAt,
              referral, referred_at AS referredAt,
              status, paid_amount AS paidAmount, sold_amount AS soldAmount, sold_to AS soldTo,
              assigned_to AS assignedTo
       FROM leads WHERE id = ?`,
    )
    .get(id) as RawLeadRow | undefined;
  return row ? mapLeadRow(row) : null;
}

function listLeadFiles(leadId: string): LeadRow["files"] {
  try {
    return fs
      .readdirSync(path.join(DATA_DIR, "uploads", leadId))
      .map((name) => ({
        name,
        isImage: IMAGE_EXT.test(name),
        isOfferDoc: name.startsWith("offerDocument__"),
      }));
  } catch {
    return [];
  }
}

// Filter before the inbox limits. Counts cover every saved submission, including
// repeat requests, independent of client analytics and the inbox display caps.
function referralFilter(days: number | null) {
  return {
    sql: `WHERE referral IN (${apexSources.map(() => "?").join(",")})
            AND (? IS NULL OR created_at >= datetime('now', ?))`,
    args: [...apexSources, days, days ? `-${days} days` : null],
  };
}

export function getApexReferrals(days: number | null) {
  const { sql, args } = referralFilter(days);
  return getDb().prepare(`
    SELECT COUNT(*) AS offers, COUNT(*) FILTER (WHERE status = 'bought') AS bought,
           (SELECT COUNT(*) FROM messages ${sql}) AS messages
    FROM leads ${sql}
  `).get(...args, ...args) as { offers: number; bought: number; messages: number };
}

export function getDashboardStats(sinceDays: number | null, apexOnly = false): DashboardStats {
  const d = getDb();
  const where = sinceDays
    ? `AND created_at >= datetime('now', '-${Math.floor(sinceDays)} days')`
    : "";

  const countStmt = d.prepare(
    `SELECT COUNT(DISTINCT session_id) AS n FROM events WHERE event = ? ${where}`,
  );

  const counts = FUNNEL_STAGES.map(
    (s) => (countStmt.get(s.event) as { n: number }).n,
  );
  const base = counts[0] || 0;

  const funnel: FunnelRow[] = FUNNEL_STAGES.map((s, i) => ({
    event: s.event,
    label: s.label,
    sessions: counts[i],
    stepRate:
      i === 0
        ? null
        : counts[i - 1] > 0
          ? Math.round((counts[i] / counts[i - 1]) * 1000) / 10
          : null,
    overallRate:
      i === 0
        ? null
        : base > 0
          ? Math.round((counts[i] / base) * 1000) / 10
          : null,
  }));

  const visitsByDay = d
    .prepare(
      `SELECT date(created_at) AS day,
              COUNT(DISTINCT CASE WHEN event = 'visit' THEN session_id END) AS visits,
              COUNT(DISTINCT CASE WHEN event = 'submitted' THEN session_id END) AS leads
       FROM events
       WHERE created_at >= datetime('now', '-14 days')
       GROUP BY day ORDER BY day DESC`,
    )
    .all() as { day: string; visits: number; leads: number }[];

  // Every lead, newest first (capped at 500 rows to keep the page snappy —
  // raise or paginate if volume ever warrants it).
  const filter = apexOnly ? referralFilter(sinceDays) : { sql: "", args: [] };
  const leadRows = d
    .prepare(
      `SELECT id, plate, name, phone, email, payload, created_at AS createdAt,
              referral, referred_at AS referredAt,
              status, paid_amount AS paidAmount, sold_amount AS soldAmount, sold_to AS soldTo,
              assigned_to AS assignedTo
       FROM leads ${filter.sql} ORDER BY created_at DESC LIMIT 500`,
    )
    .all(...filter.args) as RawLeadRow[];

  const leads: LeadRow[] = leadRows.map(mapLeadRow);

  const totalVisits = base;
  const totalLeads = counts[counts.length - 1];

  return {
    funnel,
    totalVisits,
    totalLeads,
    conversionRate:
      totalVisits > 0
        ? Math.round((totalLeads / totalVisits) * 1000) / 10
        : null,
    visitsByDay,
    leads,
  };
}

/* ── Team users + admin sessions ── */

export type TeamUser = {
  id: number;
  name: string;
  email: string;
  passHash: string;
  createdAt: string;
  role: UserRole;
};

export function listUsers(): Omit<TeamUser, "passHash">[] {
  return (
    getDb()
      .prepare(
        "SELECT id, name, email, role, created_at AS createdAt FROM users ORDER BY created_at",
      )
      .all() as Omit<TeamUser, "passHash">[]
  ).map((r) => ({ ...r })); // node:sqlite rows have null prototypes
}

export function findUserByEmail(email: string): TeamUser | null {
  const row = getDb()
    .prepare(
      "SELECT id, name, email, role, pass_hash AS passHash, created_at AS createdAt FROM users WHERE email = ?",
    )
    .get(email) as TeamUser | undefined;
  return row ?? null;
}

export function addUser(
  name: string,
  email: string,
  passHash: string,
  role: UserRole,
) {
  getDb()
    .prepare("INSERT INTO users (name, email, pass_hash, role) VALUES (?, ?, ?, ?)")
    .run(name, email, passHash, role);
}

export function removeUser(id: number) {
  const d = getDb();
  const user = d.prepare("SELECT email FROM users WHERE id = ?").get(id) as
    | { email: string }
    | undefined;
  d.prepare("DELETE FROM users WHERE id = ?").run(id);
  // Kill the removed member's active logins immediately.
  if (user) d.prepare("DELETE FROM sessions WHERE email = ?").run(user.email);
}

export function insertSession(s: {
  token: string;
  name: string;
  email: string | null;
  isOwner: boolean;
  role: UserRole;
  expiresAt: string;
}) {
  const d = getDb();
  d.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  d.prepare(
    "INSERT INTO sessions (token, name, email, is_owner, role, expires_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(s.token, s.name, s.email, s.isOwner ? 1 : 0, s.role, s.expiresAt);
}

export function findSession(
  token: string,
): {
  name: string;
  email: string | null;
  isOwner: boolean;
  role: UserRole;
} | null {
  const row = getDb()
    .prepare(
      "SELECT name, email, is_owner AS isOwner, role FROM sessions WHERE token = ? AND expires_at > datetime('now')",
    )
    .get(token) as
    | { name: string; email: string | null; isOwner: number; role: string }
    | undefined;
  return row
    ? {
        name: row.name,
        email: row.email,
        isOwner: Boolean(row.isOwner),
        role: (row.role === "admin" ? "admin" : "buyer") as UserRole,
      }
    : null;
}

export function deleteSessionToken(token: string) {
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

/* ── Site settings (editable from the dashboard) ── */

export function getSetting(key: string): string | null {
  const d = getDb();
  d.exec(
    "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  const row = d.prepare("SELECT value FROM settings WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? null;
}

export function setSetting(key: string, value: string) {
  const d = getDb();
  d.exec(
    "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  if (value === "") {
    d.prepare("DELETE FROM settings WHERE key = ?").run(key);
  } else {
    d.prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    ).run(key, value);
  }
}

/** Leads created by this session in the last N hours (spam rate-limit). */
export function countRecentLeads(sessionId: string, hours: number): number {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS n FROM leads
       WHERE session_id = ? AND created_at > datetime('now', ?)`,
    )
    .get(sessionId, `-${Math.max(1, Math.floor(hours))} hours`) as { n: number };
  return row.n;
}

/* ── Deal tracking ── */

export function updateLeadDeal(
  id: string,
  deal: {
    status: LeadStatus;
    paidAmount: number | null;
    soldAmount: number | null;
    soldTo: string;
  },
) {
  getDb()
    .prepare(
      `UPDATE leads SET status = ?, paid_amount = ?, sold_amount = ?, sold_to = ?,
         bought_at = CASE
           WHEN ? = 'bought' THEN COALESCE(bought_at, datetime('now'))
           ELSE NULL
         END
       WHERE id = ?`,
    )
    .run(
      deal.status,
      deal.paidAmount,
      deal.soldAmount,
      deal.soldTo,
      deal.status,
      id,
    );
}

export function deleteLead(id: string) {
  getDb().prepare("DELETE FROM leads WHERE id = ?").run(id);
  // Remove the lead's uploaded photos/documents too.
  try {
    fs.rmSync(path.join(DATA_DIR, "uploads", id), {
      recursive: true,
      force: true,
    });
  } catch {
    /* best effort */
  }
}

export type DealTally = {
  bought: number;
  lost: number;
  totalPaid: number;
  totalSold: number;
  profit: number;
};

export function getDealTally(period: "all" | "month" = "all"): DealTally {
  const d = getDb();
  const where =
    period === "month"
      ? `WHERE COALESCE(bought_at, created_at) >= date('now', 'start of month')`
      : "";
  const row = d
    .prepare(
      `SELECT
         SUM(CASE WHEN status = 'bought' THEN 1 ELSE 0 END) AS bought,
         SUM(CASE WHEN status = 'lost' THEN 1 ELSE 0 END) AS lost,
         COALESCE(SUM(CASE WHEN status = 'bought' THEN paid_amount END), 0) AS totalPaid,
         COALESCE(SUM(CASE WHEN status = 'bought' THEN sold_amount END), 0) AS totalSold,
         COALESCE(SUM(CASE WHEN status = 'bought' AND paid_amount IS NOT NULL AND sold_amount IS NOT NULL
                          THEN sold_amount - paid_amount END), 0) AS profit
       FROM leads ${where}`,
    )
    .get() as DealTally & { bought: number | null; lost: number | null };
  return {
    bought: row.bought ?? 0,
    lost: row.lost ?? 0,
    totalPaid: row.totalPaid,
    totalSold: row.totalSold,
    profit: row.profit,
  };
}

/** Monthly sales for the dashboard chart — last 12 months incl. empty ones. */
export type MonthlySales = {
  month: string; // "2026-07"
  label: string; // "Jul 26"
  bought: number;
  income: number; // sum of sold_amount
  paid: number;
  profit: number;
};

export function getMonthlySales(): MonthlySales[] {
  const rows = getDb()
    .prepare(
      `SELECT strftime('%Y-%m', bought_at) AS month,
              COUNT(*) AS bought,
              COALESCE(SUM(sold_amount), 0) AS income,
              COALESCE(SUM(paid_amount), 0) AS paid,
              COALESCE(SUM(CASE WHEN sold_amount IS NOT NULL AND paid_amount IS NOT NULL
                                THEN sold_amount - paid_amount END), 0) AS profit
       FROM leads
       WHERE status = 'bought' AND bought_at IS NOT NULL
       GROUP BY month`,
    )
    .all() as Omit<MonthlySales, "label">[];
  const byMonth = new Map(rows.map((r) => [r.month, r]));

  const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const out: MonthlySales[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const r = byMonth.get(key);
    out.push({
      month: key,
      label: `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`,
      bought: r?.bought ?? 0,
      income: r?.income ?? 0,
      paid: r?.paid ?? 0,
      profit: r?.profit ?? 0,
    });
  }
  return out;
}

/** Assign a lead to a team member (email) or unassign with null. */
export function assignLead(id: string, email: string | null) {
  getDb()
    .prepare("UPDATE leads SET assigned_to = ? WHERE id = ?")
    .run(email, id);
}

/* ── Contact messages (from the site's Contact us form) ── */

export type ContactMessage = {
  referral: string | null;
  referredAt: string | null;
  id: number;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
};

export function saveMessage(name: string, contact: string, message: string, referral: Referral) {
  getDb()
    .prepare("INSERT INTO messages (name, contact, message, referral, referred_at) VALUES (?, ?, ?, ?, ?)")
    .run(name, contact, message, referral.source, referral.referredAt);
}

export function listMessages(days: number | null = null, apexOnly = false): ContactMessage[] {
  const filter = apexOnly ? referralFilter(days) : { sql: "", args: [] };
  return (
    getDb()
      .prepare(
        `SELECT id, name, contact, message, created_at AS createdAt,
                referral, referred_at AS referredAt
         FROM messages ${filter.sql} ORDER BY created_at DESC LIMIT 200`,
      )
      .all(...filter.args) as ContactMessage[]
  ).map((r) => ({ ...r })); // node:sqlite rows have null prototypes
}

export function deleteMessage(id: number) {
  getDb().prepare("DELETE FROM messages WHERE id = ?").run(id);
}

/* ── Push notification subscriptions ── */

function ensurePushTable() {
  getDb().exec(`
    CREATE TABLE IF NOT EXISTS push_subs (
      endpoint TEXT PRIMARY KEY,
      sub TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export function savePushSub(endpoint: string, subJson: string) {
  ensurePushTable();
  getDb()
    .prepare(
      "INSERT INTO push_subs (endpoint, sub) VALUES (?, ?) ON CONFLICT(endpoint) DO UPDATE SET sub = excluded.sub",
    )
    .run(endpoint, subJson);
}

export function listPushSubs(): { endpoint: string; sub: string }[] {
  ensurePushTable();
  return getDb()
    .prepare("SELECT endpoint, sub FROM push_subs")
    .all() as { endpoint: string; sub: string }[];
}

export function deletePushSub(endpoint: string) {
  ensurePushTable();
  getDb().prepare("DELETE FROM push_subs WHERE endpoint = ?").run(endpoint);
}

/* ── Customer reviews (owner adds real ones from the dashboard) ── */

export type Review = {
  id: number;
  name: string;
  quote: string;
  vehicle: string;
  stars: number;
  createdAt: string;
};

function ensureReviewsTable() {
  getDb().exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quote TEXT NOT NULL,
      vehicle TEXT NOT NULL DEFAULT '',
      stars INTEGER NOT NULL DEFAULT 5,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export function listReviews(): Review[] {
  ensureReviewsTable();
  return (
    getDb()
      .prepare(
        `SELECT id, name, quote, vehicle, stars, created_at AS createdAt
         FROM reviews ORDER BY created_at DESC LIMIT 50`,
      )
      .all() as Review[]
  ).map((r) => ({ ...r }));
}

export function addReview(
  name: string,
  quote: string,
  vehicle: string,
  stars: number,
) {
  ensureReviewsTable();
  getDb()
    .prepare(
      "INSERT INTO reviews (name, quote, vehicle, stars) VALUES (?, ?, ?, ?)",
    )
    .run(name, quote, vehicle, Math.min(5, Math.max(1, Math.round(stars))));
}

export function deleteReview(id: number) {
  ensureReviewsTable();
  getDb().prepare("DELETE FROM reviews WHERE id = ?").run(id);
}
