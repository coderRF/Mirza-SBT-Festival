/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  webpack: config => {
    config.resolve.fallback = {
      fs: false,
      net: false,
      tls: false
    };
    return config;
  },
  images: {
    domains: ['i.ibb.co'],
  },
  experimental: {
    esmExternals: 'loose'
  }
}

module.exports = nextConfig