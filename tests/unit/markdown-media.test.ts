import { describe, expect, it } from 'vitest';
import { getBlogPostBySlug, markdownToHtml } from '@/lib/content';

const slug = 'ai-recursive-self-improvement-rsi-2026';

describe('static article media', () => {
  it('renders both RSI articles with user-controlled silent media and static posters', async () => {
    for (const locale of ['en', 'th'] as const) {
      const post = await getBlogPostBySlug(locale, slug);
      expect(post).toBeTruthy();
      const html = post?.htmlContent ?? '';
      const videos = [...html.matchAll(/<video\b[^>]*>[\s\S]*?<\/video>/g)].map((match) => match[0]);
      expect(videos).toHaveLength(2);
      for (const video of videos) {
        expect(video).toContain('controls');
        expect(video).toContain('preload="none"');
        expect(video).toContain('playsinline');
        expect(video).toContain('width="960"');
        expect(video).toContain('height="540"');
        expect(video).toMatch(/poster="\/images\/rsi-ai-.+-poster\.webp"/);
        expect(video).toMatch(/aria-label="[^"]+"/);
        expect(video).toContain('type="video/mp4"');
        expect(video).toContain('<a href="/images/rsi-ai-');
        const attrs = video.slice(0, video.indexOf('>') + 1).replace(/"[^"]*"/g, '""');
        expect(attrs).not.toMatch(/\s(?:autoplay|loop)(?:\s|=|>)/i);
      }
      expect(html).not.toMatch(/src="[^\"]+\.gif"/);
      const hero = html.match(/<img\b[^>]*src="\/images\/rsi-ai-hero\.jpg"[^>]*>/)?.[0];
      expect(hero).toContain('loading="eager"');
      expect(hero).toContain('fetchpriority="high"');
      expect(hero).toContain('width="1344"');
      expect(hero).toContain('height="756"');
      const matrix = html.match(/<img\b[^>]*src="\/images\/rsi-ai-impact-matrix\.jpg"[^>]*>/)?.[0];
      expect(matrix).toContain('loading="lazy"');
      expect(matrix).not.toContain('fetchpriority="high"');
    }
  });

  it('keeps unrelated and external images lazy, and does not make arbitrary video sources', async () => {
    const { html } = await markdownToHtml([
      '![Example](/images/another-poster.webp)',
      '',
      '![External](https://example.com/rsi-ai-loop-poster.webp)',
      '',
      '![Later cover](/images/rsi-ai-hero.jpg)',
    ].join('\n'), { coverImage: '/images/rsi-ai-hero.jpg' });
    expect(html).not.toContain('<video');
    expect(html).not.toContain('fetchpriority="high"');
    expect(html.match(/loading="lazy"/g)).toHaveLength(3);
  });
});
