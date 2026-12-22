/** @type {import('next').NextConfig} */
const backendUrl = (process.env.BACKEND_URL || "http://127.0.0.1:5000").replace(/\/+$/, "");

const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  // Set NEXT_OUTPUT=export to build a static site that the Flask server can serve.
  output: process.env.NEXT_OUTPUT === "export" ? "export" : undefined,
  async rewrites() {
    // Static export has no server, so skip rewrites for that build.
    if (process.env.NEXT_OUTPUT === "export") return [];
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
