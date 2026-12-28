// Exercise the offline validator against disposable, fictional static output.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkStaticExport } from './check-static-export.mjs';

const siteUrl = 'https://portfolio.example';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-export-check-'));
const outDir = path.join(root, 'out');
const routes = ['', 'about/', 'projects/', 'projects/demo/', 'blog/', 'blog/sample/', 'contact/'];
const locales = ['en', 'th'];
const profiles = {
  en: { highlights: [{ value: '{certificationCount}', label: 'Certificates' }], about: { valuePropositions: [{ description: '{certificationCount} verified certificates' }] }, contact: { resumePdfUrl: '/cv-en.pdf' } },
  th: { highlights: [{ value: '{certificationCount}', label: 'ใบรับรอง' }], about: { valuePropositions: [{ description: 'ใบรับรอง {certificationCount} รายการ' }] }, contact: { resumePdfUrl: '/cv-th.pdf' } },
};
const write = (file, body) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
};
const read = (file) => fs.readFileSync(file, 'utf8');
const jsonLd = (type, fields = {}) => '<script type="application/ld+json">' +
  JSON.stringify({ '@context': 'https://schema.org', '@type': type, ...fields }) + '</script>';
function generateFixture() {
  write(path.join(root, 'content', 'certifications.json'), JSON.stringify({ total: 999, items: [{ id: 1 }, { id: 2 }] }));
  for (const locale of locales) {
    write(path.join(root, 'content/profile', locale + '.json'), JSON.stringify(profiles[locale]));
    write(path.join(root, 'content/projects', locale, 'demo.md'), '---\nslug: demo\n---\nSynthetic case study.');
    write(path.join(root, 'content/blog', locale, 'sample.mdx'), '---\nslug: sample\n---\nSynthetic article.');
    write(path.join(root, 'content/blog', locale, 'unpublished.mdx'), '---\ndraft: true\n---\nNot published.');
    write(path.join(outDir, 'cv-' + locale + '.pdf'), '%PDF-1.7\n%%EOF\n');
    for (const suffix of routes) {
      const route = '/' + locale + '/' + suffix;
      const href = (value) => '<a href="' + value + '">link</a>';
      const metadata = '<link rel="canonical" href="' + siteUrl + route + '">' +
        ['en', 'th', 'x-default'].map((lang) =>
          '<link rel="alternate" hreflang="' + lang + '" href="' +
          siteUrl + '/' + (lang === 'x-default' ? 'en' : lang) + '/' + suffix + '">').join('');
      let body = '<h1>Fixture</h1><img src="/art.svg?rev=2" alt="Illustration">' +
        '<script>const sample = "<a href=\\\"/ignored-missing\\\">illustrative HTML</a>";</script>';
      if (suffix === '' || suffix === 'about/') {
        body += '<a download href="/cv-' + locale + '.pdf">CV</a>' +
          href('/' + locale + '/projects/') + href('/' + locale + '/about/');
      }
      if (suffix === '') body += '<p>2</p><p>' + profiles[locale].highlights[0].label + '</p>' + jsonLd('Person') + jsonLd('WebSite');
      if (suffix === 'about/') body += '<p>' + profiles[locale].about.valuePropositions[0].description.replace('{certificationCount}', '2') + '</p>' + jsonLd('ProfilePage');
      if (suffix === 'projects/') body += href('/' + locale + '/projects/demo/');
      if (suffix === 'projects/demo/') body += jsonLd('CreativeWork');
      if (suffix === 'blog/sample/') body += jsonLd('BlogPosting');
      write(path.join(outDir, route.slice(1), 'index.html'), '<!DOCTYPE html><html lang="' + locale + '"><head>' +
        metadata + '</head><body>' + body + '</body></html>');
    }
  }
  write(path.join(outDir, 'art.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  write(path.join(outDir, 'sitemap.xml'), '<urlset>' +
    locales.flatMap((lang) => routes.map((r) => '<url><loc>' + siteUrl + '/' + lang + '/' + r + '</loc>' +
      ['en', 'th', 'x-default'].map((alternate) => '<xhtml:link rel="alternate" hreflang="' + alternate + '" href="' +
        siteUrl + '/' + (alternate === 'x-default' ? 'en' : alternate) + '/' + r + '"/>').join('') + '</url>')).join('') + '</urlset>');
  write(path.join(outDir, 'llms.txt'), '## Top Certifications (0 Featured of 2 Verified)');
  write(path.join(outDir, 'llms-full.txt'), '## 6. Verified Certifications (2 Total)');
}
function run() { return checkStaticExport({ root, outDir, siteUrl }); }
try {
  generateFixture();
  assert.deepEqual(run(), { errors: [], warnings: [], routes: 14 }, 'intact fixture must pass');
  const thHome = path.join(outDir, 'th/index.html');
  const thAbout = path.join(outDir, 'th/about/index.html');
  const enProject = path.join(outDir, 'en/projects/demo/index.html');
  write(thHome, read(thHome).replace('lang="th"', 'lang="en"').replace('<p>2</p>', '<p>999</p>').replace(' download href=', ' href=').replace('hreflang="x-default"', 'hreflang="wrong"'));
  write(thAbout, read(thAbout).replace('ใบรับรอง 2 รายการ', 'ใบรับรอง 999 รายการ')
    .replace('href="/art.svg?rev=2"', 'href="/missing.svg"').replace('src="/art.svg?rev=2"', 'src="/missing.svg"'));
  write(enProject, read(enProject).replace('href="' + siteUrl + '/en/projects/demo/"', 'href="' + siteUrl + '/en/projects/wrong/"')
    .replace('CreativeWork', 'not-a-type'));
  write(path.join(outDir, 'cv-th.pdf'), 'not a PDF');
  write(path.join(outDir, 'llms.txt'), 'of 999 Verified)');
  write(path.join(outDir, 'en/index.html'), read(path.join(outDir, 'en/index.html')).replace('"@type":"Person"', '"@type":"Person","worksFor":{"@type":"Organization"}'));
  const result = run();
  for (const failure of [
    'incorrect static <html lang>', 'visible certification highlight', 'missing direct local CV download anchor',
    'visible About certification count', 'missing local img target /missing.svg', 'incorrect canonical',
    'missing CreativeWork JSON-LD entity', 'invalid PDF header', 'llms.txt: incorrect certification count',
    'worksFor emitted without explicit currentEmployer', 'invalid hreflang x-default',
  ]) {
    assert(result.errors.some((e) => e.includes(failure)), 'expected regression caught: ' + failure);
  }
  generateFixture(); // restore synthetic data and demonstrate missing route detection
  fs.unlinkSync(path.join(outDir, 'th/projects/demo/index.html'));
  assert(run().errors.some((e) => e.includes('Missing exported HTML: /th/projects/demo/')));
  console.log('Static export validator fixtures: intact output passes; deliberately broken routes, media, metadata, language, CV and count fail.');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
