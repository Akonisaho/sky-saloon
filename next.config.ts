import type { NextConfig } from "next";

// Browser security headers for every page.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" }, // nobody can embed the site (or the admin) in a hidden frame
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Build log helper: shows which settings the build can see (names only, never values), because a missing one
// fails the build with a confusing message.
if (process.env.VERCEL) {
  const names = ["DATABASE_URL_WEB", "DATABASE_URL_ADMIN", "ADMIN_SESSION_SECRET", "ADMIN_SETUP_CODE", "BREVO_API_KEY", "BREVO_SENDER_EMAIL", "CRON_SECRET"];
  console.log(`[env-check] Vercel environment "${process.env.VERCEL_ENV}": ` + names.map((n) => `${n}=${process.env[n] ? "set" : "MISSING"}`).join(", "));
}

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
