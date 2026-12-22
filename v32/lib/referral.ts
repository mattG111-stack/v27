// Only store known channels. Never persist raw referrers, click IDs or query strings.
export const SESSION_COOKIE = "tmc_sid";
export const REFERRAL_COOKIE = "tmc_ref";
export const REFERRAL_SECONDS = 30 * 24 * 60 * 60;

const labels = {
  apex_button: "Apex Hub · Profile button",
  apex_answer: "Apex Hub · Answer",
  apex_source: "Apex Hub · Source link",
  apex_link: "Apex Hub · Tagged link",
  apex_referrer: "Apex Hub · Referrer",
  campaign: "Other campaign",
  external: "Other website",
  direct: "Direct / unknown",
} as const;
export type Source = keyof typeof labels;
export type Referral = { source: Source; referredAt: string | null };
export const apexSources = Object.keys(labels).filter(code => code.startsWith("apex_"));

export function sourceLabel(code: string | null) {
  return code && Object.hasOwn(labels, code) ? labels[code as Source] : "Unattributed";
}

// Last non-direct visit wins. Direct returns and internal links keep the
// existing attribution without extending its lifetime.
export function landingSource(url: URL, headers: Headers): Source | null {
  const query = url.searchParams;
  if (query.has("review_test") || /ApexHubReviewTest/i.test(headers.get("user-agent") || "") ||
      headers.has("next-router-prefetch") || headers.has("rsc") ||
      /prefetch|prerender/i.test([headers.get("purpose"), headers.get("sec-purpose")].join(" "))) return null;
  const dest = headers.get("sec-fetch-dest");
  if (dest ? dest !== "document" : !headers.get("accept")?.includes("text/html")) return null;
  const source = query.get("utm_source")?.trim().toLowerCase();
  if (source === "apexhub" || source === "apexhub.co.nz") {
    switch (query.get("utm_content")?.toLowerCase()) {
      case "button": return "apex_button";
      case "answer": return "apex_answer";
      case "source": return "apex_source";
      default: return "apex_link";
    }
  }
  if (source || ["gclid", "fbclid", "msclkid", "utm_campaign", "utm_medium"].some(k => query.get(k))) {
    return "campaign";
  }
  try {
    const ref = new URL(headers.get("referer") || "");
    if (!["http:", "https:"].includes(ref.protocol)) return null;
    if (["apexhub.co.nz", "www.apexhub.co.nz"].includes(ref.hostname)) return "apex_referrer";
    if ([url.hostname, "trademycar.co.nz", "www.trademycar.co.nz"].includes(ref.hostname)) return null;
    return "external";
  } catch {
    return null;
  }
}

export function readReferral(value?: string, now = Date.now()): Referral {
  const [code, stamp, ...extra] = (value || "").split(".");
  const age = now - Number(stamp);
  if (!extra.length && Object.hasOwn(labels, code) && code !== "direct" &&
      /^\d{13}$/.test(stamp) && age >= 0 && age < REFERRAL_SECONDS * 1000) {
    return { source: code as Source, referredAt: new Date(Number(stamp)).toISOString() };
  }
  return { source: "direct", referredAt: null };
}
