import type { Metadata } from "next";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

export const metadata: Metadata = {
  title: "We Beat Any Trade-In Offer by $500 — Guaranteed | TradeMyCar NZ",
  description:
    "Got a trade-in offer from a NZ dealer? Bring us the written offer and we'll beat it by $500, guaranteed. Free to use, we come to you, and you're paid the same day.",
  alternates: { canonical: "https://www.trademycar.co.nz/beat-my-trade-in" },
};

export default function BeatTradeInPage() {
  return (
    <SeoShell>
      <H1>We&apos;ll beat any trade-in offer by $500 — guaranteed.</H1>
      <P>
        If a dealer has offered you a trade-in price on your car, you&apos;re
        holding the easiest $500 you&apos;ll ever make. Bring us the offer in
        writing, and we&apos;ll pay you <b>$500 more</b> for the same car.
        No fees, no haggling marathon — and you&apos;re paid the same day.
      </P>
      <H2>How the guarantee works</H2>
      <P>
        <b>1.</b> Get your dealer&apos;s trade-in offer in writing — an
        email, an appraisal sheet or a signed quote all count. <b>2.</b>{" "}
        Enter your plate on our homepage and upload the offer (there&apos;s a
        step for it). <b>3.</b> We inspect the car at your place, confirm
        it matches the offer, and pay you the dealer&apos;s number{" "}
        <b>plus $500</b>, straight to your bank.
      </P>
      <H2>Why we can pay more than a trade-in</H2>
      <P>
        A dealer&apos;s trade-in price has their yard costs, reconditioning
        and resale margin baked in — trading in is the most expensive
        convenience in car selling. We buy directly and run lean, so the
        margin a dealership keeps largely goes to you instead.
      </P>
      <H2>The fine print, in plain English</H2>
      <P>
        The guarantee applies to a genuine written trade-in offer from a NZ
        dealer on the same vehicle, is subject to our inspection, and the
        car needs to be in the condition described — undisclosed damage or
        faults can change the numbers, same as they would at the dealership.
        No written offer yet? Enter your plate anyway — our free,
        no-obligation offer is strong on its own.
      </P>
    </SeoShell>
  );
}
