"use client";

import { useState } from "react";

const inputCls =
  "w-full bg-white border-[1.5px] border-input rounded-[11px] p-3 text-[14.5px] text-[#1B2B3A] focus:border-accent focus:outline-none";

/** Owner-only: paste Meta Pixel + Google tag IDs to enable retargeting. */
export default function MarketingTags({
  initialMeta,
  initialGoogle,
}: {
  initialMeta: string;
  initialGoogle: string;
}) {
  const [meta, setMeta] = useState(initialMeta);
  const [google, setGoogle] = useState(initialGoogle);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metaPixelId: meta, googleTagId: google }),
      });
      if (res.ok) {
        setMsg({
          ok: true,
          text: "Saved — every visitor is being tagged from now on.",
        });
      } else {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ ok: false, text: d.error || "Couldn't save." });
      }
    } catch {
      setMsg({ ok: false, text: "Couldn't reach the server — try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border border-line rounded-[22px] p-7 mb-8">
      <div className="text-[13px] font-bold tracking-[.12em] uppercase text-accent mb-1">
        Retargeting
      </div>
      <h2 className="font-display font-extrabold text-[24px] text-ink-2 mt-0 mb-2 tracking-[-.01em]">
        Ad tags (Meta &amp; Google)
      </h2>
      <p className="text-body-2 text-[14px] mt-0 mb-5">
        Paste your IDs and every visitor gets tagged, so you can show them
        cheap follow-up ads. <b>Meta Pixel ID</b>: Meta Events Manager →
        your pixel → the long number. <b>Google tag ID</b>: Google Ads →
        Tools → Data manager (looks like AW-123456789 or G-XXXXXXX).
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3 mb-4">
        <div>
          <label className="block mb-[5px] font-semibold text-[13px] text-body-2">
            Meta Pixel ID
          </label>
          <input
            value={meta}
            onChange={(e) => setMeta(e.target.value)}
            placeholder="e.g. 1234567890123456"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block mb-[5px] font-semibold text-[13px] text-body-2">
            Google tag ID
          </label>
          <input
            value={google}
            onChange={(e) => setGoogle(e.target.value)}
            placeholder="e.g. AW-123456789"
            className={inputCls}
          />
        </div>
      </div>
      {msg && (
        <div
          className={`text-[13.5px] font-semibold mb-3 ${msg.ok ? "text-success" : "text-error"}`}
        >
          {msg.text}
        </div>
      )}
      <button
        onClick={save}
        disabled={busy}
        className="bg-accent text-white font-semibold text-[14.5px] px-6 py-3 rounded-full border-none cursor-pointer hover:brightness-[1.12] disabled:opacity-60"
      >
        {busy ? "Saving…" : "Save tags"}
      </button>
    </div>
  );
}
