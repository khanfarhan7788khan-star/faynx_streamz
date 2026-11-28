/** @type {import('next').NextConfig} */
if (process.env.NODE_ENV === "development") {
  const { initOpenNextCloudflareForDev } = await import("@opennextjs/cloudflare");
  await initOpenNextCloudflareForDev();
}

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

  // Headers for static assets
  async headers() {
    return [
      {
        source: "/(favicon.ico|favicon-16x16.png|favicon-32x32.png|apple-touch-icon.png|android-chrome-192x192.png|android-chrome-512x512.png|site.webmanifest|sw.js)",
        headers: [{ key:"Cache-Control", value:"public, max-age=0, must-revalidate" }],
      },
    ];
  },
};
export default nextConfig;
