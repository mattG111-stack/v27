import webpush from "web-push";
import {
  deletePushSub,
  getSetting,
  listPushSubs,
  setSetting,
} from "@/lib/db";

/**
 * Push notifications for the team: "new lead" and "new contact message".
 *
 * VAPID keys (the identity that push services require) are generated once
 * on first use and stored in the settings table — zero configuration.
 * Staff enable notifications from the dashboard; dead subscriptions are
 * pruned automatically when a push bounces.
 */

export function getVapidKeys(): { publicKey: string; privateKey: string } {
  let publicKey = getSetting("vapid_public");
  let privateKey = getSetting("vapid_private");
  if (!publicKey || !privateKey) {
    const keys = webpush.generateVAPIDKeys();
    publicKey = keys.publicKey;
    privateKey = keys.privateKey;
    setSetting("vapid_public", publicKey);
    setSetting("vapid_private", privateKey);
  }
  return { publicKey, privateKey };
}

export async function sendPushToAll(payload: {
  title: string;
  body: string;
  url: string;
}) {
  const subs = listPushSubs();
  if (subs.length === 0) return;
  const { publicKey, privateKey } = getVapidKeys();
  webpush.setVapidDetails(
    "mailto:admin@trademycar.co.nz",
    publicKey,
    privateKey,
  );
  const body = JSON.stringify(payload);
  await Promise.allSettled(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(JSON.parse(s.sub), body);
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) deletePushSub(s.endpoint); // expired
      }
    }),
  );
}
