import { imageHosts } from './image-hosts.config.mjs';

// Build untuk GitHub Pages: GITHUB_PAGES=true npm run build  (hasil statis di folder "out")
const isPages = process.env.GITHUB_PAGES === 'true';
const basePath = isPages ? '/KueSPKK' : '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isPages && { output: 'export', basePath }),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  productionBrowserSourceMaps: true,
  distDir: process.env.DIST_DIR || '.next',
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: isPages,
    remotePatterns: imageHosts,
    minimumCacheTTL: 60,
    qualities: [75, 85, 100],
  },
  webpack(
    config,
    {
      dev: dev
    }
  ) {
    if (dev) {
      config.module.rules.push({
        test: /\.(jsx|tsx)$/,
        exclude: [/node_modules/],
        use: [{
          loader: '@dhiwise/component-tagger/nextLoader',
        }],
      });
      const ignoredPaths = (process.env.WATCH_IGNORED_PATHS || '')
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      config.watchOptions = {
        ignored: ignoredPaths.length
          ? ignoredPaths.map((p) => `**/${p.replace(/^\/+|\/+$/g, '')}/**`)
          : undefined,
      };
    }
    return config;
  },
};
export default nextConfig;