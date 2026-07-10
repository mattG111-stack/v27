import type { Metadata } from "next";
import { SeoShell, H1, H2, P } from "@/components/SeoPage";

export const metadata: Metadata = {
  title: "Car Ownership Transfer NZ — How to Change Ownership When Selling | TradeMyCar",
  description:
    "How to transfer car ownership in NZ when you sell: what the seller must do, what the buyer must do, and why doing it same-day protects you from the new owner's fines.",
  alternates: {
    canonical:
      "https://www.trademycar.co.nz/guides/car-ownership-transfer-nz",
  },
};

export default function Guide() {
  return (
    <SeoShell>
      <H1>Transferring car ownership in NZ: the 10-minute job that protects you.</H1>
      <P>
        The ownership transfer is the most skipped step in private car sales
        — and skipping it is how sellers end up with someone else&apos;s
        speeding tickets. Here&apos;s exactly who does what.
      </P>
      <H2>What you do as the seller</H2>
      <P>
        Notify NZTA that you&apos;ve sold the vehicle — you can do it online
        in a few minutes or at an NZTA agent. Do it the same day the car
        leaves your driveway. Once processed, you&apos;re no longer the
        registered person, and anything the new owner does in the car —
        tolls, tickets, parking fines — is their problem, not yours.
      </P>
      <H2>What the buyer does</H2>
      <P>
        The buyer separately notifies NZTA that they&apos;ve acquired the
        vehicle, paying the small transfer fee. Both notifications together
        complete the change. Don&apos;t rely on the buyer doing their half —
        your own notification is what protects you, and it doesn&apos;t
        depend on theirs.
      </P>
      <H2>What ownership transfer is not</H2>
      <P>
        The &ldquo;registered person&rdquo; on NZTA&apos;s books isn&apos;t
        proof of legal ownership — it&apos;s about who&apos;s responsible
        for the vehicle. That&apos;s also why a PPSR check matters when
        buying: money can be owing on a car regardless of whose name is on
        the rego.
      </P>
      <H2>Sell to us and skip the admin</H2>
      <P>
        When we buy your car, the ownership paperwork is handled on the spot
        as part of the deal — one less thing to remember on sale day.
      </P>
    </SeoShell>
  );
}
