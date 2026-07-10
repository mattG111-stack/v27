import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSetting, setSetting } from "@/lib/db";

/**
 * Dashboard settings — owner only.
 *   GET → current status (CarJam key masked, tag IDs in full)
 *   POST { carjamApiKey? | metaPixelId? | googleTagId? }
 *   Each setting updates ONLY when its field is present in the request,
 *   so saving ad tags can never wipe the CarJam key (and vice versa).
 */

function mask(v: string | null): string | null {
  if (!v) return null;
  return v.length <= 4 ? "••••" : `••••••••${v.slice(-4)}`;
}

async function requireOwner() {
  const s = await getAdminSession();
  if (!s) return { error: "Unauthorised", status: 401 as const };
  if (!s.isOwner)
    return { error: "Only the owner can change settings.", status: 403 as const };
  return null;
}

export async function GET() {
  const denied = await requireOwner();
  if (denied)
    return NextResponse.json({ error: denied.error }, { status: denied.status });
  const dbKey = getSetting("carjam_api_key");
  const envKey = process.env.PLATE_LOOKUP_API_KEY || null;
  return NextResponse.json({
    carjamApiKey: mask(dbKey ?? envKey),
    source: dbKey ? "dashboard" : envKey ? "environment" : null,
    metaPixelId: getSetting("meta_pixel_id") ?? "",
    googleTagId: getSetting("google_tag_id") ?? "",
  });
}

export async function POST(req: NextRequest) {
  const denied = await requireOwner();
  if (denied)
    return NextResponse.json({ error: denied.error }, { status: denied.status });

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  if ("carjamApiKey" in body) {
    setSetting("carjam_api_key", String(body.carjamApiKey ?? "").trim());
  }
  if ("metaPixelId" in body) {
    setSetting(
      "meta_pixel_id",
      String(body.metaPixelId ?? "").trim().replace(/[^0-9A-Za-z_-]/g, ""),
    );
  }
  if ("googleTagId" in body) {
    setSetting(
      "google_tag_id",
      String(body.googleTagId ?? "").trim().replace(/[^0-9A-Za-z_-]/g, ""),
    );
  }

  return NextResponse.json({
    ok: true,
    carjamApiKey: mask(getSetting("carjam_api_key")),
    metaPixelId: getSetting("meta_pixel_id") ?? "",
    googleTagId: getSetting("google_tag_id") ?? "",
  });
}
