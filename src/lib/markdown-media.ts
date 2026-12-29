/** Build-time media enhancement for sanitized Markdown; never interprets arbitrary URLs as video. */
export interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
}

// Actual pixel dimensions of the existing static article illustrations.
// Only known, same-origin assets receive dimensions or an eager request.
const imageDimensions: Record<string, [number, number]> = {
  '/images/frontier-ai-pause-hero.jpg': [1376, 768],
  '/images/frontier-ai-pause-safeguard-gate.jpg': [1376, 768],
  '/images/frontier-ai-pause-three-forces.jpg': [1376, 768],
  '/images/gemini-titanium-hero.jpg': [1344, 756],
  '/images/gemini-titanium-fairwind-vault.jpg': [1344, 756],
  '/images/gemini-titanium-offense-vs-defense.jpg': [1344, 756],
  '/images/projecteuler-hero.jpg': [1344, 756],
  '/images/projecteuler-optimization.jpg': [1344, 756],
  '/images/rsi-ai-hero.jpg': [1344, 756],
  '/images/rsi-ai-impact-matrix.jpg': [1344, 756],
  '/images/rsi-ai-loop-poster.webp': [960, 540],
  '/images/rsi-ai-impact-cycle-poster.webp': [960, 540],
};

// Media is intentionally allowlisted. The Markdown URL points to a real static
// poster so other readers (including discovery files) get useful still art.
const animationSources = new Map([
  ['/images/rsi-ai-loop-poster.webp', '/images/rsi-ai-loop.mp4'],
  ['/images/rsi-ai-impact-cycle-poster.webp', '/images/rsi-ai-impact-cycle.mp4'],
]);

export function enhanceMarkdownImage(
  node: HastNode,
  firstImage: boolean,
  coverImage?: string
): HastNode {
  if (node.tagName !== 'img') return node;
  const src = node.properties?.src;
  const alt = node.properties?.alt;
  const source = typeof src === 'string' ? animationSources.get(src) : undefined;
  if (source && typeof alt === 'string' && alt.trim() && typeof src === 'string') {
    return {
      type: 'element',
      tagName: 'video',
      properties: {
        controls: true,
        playsInline: true,
        preload: 'none',
        poster: src,
        width: 960,
        height: 540,
        ariaLabel: alt,
        className: ['w-full', 'rounded-2xl', 'border', 'border-border-subtle'],
      },
      children: [
        { type: 'element', tagName: 'source', properties: { src: source, type: 'video/mp4' } },
        { type: 'element', tagName: 'img', properties: { src, alt: '', width: 960, height: 540 } },
        { type: 'element', tagName: 'a', properties: { href: source }, children: [{ type: 'text', value: alt }] },
      ],
    };
  }

  const dimensions = typeof src === 'string' && Object.hasOwn(imageDimensions, src)
    ? imageDimensions[src]
    : undefined;
  // Only an explicitly named cover that is also the first body image gets
  // prioritized; the rest of the article continues to load lazily.
  const eager = Boolean(dimensions && firstImage && src === coverImage);
  node.properties = {
    ...node.properties,
    ...(dimensions ? { width: dimensions[0], height: dimensions[1] } : {}),
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
    ...(eager ? { fetchPriority: 'high' } : {}),
  };
  return node;
}
