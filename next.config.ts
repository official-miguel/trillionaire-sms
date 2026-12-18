import path from 'node:path';
import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:4000';

const config: NextConfig = {
  // The dashboard talks to the API through /api/* on the same domain, so login cookies just work.
  // (In production Caddy sends /api/* straight to the API; this rewrite is for local development.)
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/:path*` }];
  },
  poweredByHeader: false,
  // Self-contained build for the Docker image (only affects `next build`)
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../../'),
};

export default config;
