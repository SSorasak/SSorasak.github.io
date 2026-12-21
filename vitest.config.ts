import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// การตั้งค่า Vitest สำหรับ Unit Tests พร้อม alias @/ -> src/
// กำหนด oxc.jsx.runtime = 'automatic' เพื่อให้รันไฟล์ .tsx ได้แม้ tsconfig.json จะตั้ง jsx: "preserve" สำหรับ Next.js
export default defineConfig({
  oxc: {
    jsx: {
      runtime: 'automatic',
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
