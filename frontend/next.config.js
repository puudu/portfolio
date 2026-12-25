/** @type {import('next').NextConfig} */
const nextConfig = {
  // Evita que `next dev` genere un AGENTS.md en el repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

module.exports = nextConfig;
