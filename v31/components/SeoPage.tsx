import Link from "next/link";
import { Logo } from "@/components/icons";

/**
 * Shared shell for SEO landing pages: consistent header, big CTA back to
 * the plate box on the homepage, light footer with internal links
 * (internal linking helps every page rank).
 */
export function SeoShell({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-[12px] border-b border-hairline">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6 h-[66px] flex items-center justify-between gap-3">
          <Link href="/" className="no-underline">
            <Logo size={40} />
          </Link>
          <Link
            href="/"
            className="flex-none whitespace-nowrap bg-accent text-white font-semibold text-[13px] px-[14px] py-[9px] sm:text-[14px] sm:px-[18px] sm:py-[11px] rounded-full no-underline hover:brightness-[1.12]"
          >
            Get my offer
          </Link>
        </div>
      </header>
      <main className="max-w-[860px] mx-auto px-6 py-12">{children}</main>
      <section className="bg-accent text-center py-[64px]">
        <div className="max-w-[640px] mx-auto px-6">
          <h2 className="font-display font-extrabold text-[clamp(26px,5vw,38px)] tracking-[-.02em] text-white m-0 leading-[1.1]">
            Get a free offer on your car today.
          </h2>
          <p className="text-[#D3E2FB] text-[16px] mt-3 mb-6">
            Enter your plate — takes 60 seconds. We come to you and pay the
            same day.
          </p>
          <Link
            href="/"
            className="inline-block bg-white text-accent font-semibold text-[16px] px-[30px] py-4 rounded-full no-underline hover:brightness-95"
          >
            Get my offer →
          </Link>
        </div>
      </section>
      <footer className="bg-alt text-body-2 text-[13.5px] py-8 border-t border-hairline">
        <div className="max-w-[860px] mx-auto px-6">
          <SeoLinks />
          <p className="mt-4 mb-0 opacity-70 text-[12px]">
            TradeMyCar.co.nz — we buy cars anywhere in New Zealand. Free,
            no-obligation offers · same-day payment · we beat any written
            trade-in offer by $500.
          </p>
          <p className="mt-2 mb-0 text-[12px]">
            <a href="/terms" className="text-accent no-underline hover:underline">
              Terms &amp; Conditions
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export function SeoLinks() {
  return (
    <p className="m-0 leading-[2]">
      <b className="text-ink-3">Popular:</b>{" "}
      <Link href="/beat-my-trade-in" className="text-accent no-underline hover:underline">We beat any trade-in offer by $500</Link>
      {" · "}
      <Link href="/trade-in-price" className="text-accent no-underline hover:underline">Trade-in prices NZ</Link>
      {" · "}
      <Link href="/car-auctions-vs-selling-direct" className="text-accent no-underline hover:underline">Auctions vs selling direct</Link>
      {" · "}
      <Link href="/sell-my-car/auckland" className="text-accent no-underline hover:underline">Sell my car Auckland</Link>
      {" · "}
      <Link href="/sell-my-car/wellington" className="text-accent no-underline hover:underline">Wellington</Link>
      {" · "}
      <Link href="/sell-my-car/christchurch" className="text-accent no-underline hover:underline">Christchurch</Link>
      {" · "}
      <Link href="/sell-my-car/hamilton" className="text-accent no-underline hover:underline">Hamilton</Link>
      {" · "}
      <Link href="/sell-my-car/tauranga" className="text-accent no-underline hover:underline">Tauranga</Link>
      {" · "}
      <Link href="/sell-my-car/dunedin" className="text-accent no-underline hover:underline">Dunedin</Link>
      <br />
      <b className="text-ink-3">By make:</b>{" "}
      <Link href="/sell-my/toyota" className="text-accent no-underline hover:underline">Toyota</Link>
      {" · "}
      <Link href="/sell-my/ford" className="text-accent no-underline hover:underline">Ford</Link>
      {" · "}
      <Link href="/sell-my/mazda" className="text-accent no-underline hover:underline">Mazda</Link>
      {" · "}
      <Link href="/sell-my/mitsubishi" className="text-accent no-underline hover:underline">Mitsubishi</Link>
      {" · "}
      <Link href="/sell-my/nissan" className="text-accent no-underline hover:underline">Nissan</Link>
      {" · "}
      <Link href="/sell-my/hyundai" className="text-accent no-underline hover:underline">Hyundai</Link>
      {" · "}
      <Link href="/sell-my/kia" className="text-accent no-underline hover:underline">Kia</Link>
      {" · "}
      <Link href="/sell-my/suzuki" className="text-accent no-underline hover:underline">Suzuki</Link>
      {" · "}
      <Link href="/sell-my/honda" className="text-accent no-underline hover:underline">Honda</Link>
      {" · "}
      <Link href="/sell-my/holden" className="text-accent no-underline hover:underline">Holden</Link>
      <br />
      <b className="text-ink-3">Guides:</b>{" "}
      <Link href="/guides/how-to-sell-a-car-nz" className="text-accent no-underline hover:underline">How to sell a car in NZ</Link>
      {" · "}
      <Link href="/guides/selling-a-car-with-finance-nz" className="text-accent no-underline hover:underline">Selling with finance owing</Link>
      {" · "}
      <Link href="/guides/car-ownership-transfer-nz" className="text-accent no-underline hover:underline">Ownership transfer</Link>
    </p>
  );
}

export function H1({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-display font-extrabold text-[clamp(30px,5.5vw,46px)] leading-[1.08] tracking-[-.02em] text-ink m-0">
      {children}
    </h1>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display font-extrabold text-[24px] tracking-[-.01em] text-ink-2 mt-10 mb-3">
      {children}
    </h2>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[16.5px] text-body leading-[1.65] my-4">{children}</p>;
}
