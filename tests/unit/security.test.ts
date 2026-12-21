import { describe, expect, it } from 'vitest';
import { isSafeEmbedUrl } from '@/components/DashboardEmbed';
import { JsonLd } from '@/components/JsonLd';

describe('DashboardEmbed URL allowlist validation (isSafeEmbedUrl)', () => {
  it('ยอมรับ URL แบบ https จากโดเมน BI ที่อยู่ใน allowlist', () => {
    expect(isSafeEmbedUrl('https://app.powerbi.com/view?r=eyJrIjoiMTIzIn0%3D')).toBe(true);
    expect(isSafeEmbedUrl('https://lookerstudio.google.com/embed/reporting/abc')).toBe(true);
    expect(isSafeEmbedUrl('https://public.tableau.com/views/SampleDashboard')).toBe(true);
    expect(isSafeEmbedUrl('https://ssorasak.github.io/demo')).toBe(true);
  });

  it('ปฏิเสธ URL ที่ไม่ปลอดภัย (http:, javascript:, โดเมนที่ไม่อยู่ใน allowlist หรือ URL ไม่ถูกต้อง)', () => {
    expect(isSafeEmbedUrl('http://app.powerbi.com/view?r=abc')).toBe(false);
    expect(isSafeEmbedUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeEmbedUrl('https://evil.example.com/embed')).toBe(false);
    expect(isSafeEmbedUrl('https://app.powerbi.com.evil.com/fake')).toBe(false);
    expect(isSafeEmbedUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeEmbedUrl('not-a-valid-url')).toBe(false);
    expect(isSafeEmbedUrl('')).toBe(false);
  });
});

describe('JsonLd XSS escaping', () => {
  it('แปลงเครื่องหมาย < เป็น \\u003c เพื่อป้องกันการปิดแท็ก </script> ก่อนกำหนด', () => {
    const payload = {
      '@context': 'https://schema.org',
      name: 'Test </script><script>alert("xss")</script>',
    };

    const element = JsonLd({ data: payload });
    const html = (element.props as { dangerouslySetInnerHTML: { __html: string } })
      .dangerouslySetInnerHTML.__html;

    expect(html).toContain('\\u003c/script>');
    expect(html).toContain('\\u003cscript>');
    expect(html).not.toContain('</script>');
    // ยืนยันว่ายังสามารถ parse กลับมาเป็น JSON ที่ถูกต้องได้
    expect(JSON.parse(html)).toEqual(payload);
  });
});
