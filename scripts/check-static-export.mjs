// Offline smoke test for Next's statically exported portfolio. No HTTP requests.
// Validate the produced HTML and assets, not just source or a successful build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const LOCALES = ['en', 'th'];
const STATIC_PATHS = ['', 'about/', 'projects/', 'blog/', 'contact/'];
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ssorasak.github.io').replace(/\/+$/, '');
const TYPES = {
  '': ['Person', 'WebSite'],
  'about/': ['ProfilePage'],
};
const decodeEntities = (s) => s.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (match, code) => {
  if (code[0] === '#') {
    const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
  }
  return { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }[code.toLowerCase()] ?? match;
});
const normalizedText = (s) => decodeEntities(s.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const withoutRawTags = (html) => html
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<(script|style)\b([^>]*)>[\s\S]*?<\/\1\s*>/gi, '<$1$2></$1>');

// Quote-aware extraction of start tags + attributes in generated HTML.
// Markup examples and Next's inline RSC payload are excluded; this is not a DOM/JS test.
function readAttrs(source) {
  const result = Object.create(null);
  for (const match of source.matchAll(/([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)) {
    result[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return result;
}
function readTags(html) {
  return [...withoutRawTags(html).matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^"'<>])*)>/gi)]
    .map((m) => ({ name: m[1].toLowerCase(), attrs: readAttrs(m[2]) }));
}
function readJsonLd(html) {
  return [...html.matchAll(/<script\b((?:"[^"]*"|'[^']*'|[^"'<>])*)>([\s\S]*?)<\/script\s*>/gi)]
    .filter((m) => (readAttrs(m[1]).type || '').toLowerCase() === 'application/ld+json')
    .map((m) => JSON.parse(m[2]));
}
function collectEntities(value, result = []) {
  if (Array.isArray(value)) value.forEach((v) => collectEntities(v, result));
  else if (value && typeof value === 'object') {
    if (typeof value['@type'] === 'string' || Array.isArray(value['@type'])) result.push(value);
    Object.values(value).forEach((v) => collectEntities(v, result));
  }
  return result;
}
function hasType(entity, type) {
  return [entity['@type']].flat().includes(type);
}
function readPdf(pdf) {
  // Basic format/termination guard, not a parser, renderer or ATS extraction.
  return pdf.subarray(0, 5).toString('ascii') === '%PDF-' &&
    /%%EOF[\x00\t\r\n\f ]*$/.test(pdf.subarray(-2048).toString('latin1'));
}
function routeSet(root, locale, kind, fail) {
  const dir = path.join(root, 'content', kind, locale);
  if (!fs.existsSync(dir)) { fail('Missing source collection: ' + kind + '/' + locale); return []; }
  const routes = [];
  for (const file of fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f))) {
    const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (kind === 'blog' && data.draft === true) continue;
    const slug = file.replace(/\.mdx?$/, '');
    if (data.slug && data.slug !== slug) fail('Frontmatter slug does not match filename: ' + kind + '/' + locale + '/' + slug);
    routes.push(kind + '/' + slug + '/');
  }
  if (new Set(routes).size !== routes.length) fail('Duplicate route slugs: ' + kind + '/' + locale);
  return routes;
}
function getLocalUrl(value, route, siteUrl) {
  if (!value || /^\s*(data|javascript|blob|mailto|tel|sms):/i.test(value)) return null;
  let url;
  try { url = new URL(value, siteUrl + route); } catch { return null; }
  const site = new URL(siteUrl);
  if (!['http:', 'https:'].includes(url.protocol) || url.origin !== site.origin) return null;
  try {
    let pathname = decodeURIComponent(url.pathname);
    const prefix = site.pathname.replace(/\/+$/, '');
    if (prefix && pathname.startsWith(prefix + '/')) pathname = pathname.slice(prefix.length);
    if (pathname.includes('\0') || pathname.includes('\\')) return null;
    return { pathname, hash: decodeURIComponent(url.hash.slice(1)) };
  } catch { return null; }
}
function getExportFile(outDir, pathname) {
  const relative = pathname.replace(/^\/+/, '');
  const direct = path.resolve(outDir, relative);
  // Never inspect files outside the build output.
  if (direct !== outDir && !direct.startsWith(outDir + path.sep)) return null;
  const candidates = pathname.endsWith('/') ? [path.join(direct, 'index.html')] :
    [direct, path.join(direct, 'index.html'), direct + '.html'];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}
function hrefs(tags, tag = 'a') {
  return tags.filter((t) => t.name === tag && t.attrs.href !== undefined).map((t) => t.attrs);
}
function localRefs(tags) {
  const sources = [];
  for (const { name, attrs } of tags) {
    const props = {
      a: ['href'], link: ['href'], img: ['src'], script: ['src'],
      audio: ['src'], video: ['src', 'poster'], source: ['src'],
      track: ['src'], iframe: ['src'], embed: ['src'], object: ['data'],
    }[name] || [];
    for (const prop of props) if (attrs[prop]) sources.push({ name, value: attrs[prop] });
    if ((name === 'img' || name === 'source' || name === 'link') && (attrs.srcset || attrs.imagesrcset)) {
      const raw = attrs.srcset || attrs.imagesrcset;
      // Inline data candidates are not files. Standard srcset paths are checked locally.
      if (!raw.includes('data:')) for (const item of raw.split(',')) {
        const value = item.trim().split(/\s+/)[0];
        if (value) sources.push({ name, value });
      }
    }
  }
  return sources;
}

export function checkStaticExport({ root = ROOT, outDir = path.join(root, 'out'), siteUrl = SITE_URL } = {}) {
  root = path.resolve(root);
  outDir = path.resolve(outDir);
  siteUrl = siteUrl.replace(/\/+$/, '');
  const errors = new Set();
  const warnings = new Set();
  const fail = (message) => errors.add(message);
  const check = (condition, message) => { if (!condition) fail(message); };

  if (!fs.existsSync(outDir)) return { errors: ['Missing static export. Run npm run build first.'], warnings: [], routes: 0 };
  const certData = JSON.parse(fs.readFileSync(path.join(root, 'content/certifications.json'), 'utf8'));
  const certItems = Array.isArray(certData) ? certData : certData.items;
  if (!Array.isArray(certItems)) throw new Error('Certification source must contain an items array.');
  const certCount = String(certItems.length);
  const profiles = {};
  const routesByLocale = {};
  for (const locale of LOCALES) {
    profiles[locale] = JSON.parse(fs.readFileSync(path.join(root, 'content', 'profile', locale + '.json'), 'utf8'));
    routesByLocale[locale] = new Set([
      ...STATIC_PATHS,
      ...routeSet(root, locale, 'projects', fail),
      ...routeSet(root, locale, 'blog', fail),
    ]);
    for (const kind of ['projects/', 'blog/']) {
      check([...routesByLocale[locale]].some((r) => r.startsWith(kind) && r !== kind), locale + ': empty ' + kind + ' collection');
    }
  }

  const pageCache = new Map();
  function loadPage(route) {
    if (pageCache.has(route)) return pageCache.get(route);
    const file = getExportFile(outDir, route);
    if (!file || !file.endsWith('.html')) { fail('Missing exported HTML: ' + route); return null; }
    const html = fs.readFileSync(file, 'utf8');
    const page = { html, tags: readTags(html), text: normalizedText(withoutRawTags(html)) };
    pageCache.set(route, page);
    return page;
  }
  function hasAnchorTo(page, route, target, requireDownload = false) {
    return hrefs(page.tags).some((attrs) => {
      const url = getLocalUrl(attrs.href, route, siteUrl);
      return url?.pathname === target && (!requireDownload || 'download' in attrs);
    });
  }

  const expectedUrls = new Set();
  const alternatesByUrl = new Map();
  for (const locale of LOCALES) {
    const other = locale === 'en' ? 'th' : 'en';
    const home = '/' + locale + '/';
    const profile = profiles[locale];
    let resumePath = null;
    const resume = getLocalUrl(profile.contact?.resumePdfUrl, home, siteUrl);
    if (!resume || !resume.pathname.toLowerCase().endsWith('.pdf')) fail(locale + ': missing local locale-specific resume PDF URL');
    else {
      resumePath = resume.pathname;
      const pdfFile = getExportFile(outDir, resumePath);
      check(Boolean(pdfFile), locale + ': resume PDF missing from export');
      if (pdfFile) check(readPdf(fs.readFileSync(pdfFile)), locale + ': invalid PDF header or end marker in exported CV');
    }
    if (locale === 'th') {
      const englishResume = getLocalUrl(profiles.en.contact?.resumePdfUrl, '/en/', siteUrl);
      check(Boolean(resumePath && englishResume && resumePath !== englishResume.pathname), 'EN/TH CV URLs must identify distinct localized PDF files');
    }

    for (const suffix of routesByLocale[locale]) {
      const route = home + suffix;
      expectedUrls.add(siteUrl + route);
      const page = loadPage(route);
      if (!page) continue;
      const { html, tags, text } = page;
      const htmlTag = tags.find((t) => t.name === 'html');
      check(htmlTag?.attrs.lang?.toLowerCase().split('-')[0] === locale, route + ': incorrect static <html lang>');
      check(tags.some((t) => t.name === 'h1'), route + ': missing page heading');
      const links = hrefs(tags, 'link');
      const canonical = links.filter((a) => (a.rel || '').toLowerCase() === 'canonical');
      check(canonical.length === 1 && canonical[0]?.href === siteUrl + route, route + ': missing, duplicated or incorrect canonical');
      const alternates = links.filter((a) => (a.rel || '').toLowerCase() === 'alternate' && a.hreflang);
      const hasCounterpart = routesByLocale[other].has(suffix);
      if (!hasCounterpart) warnings.add(route + ': no published translation; counterpart hreflang must not be advertised');
      const expectedAlternates = {
        [locale]: siteUrl + route,
        ...(hasCounterpart ? { [other]: siteUrl + '/' + other + '/' + suffix } : {}),
        'x-default': hasCounterpart ? siteUrl + '/en/' + suffix : siteUrl + route,
      };
      alternatesByUrl.set(siteUrl + route, expectedAlternates);
      for (const [lang, url] of Object.entries(expectedAlternates)) {
        const actual = alternates.filter((a) => a.hreflang.toLowerCase() === lang);
        check(actual.length === 1 && actual[0]?.href === url, route + ': invalid hreflang ' + lang);
      }
      check(alternates.length === Object.keys(expectedAlternates).length, route + ': extra or duplicate hreflang');
      if (suffix === '') {
        for (const target of [home + 'projects/', home + 'about/']) {
          check(hasAnchorTo(page, route, target), route + ': missing navigation to ' + target);
        }
      }
      if ((suffix === '' || suffix === 'about/') && resumePath) {
        check(hasAnchorTo(page, route, resumePath, true), route + ': missing direct local CV download anchor');
      }
      if (suffix === 'projects/') {
        for (const item of routesByLocale[locale]) {
          if (item.startsWith('projects/') && item !== 'projects/') {
            check(hasAnchorTo(page, route, home + item), route + ': case-study route missing from listing: ' + item);
          }
        }
      }
      if (suffix === '') {
        const highlights = (profile.highlights || []).filter((h) => String(h.value).includes('{certificationCount}'));
        check(highlights.length > 0, locale + ': dynamic certificate highlight missing in source profile');
        for (const h of highlights) {
          const expected = normalizedText(String(h.value).replaceAll('{certificationCount}', certCount) + ' ' + h.label);
          check(text.includes(expected), route + ': visible certification highlight does not match source count');
        }
      }
      if (suffix === 'about/') {
        const propositions = (profile.about?.valuePropositions || []).filter((v) => String(v.description).includes('{certificationCount}'));
        check(propositions.length > 0, locale + ': dynamic certificate count missing in About source profile');
        for (const v of propositions) {
          check(text.includes(normalizedText(v.description.replaceAll('{certificationCount}', certCount))), route + ': visible About certification count does not match source');
        }
      }
      check(!text.includes('{certificationCount}'), route + ': unresolved certification-count placeholder');

      // Parse emitted JSON-LD and check route-specific entity type presence.
      let jsonLd = [];
      try { jsonLd = readJsonLd(html); }
      catch { fail(route + ': malformed JSON-LD'); }
      for (const block of jsonLd) {
        check(block !== null && typeof block === 'object', route + ': JSON-LD root is not an object or array');
        for (const rootEntity of [block].flat()) {
          check(rootEntity && typeof rootEntity === 'object' && rootEntity['@context'], route + ': JSON-LD root context missing');
        }
      }
      const entities = collectEntities(jsonLd);
      const expectedTypes = TYPES[suffix] ||
        (suffix.startsWith('projects/') && suffix !== 'projects/' ? ['CreativeWork'] :
         suffix.startsWith('blog/') && suffix !== 'blog/' ? ['BlogPosting'] : []);
      for (const type of expectedTypes) check(entities.some((e) => hasType(e, type)), route + ': missing ' + type + ' JSON-LD entity');
      for (const entity of entities.filter((e) => hasType(e, 'Person') && e.worksFor)) {
        // A historic experience is not proof of a current employer.
        const currentEmployer = typeof profile.currentEmployer === 'string' ? profile.currentEmployer.trim() : '';
        check(Boolean(currentEmployer), route + ': Person worksFor emitted without explicit currentEmployer');
        if (currentEmployer) {
          check(entity.worksFor?.name === currentEmployer, route + ': Person worksFor disagrees with currentEmployer');
        }
      }

      for (const ref of localRefs(tags)) {
        const url = getLocalUrl(ref.value, route, siteUrl);
        if (!url) continue;
        const target = getExportFile(outDir, url.pathname);
        check(Boolean(target), route + ': missing local ' + ref.name + ' target ' + url.pathname);
      }
    }
  }

  // Validate the generated discovery artifacts against the same expected routes and count.
  const sitemapPath = path.join(outDir, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) fail('Missing exported sitemap.xml');
  else {
    const xml = fs.readFileSync(sitemapPath, 'utf8');
    const locations = [];
    for (const item of xml.matchAll(/<url>\s*([\s\S]*?)<\/url>/g)) {
      const loc = item[1].match(/<loc>\s*([^<]+)\s*<\/loc>/);
      if (!loc) { fail('Sitemap contains a URL entry without loc'); continue; }
      const url = decodeEntities(loc[1].trim());
      locations.push(url);
      const expected = alternatesByUrl.get(url);
      if (!expected) continue;
      const localized = [...item[1].matchAll(/<xhtml:link\b((?:"[^"]*"|'[^']*'|[^"'<>])*)>/gi)]
        .map((match) => readAttrs(match[1])).filter((attrs) => attrs.rel === 'alternate' && attrs.hreflang);
      for (const [lang, href] of Object.entries(expected)) {
        const actual = localized.filter((a) => a.hreflang === lang);
        check(actual.length === 1 && actual[0]?.href === href, 'Sitemap incorrect hreflang for ' + new URL(url).pathname + ' (' + lang + ')');
      }
      check(localized.length === Object.keys(expected).length, 'Sitemap extra or duplicate hreflang at ' + new URL(url).pathname);
    }
    for (const url of expectedUrls) check(locations.includes(url), 'Sitemap missing canonical route: ' + new URL(url).pathname);
    for (const url of locations) {
      if (!expectedUrls.has(url)) fail('Sitemap includes an unexpected non-canonical route');
    }
    check(locations.length === new Set(locations).size, 'Sitemap contains duplicate canonical routes');
  }
  for (const [name, expected] of [
    ['llms.txt', 'of ' + certCount + ' Verified)'],
    ['llms-full.txt', 'Verified Certifications (' + certCount + ' Total)'],
  ]) {
    const file = path.join(outDir, name);
    if (!fs.existsSync(file)) { fail('Missing exported ' + name); continue; }
    const text = fs.readFileSync(file, 'utf8');
    check(text.includes(expected) && !text.includes('{certificationCount}'), name + ': incorrect certification count or unresolved placeholder');
  }
  return { errors: [...errors], warnings: [...warnings], routes: expectedUrls.size };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = checkStaticExport();
    for (const warning of result.warnings) console.warn('Static export warning: ' + warning);
    for (const error of result.errors) console.error('Static export failure: ' + error);
    console.log('Static export: ' + result.routes + ' expected localized routes; ' + result.errors.length + ' failures; ' + result.warnings.length + ' warnings.');
    if (result.errors.length) process.exitCode = 1;
  } catch (err) {
    // No page source, CV text, or contact details are printed.
    console.error('Static export check could not complete: ' + err.name);
    process.exitCode = 1;
  }
}
