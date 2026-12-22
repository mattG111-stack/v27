import { NextRequest, NextResponse } from "next/server";
import { landingSource, REFERRAL_COOKIE, REFERRAL_SECONDS } from "@/lib/referral";

export const config = {
  matcher: ["/", "/guides/:path*", "/sell-my/:path*", "/sell-my-car/:path*",
    "/beat-my-trade-in", "/trade-in-price", "/car-auctions-vs-selling-direct", "/terms"],
};

export function proxy(req: NextRequest) {
  const response = NextResponse.next();
  const source = req.method === "GET" && landingSource(new URL(req.url), req.headers);
  if (source) {
    response.cookies.set(REFERRAL_COOKIE, `${source}.${Date.now()}`, {
      maxAge: REFERRAL_SECONDS, sameSite: "lax", httpOnly: true,
      path: "/", secure: process.env.NODE_ENV === "production",
    });
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}
