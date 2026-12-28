import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

// กำหนดพาธหลักของโปรเจกต์โดยอิงจากตำแหน่งไฟล์สคริปต์ (รันได้จากทุก cwd)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT_DIR, 'content');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

// ซิงก์ SITE_URL ให้ตรงกับ src/lib/seo.ts (ตั้งค่าผ่าน NEXT_PUBLIC_SITE_URL เมื่อย้ายโดเมนหรือใช้ Cloudflare Pages)
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://ssorasak.github.io'
).replace(/\/+$/, '');

const LOCALES = ['en', 'th'];
const STATIC_ROUTES = [
  { path: '', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.9' },
  { path: '/projects', changefreq: 'weekly', priority: '0.9' },
  { path: '/blog', changefreq: 'weekly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
];

/**
 * สร้าง URL แบบเต็มพร้อม trailing slash ให้ตรงกับ next.config.ts (trailingSlash: true)
 */
function buildLocalizedUrl(locale, pagePath = '') {
  const cleaned = pagePath.replace(/^\/+|\/+$/g, '');
  return cleaned ? `${SITE_URL}/${locale}/${cleaned}/` : `${SITE_URL}/${locale}/`;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function readJson(filePath, certificationCount) {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(certificationCount === undefined
    ? raw
    : raw.replaceAll('{certificationCount}', String(certificationCount)));
}

/**
 * อ่านไฟล์ MDX/MD ทั้งหมดในโฟลเดอร์ content/<type>/<locale>/ โดยตัดไฟล์ที่เป็น draft: true ออก
 */
function readMdxCollection(type, locale) {
  const dirPath = path.join(CONTENT_DIR, type, locale);
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const files = fs
    .readdirSync(dirPath)
    .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'));

  const items = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(dirPath, file), 'utf-8');
    const { data, content } = matter(raw);

    // ข้ามบทความหรือโปรเจกต์ที่ตั้งสถานะ draft: true เพื่อไม่ให้โผล่ใน sitemap และ llms.txt
    if (data?.draft === true) {
      continue;
    }

    const fallbackSlug = file.replace(/\.(mdx|md)$/, '');
    items.push({
      locale,
      slug: String(data?.slug || fallbackSlug),
      title: String(data?.title || fallbackSlug),
      summary: String(data?.summary || ''),
      date: data?.date ? String(data.date) : '',
      publishedAt: data?.publishedAt ? String(data.publishedAt) : '',
      updatedAt: data?.updatedAt ? String(data.updatedAt) : '',
      period: data?.period ? String(data.period) : '',
      role: data?.role ? String(data.role) : '',
      category: data?.category ? String(data.category) : '',
      featured: Boolean(data?.featured),
      tags: Array.isArray(data?.tags) ? data.tags.map(String) : [],
      githubUrl: data?.githubUrl ? String(data.githubUrl) : '',
      demoUrl: data?.demoUrl ? String(data.demoUrl) : '',
      metrics: Array.isArray(data?.metrics) ? data.metrics : [],
      body: content.trim(),
    });
  }

  // เรียงจากใหม่ไปเก่า
  return items.sort((a, b) => {
    const dateA = a.publishedAt || a.date || '';
    const dateB = b.publishedAt || b.date || '';
    return dateB.localeCompare(dateA);
  });
}

function formatDateIso(dateStr, fallbackIso) {
  if (!dateStr) return fallbackIso;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return fallbackIso;
  }
  return parsed.toISOString().slice(0, 10);
}

/**
 * สร้างเนื้อหา public/sitemap.xml พร้อม xhtml:link hreflang เฉพาะหน้าที่มีภาษาคู่ขนานจริง
 */
