import type { NextConfig } from 'next';
import { redirects } from './src/redirects.ts';

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  agentRules: false,
  reactStrictMode: true,
  typescript: { ignoreBuildErrors: false },
  redirects: async () => redirects,
};

export default config;
