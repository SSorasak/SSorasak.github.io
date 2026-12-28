import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getProfile } from '@/lib/content';
import { getDictionary } from '@/lib/i18n';

describe('Locale-specific CV download', () => {
  for (const locale of ['en', 'th'] as const) {
    it(`points to the existing PDF for the selected language (${locale})`, () => {
      const profile = getProfile(locale);
      const dictionary = getDictionary(locale);
      const suffix = locale.toUpperCase();
      expect(profile.contact.resumePdfUrl).toBe(`/SorasakSai-inResume${suffix}.pdf`);
      const pdf = fs.readFileSync(path.join(process.cwd(), 'public', profile.contact.resumePdfUrl));
      expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
      expect(dictionary.home.downloadCv).toContain('PDF');
      expect(dictionary.home.viewResume).not.toBe(dictionary.home.downloadCv);
    });
  }
});
