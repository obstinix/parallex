import type { NextConfig } from 'next';

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  agentRules: false,
  reactStrictMode: true,
  typescript: { ignoreBuildErrors: false },
};

export default config;
