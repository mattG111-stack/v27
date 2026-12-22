// Run after npm run build with node --experimental-strip-types --test tests/referrals.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as delay } from "node:timers/promises";
import { landingSource, readReferral, sourceLabel, REFERRAL_SECONDS } from "../lib/referral.ts";

const tag = "?utm_source=apexhub&utm_medium=referral&utm_campaign=businesses-3&utm_content=";
const landing = (query = "", headers = {}) => landingSource(
  new URL("https://www.trademycar.co.nz/" + query), new Headers({ accept: "text/html", ...headers }),
);

test("Apex links, host boundaries, changing channels and ignored requests", () => {
  for (const via of ["button", "answer", "source"]) assert.equal(landing(tag + via), "apex_" + via);
  assert.equal(landing(tag + "something-else"), "apex_link");
  assert.equal(landing("", { referer: "https://apexhub.co.nz/" }), "apex_referrer");
  assert.equal(landing("", { referer: "https://www.apexhub.co.nz/businesses/3" }), "apex_referrer");
  assert.equal(landing("", { referer: "https://apexhub.co.nz.example.org/" }), "external");
  assert.equal(landing("?utm_source=another", { referer: "https://www.apexhub.co.nz" }), "campaign");
  assert.equal(landing("?gclid=other"), "campaign");
  assert.equal(landing("", { referer: "https://trademycar.co.nz/terms" }), null);
  assert.equal(landing(), null);
  assert.equal(landing(tag + "button&review_test=1"), null);
  for (const headers of [{purpose:"prefetch"}, {"sec-fetch-dest":"image"}, {rsc:"1"},
      {"user-agent":"ApexHubReviewTest"}, {"sec-purpose":"prefetch;prerender"}]) {
    assert.equal(landing(tag + "answer", headers), null);
  }
});

test("cookie expiry, unknown inputs and pre-tracking labels", () => {
  const now = Date.now();
  const token = "apex_button." + now;
  assert.equal(readReferral(token, now + REFERRAL_SECONDS * 1000 - 1).source, "apex_button");
  assert.equal(readReferral(token, now + REFERRAL_SECONDS * 1000).source, "direct");
  assert.equal(readReferral(token, now - 1).source, "direct");
  for (const bad of [undefined, "constructor." + now, "bad." + now, token + ".bad", "apex_answer.NaN"]) {
    assert.deepEqual(readReferral(bad, now), { source: "direct", referredAt: null });
  }
  assert.equal(sourceLabel(null), "Unattributed");
});

