/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol:"https", hostname:"image.tmdb.org" },
      { protocol:"https", hostname:"lh3.googleusercontent.com" },
      { protocol:"https", hostname:"avatars.githubusercontent.com" },
    ],
    unoptimized: true,
  },

  // Prevent stale chunk errors after new deployments
  generateBuildId: async () => `build-${Date.now()}`,

  experimental: {
    missingSuspenseWithCSRBailout: false,
  },

  // Headers for security + Stripe webhooks
  async headers() {
    return [
      {
        source: "/api/webhook/:path*",
        headers: [{ key:"Cache-Control", value:"no-store" }],
      },
    ];
  },
};
export default nextConfig;
