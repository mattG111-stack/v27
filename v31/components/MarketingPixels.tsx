"use client";

import { useEffect } from "react";

/**
 * Loads Meta Pixel + Google tag when the owner has set IDs in the
 * dashboard. This "tags" every visitor so you can retarget them with
 * cheap display/social ads. Loaded client-side so the site stays fast
 * and pages stay static.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    _tmcPixelsLoaded?: boolean;
  }
}

export default function MarketingPixels() {
  useEffect(() => {
    if (window._tmcPixelsLoaded) return;
    window._tmcPixelsLoaded = true;
    (async () => {
      try {
        const res = await fetch("/api/pixels");
        const { metaPixelId, googleTagId } = (await res.json()) as {
          metaPixelId: string;
          googleTagId: string;
        };

        if (metaPixelId) {
          const s = document.createElement("script");
          s.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`;
          document.head.appendChild(s);
        }

        if (googleTagId) {
          const lib = document.createElement("script");
          lib.async = true;
          lib.src = `https://www.googletagmanager.com/gtag/js?id=${googleTagId}`;
          document.head.appendChild(lib);
          window.dataLayer = window.dataLayer || [];
          window.gtag = function gtag(...args: unknown[]) {
            window.dataLayer!.push(args);
          };
          window.gtag("js", new Date());
          window.gtag("config", googleTagId);
        }
      } catch {
        /* tags must never break the site */
      }
    })();
  }, []);

  return null;
}

/** Fire a "lead" conversion on both platforms (call after submission). */
export function fireLeadConversion() {
  try {
    window.fbq?.("track", "Lead");
    window.gtag?.("event", "generate_lead");
  } catch {
    /* never break the flow */
  }
}
