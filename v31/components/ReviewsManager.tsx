"use client";

import { useState } from "react";
import type { Review } from "@/lib/db";

const inputCls =
  "w-full bg-white border-[1.5px] border-input rounded-[11px] p-3 text-[14.5px] text-[#1B2B3A] focus:border-accent focus:outline-none";

/** Owner-only: add/remove genuine customer reviews shown on the site. */
export default function ReviewsManager({
  initialReviews,
}: {
  initialReviews: Review[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [name, setName] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [quote, setQuote] = useState("");
  const [stars, setStars] = useState(5);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const add = async () => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, quote, vehicle, stars }),
      });
      const data = (await res.json()) as { error?: string; reviews?: Review[] };
      if (!res.ok) {
        setMsg({ ok: false, text: data.error || "Couldn't add it." });
      } else {
        setReviews(data.reviews ?? reviews);
        setName(""); setVehicle(""); setQuote(""); setStars(5);
        setMsg({ ok: true, text: "Review added — it's live on the site now." });
      }
    } catch {
      setMsg({ ok: false, text: "Couldn't reach the server — try again." });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (r: Review) => {
    if (!window.confirm(`Remove ${r.name}'s review from the site?`)) return;
    const res = await fetch("/api/admin/reviews", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id }),
    });
    const data = (await res.json()) as { reviews?: Review[] };
    if (res.ok) setReviews(data.reviews ?? reviews.filter((x) => x.id !== r.id));
  };

  return (
    <div className="bg-white border border-line rounded-[22px] p-7 mb-8">
      <div className="text-[13px] font-bold tracking-[.12em] uppercase text-accent mb-1">
        Reviews
      </div>
      <h2 className="font-display font-extrabold text-[24px] text-ink-2 mt-0 mb-2 tracking-[-.01em]">
        Reviews shown on your site
      </h2>
      <p className="text-body-2 text-[14px] mt-0 mb-5">
        Only add <b>genuine reviews from real customers</b> — fake reviews
        breach the Fair Trading Act and can get the site penalised by
        Google. Until you add one, the site simply shows no reviews section.
      </p>

      {reviews.length > 0 && (
        <div className="mb-6">
          {reviews.map((r) => (
            <div key={r.id} className="border-t border-hairline py-3 first:border-t-0 flex items-start justify-between gap-3">
              <span className="text-[14px]">
                <span className="text-star tracking-[2px]">{"★".repeat(r.stars)}</span>{" "}
                <b className="text-ink-3">{r.name}</b>
                {r.vehicle && <span className="text-body-2"> · {r.vehicle}</span>}
                <span className="block text-[#2A3B4C] mt-1">“{r.quote}”</span>
              </span>
              <button
                onClick={() => remove(r)}
                className="flex-none bg-white border-[1.5px] border-input rounded-full px-3 py-[4px] text-[11.5px] font-semibold text-error cursor-pointer hover:border-error"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3 mb-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer name (e.g. Sarah M.)" className={inputCls} />
        <input value={vehicle} onChange={(e) => setVehicle(e.target.value)} placeholder="What they sold (e.g. 2020 Mazda CX-5)" className={inputCls} />
        <select value={stars} onChange={(e) => setStars(Number(e.target.value))} className={inputCls}>
          {[5, 4, 3, 2, 1].map((s) => (
            <option key={s} value={s}>{"★".repeat(s)} ({s} star{s > 1 ? "s" : ""})</option>
          ))}
        </select>
      </div>
      <textarea value={quote} onChange={(e) => setQuote(e.target.value)} rows={2} placeholder="What they said, in their words" className={`${inputCls} resize-y`} />
      {msg && (
        <div className={`text-[13.5px] font-semibold mt-2 ${msg.ok ? "text-success" : "text-error"}`}>{msg.text}</div>
      )}
      <button
        onClick={add}
        disabled={busy}
        className="mt-4 bg-accent text-white font-semibold text-[14.5px] px-6 py-3 rounded-full border-none cursor-pointer hover:brightness-[1.12] disabled:opacity-60"
      >
        {busy ? "Adding…" : "Add review"}
      </button>
    </div>
  );
}
