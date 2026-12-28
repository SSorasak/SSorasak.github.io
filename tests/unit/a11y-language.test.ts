import { describe, expect, it } from 'vitest';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setDocumentLanguage, fixExportLanguages } from '../../scripts/fix-export-language.mjs';
import { displayBlogTag, filterCountLabel } from '@/lib/a11y-labels';

describe('Static export document language', () => {
  it('updates only the document html tag and preserves content and other attributes', () => {
    const html = '<!doctype html><html data-scroll-behavior="smooth" lang="en" class="font"><body><p lang="en">English quote</p><div lang="th">ไทย</div></body></html>';
    const result = setDocumentLanguage(html, 'th');
    expect(result).toBe(html.replace('lang="en" class=', 'lang="th" class='));
    expect(setDocumentLanguage(result, 'th')).toBe(result);
    expect(setDocumentLanguage(html, 'en')).toBe(html);
  });

  it('handles missing or alternate-quoted language without modifying data-lang', () => {
    expect(setDocumentLanguage('<html data-lang="en"><body></body></html>', 'th')).toBe('<html data-lang="en" lang="th"><body></body></html>');
    expect(setDocumentLanguage("<html lang='en'></html>", 'th')).toBe('<html lang="th"></html>');
    expect(() => setDocumentLanguage('<div>not a document</div>', 'th')).toThrow();
    expect(() => setDocumentLanguage('<html lang="en" lang="th"></html>', 'th')).toThrow();
  });

  it('fixes nested exported locale documents and leaves the root fallback/assets untouched', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'portfolio-lang-'));
    try {
      const source = '<!doctype html><html lang="en"><body></body></html>';
      await mkdir(join(dir, 'en'), { recursive: true });
      await mkdir(join(dir, 'th', 'blog', 'example'), { recursive: true });
      await writeFile(join(dir, 'index.html'), source);
      await writeFile(join(dir, 'en', 'index.html'), source);
      await writeFile(join(dir, 'th', 'index.html'), source);
      await writeFile(join(dir, 'th', 'blog', 'example', 'index.html'), source);
      await writeFile(join(dir, 'th', 'payload.txt'), 'unchanged');
      expect(await fixExportLanguages(dir)).toEqual({ en: 1, th: 2 });
      expect(await readFile(join(dir, 'th', 'index.html'), 'utf8')).toContain('<html lang="th">');
      expect(await readFile(join(dir, 'th', 'blog', 'example', 'index.html'), 'utf8')).toContain('<html lang="th">');
      expect(await readFile(join(dir, 'en', 'index.html'), 'utf8')).toBe(source);
      expect(await readFile(join(dir, 'index.html'), 'utf8')).toBe(source);
      expect(await readFile(join(dir, 'th', 'payload.txt'), 'utf8')).toBe('unchanged');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe('Bilingual accessible filter labels', () => {
  it('localizes concepts but preserves established technical/product names', () => {
    expect(displayBlogTag('Future of Work', 'th')).toBe('อนาคตการทำงาน');
    expect(displayBlogTag('Future of Work', 'en')).toBe('Future of Work');
    expect(displayBlogTag('Power BI', 'th')).toBe('Power BI');
    expect(displayBlogTag('new-topic', 'th')).toBe('new-topic');
    expect(displayBlogTag('constructor', 'th')).toBe('constructor');
  });
  it('provides localized announcements including empty result sets', () => {
    expect(filterCountLabel('th', 'blog', 0, 7)).toBe('แสดงบทความ 0 จาก 7 รายการ');
    expect(filterCountLabel('en', 'projects', 2, 4)).toBe('Showing 2 of 4 projects');
  });
});
