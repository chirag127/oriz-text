import withSerwistInit from '@serwist/next';

// Served under oriz.in/text/ by a static-assets-only Worker with assets.base_path = "/text".
// Next.js basePath puts all HTML routes and _next/static assets under /text/.
export const BASE_PATH = '/text';
const isProd = process.env.NODE_ENV === 'production';

const withSerwist = withSerwistInit({
  swSrc: 'app/sw.ts',
  swDest: 'public/sw.js',
  register: false,
  disable: !isProd,
  globPublicPatterns: ['manifest.webmanifest', 'favicon.svg', 'icons/*.png'],
  manifestTransforms: [
    async entries => ({
      manifest: entries.map(entry => ({
        ...entry,
        url: entry.url.replaceAll('\\', '/'),
      })),
      warnings: [],
    }),
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: BASE_PATH,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', '@base-ui/react'],
  },
};

export default withSerwist(nextConfig);
