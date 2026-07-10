import type { Metadata } from "next";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

export const metadata: Metadata = {
  title: "How to Sell a Car in NZ (2026): The Complete Checklist | TradeMyCar",
  description:
    "Everything you need to sell a car in New Zealand: paperwork, ownership transfer, PPSR checks, pricing, and avoiding time-wasters — plus the fastest way to a same-day sale.",
  alternates: {
    canonical: "https://www.trademycar.co.nz/guides/how-to-sell-a-car-nz",
  },
};

export default function Guide() {
  return (
    <SeoShell>
      <H1>How to sell a car in NZ: the complete checklist.</H1>
      <P>
        Selling a car in New Zealand is straightforward once you know the
        steps — but skipping one can cost you money or leave you legally
        responsible for a car you no longer own. Here&apos;s the whole
        process, in order.
      </P>
      <H2>1. Get your paperwork straight</H2>
      <P>
        Have the current rego on hand, a current WOF if you&apos;re selling
        privately (legally required unless sold &ldquo;as is, where
        is&rdquo;), and your service records — a stamped service book
        reliably adds money to any offer.
      </P>
      <H2>2. Know what&apos;s owing</H2>
      <P>
        If there&apos;s finance on the car, it&apos;s registered against the
        vehicle on the PPSR (Personal Property Securities Register), and any
        buyer can check. It doesn&apos;t stop a sale — the finance just gets
        settled from the sale price — but be upfront about it.
      </P>
      <H2>3. Price it realistically</H2>
      <P>
        Look at what the same make, model, year and kilometres are actually
        listed for — then remember listed prices aren&apos;t sold prices.
        Private sale usually nets the most on paper but costs you weeks of
        messages, no-shows and negotiation; trade-in pays least; a direct
        buyer sits in between with none of the hassle.
      </P>
      <H2>4. Transfer ownership properly — same day</H2>
      <P>
        When the car sells, <b>both</b> of you need to act: the buyer
        notifies NZTA they&apos;ve acquired the vehicle, and you notify NZTA
        you&apos;ve sold it — online in minutes or at an NZTA agent. Do your
        half immediately: until you do, speeding tickets, tolls and parking
        fines from the new owner can land on you.
      </P>
      <H2>5. Get paid safely</H2>
      <P>
        Bank transfer, cleared before the car leaves. Never hand over keys
        against a &ldquo;payment screenshot&rdquo;.
      </P>
      <H2>The shortcut</H2>
      <P>
        We compress all of the above into one afternoon: enter your plate,
        get a free offer, we come to you, handle the ownership paperwork and
        any finance settlement, and pay the same day — and if a dealer has
        given you a written trade-in offer, we beat it by $500.
      </P>
    </SeoShell>
  );
}
