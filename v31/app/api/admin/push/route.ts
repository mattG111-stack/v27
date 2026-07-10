import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isAdmin } from "@/lib/auth";
import { getVapidKeys } from "@/lib/push";
import { savePushSub } from "@/lib/db";

/**
 * Push subscription endpoint — admins only (notifications mention lead
 * details that buyers shouldn't see until assigned).
 *   GET  → { publicKey } for the browser's subscribe call
 *   POST → save the browser's push subscription
 */
export async function GET() {
  const session = await getAdminSession();
  if (!session || !isAdmin(session))
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  return NextResponse.json({ publicKey: getVapidKeys().publicKey });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session || !isAdmin(session))
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  try {
    const sub = (await req.json()) as { endpoint?: string };
    if (!sub?.endpoint) throw new Error("no endpoint");
    savePushSub(sub.endpoint, JSON.stringify(sub));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bad subscription" }, { status: 400 });
  }
}
