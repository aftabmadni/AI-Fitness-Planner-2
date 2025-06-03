/** @type {import('next').NextConfig} */
// Define the Next.js configuration object
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,  // Ignore ESLint errors during production builds
  },
  typescript: {
    ignoreBuildErrors: true,  // Ignore TypeScript type errors during builds
  },
  images: {
    unoptimized: true,  // Disable Next.js image optimization (useful for external or dynamic images)
  },
}

export default nextConfig  // Export the config for Next.js to use
