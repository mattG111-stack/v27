import type { MetadataRoute } from "next";

const BASE = "https://www.trademycar.co.nz";

export default function sitemap(): MetadataRoute.Sitemap {
  const makes = [
    "toyota", "ford", "mazda", "mitsubishi", "nissan",
    "hyundai", "kia", "suzuki", "honda", "holden",
  ];
  const cities = [
    "auckland",
    "wellington",
    "christchurch",
    "hamilton",
    "tauranga",
    "dunedin",
    "palmerston-north",
    "napier",
  ];
  return [
    { url: `${BASE}/`, priority: 1 },
    { url: `${BASE}/terms`, priority: 0.3 },
    { url: `${BASE}/trade-in-price`, priority: 0.8 },
    { url: `${BASE}/beat-my-trade-in`, priority: 0.9 },
    { url: `${BASE}/car-auctions-vs-selling-direct`, priority: 0.8 },
    { url: `${BASE}/guides/how-to-sell-a-car-nz`, priority: 0.7 },
    { url: `${BASE}/guides/selling-a-car-with-finance-nz`, priority: 0.7 },
    { url: `${BASE}/guides/car-ownership-transfer-nz`, priority: 0.7 },
    ...cities.map((c) => ({ url: `${BASE}/sell-my-car/${c}`, priority: 0.7 })),
    ...makes.map((m) => ({ url: `${BASE}/sell-my/${m}`, priority: 0.7 })),
  ];
}
