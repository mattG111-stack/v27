import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

/**
 * City landing pages: /sell-my-car/auckland etc.
 * Local search ("sell my car auckland") is high-intent and much less
 * competitive than the national terms — classic SEO ground to own.
 */

const CITIES: Record<
  string,
  { name: string; region: string; blurb: string }
> = {
  auckland: {
    name: "Auckland",
    region: "the wider Auckland region — North Shore, West, Central, East and South",
    blurb: "From Albany to Papakura, we're buying cars across Tāmaki Makaurau every day.",
  },
  wellington: {
    name: "Wellington",
    region: "Wellington, Porirua, the Hutt Valley and the Kāpiti Coast",
    blurb: "We cover the whole capital region — city apartments to Upper Hutt driveways.",
  },
  christchurch: {
    name: "Christchurch",
    region: "Christchurch and the wider Canterbury region",
    blurb: "Buying across Ōtautahi and Canterbury, from Rangiora to Rolleston.",
  },
  hamilton: {
    name: "Hamilton",
    region: "Hamilton and the Waikato",
    blurb: "Kirikiriroa and the surrounding Waikato are core territory for us.",
  },
  tauranga: {
    name: "Tauranga",
    region: "Tauranga, Mount Maunganui, Pāpāmoa and the Bay of Plenty",
    blurb: "We're regularly buying across the Bay — utes especially.",
  },
  dunedin: {
    name: "Dunedin",
    region: "Dunedin and coastal Otago",
    blurb: "From North East Valley to Mosgiel, we come to you.",
  },
  "palmerston-north": {
    name: "Palmerston North",
    region: "Palmerston North and the Manawatū",
    blurb: "Buying across the Manawatū — no need to bring the car anywhere.",
  },
  napier: {
    name: "Napier",
    region: "Napier, Hastings and Hawke's Bay",
    blurb: "We cover the whole Bay, Napier to Havelock North.",
  },
};

export function generateStaticParams() {
  return Object.keys(CITIES).map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const c = CITIES[city];
  if (!c) return {};
  return {
    title: `Sell My Car ${c.name} — Free Offer, We Come To You | TradeMyCar`,
    description: `Selling your car in ${c.name}? Get a free, no-obligation offer in 60 seconds. We come to you anywhere in ${c.region}, pay the same day, and beat any written trade-in offer by $500.`,
    alternates: {
      canonical: `https://www.trademycar.co.nz/sell-my-car/${city}`,
    },
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const c = CITIES[city];
  if (!c) notFound();

  return (
    <SeoShell>
      <H1>Sell your car in {c.name} — sorted in an afternoon.</H1>
      <P>
        Selling a car in {c.name} usually means listings, tyre-kickers and
        no-shows — or a trade-in offer that feels light. We do it
        differently: enter your plate, get a free no-obligation offer, and
        we come to you anywhere in {c.region}. {c.blurb}
      </P>
      <H2>How it works in {c.name}</H2>
      <P>
        <b>1.</b> Enter your plate — we pull up your car&apos;s details in
        seconds. <b>2.</b> Snap a few photos on your phone. <b>3.</b> We
        inspect at your home or work in {c.name}, make a firm offer, and
        payment lands in your bank the same day. Ownership paperwork and any
        finance settlement — handled by us.
      </P>
      <H2>Got a trade-in offer from a {c.name} dealer?</H2>
      <P>
        Perfect. Get it in writing and we&apos;ll beat it by{" "}
        <b>$500, guaranteed</b>. That&apos;s the fastest way to know
        you&apos;re getting a fair price for your car.
      </P>
    </SeoShell>
  );
}
