import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isAdmin } from "@/lib/auth";
import {
  assignLead,
  deleteLead,
  getLead,
  updateLeadDeal,
  LeadStatus,
} from "@/lib/db";

/**
 * Lead management.
 *   PATCH — admins: status, money fields, assignedTo.
 *           buyers: status only, and only on leads assigned to them.
 *   DELETE — admins/owner only (removes the lead + its photos permanently)
 */

function money(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session)
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { id } = await ctx.params;
  const existing = getLead(id);
  if (!existing)
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const admin = isAdmin(session);
  // Buyers may only touch leads assigned to them.
  if (!admin && existing.assignedTo !== session.email) {
    return NextResponse.json(
      { error: "This lead isn't assigned to you." },
      { status: 403 },
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    /* fall through */
  }

  const status = String(body.status ?? "new") as LeadStatus;
  if (!["new", "bought", "lost"].includes(status)) {
    return NextResponse.json({ error: "Bad status" }, { status: 400 });
  }

  // Money fields + assignment are admin-only; buyer requests can't set
  // them even if crafted by hand. Only update fields actually sent.
  updateLeadDeal(id, {
    status,
    paidAmount:
      admin && "paidAmount" in body
        ? money(body.paidAmount)
        : existing.paidAmount,
    soldAmount:
      admin && "soldAmount" in body
        ? money(body.soldAmount)
        : existing.soldAmount,
    soldTo:
      admin && "soldTo" in body
        ? String(body.soldTo ?? "").trim().slice(0, 120)
        : existing.soldTo,
  });
  if (admin && "assignedTo" in body) {
    const email = String(body.assignedTo ?? "").trim().toLowerCase();
    assignLead(id, email || null);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session)
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  if (!isAdmin(session))
    return NextResponse.json(
      { error: "Only admins can delete leads." },
      { status: 403 },
    );

  const { id } = await ctx.params;
  deleteLead(id);
  return NextResponse.json({ ok: true });
}
