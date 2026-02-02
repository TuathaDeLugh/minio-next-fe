import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL('https://bucket.umangsailor.com/**')],
  },
};

export default nextConfig;
