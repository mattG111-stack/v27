import type { Metadata } from "next";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | TradeMyCar",
  description:
    "TradeMyCar terms and conditions — how our offers work, what our $500 beat-any-trade-in guarantee covers, and the vehicles we buy.",
  alternates: { canonical: "https://www.trademycar.co.nz/terms" },
  robots: "noindex, follow",
};

export default function TermsPage() {
  return (
    <SeoShell>
      <H1>Terms &amp; Conditions</H1>
      <P>
        These terms explain how TradeMyCar works, what our offers mean, and
        what our $500 guarantee covers. They&apos;re written in plain
        English on purpose. By requesting an offer you agree to them.
      </P>

      <H2>1. Our offers</H2>
      <P>
        Any offer we make is an <b>estimate based on the information you
        give us</b> — your vehicle&apos;s details, condition, and photos. It
        is <b>not final until we have physically inspected the vehicle</b>.
        If, on inspection, the car isn&apos;t as described — undisclosed
        damage, mechanical faults, an odometer or records discrepancy,
        outstanding finance you didn&apos;t mention, or any other material
        difference — we may <b>revise or withdraw</b> the offer. You&apos;re
        under no obligation to sell, and we&apos;re under no obligation to
        buy until both sides agree in person.
      </P>

      <H2>2. The vehicles we buy</H2>
      <P>
        We buy most makes and models across New Zealand. As a general
        guide, cars <b>older than 10 years</b> or over{" "}
        <b>160,000 km</b> are assessed case by case — we may still buy them,
        but our automatic $500 guarantee (below) may not apply to them. The
        vehicle must be <b>legally yours to sell</b>, registered in NZ, and
        free of undisclosed defects or obligations.
      </P>

      <H2>3. The $500 beat-any-trade-in guarantee</H2>
      <P>
        We&apos;ll beat a genuine written dealer trade-in offer by $500 — but
        the guarantee exists to beat <b>real, arm&apos;s-length offers</b>,
        not offers arranged to game it. For the guarantee to apply, the
        competing offer must:
      </P>
      <P>
        <b>(a)</b> be a <b>written trade-in offer from a licensed NZ motor
        vehicle dealer</b> (an email, appraisal sheet or signed quote);{" "}
        <b>(b)</b> be <b>genuine and arm&apos;s-length</b> — the same offer
        that dealer would give any customer, not a personal favour or
        &ldquo;mate&apos;s rate&rdquo; created to inflate the number;{" "}
        <b>(c)</b> be <b>current</b>, dated within the last 7 days;{" "}
        <b>(d)</b> be for the <b>same vehicle in the same condition</b> as
        presented to us; and <b>(e)</b> reflect a genuine trade-in valuation.
      </P>
      <P>
        Genuine dealer trade-in offers sit <b>well below a car&apos;s retail
        value</b> — that margin is how dealers operate. Because of this, we
        may <b>decline to apply the guarantee to any offer we reasonably
        believe is not genuine</b>, including an offer that is unusually{" "}
        <b>close to the vehicle&apos;s retail price</b> or that we otherwise
        assess as not arm&apos;s-length. This assessment is at our
        reasonable discretion. The guarantee is also subject to our physical
        inspection and to clauses 1 and 2 above.
      </P>

      <H2>4. Finance owing</H2>
      <P>
        You can sell a car with finance still owing. Tell us when you request
        your offer. We settle the outstanding amount directly with your
        lender and pay you the balance. If more is owing than the car is
        worth, the difference is yours to settle.
      </P>

      <H2>5. Payment &amp; ownership</H2>
      <P>
        On agreement, we pay by bank transfer, usually the same day, and
        handle the NZTA change-of-ownership. Until payment is confirmed and
        ownership transferred, the vehicle remains yours.
      </P>

      <H2>6. Your information</H2>
      <P>
        We use the details and photos you provide only to assess and process
        your sale. We don&apos;t sell your information to third parties. See
        how we handle it in our{" "}
        <a href="/privacy" className="text-accent no-underline hover:underline">
          Privacy Policy
        </a>
        .
      </P>

      <P>
        We use a first-party cookie for up to 30 days to remember which website
        or campaign brought you here. We save the source category and visit time
        with your offer request or message to measure referrals.
      </P>

      <H2>7. General</H2>
      <P>
        These terms are governed by New Zealand law and don&apos;t limit any
        rights you have under the Consumer Guarantees Act or Fair Trading
        Act. We may update these terms from time to time; the version on this
        page at the time you request an offer applies. Questions? Use the
        Contact form on our homepage.
      </P>
      <p className="text-[13.5px] text-body-2 my-4">
        Last updated:{" "}
        {new Date().toLocaleDateString("en-NZ", {
          year: "numeric",
          month: "long",
        })}
        .
      </p>
    </SeoShell>
  );
}
