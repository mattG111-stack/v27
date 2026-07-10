import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isAdmin } from "@/lib/auth";
import { deleteMessage } from "@/lib/db";

/** DELETE — remove a contact message (admins only). */
export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session || !isAdmin(session))
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const { id } = await ctx.params;
  deleteMessage(Number(id));
  return NextResponse.json({ ok: true });
}
