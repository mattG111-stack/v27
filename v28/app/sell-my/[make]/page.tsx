import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

/**
 * Make pages: /sell-my/toyota etc. — catch "sell my Toyota / Hilux" style
 * searches for NZ's most-sold makes.
 */
const MAKES: Record<
  string,
  { name: string; models: string; note: string; hold: string }
> = {
  toyota: {
    name: "Toyota",
    models: "Hilux, Corolla, RAV4, Land Cruiser, Aqua and Yaris",
    note: "Toyotas are the most-wanted used cars in the country — dependable resale demand means strong offers, especially for Hilux and RAV4.",
    hold: "Toyotas hold value better than any mainstream make in NZ; tidy Hiluxes with service history are gold.",
  },
  ford: {
    name: "Ford",
    models: "Ranger, Everest, Focus and Territory",
    note: "The Ranger has been NZ's best-selling vehicle for years — the used market for them is deep and quick.",
    hold: "Well-kept Rangers, particularly XLT and Wildtrak, move fast and price strongly.",
  },
  mazda: {
    name: "Mazda",
    models: "CX-5, Demio, Axela, Atenza and BT-50",
    note: "Mazdas are a Kiwi favourite for reliability-per-dollar, and the CX-5 is one of the easiest cars in NZ to resell.",
    hold: "CX-5s and low-km Demios hold value well; Takami and Limited trims add real money.",
  },
  mitsubishi: {
    name: "Mitsubishi",
    models: "Triton, Outlander, ASX and Pajero",
    note: "Strong ute and family-SUV demand keeps Mitsubishi resale healthy, especially Tritons with service history.",
    hold: "Outlander PHEVs and tidy Tritons are consistently sought after.",
  },
  nissan: {
    name: "Nissan",
    models: "Navara, X-Trail, Qashqai and Leaf",
    note: "From workhorse Navaras to Leafs (NZ's most common EV), there's steady buyer demand across the Nissan range.",
    hold: "Leaf values depend heavily on battery health — we assess fairly rather than lowballing.",
  },
  hyundai: {
    name: "Hyundai",
    models: "Tucson, Santa Fe, Kona and i30",
    note: "Hyundai's long warranties mean later-model ones are easy to move on — good news for your offer.",
    hold: "Tucsons and Santa Fes with remaining warranty attract strong interest.",
  },
  kia: {
    name: "Kia",
    models: "Sportage, Seltos, Sorento and Picanto",
    note: "Kia has been one of NZ's top-selling brands for years, and used demand has followed.",
    hold: "Sportage and Seltos resale is among the strongest of any recent make.",
  },
  suzuki: {
    name: "Suzuki",
    models: "Swift, Vitara, Jimny and S-Cross",
    note: "Swifts are perennial first-car favourites and Jimnys have a cult following — both sell themselves.",
    hold: "Jimnys famously hold value like almost nothing else on the road.",
  },
  honda: {
    name: "Honda",
    models: "Civic, CR-V, Jazz/Fit and HR-V",
    note: "Hondas have a loyal NZ following for longevity — high-km examples still attract genuine buyers.",
    hold: "Jazz/Fit and CR-V are dependable sellers at every age.",
  },
  holden: {
    name: "Holden",
    models: "Colorado, Commodore, Captiva and Trax",
    note: "Holden may be gone as a brand, but Colorados and Commodores still have real followings — and we still buy them.",
    hold: "Utes and V8 Commodores hold interest; we'll give you a straight answer on the rest.",
  },
};

export function generateStaticParams() {
  return Object.keys(MAKES).map((make) => ({ make }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ make: string }>;
}): Promise<Metadata> {
  const { make } = await params;
  const m = MAKES[make];
  if (!m) return {};
  return {
    title: `Sell My ${m.name} NZ — Free Offer, Paid Same Day | TradeMyCar`,
    description: `Selling your ${m.name} in NZ? Get a free, no-obligation offer in 60 seconds. We buy ${m.models} — we come to you, pay same day, and beat any written trade-in offer by $500.`,
    alternates: {
      canonical: `https://www.trademycar.co.nz/sell-my/${make}`,
    },
  };
}

export default async function MakePage({
  params,
}: {
  params: Promise<{ make: string }>;
}) {
  const { make } = await params;
  const m = MAKES[make];
  if (!m) notFound();

  return (
    <SeoShell>
      <H1>Sell your {m.name} — free offer, paid the same day.</H1>
      <P>
        Thinking of selling your {m.name}? {m.note} Enter your plate on our
        homepage, we pull up your car&apos;s details, and you&apos;ll have a
        free, no-obligation offer with none of the listing-and-waiting grind.
      </P>
      <H2>{m.name}s we buy</H2>
      <P>
        All of them — {m.models}, petrol, diesel, hybrid or EV, low kms or
        high, finance owing or not. {m.hold}
      </P>
      <H2>What your {m.name} is worth</H2>
      <P>
        The honest factors: kilometres, service history, condition, and how
        in-demand your exact model and trim are right now. A dealer&apos;s
        trade-in offer will price their margin into it — which is why, if
        you have one in writing, <b>we&apos;ll beat it by $500,
        guaranteed</b>.
      </P>
      <H2>How it works</H2>
      <P>
        Plate in → few photos on your phone → we come to you anywhere in NZ,
        confirm the car, and pay straight into your bank the same day.
        Ownership paperwork and any finance settlement — handled.
      </P>
    </SeoShell>
  );
}
