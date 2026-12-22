import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { countRecentLeads, hasSavedOffer, saveLead, recordEvent } from "@/lib/db";
import { checkLead } from "@/lib/validate";
import { sendLeadEmail } from "@/lib/email";
import { sendPushToAll } from "@/lib/push";
import { readReferral, REFERRAL_COOKIE, SESSION_COOKIE, sourceLabel } from "@/lib/referral";
import type { Vehicle } from "@/lib/content";

/**
 * POST /api/submit-offer  (multipart/form-data)
 *
 * Fields:
 *   lead            JSON string — { plate, vehicle, name, phone, email,
 *                   finance, offerAmount, offerDealer }
 *   offerDocument   optional File (photo/PDF of the competing written offer)
 *   photo_<slotId>  optional Files — vehicle photos
 *
 * On submit:
 *   1. Lead saved to SQLite (./data/trademycar.db) — never lost, even if
 *      email fails.
 *   2. Files written to ./data/uploads/<leadId>/.
 *   3. Inquiry email sent to INQUIRY_EMAIL (see lib/email.ts for config).
 *   4. "submitted" funnel event recorded for the admin dashboard.
 *
 * TODO(crm): if you later add a CRM, push the lead here as well.
 */
export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    const leadRaw = form.get("lead");
    if (typeof leadRaw !== "string") {
      return NextResponse.json({ error: "Missing lead data" }, { status: 400 });
    }
    const lead = JSON.parse(leadRaw) as {
      plate: string;
      vehicle: Vehicle | null;
      name: string;
      phone: string;
      email: string;
      finance: string;
      offerAmount: string;
      offerDealer: string;
    };

    const sessionId = req.cookies.get(SESSION_COOKIE)?.value ?? "unknown";

    // Bot trap: the hidden "website" field is never filled by humans.
    // Pretend success so bots don't learn they were caught.
    if (typeof form.get("website") === "string" && form.get("website")) {
      console.log("[spam] bot-trap tripped — discarding submission");
      return NextResponse.json({ ok: true });
    }

    // Junk check — same rules as the form, so bypassing the UI won't help.
    const problem = checkLead(lead);
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 });
    }

    const key = form.get("requestId");
    const validKey = typeof key === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(key);
    const leadId = `lead_${validKey ? key : randomUUID()}`;
    if (validKey && hasSavedOffer(leadId, sessionId)) {
      return NextResponse.json({ ok: true, leadId });
    }

    // A rate-limited request must not show a confirmation or count as a conversion.
    if (sessionId !== "unknown" && countRecentLeads(sessionId, 1) >= 3) {
      return NextResponse.json(
        { error: "Too many requests. Please wait an hour or use the contact form." },
        { status: 429 },
      );
    }

    // 1. Persist the lead first — it must survive email/storage hiccups.
    const referral = readReferral(req.cookies.get(REFERRAL_COOKIE)?.value);
    saveLead({
      referral,
      id: leadId,
      sessionId,
      plate: lead.plate ?? "",
      name: lead.name ?? "",
      phone: lead.phone ?? "",
      email: lead.email ?? "",
      payload: lead,
    });

    // 2. Store uploaded files on disk + collect for email attachment.
    const uploadDir = path.join(process.cwd(), "data", "uploads", leadId);
    const attachments: { filename: string; content: Buffer }[] = [];
    let photoCount = 0;
    // Once saved, an attachment failure must not invite a duplicate submission.
    try {
      for (const [field, value] of form.entries()) {
        if (!(value instanceof File)) continue;
        if (field.startsWith("photo_")) photoCount++;
        const safeName = `${field}__${value.name.replace(/[^\w.\-]/g, "_")}`;
        const buf = Buffer.from(await value.arrayBuffer());
        await fs.mkdir(uploadDir, { recursive: true });
        await fs.writeFile(path.join(uploadDir, safeName), buf);
        attachments.push({ filename: safeName, content: buf });
      }
    } catch (err) {
      console.error("Lead attachment failed (lead is saved):", leadId, err);
    }

    // 3. Email the inquiry (no-op with a log until SMTP is configured).
    let emailed = false;
    try {
      emailed = await sendLeadEmail({
        leadId,
        sourceLabel: sourceLabel(referral.source),
        plate: lead.plate ?? "",
        vehicle: lead.vehicle,
        name: lead.name ?? "",
        phone: lead.phone ?? "",
        email: lead.email ?? "",
        finance: lead.finance ?? "",
        offerAmount: lead.offerAmount ?? "",
        offerDealer: lead.offerDealer ?? "",
        attachments,
        photoCount,
      });
    } catch (err) {
      console.error("Lead email failed (lead is saved):", leadId, err);
    }

    // 4. Funnel analytics.
    try {
      recordEvent(sessionId, "submitted");
    } catch (err) {
      console.error("Lead analytics failed (lead is saved):", leadId, err);
    }

    // 5. Push notification to the team (fire-and-forget).
    const v = lead.vehicle;
    const vehTitle = v
      ? [v.year, v.make, v.model].filter(Boolean).join(" ")
      : "vehicle not confirmed";
    sendPushToAll({
      title: `🚗 New lead — ${lead.plate || "no plate"}`,
      body: `${lead.name} · ${vehTitle} · ${lead.phone}`,
      url: `/admin/lead/${leadId}`,
    }).catch((err) => console.error("push failed:", err));

    return NextResponse.json({ ok: true, leadId, emailed });
  } catch (err) {
    console.error("Submit offer error:", err);
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }
}
