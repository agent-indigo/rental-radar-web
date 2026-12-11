import {NextConfig} from 'next'
const url: string = `http${process.env.NODE_ENV === 'development' ? '' : 's'}://${process.env.VERCEL_URL ?? 'localhost:3000'}`
const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_DOMAIN: url,
    NEXT_PUBLIC_API_DOMAIN: `${url}/api`
  },
  images: {
    remotePatterns: [{
      protocol: 'https',
      hostname: 'lh3.googleusercontent.com',
      pathname: '**'
    }, {
      protocol: 'https',
      hostname: 'res.cloudinary.com',
      pathname: '**'
    }]
  },
  output: process.env.VERCEL_URL ? undefined : 'standalone',
  reactStrictMode: true,
  generateBuildId: (): string => `rental-radar-web-${Date.now()}`,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: [
          '@tailwindcss/turbopack'
        ],
        as: '*.css'
      }
    }
  },
  experimental: {
    authInterrupts: true
  }
}
export default nextConfig