"use client";

import { useEffect, useState } from "react";

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

type State = "unsupported" | "off" | "on" | "denied" | "working";

/** "Enable notifications" for new leads + contact messages (admins). */
export default function EnableNotifications() {
  const [state, setState] = useState<State>("working");
  const [hint, setHint] = useState("");

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        setState("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        setState("denied");
        return;
      }
      try {
        const reg = await navigator.serviceWorker.register("/sw.js");
        const sub = await reg.pushManager.getSubscription();
        setState(sub ? "on" : "off");
      } catch {
        setState("off");
      }
    })();
  }, []);

  const enable = async () => {
    setState("working");
    setHint("");
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "off");
        return;
      }
      const keyRes = await fetch("/api/admin/push");
      const { publicKey } = (await keyRes.json()) as { publicKey: string };
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
      });
      const save = await fetch("/api/admin/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      setState(save.ok ? "on" : "off");
    } catch {
      setState("off");
      setHint(
        "Couldn't switch on. On iPhone: add this site to your Home Screen first (Share → Add to Home Screen), open it from there, then try again.",
      );
    }
  };

  if (state === "unsupported") return null;
  if (state === "on")
    return (
      <span className="text-[12.5px] font-semibold text-success whitespace-nowrap">
        🔔 Notifications on
      </span>
    );
  if (state === "denied")
    return (
      <span
        className="text-[12px] font-semibold text-muted whitespace-nowrap"
        title="Notifications are blocked in your browser settings for this site."
      >
        🔕 Blocked in browser
      </span>
    );

  return (
    <span className="flex items-center gap-2">
      <button
        onClick={enable}
        disabled={state === "working"}
        className="whitespace-nowrap bg-white border-[1.5px] border-input rounded-full px-4 py-[7px] text-[13px] font-semibold text-[#2A3B4C] cursor-pointer hover:border-accent hover:text-accent disabled:opacity-60"
      >
        {state === "working" ? "…" : "🔔 Enable notifications"}
      </button>
      {hint && (
        <span className="text-[11.5px] text-body-2 max-w-[260px]">{hint}</span>
      )}
    </span>
  );
}
