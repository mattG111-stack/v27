"use client";

import { useEffect, useState } from "react";
import MarketingSite from "@/components/MarketingSite";
import OfferFlow from "@/components/OfferFlow";
import { track } from "@/lib/track";
import type { Review } from "@/lib/db";

export type SavedContact = { name: string; phone: string; email: string };

export default function App({ reviews }: { reviews: Review[] }) {
  const [view, setView] = useState<"site" | "flow">("site");
  const [plate, setPlate] = useState("");
  // Remembered after a successful submission so "Sell another car"
  // doesn't make them retype their details. Lives only for this visit.
  const [savedContact, setSavedContact] = useState<SavedContact | null>(null);

  useEffect(() => {
    track("visit");
  }, []);

  const start = () => {
    if (plate.trim().length < 2) {
      const input = document.getElementById("plateInput");
      input?.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    track("flow_started");
    setView("flow");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exitFlow = () => {
    setView("site");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const sellAnother = () => {
    setPlate("");
    setView("site");
    window.scrollTo({ top: 0, behavior: "smooth" });
    // Focus the plate box once the homepage is back on screen.
    setTimeout(() => {
      const input = document.getElementById("plateInput") as HTMLInputElement | null;
      try {
        input?.focus({ preventScroll: true });
      } catch {
        input?.focus();
      }
    }, 350);
  };

  return view === "site" ? (
    <MarketingSite
      plate={plate}
      onPlateChange={setPlate}
      onStart={start}
      reviews={reviews}
    />
  ) : (
    <OfferFlow
      plate={plate}
      onExit={exitFlow}
      onSellAnother={sellAnother}
      initialContact={savedContact}
      onLeadSubmitted={setSavedContact}
    />
  );
}