function buildSitemapXml({ projectsByLocale, blogByLocale, todayIso }) {
  const urlEntries = [];

  const pushUrl = ({ loc, lastmod, changefreq, priority, alternates }) => {
    const altLines = alternates
      .map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
      )
      .join('\n');

    urlEntries.push(
      [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
        `    <changefreq>${escapeXml(changefreq)}</changefreq>`,
        `    <priority>${escapeXml(priority)}</priority>`,
        altLines,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n')
    );
  };

  // 1. หน้าหลัก (Static Routes) ทั้ง EN และ TH
  for (const route of STATIC_ROUTES) {
    const enUrl = buildLocalizedUrl('en', route.path);
    const thUrl = buildLocalizedUrl('th', route.path);
    const alternates = [
      { hreflang: 'en', href: enUrl },
      { hreflang: 'th', href: thUrl },
      { hreflang: 'x-default', href: enUrl },
    ];

    for (const locale of LOCALES) {
      pushUrl({
        loc: buildLocalizedUrl(locale, route.path),
        lastmod: todayIso,
        changefreq: route.changefreq,
        priority: route.priority,
        alternates,
      });
    }
  }

  // 2. หน้า Case Study ผลงาน (emit hreflang คู่ขนานเฉพาะเมื่อ slug มีจริงในอีกภาษา)
  const projectSlugMap = {
    en: new Map(projectsByLocale.en.map((item) => [item.slug, item])),
    th: new Map(projectsByLocale.th.map((item) => [item.slug, item])),
  };

  for (const locale of LOCALES) {
    const otherLocale = locale === 'en' ? 'th' : 'en';
    for (const project of projectsByLocale[locale]) {
      const currentUrl = buildLocalizedUrl(locale, `/projects/${project.slug}`);
      const hasCounterpart = projectSlugMap[otherLocale].has(project.slug);
      const alternates = [{ hreflang: locale, href: currentUrl }];

      if (hasCounterpart) {
        const otherUrl = buildLocalizedUrl(otherLocale, `/projects/${project.slug}`);
        alternates.push({ hreflang: otherLocale, href: otherUrl });
        alternates.push({
          hreflang: 'x-default',
          href: locale === 'en' ? currentUrl : otherUrl,
        });
      } else {
        alternates.push({ hreflang: 'x-default', href: currentUrl });
      }

      pushUrl({
        loc: currentUrl,
        lastmod: formatDateIso(project.date, todayIso),
        changefreq: 'monthly',
        priority: '0.8',
        alternates,
      });
    }
  }

  // 3. หน้าบทความ Blog (ไม่รวม draft และ emit hreflang เฉพาะคู่ขนานที่เผยแพร่แล้ว)
  const blogSlugMap = {
    en: new Map(blogByLocale.en.map((item) => [item.slug, item])),
    th: new Map(blogByLocale.th.map((item) => [item.slug, item])),
  };

  for (const locale of LOCALES) {
    const otherLocale = locale === 'en' ? 'th' : 'en';
    for (const post of blogByLocale[locale]) {
      const currentUrl = buildLocalizedUrl(locale, `/blog/${post.slug}`);
      const hasCounterpart = blogSlugMap[otherLocale].has(post.slug);
      const alternates = [{ hreflang: locale, href: currentUrl }];

      if (hasCounterpart) {
        const otherUrl = buildLocalizedUrl(otherLocale, `/blog/${post.slug}`);
        alternates.push({ hreflang: otherLocale, href: otherUrl });
        alternates.push({
          hreflang: 'x-default',
          href: locale === 'en' ? currentUrl : otherUrl,
        });
      } else {
        alternates.push({ hreflang: 'x-default', href: currentUrl });
      }

      pushUrl({
        loc: currentUrl,
        lastmod: formatDateIso(post.updatedAt || post.publishedAt, todayIso),
        changefreq: 'monthly',
        priority: '0.7',
        alternates,
      });
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlEntries,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * สร้างเนื้อหา public/robots.txt ที่อนุญาตทั้ง Search Engine และ AI Crawlers อย่างชัดเจน
 */
function buildRobotsTxt() {
  const allowedCrawlers = [
    'Googlebot',
    'Bingbot',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'ClaudeBot',
    'anthropic-ai',
    'Google-Extended',
  ];

  const blocks = [
    '# Allow search engines and AI discovery crawlers',
    'User-agent: *',
    'Allow: /',
    '',
    ...allowedCrawlers.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', '']),
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ];

  return blocks.join('\n');
}

/**
 * สร้าง public/llms.txt (สรุปกระชับโครงสร้าง Markdown สำหรับ AI Search / GEO)
 */
function buildLlmsTxt({ profileEn, certifications, projectsByLocale, blogByLocale }) {
  const featuredCerts = (certifications?.items || []).filter((c) => c.featured);
  const totalCerts = certifications.items.length;

  const lines = [
    `# ${profileEn.name} (${profileEn.nativeName})`,
    '',
    `> ${profileEn.tagline}`,
    '',
    '## Overview',
    `- **Role:** ${profileEn.role}`,
    `- **Location:** ${profileEn.location}`,
    `- **Availability:** ${profileEn.availabilityBadge}`,
    `- **Website (EN):** ${buildLocalizedUrl('en')}`,
    `- **Website (TH):** ${buildLocalizedUrl('th')}`,
    `- **Email:** ${profileEn.contact.email}`,
    `- **LinkedIn:** ${profileEn.contact.linkedin}`,
    `- **GitHub:** ${profileEn.contact.github}`,
    `- **Languages:** ${(profileEn.languages || []).map((l) => `${l.name} (${l.level})`).join('; ')}`,
    '',
    '## Key Highlights',
    ...(profileEn.highlights || []).map(
      (h) => `- **${h.value} ${h.label}:** ${h.detail}`
    ),
    '',
    '## Experience (NDA-Safe Summary)',
    ...(profileEn.experience || []).map(
      (exp) =>
        `- **${exp.role}** at **${exp.company}** (${exp.period}, ${exp.industry}): ${exp.summary}`
    ),
    '',
    '## Education & Publication',
    `- **Degree:** ${profileEn.education.degree} (Minor in ${profileEn.education.minor}), ${profileEn.education.institution} (${profileEn.education.period}) — GPA ${profileEn.education.gpa}, ${profileEn.education.honors}`,
    `- **Thesis:** ${profileEn.education.thesisTitle}`,
    ...(profileEn.publications || []).map(
      (pub) =>
        `- **Peer-Reviewed Publication (${pub.role}):** "${pub.title}" — *${pub.journal}*, ${pub.volume} (${pub.institution})`
    ),
    '',
    '## Core Technical Skills',
    ...(profileEn.skills || []).map(
      (group) => `- **${group.category} (${group.level}):** ${group.items.join(', ')}`
    ),
    '',
    `## Top Certifications (${featuredCerts.length} Featured of ${totalCerts} Verified)`,
    ...featuredCerts.map(
      (cert) =>
        `- [${cert.title}](${cert.url}) — ${cert.issuer} (${cert.month} ${cert.year})`
    ),
    '',
    '## Services (Freelance & Full-Time Data Engagements)',
    ...(profileEn.services || []).map(
      (svc) => `- **${svc.title}:** ${svc.description}`
    ),
    '',
    '## Key Pages',
    `- [Home (EN)](${buildLocalizedUrl('en')}): Portfolio overview, highlights, featured case studies, and services`,
    `- [Home (TH)](${buildLocalizedUrl('th')}): หน้าแรกภาษาไทย สรุปประวัติ ผลงานเด่น และบริการสาย Data`,
    `- [About & Resume (EN)](${buildLocalizedUrl('en', '/about')}): Full timeline, education, publication, skills matrix, and all ${totalCerts} verified certifications`,
    `- [About & Resume (TH)](${buildLocalizedUrl('th', '/about')}): ประวัติการทำงาน การศึกษา งานวิจัยตีพิมพ์ และใบรับรองทั้ง ${totalCerts} รายการ`,
    `- [Projects (EN)](${buildLocalizedUrl('en', '/projects')}): NDA-compliant case studies across BI, ML, and Statistical Research`,
    `- [Projects (TH)](${buildLocalizedUrl('th', '/projects')}): รวมกรณีศึกษาสาย BI, Machine Learning และงานวิจัย`,
    `- [Blog (EN)](${buildLocalizedUrl('en', '/blog')}): Technical articles on Power BI architecture and SQL pipelines`,
    `- [Blog (TH)](${buildLocalizedUrl('th', '/blog')}): บทความเทคนิคด้าน Power BI และ SQL Pipeline`,
    `- [Contact (EN)](${buildLocalizedUrl('en', '/contact')}): Direct contact channels`,
    `- [Contact (TH)](${buildLocalizedUrl('th', '/contact')}): ช่องทางติดต่อโดยตรง`,
    '',
    '## Case Studies (EN)',
    ...projectsByLocale.en.map(
      (p) =>
        `- [${p.title}](${buildLocalizedUrl('en', `/projects/${p.slug}`)}): ${p.summary}`
    ),
    '',
    '## Case Studies (TH)',
    ...projectsByLocale.th.map(
      (p) =>
        `- [${p.title}](${buildLocalizedUrl('th', `/projects/${p.slug}`)}): ${p.summary}`
    ),
    '',
    '## Blog Articles (EN)',
    ...blogByLocale.en.map(
      (b) =>
        `- [${b.title}](${buildLocalizedUrl('en', `/blog/${b.slug}`)}): ${b.summary}`
    ),
    '',
    '## Blog Articles (TH)',
    ...blogByLocale.th.map(
      (b) =>
        `- [${b.title}](${buildLocalizedUrl('th', `/blog/${b.slug}`)}): ${b.summary}`
    ),
    '',
    '## Extended Knowledge Digest',
    `- [Full AI Context (llms-full.txt)](${SITE_URL}/llms-full.txt): Comprehensive Markdown digest containing full profile details, all certifications, case study contents, and blog articles.`,
    '',
  ];

  return lines.join('\n');
}

/**
 * สร้าง public/llms-full.txt (เนื้อหาฉบับเต็มสำหรับ AI Agents และระบบ RAG)
 */
function buildLlmsFullTxt({
  profileEn,
  profileTh,
  certifications,
  projectsByLocale,
  blogByLocale,
}) {
  const allCerts = certifications?.items || [];
  const totalCerts = allCerts.length;

  const lines = [
    `# ${profileEn.name} (${profileEn.nativeName}) — Full Portfolio & Knowledge Digest`,
    '',
    `> Canonical Site: ${SITE_URL}/`,
    `> Role: ${profileEn.role}`,
    `> Availability: ${profileEn.availabilityBadge}`,
    `> Confidentiality Notice: All Healthcare Technology work at Pose Intelligence Co., Ltd. is presented in aggregate without naming client hospitals or hotels in full compliance with NDA.`,
    '',
    '---',
    '',
    '## 1. Profile & Positioning (English)',
    '',
    ...(profileEn.about?.summary || []).flatMap((p) => [p, '']),
    '### Value Propositions',
    ...(profileEn.about?.valuePropositions || []).map(
      (vp) => `- **${vp.title}:** ${vp.description}`
    ),
    '',
    '### Direct Contact',
    `- Email: ${profileEn.contact.email}`,
    `- LinkedIn: ${profileEn.contact.linkedin}`,
    `- GitHub: ${profileEn.contact.github}`,
    `- Location: ${profileEn.contact.location}`,
    '',
    '### Languages',
    ...(profileEn.languages || []).map(
      (l) => `- **${l.name}:** ${l.level} — ${l.note}`
    ),
    '',
  ];

  if (profileTh) {
    lines.push(
      '---',
      '',
      '## 2. โปรไฟล์โดยสรุป (ภาษาไทย)',
      '',
      `**ชื่อ:** ${profileTh.nativeName} (${profileTh.name})`,
      `**ตำแหน่ง:** ${profileTh.role}`,
      `**สถานะ:** ${profileTh.availabilityBadge}`,
      '',
      ...(profileTh.about?.summary || []).flatMap((p) => [p, ''])
    );
  }

  lines.push(
    '---',
    '',
    '## 3. Work Experience',
    '',
    ...(profileEn.experience || []).flatMap((exp) => [
      `### ${exp.role} — ${exp.company}`,
      `- **Period:** ${exp.period} (${exp.duration})`,
      `- **Industry:** ${exp.industry} | **Location:** ${exp.location}`,
      `- **Summary:** ${exp.summary}`,
      '- **Key Achievements:**',
      ...(exp.highlights || []).map((h) => `  - ${h}`),
      `- **Tools:** ${(exp.tools || []).join(', ')}`,
      '',
    ]),
    '---',
    '',
    '## 4. Education & Peer-Reviewed Publication',
    '',
    `- **Degree:** ${profileEn.education.degree} (Minor: ${profileEn.education.minor})`,
    `- **Institution:** ${profileEn.education.institution}, ${profileEn.education.faculty} (${profileEn.education.period})`,
    `- **GPA & Honors:** ${profileEn.education.gpa} — ${profileEn.education.honors}`,
    `- **Senior Thesis:** ${profileEn.education.thesisTitle}`,
    `- **Coursework Highlights:** ${(profileEn.education.courseworkHighlights || []).join(', ')}`,
    '',
    '### Publications',
    ...(profileEn.publications || []).flatMap((pub) => [
      `- **${pub.title}**`,
      `  - Journal: *${pub.journal}*, ${pub.volume} | Role: ${pub.role} | Institution: ${pub.institution}`,
      `  - Summary: ${pub.summary}`,
    ]),
    '',
    '---',
    '',
    '## 5. Skills & Services',
    '',
    '### Technical Skills',
    ...(profileEn.skills || []).map(
      (s) => `- **${s.category} (${s.level}):** ${s.items.join(', ')}`
    ),
    '',
    '### Soft Skills',
    ...(profileEn.softSkills || []).map((s) => `- ${s}`),
    '',
    '### Services Offered',
    ...(profileEn.services || []).flatMap((svc) => [
      `#### ${svc.title}`,
      svc.description,
      '- **Deliverables:**',
      ...(svc.deliverables || []).map((d) => `  - ${d}`),
      `- **Tools:** ${(svc.tools || []).join(', ')}`,
      '',
    ]),
    '---',
    '',
    `## 6. Verified Certifications (${totalCerts} Total)`,
    '',
    ...allCerts.map(
      (cert) =>
        `- ${cert.featured ? '[Featured] ' : ''}[${cert.title}](${cert.url}) — ${cert.issuer} (${cert.month} ${cert.year}, ${cert.category})`
    ),
    '',
    '---',
    '',
    '## 7. Case Studies (Full Content)',
    ''
  );

  for (const locale of LOCALES) {
    lines.push(`### Case Studies (${locale.toUpperCase()})`, '');
    for (const project of projectsByLocale[locale]) {
      const url = buildLocalizedUrl(locale, `/projects/${project.slug}`);
      lines.push(
        `#### ${project.title}`,
        `- **URL:** ${url}`,
        `- **Category:** ${project.category} | **Period:** ${project.period || project.date} | **Role:** ${project.role || profileEn.role}`,
        `- **Tags:** ${project.tags.join(', ')}`,
        ...(project.metrics.length > 0
          ? [
              `- **Key Metrics:** ${project.metrics.map((m) => `${m.label}: ${m.value}`).join(' | ')}`,
            ]
          : []),
        `- **Summary:** ${project.summary}`,
        '',
        project.body,
        '',
        '---',
        ''
      );
    }
  }

  lines.push('## 8. Blog Articles (Full Content)', '');

  for (const locale of LOCALES) {
    lines.push(`### Blog Articles (${locale.toUpperCase()})`, '');
    for (const post of blogByLocale[locale]) {
      const url = buildLocalizedUrl(locale, `/blog/${post.slug}`);
      lines.push(
        `#### ${post.title}`,
        `- **URL:** ${url}`,
        `- **Published:** ${post.publishedAt}${post.updatedAt ? ` | **Updated:** ${post.updatedAt}` : ''}`,
        `- **Tags:** ${post.tags.join(', ')}`,
        `- **Summary:** ${post.summary}`,
        '',
        post.body,
        '',
        '---',
        ''
      );
    }
  }

  return lines.join('\n');
}

function main() {
  const rawCertifications = readJson(path.join(CONTENT_DIR, 'certifications.json'));
  const items = Array.isArray(rawCertifications) ? rawCertifications : (rawCertifications?.items || []);
  const certifications = { items };
  const profileEn = readJson(path.join(CONTENT_DIR, 'profile', 'en.json'), items.length);
  const profileTh = readJson(path.join(CONTENT_DIR, 'profile', 'th.json'), items.length);

  if (!profileEn) {
    throw new Error('Missing required content/profile/en.json');
  }

  const projectsByLocale = {
    en: readMdxCollection('projects', 'en'),
    th: readMdxCollection('projects', 'th'),
  };

  const blogByLocale = {
    en: readMdxCollection('blog', 'en'),
    th: readMdxCollection('blog', 'th'),
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const outputs = [
    {
      name: 'sitemap.xml',
      content: buildSitemapXml({ projectsByLocale, blogByLocale, todayIso }),
    },
    {
      name: 'robots.txt',
      content: buildRobotsTxt(),
    },
    {
      name: 'llms.txt',
      content: buildLlmsTxt({
        profileEn,
        certifications,
        projectsByLocale,
        blogByLocale,
      }),
    },
    {
      name: 'llms-full.txt',
      content: buildLlmsFullTxt({
        profileEn,
        profileTh,
        certifications,
        projectsByLocale,
        blogByLocale,
      }),
    },
  ];

  for (const file of outputs) {
    const outPath = path.join(PUBLIC_DIR, file.name);
    fs.writeFileSync(outPath, file.content, 'utf-8');
  }

  console.log(
    `[generate-discovery] Generated ${outputs.map((f) => `public/${f.name}`).join(', ')} ` +
      `(projects: EN=${projectsByLocale.en.length}, TH=${projectsByLocale.th.length}; ` +
      `blog: EN=${blogByLocale.en.length}, TH=${blogByLocale.th.length})`
  );
}

main();
