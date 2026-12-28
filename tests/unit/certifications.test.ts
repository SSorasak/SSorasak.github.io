import { describe, expect, it } from 'vitest';
import { getCertificationsData } from '@/lib/content';

// Existing CMU proof URL collisions require original issuer documents to resolve.
// Keep the IDs, not personal document URLs, in test output.
const knownCollisions = new Set(['22,23', '33,35']);

describe('Certification catalog integrity', () => {
  it('has unique IDs and titles, non-empty public evidence URLs and a concise featured selection', () => {
    const { total, items } = getCertificationsData();
    expect(total).toBe(items.length);
    expect(new Set(items.map((item) => String(item.id))).size).toBe(items.length);
    expect(new Set(items.map((item) => item.title.trim())).size).toBe(items.length);
    expect(items.every((item) => /^https:\/\//i.test(item.url))).toBe(true);
    const featuredCount = items.filter((item) => item.featured).length;
    expect(featuredCount).toBeGreaterThanOrEqual(6);
    expect(featuredCount).toBeLessThanOrEqual(9);
  });

  it('warns for unresolved known proof URL collisions and rejects new collisions', () => {
    const { items } = getCertificationsData();
    const groups = new Map<string, string[]>();
    for (const item of items) {
      const normalised = item.url.trim();
      if (!normalised) continue;
      const ids = groups.get(normalised) || [];
      groups.set(normalised, [...ids, String(item.id)]);
    }

    const collisions = [...groups.values()]
      .filter((ids) => ids.length > 1)
      .map((ids) => ids.sort().join(','));

    for (const ids of collisions) {
      if (knownCollisions.has(ids)) {
        console.warn(`Certification evidence URL shared by IDs ${ids}; verify against issuer originals.`);
      }
    }
    expect(collisions.filter((ids) => !knownCollisions.has(ids))).toEqual([]);
  });
});
