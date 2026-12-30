/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // build plain HTML files into `out/` for static hosting
  images: { unoptimized: true }, // there is no server to resize images
};

export default nextConfig;
