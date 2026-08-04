/** @type {import('next').NextConfig} */
function getBackendUrl() {
  const raw =
    process.env.BACKEND_PROXY_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8000";
  // Vercel env vars sometimes include accidental whitespace/newlines when pasted.
  const url = raw.replace(/[\r\n\t]/g, "").trim().replace(/\/$/, "");
  if (!/^https?:\/\//i.test(url)) {
    throw new Error(
      `Invalid BACKEND_PROXY_URL: "${raw}" — must start with http:// or https://`
    );
  }
  return url;
}

const backendUrl = getBackendUrl();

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
