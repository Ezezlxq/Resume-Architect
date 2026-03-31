/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== "production";

const nextConfig = {
  // Static export is only needed for production build (used by Dockerfile)
  // In dev mode (`next dev`), output is unset so rewrites work normally
  ...(isDev ? {} : { output: "export", trailingSlash: true }),

  // Proxy /api/* to FastAPI — only active in dev mode
  ...(isDev && {
    async rewrites() {
      return [
        {
          source: "/api/:path*",
          destination: "http://localhost:8000/api/:path*",
        },
      ];
    },
  }),

  // Allow large file uploads through the Next.js proxy
  // Without this, multipart form uploads fail with 500
  experimental: {
    proxyTimeout: 120_000, // 2 minutes for AI processing
  },
};

module.exports = nextConfig;
