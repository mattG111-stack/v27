import type { Metadata } from "next";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

export const metadata: Metadata = {
  title: "Selling a Car With Finance Owing in NZ — How It Works | TradeMyCar",
  description:
    "Can you sell a car that still has money owing in NZ? Yes — here's exactly how finance settlement works, what the PPSR means, and how to get paid the balance same-day.",
  alternates: {
    canonical:
      "https://www.trademycar.co.nz/guides/selling-a-car-with-finance-nz",
  },
};

export default function Guide() {
  return (
    <SeoShell>
      <H1>Selling a car with finance owing: yes, you can — here&apos;s how.</H1>
      <P>
        It&apos;s one of the most common worries we hear: &ldquo;I still owe
        money on it — can I even sell?&rdquo; Yes. Thousands of NZ cars with
        finance owing change hands every month. The loan doesn&apos;t block
        the sale; it just has to be settled as part of it.
      </P>
      <H2>What the PPSR means for your sale</H2>
      <P>
        When you finance a car, the lender registers a security interest on
        the Personal Property Securities Register. Any buyer can look your
        plate up and see it. That&apos;s not a black mark — it simply means
        the lender gets paid before you do when the car sells.
      </P>
      <H2>How settlement actually works</H2>
      <P>
        <b>1.</b> Ask your lender for a settlement figure — the exact amount
        to clear the loan today. <b>2.</b> The buyer pays the lender that
        amount directly. <b>3.</b> You get everything above it. If the car
        sells for $18,000 with $11,000 owing, the lender gets $11,000 and
        $7,000 lands in your account.
      </P>
      <H2>What if you owe more than the car&apos;s worth?</H2>
      <P>
        It happens, especially on newer cars. The sale still works — you
        just top up the difference to clear the loan. Get the settlement
        figure first so there are no surprises.
      </P>
      <H2>The easy version</H2>
      <P>
        Tell us there&apos;s finance owing when you enter your plate (it&apos;s
        one tap in our form). We deal with your lender directly, settle the
        exact figure, and pay you the balance the same day — you never
        juggle the two payments yourself.
      </P>
    </SeoShell>
  );
}
