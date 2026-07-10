import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { addReview, deleteReview, listReviews } from "@/lib/db";

/**
 * Site reviews — OWNER only (this is public site content; only add
 * genuine reviews from real customers).
 *   POST   { name, quote, vehicle?, stars } → add
 *   DELETE { id } → remove
 */
async function requireOwner() {
  const s = await getAdminSession();
  if (!s) return { error: "Unauthorised", status: 401 as const };
  if (!s.isOwner)
    return { error: "Only the owner can manage reviews.", status: 403 as const };
  return null;
}

export async function POST(req: NextRequest) {
  const denied = await requireOwner();
  if (denied)
    return NextResponse.json({ error: denied.error }, { status: denied.status });
  let name = "", quote = "", vehicle = "", stars = 5;
  try {
    const b = (await req.json()) as Record<string, unknown>;
    name = String(b.name ?? "").trim().slice(0, 60);
    quote = String(b.quote ?? "").trim().slice(0, 400);
    vehicle = String(b.vehicle ?? "").trim().slice(0, 80);
    stars = Number(b.stars ?? 5);
  } catch { /* fall through */ }
  if (!name || quote.length < 10) {
    return NextResponse.json(
      { error: "Needs a name and a review of at least a sentence." },
      { status: 400 },
    );
  }
  addReview(name, quote, vehicle, stars);
  return NextResponse.json({ ok: true, reviews: listReviews() });
}

export async function DELETE(req: NextRequest) {
  const denied = await requireOwner();
  if (denied)
    return NextResponse.json({ error: denied.error }, { status: denied.status });
  let id = 0;
  try {
    id = Number(((await req.json()) as { id?: number }).id);
  } catch { /* fall through */ }
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  deleteReview(id);
  return NextResponse.json({ ok: true, reviews: listReviews() });
}
