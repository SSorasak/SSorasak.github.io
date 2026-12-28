import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// RootLayout cannot access nested [locale] route params. Next's static export
// initially emits lang="en" for every route; update the actual HTML documents
// after the export so crawlers and JS-disabled readers get the correct language.
// Client-side LocaleLangSync remains in place for in-app navigation.
export function setDocumentLanguage(html, locale) {
  if (locale !== 'en' && locale !== 'th') {
    throw new Error('Unsupported document locale: ' + locale);
  }

  const opening = /<html\b[^>]*>/i;
  if (!opening.test(html)) throw new Error('HTML document has no opening html tag');

  return html.replace(opening, (tag) => {
    const lang = /\slang\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
    const matches = tag.match(lang) ?? [];
    if (matches.length > 1) throw new Error('HTML document has duplicate lang attributes');
    if (matches.length === 1) return tag.replace(lang, ' lang="' + locale + '"');
    return tag.replace(/>$/, ' lang="' + locale + '">');
  });
}

async function listHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return listHtmlFiles(path);
    return entry.isFile() && entry.name.endsWith('.html') ? [path] : [];
  }));
  return nested.flat();
}

export async function fixExportLanguages(outDir = resolve('out')) {
  const counts = { en: 0, th: 0 };
  // Refuse to report success on empty/missing output; these two locales are
  // expected after a successful Next export.
  for (const locale of ['en', 'th']) {
    const directory = join(outDir, locale);
    if (!(await stat(directory)).isDirectory()) {
      throw new Error('Missing locale export directory: ' + directory);
    }
    const pages = await listHtmlFiles(directory);
    if (pages.length === 0) throw new Error('No exported HTML pages: ' + directory);
    for (const page of pages) {
      const source = await readFile(page, 'utf8');
      const localized = setDocumentLanguage(source, locale);
      if (localized !== source) await writeFile(page, localized, 'utf8');
      counts[locale]++;
    }
  }
  return counts;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const counts = await fixExportLanguages();
  console.log(`Static document language verified: ${counts.en} English and ${counts.th} Thai pages`);
}
