import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      //  Your backend
      {
        protocol: "https",
        hostname: "localhost",
        port: "7228",
        pathname: "/**",
      },
      // DiceBear avatars
      {
        protocol: "https",
        hostname: "api.dicebear.com",
        pathname: "/**",
      },
      //  Facebook static icons (optional but recommended)
      {
        protocol: "https",
        hostname: "static.xx.fbcdn.net",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
