import { describe, expect, it } from 'vitest';
import { buildAbsoluteUrl, SITE_URL } from '@/lib/seo';

describe('buildAbsoluteUrl', () => {
  it('ไม่เติม trailing slash ให้ไฟล์ที่มีนามสกุลพร้อม query string เช่น /images/profile.jpg?v=2', () => {
    const result = buildAbsoluteUrl('/images/profile.jpg?v=2');
    expect(result).toBe(`${SITE_URL}/images/profile.jpg?v=2`);
    expect(result.endsWith('/')).toBe(false);
  });

  it('ไม่เติม trailing slash ให้ไฟล์ที่มีนามสกุลทั่วไป (เช่น .png, .xml)', () => {
    expect(buildAbsoluteUrl('/images/logo.png')).toBe(`${SITE_URL}/images/logo.png`);
    expect(buildAbsoluteUrl('/sitemap.xml')).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it('เติม trailing slash ให้เส้นทางหน้าเว็บปกติตามโครงสร้าง trailingSlash: true', () => {
    expect(buildAbsoluteUrl('/')).toBe(`${SITE_URL}/`);
    expect(buildAbsoluteUrl('/en/about')).toBe(`${SITE_URL}/en/about/`);
    expect(buildAbsoluteUrl('th/projects')).toBe(`${SITE_URL}/th/projects/`);
  });

  it('รักษา trailing slash เดิมโดยไม่ซ้ำซ้อน และเก็บ query/hash ไว้หลัง slash', () => {
    expect(buildAbsoluteUrl('/en/blog/')).toBe(`${SITE_URL}/en/blog/`);
    expect(buildAbsoluteUrl('/en/about?tab=cv#experience')).toBe(
      `${SITE_URL}/en/about/?tab=cv#experience`
    );
  });

  it('คืนค่าเดิมทันทีเมื่อส่ง Absolute URL เข้ามาแล้ว', () => {
    const externalUrl = 'https://example.com/resource?v=1';
    expect(buildAbsoluteUrl(externalUrl)).toBe(externalUrl);
  });
});
