import { describe, expect, it } from 'vitest';
import {
  getBlogPostSummaries,
  getCertificationsData,
  getProfile,
  getProjectSummaries,
  markdownToHtml,
} from '@/lib/content';

describe('Content Summaries & Zod Validation', () => {
  it('getBlogPostSummaries คืนค่าสรุปบทความโดยไม่มี content, htmlContent และ headings', () => {
    for (const locale of ['en', 'th'] as const) {
      const summaries = getBlogPostSummaries(locale);
      expect(summaries.length).toBeGreaterThan(0);

      for (const post of summaries) {
        expect(post.slug).toBeTruthy();
        expect(post.title).toBeTruthy();
        expect('content' in post).toBe(false);
        expect('htmlContent' in post).toBe(false);
        expect('headings' in post).toBe(false);
      }
    }
  });

  it('getProjectSummaries คืนค่าสรุปผลงานโดยไม่มี content และ htmlContent', () => {
    for (const locale of ['en', 'th'] as const) {
      const summaries = getProjectSummaries(locale);
      expect(summaries.length).toBeGreaterThan(0);

      for (const project of summaries) {
        expect(project.slug).toBeTruthy();
        expect(project.title).toBeTruthy();
        expect('content' in project).toBe(false);
        expect('htmlContent' in project).toBe(false);
      }
    }
  });

  it('ผ่านการตรวจสอบ Zod validation กับไฟล์เนื้อหาจริงทั้งหมด (Profile EN/TH และ Certifications)', () => {
    const profileEn = getProfile('en');
    const profileTh = getProfile('th');
    const certs = getCertificationsData();

    expect(profileEn.name).toBeTruthy();
    expect(profileEn.publications.length).toBeGreaterThan(0);
    expect(profileTh.name).toBeTruthy();
    expect(certs.items.length).toBeGreaterThan(0);
    expect(certs.total).toBe(certs.items.length);
  });

  it('ใช้จำนวนใบรับรองจริงใน Profile ทั้งสองภาษา', () => {
    const count = String(getCertificationsData().items.length);
    const cases = [
      { locale: 'en', label: 'Verified Certifications', phrase: `${count} verified certifications` },
      { locale: 'th', label: 'ใบรับรองที่ตรวจสอบได้จริง', phrase: `ใบรับรอง ${count} รายการ` },
    ] as const;

    for (const { locale, label, phrase } of cases) {
      const profile = getProfile(locale);
      expect(profile.highlights.find((highlight) => highlight.label === label)?.value).toBe(count);
      expect(profile.about.valuePropositions.some((item) => item.description.includes(phrase))).toBe(true);
      expect(JSON.stringify(profile)).not.toContain('{certificationCount}');
    }
  });
});

describe('markdownToHtml security & enhancements', () => {
  it('เติม loading="lazy", decoding="async", ห่อตารางด้วย overflow-x-auto และเพิ่ม rel="noopener noreferrer"', async () => {
    const sampleMarkdown = [
      '## ตัวอย่างหัวข้อ',
      '',
      '![ภาพตัวอย่าง](/images/logo.png)',
      '',
      '| Metric | Value |',
      '| --- | --- |',
      '| Accuracy | 98% |',
      '',
      '[External Docs](https://example.com/docs)',
    ].join('\n');

    const { html, headings } = await markdownToHtml(sampleMarkdown);

    expect(headings.length).toBe(1);
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
    expect(html).toContain('<div class="overflow-x-auto"><table>');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('target="_blank"');
  });

  it('ลบโปรโตคอลอันตราย javascript: และแท็ก <script> ออกจาก HTML ด้วย rehype-sanitize', async () => {
    const maliciousMarkdown = [
      '[Click me](javascript:alert(1))',
      '',
      '<script>alert("xss")</script>',
    ].join('\n');

    const { html } = await markdownToHtml(maliciousMarkdown);

    expect(html.toLowerCase()).not.toContain('javascript:');
    expect(html.toLowerCase()).not.toContain('<script');
  });
});
