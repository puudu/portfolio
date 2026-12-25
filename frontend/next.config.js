const isDev = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Evita que `next dev` genere un AGENTS.md en el repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    // Next bloquea por defecto las imágenes servidas desde IPs locales.
    dangerouslyAllowLocalIP: isDev,
    remotePatterns: [
      {
        protocol: "https",
        hostname: process.env.NEXT_PUBLIC_BACKEND_HOST_NAME,
        pathname: "**",
      },
      ...(isDev
        ? [
            {
              protocol: "http",
              hostname: process.env.NEXT_PUBLIC_BACKEND_HOST_NAME,
              pathname: "**",
            },
          ]
        : []),
    ],
  },
};

module.exports = nextConfig;
