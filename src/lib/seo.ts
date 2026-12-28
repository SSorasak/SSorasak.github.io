import type { Metadata } from 'next';
import type { Locale } from './i18n';
import { getAlternateLocale } from './i18n';
import type { BlogPost, Certification, ProfileData, ProjectItem } from './content';
import { getFeaturedCertifications } from './content';

/**
 * URL หลักของเว็บไซต์ สามารถเปลี่ยนโดเมนในอนาคตได้ผ่าน env NEXT_PUBLIC_SITE_URL
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://ssorasak.github.io'
).replace(/\/+$/, '');

export const SITE_NAME = 'Sorasak Sai-in';
export const DEFAULT_OG_IMAGE = '/images/profile.jpg?v=2';

/**
 * สร้าง URL แบบเต็ม (Absolute URL) โดยรักษาโครงสร้าง trailingSlash: true ของ Next.js Static Export
 * แยก query string และ hash ออกก่อนตรวจสอบนามสกุลไฟล์ เพื่อไม่ให้เติม '/' ท้าย query (เช่น ?v=2)
 */
export function buildAbsoluteUrl(relativePath = '/'): string {
  if (/^https?:\/\//i.test(relativePath)) {
    return relativePath;
  }

  const normalizedPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  const match = normalizedPath.match(/^([^?#]+)([?#].*)?$/);
  const pathname = match ? match[1] : normalizedPath;
  const suffix = match?.[2] ?? '';

  // ไฟล์ที่มีนามสกุล (เช่น .jpg, .png, .pdf, .xml) ไม่ต้องเติม trailing slash
  if (/\.[a-z0-9]+$/i.test(pathname)) {
    return `${SITE_URL}${pathname}${suffix}`;
  }

  const withTrailingSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return `${SITE_URL}${withTrailingSlash}${suffix}`;
}

/**
 * สร้าง URL ของหน้าในภาษาที่กำหนด (เช่น buildLocalizedUrl('en', '/about') -> https://ssorasak.github.io/en/about/)
 */
export function buildLocalizedUrl(locale: Locale, pagePath = ''): string {
  const cleaned = pagePath.replace(/^\/+|\/+$/g, '');
  const combined = cleaned ? `/${locale}/${cleaned}/` : `/${locale}/`;
  return `${SITE_URL}${combined}`;
}

export interface PageMetadataOptions {
  locale: Locale;
  title: string;
  description: string;
  /** พาธของหน้าโดยไม่รวม locale เช่น '', '/about', '/projects', '/projects/my-slug' */
  path?: string;
  /** มีหน้าคู่ขนานในอีกภาษาหรือไม่ (ค่าเริ่มต้น true; หน้า detail ให้ส่งค่าจาก hasTranslation) */
  hasCounterpart?: boolean;
  /** รูปภาพสำหรับ OpenGraph และ Twitter Card */
  image?: string;
  /** ประเภท OpenGraph (ค่าเริ่มต้น 'website') */
  type?: 'website' | 'article' | 'profile';
  /** วันที่เผยแพร่ (ISO string) สำหรับบทความ */
  publishedTime?: string;
  /** วันที่อัปเดตล่าสุด (ISO string) สำหรับบทความ */
  modifiedTime?: string;
  /** คำสำคัญหรือแท็กของหน้า */
  keywords?: string[];
}

/**
 * สร้าง Next.js Metadata พร้อม canonical, hreflang (เฉพาะภาษาที่มีอยู่จริง), OpenGraph และ Twitter Card
 */
export function buildPageMetadata({
  locale,
  title,
  description,
  path = '',
  hasCounterpart = true,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  publishedTime,
  modifiedTime,
  keywords,
}: PageMetadataOptions): Metadata {
  const alternateLocale = getAlternateLocale(locale);
  const canonicalUrl = buildLocalizedUrl(locale, path);
  const alternateUrl = buildLocalizedUrl(alternateLocale, path);
  const ogImageUrl = buildAbsoluteUrl(image || DEFAULT_OG_IMAGE);

  // สร้างแผนที่ hreflang โดยจะเพิ่มภาษาคู่ขนานเฉพาะเมื่อมีไฟล์แปลอยู่จริงเท่านั้น เพื่อป้องกันลิงก์ 404
  const languages: Record<string, string> = {
    [locale]: canonicalUrl,
  };

  if (hasCounterpart) {
    languages[alternateLocale] = alternateUrl;
    languages['x-default'] = locale === 'en' ? canonicalUrl : alternateUrl;
  } else {
    languages['x-default'] = canonicalUrl;
  }

  const ogLocale = locale === 'th' ? 'th_TH' : 'en_US';
  const ogAlternateLocale = alternateLocale === 'th' ? 'th_TH' : 'en_US';

  const baseOpenGraph = {
    title,
    description,
    url: canonicalUrl,
    siteName: SITE_NAME,
    locale: ogLocale,
    ...(hasCounterpart ? { alternateLocale: [ogAlternateLocale] } : {}),
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  };

  const openGraph: Metadata['openGraph'] =
    type === 'article'
      ? {
          ...baseOpenGraph,
          type: 'article',
          publishedTime,
          modifiedTime: modifiedTime || publishedTime,
          authors: [SITE_NAME],
          tags: keywords,
        }
      : {
          ...baseOpenGraph,
          type,
        };

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

// =========================================================
// JSON-LD Structured Data Builders สำหรับ SEO และ AI Search (GEO/AEO)
// =========================================================

export type JsonLdObject = Record<string, unknown>;

function buildPersonEntity(
  profile: ProfileData,
  locale: Locale,
  certifications?: Certification[]
): JsonLdObject {
  const certs =
    certifications && certifications.length > 0
      ? certifications
      : getFeaturedCertifications();

  // รวมรายการทักษะหลักแบบไม่ซ้ำสำหรับ property knowsAbout
  const knowsAboutSet = new Set<string>([
    'Data Analysis',
    'Business Intelligence',
    'Power BI',
    'SQL',
    'Python',
    'R',
    'Data Engineering',
    'Machine Learning',
    'Statistics',
  ]);
  for (const group of profile.skills || []) {
    for (const item of group.items || []) {
      knowsAboutSet.add(item);
    }
  }

  const sameAs = [profile.contact?.linkedin, profile.contact?.github].filter(
    (url): url is string => Boolean(url && url.trim())
  );

  const hasCredential = certs.map((cert) => ({
    '@type': 'EducationalOccupationalCredential',
    name: cert.title,
    credentialCategory: cert.category,
    recognizedBy: {
      '@type': 'Organization',
      name: cert.issuer,
    },
    ...(cert.url ? { url: cert.url } : {}),
  }));

  const person: JsonLdObject = {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: profile.name,
    alternateName: profile.nativeName,
    jobTitle: profile.role,
    description: profile.tagline,
    url: buildLocalizedUrl(locale),
    image: buildAbsoluteUrl(profile.avatar || DEFAULT_OG_IMAGE),
    ...(profile.contact?.email ? { email: `mailto:${profile.contact.email}` } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: profile.location,
      addressCountry: 'TH',
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: profile.education?.institution || 'Chiang Mai University',
      url: 'https://www.cmu.ac.th',
    },
    knowsAbout: Array.from(knowsAboutSet),
    knowsLanguage: (profile.languages || []).map((lang) => lang.name),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(hasCredential.length > 0 ? { hasCredential } : {}),
  };

  // Experience is historical; worksFor describes a current, confirmed affiliation.
  const currentEmployer = profile.currentEmployer?.trim();
  if (currentEmployer) {
    person.worksFor = {
      '@type': 'Organization',
      name: currentEmployer,
    };
  }

  return person;
}

/**
 * สร้าง JSON-LD Schema.org ประเภท Person สำหรับหน้าแรกและหน้า About
 */
export function buildPersonJsonLd(
  profile: ProfileData,
  locale: Locale,
  certifications?: Certification[]
): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    ...buildPersonEntity(profile, locale, certifications),
  };
}

/**
 * สร้าง JSON-LD Schema.org ประเภท WebSite สำหรับหน้าแรก
 */
export function buildWebsiteJsonLd(locale: Locale): JsonLdObject {
  const isThai = locale === 'th';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: isThai
      ? 'สรศักดิ์ ทรายอินทร์ — Portfolio สายงาน Data Analyst, BI & ML'
      : 'Sorasak Sai-in — Data Analyst, BI Developer & ML Portfolio',
    url: buildLocalizedUrl(locale),
    inLanguage: isThai ? 'th-TH' : 'en-US',
    author: {
      '@id': `${SITE_URL}/#person`,
    },
  };
}

/**
 * สร้าง JSON-LD Schema.org ประเภท ProfilePage สำหรับหน้า About & Resume
 */
export function buildProfilePageJsonLd(
  profile: ProfileData,
  locale: Locale,
  certifications?: Certification[]
): JsonLdObject {
  const isThai = locale === 'th';
  const aboutUrl = buildLocalizedUrl(locale, '/about');

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${aboutUrl}#profilepage`,
    url: aboutUrl,
    name: isThai
      ? `${profile.nativeName} (${profile.name}) — ประวัติและประสบการณ์`
      : `${profile.name} — About & Resume`,
    description: profile.tagline,
    inLanguage: isThai ? 'th-TH' : 'en-US',
    mainEntity: buildPersonEntity(profile, locale, certifications),
  };
}