test("upgrades previous tables, saves referrals only on accepted submissions and filters before limits", async t => {
  const dir = mkdtempSync(join(tmpdir(), "tmc-referrals-"));
  const db = new DatabaseSync(join(dir, "trademycar.db"));
  db.exec(`CREATE TABLE leads (id TEXT PRIMARY KEY, session_id TEXT, plate TEXT, name TEXT, phone TEXT,
    email TEXT, payload TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT(datetime('now')));
    INSERT INTO leads (id,plate,payload) VALUES ('before','BEFORE','{}');
    CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
    contact TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT(datetime('now')));
    INSERT INTO messages(name,contact,message) VALUES ('Before','before@example.org','Before tracking');`);
  const port = 31000 + Math.floor(Math.random() * 10000);
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
    env: { PATH: process.env.PATH, HOME: dir, DATA_DIR: dir, ADMIN_PASSWORD: randomUUID(), NEXT_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "ignore", "inherit"],
  });
  t.after(async () => {
    if (server.exitCode == null) {
      const exited = new Promise(resolve => server.once("exit", resolve));
      server.kill();
      await exited;
    }
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const request = (path, options) => fetch(`http://127.0.0.1:${port}${path}`, {redirect:"manual", ...options});
  for (let i = 0; i < 100; i++) {
    try { if ((await request("/")).ok) break; } catch {}
    await delay(100);
  }
  assert.equal(server.exitCode, null);
  const guide = await request("/guides/how-to-sell-a-car-nz" + tag + "source", { headers: {accept:"text/html", "sec-fetch-dest":"document"} });
  const issued = guide.headers.get("set-cookie");
  assert.match(issued, /tmc_ref=apex_source\.\d+/);
  assert.match(issued, /HttpOnly/i);
  assert.match(issued, /Max-Age=2592000/i);
  const cookie = issued.split(";")[0] + "; tmc_sid=" + randomUUID();
  const post = (path, body, c = cookie) => request(path, { method:"POST", headers:{cookie:c}, body });
  const contact = {name:"Local Check", contact:"local@example.org", message:"Referral message"};
  const offer = (fields, c, key = randomUUID()) => {
    const form = new FormData();
    form.append("requestId", key);
    form.append("lead", JSON.stringify({ plate:"APEX01", name:"Local Check", phone:"0215948623", ...fields }));
    return post("/api/submit-offer", form, c);
  };
  assert.equal((await offer({phone:"bad"})).status, 400);
  await post("/api/track", JSON.stringify({ event:"submitted" }));
  await post("/api/contact", JSON.stringify({ ...contact, website:"trap" }));
  assert.equal(db.prepare("SELECT COUNT(*) n FROM messages").get().n, 1);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM events WHERE event='submitted'").get().n, 0);
  assert.equal((await post("/api/contact", JSON.stringify(contact))).status, 200);
  const attempt = randomUUID();
  const lead = await (await offer({}, cookie, attempt)).json();
  const retry = await (await offer({}, cookie, attempt)).json();
  assert.equal(retry.leadId, lead.leadId);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM leads WHERE plate='APEX01'").get().n, 1);
  assert.ok(lead.ok && lead.leadId);
  await offer({plate:"DIRECT", referral:"apex_answer"}, "");
  assert.equal(db.prepare("SELECT referral FROM leads WHERE id='before'").get().referral, null);
  assert.equal(db.prepare("SELECT referral FROM leads WHERE plate='DIRECT'").get().referral, "direct");
  assert.equal(db.prepare("SELECT referral FROM leads WHERE id=?").get(lead.leadId).referral, "apex_source");
  assert.equal(db.prepare("SELECT referral FROM messages WHERE id=2").get().referral, "apex_source");
  assert.equal(db.prepare("SELECT COUNT(*) n FROM events WHERE event='submitted'").get().n, 2);
  const admin = randomUUID(), buyer = randomUUID();
  const addSession = db.prepare("INSERT INTO sessions(token,name,email,role,expires_at) VALUES (?, 'Check', 'local@example.org', ?, datetime('now','+1 day'))");
  addSession.run(admin, "admin");
  addSession.run(buyer, "buyer");
  const view = async (path, token = admin) => {
    const res = await request(path, {headers: {cookie: "tmc_admin=" + token}});
    assert.equal(res.status, 200);
    return res.text();
  };
  const all = await view("/admin");
  assert.ok(all.includes("Unattributed") && all.includes("Direct / unknown"));
  const detail = await view("/admin/lead/" + lead.leadId);
  assert.ok(detail.includes("Apex Hub · Source link") && detail.includes("NZ time"));
  db.exec(`UPDATE leads SET status='bought', created_at=datetime('now','-10 days') WHERE plate='APEX01';
    UPDATE messages SET created_at=datetime('now','-10 days') WHERE id=2;
    WITH RECURSIVE x(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM x WHERE n<505)
      INSERT INTO leads (id,plate,payload) SELECT 'other'||n,'OTHER','{}' FROM x;
    WITH RECURSIVE x(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM x WHERE n<205)
      INSERT INTO messages(name,contact,message) SELECT 'Other','other@example.org','Unrelated' FROM x;`);
  const filtered = await view("/admin?days=30&source=apexhub");
  assert.ok(filtered.includes("APEX01") && filtered.includes("Referral message") && filtered.includes("Cars bought"));
  assert.ok(!filtered.includes("OTHER") && !filtered.includes("Unrelated"));
  const week = await view("/admin?days=7&source=apexhub");
  assert.ok(week.includes("No saved offers") && !week.includes("APEX01") && !week.includes("Referral message"));
  const assigned = await view("/admin?days=30&source=apexhub", buyer);
  assert.ok(!assigned.includes("APEX01") && !assigned.includes("Apex Hub referrals") && !assigned.includes("Referral message"));
});
