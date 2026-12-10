'use client';

import { useEffect } from 'react';

const SW_URL = '/text/sw.js';

/** Registers the Serwist service worker in production builds. Renders nothing. */
export function SwRegister(): null {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register(SW_URL, { scope: '/text/' }).catch(() => {
      // Offline cache is optional.
    });
  }, []);
  return null;
}
