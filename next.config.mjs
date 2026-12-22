import { createHash, randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import createNextIntlPlugin from 'next-intl/plugin';
import withSerwistInit from '@serwist/next';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const publicDir = new URL('./public/', import.meta.url);
const publicEntries = readdirSync(publicDir)
  .filter((file) => !/^(sw|swe-worker-.*)\.js(\.map)?$/.test(file))
  .map((file) => ({
    url: `/${file}`,
    revision: createHash('md5').update(readFileSync(new URL(file, publicDir))).digest('hex')
  }));

const withSerwist = withSerwistInit({
  swSrc: 'app/sw.ts',
  swDest: 'public/sw.js',
  additionalPrecacheEntries: [...publicEntries, { url: '/~offline', revision: randomUUID() }],
  // The service worker is only useful (and only buildable) in production.
  disable: process.env.NODE_ENV === 'development'
});

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  outputFileTracingRoot: import.meta.dirname,
  // Shown in the footer; bump "version" in package.json with each release.
  env: {
    NEXT_PUBLIC_APP_VERSION: version
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com'
      },
      {
        protocol: 'https',
        hostname: 'avatar.vercel.sh'
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com'
      }
    ]
  }
};

export default withSerwist(withNextIntl(nextConfig));
