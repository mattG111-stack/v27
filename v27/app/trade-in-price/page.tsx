import type { Metadata } from "next";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

export const metadata: Metadata = {
  title: "Trade-In Price NZ — What's Your Car Really Worth? | TradeMyCar",
  description:
    "Wondering what trade-in price you'll get for your car in NZ? See what affects your car's value, why dealer trade-in offers run low, and how to get $500 more — guaranteed.",
  alternates: { canonical: "https://www.trademycar.co.nz/trade-in-price" },
};

export default function TradeInPricePage() {
  return (
    <SeoShell>
      <H1>
        Trade-in prices in NZ: what your car&apos;s really worth — and how to
        get more.
      </H1>
      <P>
        When you trade your car in at a dealership, the number they offer is
        almost never the car&apos;s real market value. Dealers price
        trade-ins to leave room for reconditioning, yard time, and their
        margin — which typically means the offer lands well under what your
        car would fetch sold directly.
      </P>
      <H2>What actually affects your trade-in price</H2>
      <P>
        The big five: <b>kilometres</b> (lower is worth real money),{" "}
        <b>service history</b> (a stamped book adds confidence and dollars),{" "}
        <b>condition</b> (tidy panels, healthy tyres, clean interior),{" "}
        <b>popularity</b> (utes, hybrids and common SUVs hold value best in
        NZ), and <b>finance owing</b> (doesn&apos;t stop a sale — it just
        gets settled from the price).
      </P>
      <H2>Why trade-in offers run low</H2>
      <P>
        A dealer taking your trade wears every cost that follows: grooming,
        mechanical checks, advertising, and the weeks it might sit on the
        yard. Their offer prices all of that in. It&apos;s not a scam —
        it&apos;s just a business model that pays you least of all your
        options.
      </P>
      <H2>How to get a better price — with proof</H2>
      <P>
        Get the dealer&apos;s trade-in offer in writing, then bring it to
        us. <b>We guarantee to beat any written trade-in offer by $500</b> —
        and we still come to you, handle the paperwork, and pay the same
        day. If you don&apos;t have a written offer, no problem: enter your
        plate and we&apos;ll make you a free, no-obligation offer based on
        your car&apos;s actual details.
      </P>
    </SeoShell>
  );
}
