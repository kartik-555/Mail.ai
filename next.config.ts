import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/chat",
        destination: "http://127.0.0.1:8000/api/chat", // Proxy to Backend
      },
    ];
  },
};

export default nextConfig;
