import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// แปลงชุดกฎของ eslint-config-next (Next.js 15) ให้ทำงานร่วมกับ ESLint 9 Flat Config
const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {
    ignores: ['.next/**', 'out/**', 'node_modules/**', 'next-env.d.ts'],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    // โปรเจกต์ใช้ Static Export (images.unoptimized: true) จึงอนุญาตให้ใช้แท็ก <img> โดยตรงได้
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
  {
    // หน้า global-error.tsx ทำงานนอก RootLayout เมื่อแอปขัดข้องระดับบนสุด จึงต้องใช้ <a> เพื่อทำ Hard Reload กลับหน้าหลักอย่างปลอดภัย
    files: ['src/app/global-error.tsx'],
    rules: {
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
];

export default eslintConfig;
