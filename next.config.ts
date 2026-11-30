import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  // Sertifikat rasmi/PDF'i serverda chiziladi — shriftlar va logotip diskdan
  // o'qiladi. Ular serverless funksiyaga albatta qo'shilishi uchun.
  outputFileTracingIncludes: {
    "/sertifikat/**": [
      "./assets/certificates/**/*",
      "./assets/fonts/**/*",
      "./public/assets/brand/png/certificate-logo.png",
      "./public/assets/brand/signature/**/*",
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/hamkor/:slug",
        destination: "https://yoshlarwiki-admin.vercel.app/hamkor/:slug",
      },
    ];
  },
  async redirects() {
    return [
      { source: "/ariza-topshirish", destination: "/ariza", permanent: true },
      { source: "/qidiruv", destination: "/yoshlar", permanent: true },
    ];
  },
};

export default nextConfig;
