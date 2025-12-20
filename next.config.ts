import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: process.env.NODE_ENV === 'production'
          ? "https://api.langos.top/api/:path*"
          : "http://localhost:5001/api/:path*",
      },
    ];
  },
};

export default nextConfig;
