/** @type {import('next').NextConfig} */
const backendUrl =
  process.env.BACKEND_PROXY_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    // On Vercel, proxy API calls through HTTPS (avoids mixed-content blocking HTTP backend).
    if (process.env.VERCEL) {
      return [
        { source: "/api/:path*", destination: `${backendUrl}/api/:path*` },
        { source: "/ws/:path*", destination: `${backendUrl}/ws/:path*` },
        { source: "/health", destination: `${backendUrl}/health` },
        { source: "/uploads/:path*", destination: `${backendUrl}/uploads/:path*` },
      ];
    }
    return [];
  },
};

module.exports = nextConfig;
