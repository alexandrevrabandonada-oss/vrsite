/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
};

module.exports = nextConfig;

// injected by script
module.exports = Object.assign(module.exports||{}, { images: { unoptimized: true } });
