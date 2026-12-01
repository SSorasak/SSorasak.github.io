import type { NextConfig } from 'next';

// ตั้งค่า Next.js สำหรับ Static Export เพื่อ Deploy บน GitHub Pages ฟรี 0 บาท
const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
