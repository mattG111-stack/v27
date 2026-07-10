import { NextResponse } from "next/server";
import { getSetting } from "@/lib/db";

/**
 * Public: the marketing tag IDs (Meta Pixel + Google tag) set by the
 * owner in the dashboard. IDs aren't secrets — they're visible in any
 * site's source that uses them.
 */
export async function GET() {
  return NextResponse.json({
    metaPixelId: getSetting("meta_pixel_id") ?? "",
    googleTagId: getSetting("google_tag_id") ?? "",
  });
}
