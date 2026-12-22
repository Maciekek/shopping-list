import { defaultCache } from '@serwist/next/worker';
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';
import { Serwist } from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * App shell and static assets are precached; pages and data use Serwist's
 * defaults (network first for documents, so a list opened recently still
 * shows offline, read-only). Writes need the network; there is no queue.
 */
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
  fallbacks: {
    entries: [
      {
        url: '/~offline',
        matcher({ request }) {
          return request.destination === 'document';
        }
      }
    ]
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.headers.get('accept')?.includes('text/event-stream')) {
    event.stopImmediatePropagation();
  }
});

serwist.addEventListeners();
