import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  // Don't precache hashed chunks (they 404 after rebuild or on different host/port)
  workboxOptions: {
    exclude: [
      /\/_next\/static\/chunks\/[^/]+\.js$/,
      /\/_next\/static\/[^/]+\/[^/]+\.js$/,
    ],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
};

export default withPWA(nextConfig);
