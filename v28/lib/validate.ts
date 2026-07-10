/**
 * Lead quality checks — used on BOTH the form (friendly messages) and the
 * server (hard rejection), so junk can't be submitted by bypassing the UI.
 *
 * Honest note on names: no check can know a plausible name is fake. These
 * catch the obvious rubbish (gibberish, "test", digits); the phone check
 * carries the real weight since the follow-up call verifies the person.
 */

const JUNK_NAMES = new Set([
  "test", "testing", "asdf", "asdfasdf", "qwerty", "abc", "abcd", "aaa",
  "na", "n/a", "none", "no", "name", "firstname", "fake", "anon",
  "anonymous", "unknown", "asd", "sdf", "xxx", "zzz",
]);

export function checkName(raw: string): string | null {
  const name = raw.trim();
  if (name.length < 2) return "Pop in your name so we know who to ask for.";
  // Letters (incl. macrons/accents), spaces, hyphens, apostrophes only.
  if (!/^[\p{L}][\p{L}' -]*$/u.test(name))
    return "Your name should only contain letters.";
  const lowered = name.toLowerCase().replace(/[^a-z]/g, "");
  if (JUNK_NAMES.has(lowered))
    return "That doesn't look like a real name — we need it for the call.";
  // Same character repeated (aaaaa, bbbb)
  if (/^(.)\1+$/.test(lowered)) return "That doesn't look like a real name.";
  return null;
}

/** NZ mobiles: 02x numbers, with or without +64. */
export function checkNzMobile(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("64")) digits = "0" + digits.slice(2);
  if (!/^02\d{7,9}$/.test(digits))
    return "That doesn't look like a NZ mobile (e.g. 021 123 4567).";
  // All-same or obvious sequences
  if (/^(\d)\1+$/.test(digits.slice(1)))
    return "That doesn't look like a real mobile number.";
  return null;
}

export function checkEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) return null; // optional
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    return "That email doesn't look right — check for typos.";
  return null;
}

/** Combined server-side verdict. Returns first problem or null if clean. */
export function checkLead(l: {
  name?: string;
  phone?: string;
  email?: string;
}): string | null {
  return (
    checkName(String(l.name ?? "")) ||
    checkNzMobile(String(l.phone ?? "")) ||
    checkEmail(String(l.email ?? ""))
  );
}
