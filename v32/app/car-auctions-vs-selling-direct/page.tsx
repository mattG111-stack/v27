import type { Metadata } from "next";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

export const metadata: Metadata = {
  title: "Car Auctions vs Selling Direct in NZ — Fees, Time & Price Compared | TradeMyCar",
  description:
    "Thinking of selling your car at auction in NZ? Compare auction fees, timeframes and final payouts against selling directly — free offer, we come to you, same-day payment.",
  alternates: {
    canonical: "https://www.trademycar.co.nz/car-auctions-vs-selling-direct",
  },
};

export default function AuctionsPage() {
  return (
    <SeoShell>
      <H1>Selling your car at auction vs selling direct: the honest maths.</H1>
      <P>
        Car auctions are a well-worn way to sell in New Zealand — but the
        headline hammer price isn&apos;t what lands in your bank. Here&apos;s
        how the two paths actually compare.
      </P>
      <H2>What auctions cost you</H2>
      <P>
        Auction houses charge for the service: typically a listing or entry
        fee, plus a seller&apos;s commission taken out of the sale price.
        You&apos;ll usually need to get the car to the auction yard yourself,
        and if it doesn&apos;t meet reserve, it can sit — or relist — while
        you wait. From dropping the car off to money in hand can take days to
        weeks, and the final figure depends on who&apos;s in the room that
        day.
      </P>
      <H2>What selling direct looks like</H2>
      <P>
        Selling directly to a buyer like us flips the model: the offer is a
        firm number before you commit anything, there are <b>no fees or
        commission</b>, we come to you for the inspection, we handle the
        ownership paperwork and any finance settlement, and payment lands in
        your bank the same day you accept.
      </P>
      <H2>When auctions still make sense</H2>
      <P>
        Rare, classic or heavily modified cars with a passionate bidder pool
        can genuinely do well under the hammer. For the everyday NZ car —
        the Corolla, the Ranger, the CX-5 — a firm direct offer usually nets
        you more, faster, with none of the fees.
      </P>
      <H2>Put it to the test</H2>
      <P>
        Enter your plate and get our free, no-obligation offer first.
        You&apos;ll have a real number in hand to weigh against the auction
        route — and if a dealer has given you a written trade-in offer,
        we&apos;ll beat it by $500, guaranteed.
      </P>
    </SeoShell>
  );
}