/**
 * สร้าง JSON-LD Schema.org ประเภท CreativeWork สำหรับหน้า Case Study ผลงาน
 */
export function buildProjectJsonLd(
  project: ProjectItem,
  locale: Locale
): JsonLdObject {
  const projectUrl = buildLocalizedUrl(locale, `/projects/${project.slug}`);
  const sameAs = [project.githubUrl, project.demoUrl].filter(
    (url): url is string => Boolean(url && url.trim())
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${projectUrl}#project`,
    name: project.title,
    headline: project.title,
    description: project.summary,
    url: projectUrl,
    inLanguage: locale === 'th' ? 'th-TH' : 'en-US',
    ...(project.date ? { datePublished: project.date, dateCreated: project.date } : {}),
    genre: project.category,
    keywords: project.tags,
    ...(project.coverImage ? { image: buildAbsoluteUrl(project.coverImage) } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: buildLocalizedUrl(locale),
    },
  };
}

/**
 * สร้าง JSON-LD Schema.org ประเภท BlogPosting สำหรับหน้าอ่านบทความ
 */
export function buildBlogPostJsonLd(post: BlogPost, locale: Locale): JsonLdObject {
  const postUrl = buildLocalizedUrl(locale, `/blog/${post.slug}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${postUrl}#article`,
    headline: post.title,
    description: post.summary,
    url: postUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    ...(post.updatedAt || post.publishedAt
      ? { dateModified: post.updatedAt || post.publishedAt }
      : {}),
    inLanguage: locale === 'th' ? 'th-TH' : 'en-US',
    keywords: post.tags,
    image: buildAbsoluteUrl(post.coverImage || DEFAULT_OG_IMAGE),
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: buildLocalizedUrl(locale),
    },
    publisher: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
  };
}
