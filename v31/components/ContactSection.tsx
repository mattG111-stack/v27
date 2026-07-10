"use client";

import { useState } from "react";

const inputCls =
  "w-full bg-white border-[1.5px] border-input rounded-[11px] p-[14px] text-[16px] text-[#1B2B3A] focus:border-accent focus:outline-none";
const labelCls = "block mb-[6px] font-semibold text-[14.5px] text-[#2A3B4C]";

/** Contact us — messages land in the admin dashboard. */
export default function ContactSection() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, message, website: trap }),
      });
      if (res.ok) {
        setSent(true);
      } else {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error || "Couldn't send — try again.");
      }
    } catch {
      setError("Couldn't reach the server — try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="contact" className="py-[76px] bg-alt border-t border-hairline">
      <div className="max-w-[640px] mx-auto px-6">
        <div className="mb-8">
          <div className="text-[13px] font-bold tracking-[.12em] uppercase text-accent">
            Contact us
          </div>
          <h2 className="font-display font-extrabold text-[clamp(28px,4.5vw,40px)] tracking-[-.02em] text-ink-2 mt-3 mb-0 leading-[1.1]">
            Got a question? Ask away.
          </h2>
        </div>

        {sent ? (
          <div className="bg-white border border-line rounded-[20px] p-7 text-center">
            <div className="text-[34px] mb-2">✅</div>
            <b className="block text-[18px] text-ink-3 mb-1">
              Message sent — thanks{name ? `, ${name.split(" ")[0]}` : ""}!
            </b>
            <p className="text-body-2 text-[15px] m-0">
              One of the team will get back to you today.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-line rounded-[20px] p-7">
            <label className={labelCls}>Your name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="First name"
              className={`${inputCls} mb-4`}
            />
            <label className={labelCls}>Mobile or email</label>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="021… or you@…"
              className={`${inputCls} mb-4`}
            />
            <label className={labelCls}>Your message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="What would you like to know?"
              className={`${inputCls} resize-y`}
            />
            {/* Bot trap — invisible to humans */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] top-0 h-0 overflow-hidden"
            >
              <label>
                Website
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                />
              </label>
            </div>
            {error && (
              <div className="text-error text-[13.5px] font-semibold mt-[10px]">
                {error}
              </div>
            )}
            <button
              onClick={send}
              disabled={busy}
              className="mt-5 w-full bg-accent text-white font-semibold text-[16px] p-4 rounded-full border-none cursor-pointer hover:brightness-[1.12] disabled:opacity-60"
            >
              {busy ? "Sending…" : "Send message"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
