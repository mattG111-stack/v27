"use client";

import { useState } from "react";
import type { ContactMessage } from "@/lib/db";

/** Contact messages card on the dashboard (admins). */
export default function MessagesList({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);

  const remove = async (m: ContactMessage) => {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return;
    const res = await fetch(`/api/admin/messages/${m.id}`, {
      method: "DELETE",
    });
    if (res.ok) setMessages((cur) => cur.filter((x) => x.id !== m.id));
  };

  return (
    <div className="bg-white border border-line rounded-[22px] p-7 mb-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className="font-display font-extrabold text-[20px] text-ink-2 m-0 tracking-[-.01em]">
          Messages
        </h2>
        <span className="text-[13px] text-muted font-medium">
          from the site&apos;s Contact form
        </span>
      </div>
      {messages.length === 0 ? (
        <p className="text-body-2 text-[14.5px] m-0">
          No messages yet — anything sent through the Contact form on your
          site shows up here.
        </p>
      ) : (
        messages.map((m) => (
          <div
            key={m.id}
            className="border-t border-hairline py-4 first:border-t-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
              <span>
                <b className="text-[14.5px] text-ink-3">{m.name}</b>{" "}
                {m.contact.includes("@") ? (
                  <a
                    href={`mailto:${m.contact}`}
                    className="text-accent text-[13.5px] no-underline"
                  >
                    {m.contact}
                  </a>
                ) : (
                  <a
                    href={`tel:${m.contact}`}
                    className="text-accent text-[13.5px] font-semibold no-underline"
                  >
                    {m.contact}
                  </a>
                )}
              </span>
              <span className="flex items-center gap-3">
                <span className="text-[12.5px] text-muted">{m.createdAt} UTC</span>
                <button
                  onClick={() => remove(m)}
                  className="bg-white border-[1.5px] border-input rounded-full px-3 py-[4px] text-[11.5px] font-semibold text-error cursor-pointer hover:border-error"
                >
                  Delete
                </button>
              </span>
            </div>
            <p className="m-0 text-[14.5px] text-[#2A3B4C] whitespace-pre-wrap">
              {m.message}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
