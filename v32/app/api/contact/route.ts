import { NextRequest, NextResponse } from "next/server";
import { readReferral, REFERRAL_COOKIE } from "@/lib/referral";
import { saveMessage } from "@/lib/db";
import { sendPushToAll } from "@/lib/push";
import { checkEmail, checkName, checkNzMobile } from "@/lib/validate";

/**
 * POST /api/contact  { name, contact, message, website? }
 * Public contact form → saved to the database, shown in the admin
 * dashboard's Messages card. Same anti-junk approach as the offer flow:
 * name sanity check, contact must be a real NZ mobile or email, and a
 * hidden "website" bot-trap field that silently discards spam.
 */
export async function POST(req: NextRequest) {
  let name = "", contact = "", message = "", trap = "";
  try {
    const b = (await req.json()) as Record<string, string>;
    name = String(b.name ?? "").trim();
    contact = String(b.contact ?? "").trim();
    message = String(b.message ?? "").trim();
    trap = String(b.website ?? "");
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  // Bot trap — pretend success.
  if (trap) return NextResponse.json({ ok: true });

  const nameProblem = checkName(name);
  if (nameProblem) return NextResponse.json({ error: nameProblem }, { status: 400 });

  // Contact must be a valid NZ mobile OR a valid email.
  const isMobile = checkNzMobile(contact) === null;
  const isEmail = contact.includes("@") && checkEmail(contact) === null;
  if (!isMobile && !isEmail) {
    return NextResponse.json(
      { error: "Pop in a NZ mobile or an email so we can get back to you." },
      { status: 400 },
    );
  }

  if (message.length < 5 || message.length > 2000) {
    return NextResponse.json(
      { error: "Tell us a bit more — a sentence or two is perfect." },
      { status: 400 },
    );
  }

  const referral = readReferral(req.cookies.get(REFERRAL_COOKIE)?.value);
  saveMessage(name.slice(0, 80), contact.slice(0, 120), message, referral);

  sendPushToAll({
    title: `💬 New message — ${name}`,
    body: message.length > 120 ? `${message.slice(0, 117)}…` : message,
    url: "/admin",
  }).catch((err) => console.error("push failed:", err));

  return NextResponse.json({ ok: true });
}
