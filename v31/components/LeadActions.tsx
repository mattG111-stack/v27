"use client";

import { useState } from "react";
import type { LeadStatus } from "@/lib/db";

const inputCls =
  "w-full bg-white border-[1.5px] border-input rounded-[11px] p-3 text-[14.5px] text-[#1B2B3A] focus:border-accent focus:outline-none";
const smallLabel = "block mb-[5px] font-semibold text-[13px] text-body-2";

/** Status + deal outcome controls on the lead page. */
export default function LeadActions({
  leadId,
  isAdmin,
  initialStatus,
  initialPaid,
  initialSold,
  initialSoldTo,
  initialAssignedTo,
  team,
}: {
  leadId: string;
  isAdmin: boolean;
  initialStatus: LeadStatus;
  initialPaid: number | null;
  initialSold: number | null;
  initialSoldTo: string;
  initialAssignedTo: string;
  team: { name: string; email: string }[];
}) {
  const [status, setStatus] = useState<LeadStatus>(initialStatus);
  const [paid, setPaid] = useState(initialPaid?.toString() ?? "");
  const [sold, setSold] = useState(initialSold?.toString() ?? "");
  const [soldTo, setSoldTo] = useState(initialSoldTo);
  const [assignedTo, setAssignedTo] = useState(initialAssignedTo);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (nextStatus: LeadStatus) => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // Buyers never see or send money/assignment fields — the server
        // keeps the admin's figures untouched when these keys are absent.
        body: JSON.stringify(
          isAdmin
            ? {
                status: nextStatus,
                paidAmount: paid,
                soldAmount: sold,
                soldTo,
                assignedTo,
              }
            : { status: nextStatus },
        ),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ ok: false, text: d.error || "Couldn't save." });
      } else {
        setStatus(nextStatus);
        setMsg({ ok: true, text: "Saved — the dashboard tally is updated." });
      }
    } catch {
      setMsg({ ok: false, text: "Couldn't reach the server — try again." });
    } finally {
      setBusy(false);
    }
  };

  const del = async () => {
    if (
      !window.confirm(
        "Delete this lead permanently? Its photos are removed too. This can't be undone.",
      )
    )
      return;
    const res = await fetch(`/api/admin/leads/${leadId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      window.location.href = "/admin";
    } else {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setMsg({ ok: false, text: d.error || "Couldn't delete." });
    }
  };

  const statusBtn = (s: LeadStatus, label: string, activeCls: string) => (
    <button
      onClick={() => save(s)}
      disabled={busy}
      className={`px-5 py-[10px] border-[1.5px] rounded-full font-bold text-[14px] cursor-pointer disabled:opacity-60 ${
        status === s
          ? activeCls
          : "border-input bg-white text-[#2A3B4C] hover:border-accent"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="bg-white border border-line rounded-[22px] p-7 mb-6">
      <div className="text-[13px] font-bold tracking-[.12em] uppercase text-accent mb-1">
        Deal
      </div>
      <h2 className="font-display font-extrabold text-[24px] text-ink-2 mt-0 mb-4 tracking-[-.01em]">
        Where's this deal at?
      </h2>

      <div className="flex flex-wrap gap-2 mb-5">
        {statusBtn("new", "New", "border-accent bg-[#E7EEFE] text-accent")}
        {statusBtn(
          "bought",
          "✓ Bought",
          "border-success bg-success-bg text-success",
        )}
        {statusBtn("lost", "✕ Lost", "border-[#C7CFD6] bg-[#F1F4F7] text-[#5A6B7A]")}
      </div>

      {status === "bought" && isAdmin && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3 mb-4">
          <div>
            <label className={smallLabel}>Paid ($)</label>
            <input
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              inputMode="numeric"
              placeholder="e.g. 17500"
              className={inputCls}
            />
          </div>
          <div>
            <label className={smallLabel}>Sold for ($)</label>
            <input
              value={sold}
              onChange={(e) => setSold(e.target.value)}
              inputMode="numeric"
              placeholder="e.g. 19500"
              className={inputCls}
            />
          </div>
          <div>
            <label className={smallLabel}>Sold to</label>
            <input
              value={soldTo}
              onChange={(e) => setSoldTo(e.target.value)}
              placeholder="Buyer / dealer name"
              className={inputCls}
            />
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="mb-4">
          <label className={smallLabel}>Assigned to (buyer)</label>
          <select
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            className="bg-white border-[1.5px] border-input rounded-[11px] p-3 text-[14.5px] text-[#1B2B3A] focus:border-accent focus:outline-none min-w-[240px]"
          >
            <option value="">Unassigned</option>
            {team.map((u) => (
              <option key={u.email} value={u.email}>
                {u.name} — {u.email}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {isAdmin && (
          <button
            onClick={() => save(status)}
            disabled={busy}
            className="bg-accent text-white font-semibold text-[14.5px] px-6 py-3 rounded-full border-none cursor-pointer hover:brightness-[1.12] disabled:opacity-60"
          >
            {busy ? "Saving…" : "Save deal details"}
          </button>
        )}
        {isAdmin && (
          <button
            onClick={del}
            disabled={busy}
            className="bg-white border-[1.5px] border-input rounded-full px-5 py-3 text-[13.5px] font-semibold text-error cursor-pointer hover:border-error"
          >
            Delete lead
          </button>
        )}
      </div>
      {msg && (
        <div
          className={`text-[13.5px] font-semibold mt-3 ${msg.ok ? "text-success" : "text-error"}`}
        >
          {msg.text}
        </div>
      )}
    </div>
  );
}
