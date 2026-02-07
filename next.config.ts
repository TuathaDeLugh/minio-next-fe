import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL('https://bucket.umangsailor.com/**'),new URL('http://localhost:4000/**'),],
  },
};

export default nextConfig;
