import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeStringify from 'rehype-stringify';
import { z } from 'zod';
import type { Locale } from './i18n';
import { enhanceMarkdownImage, type HastNode } from './markdown-media';

// ตำแหน่งโฟลเดอร์ content หลักของโปรเจกต์
const CONTENT_DIR = path.join(process.cwd(), 'content');

// =========================================================
// TypeScript Interfaces (ตรงกับ content/ และ .pages.yml 100%)
// =========================================================

export interface ProfileHero {
  greeting: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface ProfileHighlight {
  value: string;
  label: string;
  detail: string;
}

export interface ProfileAbout {
  summary: string[];
  valuePropositions: {
    title: string;
    description: string;
  }[];
}

export interface WorkExperience {
  role: string;
  company: string;
  period: string;
  duration: string;
  industry: string;
  location: string;
  summary: string;
  highlights: string[];
  tools: string[];
}

export interface EducationInfo {
  degree: string;
  minor: string;
  institution: string;
  faculty: string;
  period: string;
  gpa: string;
  honors: string;
  thesisTitle: string;
  courseworkHighlights: string[];
}

export interface PublicationItem {
  title: string;
  journal: string;
  volume: string;
  role: string;
  institution: string;
  summary: string;
  url?: string;
}

export interface SkillCategory {
  category: string;
  level: string;
  items: string[];
}

export interface LanguageItem {
  name: string;
  level: string;
  note: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  tools: string[];
}

export interface ContactInfo {
  email: string;
  linkedin: string;
  github: string;
  location: string;
  lineId: string;
  resumePdfUrl: string;
  phone: string;
}

export interface ProfileData {
  name: string;
  nativeName: string;
  role: string;
  tagline: string;
  location: string;
  availabilityBadge: string;
  /** Set only when a current employer is confirmed; never infer from past roles. */
  currentEmployer?: string;
  avatar: string;
  hero: ProfileHero;
  highlights: ProfileHighlight[];
  about: ProfileAbout;
  experience: WorkExperience[];
  education: EducationInfo;
  publications: PublicationItem[];
  skills: SkillCategory[];
  softSkills: string[];
  languages: LanguageItem[];
  services: ServiceItem[];
  contact: ContactInfo;
}

export type CertificationCategory =
  | 'Professional'
  | 'Google Cloud'
  | 'CMU Data & AI'
  | 'CMU Professional'
  | 'TH-AI Passport'
  | 'ThaiMOOC';

export type CertificationSubCategory = string;

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  year: number;
  month: string;
  monthTh: string;
  category: CertificationCategory;
  subCategory?: CertificationSubCategory;
  featured: boolean;
  url: string;
}

export interface CertificationsFile {
  total: number;
  updatedAt: string;
  items: Certification[];
}

export type ProjectCategory = 'DA/BI' | 'DE' | 'DS/ML' | 'Research';
export type EmbedProvider = 'powerbi' | 'looker' | 'tableau' | 'other' | '';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectFrontmatter {
  title: string;
  slug: string;
  summary: string;
  date: string;
  period?: string;
  role?: string;
  category: ProjectCategory;
  featured: boolean;
  tags: string[];
  coverImage?: string;
  githubUrl?: string;
  demoUrl?: string;
  embedUrl?: string;
  embedProvider?: EmbedProvider;
  metrics?: ProjectMetric[];
}

export interface ProjectItem extends ProjectFrontmatter {
  locale: Locale;
  content: string;
  htmlContent: string;
  readingTimeMinutes: number;
}

export type ProjectSummary = Omit<ProjectItem, 'content' | 'htmlContent'>;

export interface BlogFrontmatter {
  title: string;
  slug: string;
  summary: string;
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  coverImage?: string;
  featured?: boolean;
  draft?: boolean;
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPost extends BlogFrontmatter {
  locale: Locale;
  content: string;
  htmlContent: string;
  readingTimeMinutes: number;
  headings: TocHeading[];
}

export type BlogPostSummary = Omit<BlogPost, 'content' | 'htmlContent' | 'headings'>;

// =========================================================
// Zod Runtime Schemas สำหรับตรวจสอบความถูกต้องของเนื้อหาตอน Build Time
// =========================================================

const dateLikeToString = z
  .union([z.string(), z.date()])
  .transform((val) => (val instanceof Date ? val.toISOString().slice(0, 10) : val));

const optionalNonEmptyString = z
  .string()
  .optional()
  .nullable()
  .transform((val) => (val && val.trim().length > 0 ? val : undefined));

const ProfileSchema = z.object({
  name: z.string().min(1),
  nativeName: z.string().default(''),
  role: z.string().min(1),
  tagline: z.string().min(1),
  location: z.string().default(''),
  availabilityBadge: z.string().default(''),
  currentEmployer: optionalNonEmptyString,
  avatar: z.string().default('/images/profile.jpg?v=2'),
  hero: z.object({
    greeting: z.string().default(''),
    headline: z.string().min(1),
    subheadline: z.string().min(1),
    primaryCta: z.string().default(''),
    secondaryCta: z.string().default(''),
  }),
  highlights: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
        detail: z.string().default(''),
      })
    )
    .default([]),
  about: z.object({
    summary: z.array(z.string()).default([]),
    valuePropositions: z
      .array(
        z.object({
          title: z.string().min(1),
          description: z.string().min(1),
        })
      )
      .default([]),
  }),
  experience: z
    .array(
      z.object({
        role: z.string().min(1),
        company: z.string().min(1),
        period: z.string().min(1),
        duration: z.string().default(''),
        industry: z.string().default(''),
        location: z.string().default(''),
        summary: z.string().default(''),
        highlights: z.array(z.string()).default([]),
        tools: z.array(z.string()).default([]),
      })
    )
    .default([]),
  education: z.object({
    degree: z.string().min(1),
    minor: z.string().default(''),
    institution: z.string().min(1),
    faculty: z.string().default(''),
    period: z.string().min(1),
    gpa: z.string().default(''),
    honors: z.string().default(''),
    thesisTitle: z.string().default(''),
    courseworkHighlights: z.array(z.string()).default([]),
  }),
  publications: z
    .array(
      z.object({
        title: z.string().min(1),
        journal: z.string().min(1),
        volume: z.string().default(''),
        role: z.string().default(''),
        institution: z.string().default(''),
        summary: z.string().default(''),
        url: optionalNonEmptyString,
      })
    )
    .default([]),
  skills: z
    .array(
      z.object({
        category: z.string().min(1),
        level: z.string().default(''),
        items: z.array(z.string()).default([]),
      })
    )
    .default([]),
  softSkills: z.array(z.string()).default([]),
  languages: z
    .array(
      z.object({
        name: z.string().min(1),
        level: z.string().min(1),
        note: z.string().default(''),
      })
    )
    .default([]),
  services: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        description: z.string().min(1),
        deliverables: z.array(z.string()).default([]),
        tools: z.array(z.string()).default([]),
      })
    )
    .default([]),
  contact: z.object({
    email: z.string().min(1),
    linkedin: z.string().default(''),
    github: z.string().default(''),
    location: z.string().default(''),
    lineId: z.string().default(''),
    resumePdfUrl: z.string().default(''),
    phone: z.string().default(''),
  }),
});

const CertificationCategoryEnum = z.enum([
  'Professional',
  'Google Cloud',
  'CMU Data & AI',
  'CMU Professional',
  'TH-AI Passport',
  'ThaiMOOC',
]);

const CertificationSchema = z.object({
  id: z.union([z.string().min(1), z.number()]).transform(String),
  title: z.string().min(1),
  issuer: z.string().min(1),
  year: z.coerce.number().int(),
  month: z.string().default(''),
  monthTh: z.string().default(''),
  category: CertificationCategoryEnum,
  subCategory: optionalNonEmptyString,
  featured: z.boolean().default(false),
  url: z.string().default(''),
});

const CertificationsFileSchema = z.union([
  z.array(CertificationSchema).transform((items) => ({
    total: items.length,
    updatedAt: '',
    items,
  })),
  z
    .object({
      total: z.number().int().optional(),
      updatedAt: z.string().optional().default(''),
      items: z.array(CertificationSchema).default([]),
    })
    .transform((data) => ({
      total: data.items.length,
      updatedAt: data.updatedAt,
      items: data.items,
    })),
]);

const ProjectCategoryEnum = z.enum(['DA/BI', 'DE', 'DS/ML', 'Research']);
const EmbedProviderEnum = z.enum(['powerbi', 'looker', 'tableau', 'other', '']);

const ProjectFrontmatterSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  summary: z.string().default(''),
  date: dateLikeToString.optional().default(''),
  period: optionalNonEmptyString,
  role: optionalNonEmptyString,
  category: ProjectCategoryEnum.default('DA/BI'),
  featured: z.boolean().optional().default(false),
  tags: z.array(z.string()).optional().default([]),
  coverImage: optionalNonEmptyString,
  githubUrl: optionalNonEmptyString,
  demoUrl: optionalNonEmptyString,
  embedUrl: optionalNonEmptyString,
  embedProvider: EmbedProviderEnum.optional()
    .nullable()
    .transform((val) => (val || undefined) as EmbedProvider | undefined),
  metrics: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      })
    )
    .optional(),
});

const BlogFrontmatterSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  summary: z.string().default(''),
  publishedAt: dateLikeToString.optional().default(''),
  updatedAt: dateLikeToString
    .optional()
    .nullable()
    .transform((val) => (val && val.trim().length > 0 ? val : undefined)),
  tags: z.array(z.string()).optional().default([]),
  coverImage: optionalNonEmptyString,
  featured: z.boolean().optional().default(false),
  draft: z.boolean().optional().default(false),
});

// =========================================================
// Helper Functions สำหรับ Markdown, Sanitization, Reading Time และ TOC
// =========================================================

// กฎ rehype-sanitize ที่ปลอดภัยแต่ยังคง id ของ headings, language-* class ของโค้ด และโครงสร้างตาราง GFM
type SanitizeSchema = NonNullable<Parameters<typeof rehypeSanitize>[0]>;

const SANITIZE_SCHEMA: SanitizeSchema = {
  ...defaultSchema,
  clobberPrefix: '',
  attributes: {
    ...defaultSchema.attributes,
    h1: [...(defaultSchema.attributes?.h1 || []), 'id'],
    h2: [...(defaultSchema.attributes?.h2 || []), 'id'],
    h3: [...(defaultSchema.attributes?.h3 || []), 'id'],
    h4: [...(defaultSchema.attributes?.h4 || []), 'id'],
    h5: [...(defaultSchema.attributes?.h5 || []), 'id'],
    h6: [...(defaultSchema.attributes?.h6 || []), 'id'],
    code: [...(defaultSchema.attributes?.code || []), ['className', /^language-./]],
    pre: [...(defaultSchema.attributes?.pre || []), ['className', /^language-./]],
    th: [...(defaultSchema.attributes?.th || []), 'align'],
    td: [...(defaultSchema.attributes?.td || []), 'align'],
    img: [...(defaultSchema.attributes?.img || []), 'src', 'alt', 'title', 'width', 'height'],
  },
};

/**
 * Rehype plugin สำหรับเพิ่มประสิทธิภาพรูปภาพและสื่อใน Markdown
 * และห่อแท็ก <table> ด้วย <div class="overflow-x-auto"> เพื่อไม่ให้ตารางล้นจอมือถือ
 */
function rehypeEnhanceMediaAndTables(options: { coverImage?: string } = {}) {
  let imageCount = 0;
  const transformChildren = (parent: HastNode) => {
    if (!Array.isArray(parent.children)) return;

    for (let i = 0; i < parent.children.length; i++) {
      const node = parent.children[i];
      if (node.type !== 'element') continue;

      if (node.tagName === 'img') {
        parent.children[i] = enhanceMarkdownImage(node, imageCount === 0, options.coverImage);
        imageCount += 1;
        continue;
      }

      if (node.tagName === 'table') {
        const parentClasses = Array.isArray(parent.properties?.className)
          ? parent.properties?.className
          : [];
        const alreadyWrapped =
          parent.tagName === 'div' && parentClasses.includes('overflow-x-auto');

        if (!alreadyWrapped) {
          parent.children[i] = {
            type: 'element',
            tagName: 'div',
            properties: { className: ['overflow-x-auto'] },
            children: [node],
          };
          continue;
        }
      }

      transformChildren(node);
    }
  };

  return (tree: HastNode) => {
    transformChildren(tree);
  };
}

/**
 * คำนวณเวลาในการอ่านโดยประมาณ (รองรับทั้งภาษาอังกฤษและภาษาไทย)
 */
export function calculateReadingTime(text: string): number {
  const cleaned = text.replace(/```[\s\S]*?```/g, ' ').replace(/[#*_`>\-\[\]()]/g, ' ');
  const thaiChars = (cleaned.match(/[\u0E00-\u0E7F]/g) || []).length;
  const nonThaiWords = cleaned
    .replace(/[\u0E00-\u0E7F]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // ประมาณการอ่าน: ภาษาอังกฤษ ~200 คำ/นาที, ภาษาไทย ~750 ตัวอักษร/นาที
  const minutes = nonThaiWords / 200 + thaiChars / 750;
  return Math.max(1, Math.ceil(minutes));
}

/**
 * ดึงหัวข้อ H2 และ H3 พร้อม id จาก HTML ที่ผ่าน rehype-slug แล้ว
 * เพื่อให้สารบัญ (TOC) ตรงกับ id ของแท็ก <h2> / <h3> 100%
 */
function extractHeadingsFromHtml(html: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const regex = /<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    const level = Number(match[1]) as 2 | 3;
    const id = match[2];
    const text = match[3].replace(/<[^>]+>/g, '').trim();
    if (text) {
      headings.push({ id, text, level });
    }
  }

  return headings;
}

/**
 * แปลงเนื้อหา Markdown / MDX เป็น Static HTML อย่างปลอดภัย
 * พร้อมตาราง GFM (ห่อ overflow-x-auto), Heading IDs, Sanitization, Syntax Highlighting,
 * External Link Safety และ Lazy-loaded Images
 */
export async function markdownToHtml(
  markdown: string,
  options: { coverImage?: string } = {}
): Promise<{ html: string; headings: TocHeading[] }> {
  const processed = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeSanitize, SANITIZE_SCHEMA)
    .use(rehypeHighlight, { detect: true, ignoreMissing: true })
    .use(rehypeExternalLinks, {
      target: '_blank',
      rel: ['noopener', 'noreferrer'],
    })
    .use(rehypeEnhanceMediaAndTables, options)
    .use(rehypeStringify)
    .process(markdown);

  const html = String(processed);
  const headings = extractHeadingsFromHtml(html);
  return { html, headings };
}

function listContentFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  return fs
    .readdirSync(dirPath)
    .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'));
}

function findFileBySlug(dirPath: string, slug: string): string | null {
  for (const ext of ['.mdx', '.md']) {
    const candidate = path.join(dirPath, `${slug}${ext}`);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

// =========================================================
// Static Content Loaders (อ่านและ Validate ด้วย Zod ตอน Build Time)
// =========================================================

export function getProfile(locale: Locale): ProfileData {
  const filePath = path.join(CONTENT_DIR, 'profile', `${locale}.json`);
  const raw = fs.readFileSync(filePath, 'utf-8');
  // The certifications list is the single source of truth for both profile languages.
  const certificationCount = getCertificationsData().total;
  return ProfileSchema.parse(JSON.parse(raw.replaceAll('{certificationCount}', String(certificationCount))));
}

export function getCertificationsData(): CertificationsFile {
  const filePath = path.join(CONTENT_DIR, 'certifications.json');
  if (!fs.existsSync(filePath)) {
    return { total: 0, updatedAt: '', items: [] };
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  return CertificationsFileSchema.parse(JSON.parse(raw));
}

export function getCertifications(): Certification[] {
  return getCertificationsData().items;
}

export function getFeaturedCertifications(): Certification[] {
  return getCertifications().filter((cert) => cert.featured);
}

export function getAllProjectSlugs(locale: Locale): string[] {
  const dirPath = path.join(CONTENT_DIR, 'projects', locale);
  return listContentFiles(dirPath).map((file) => file.replace(/\.(mdx|md)$/, ''));
}

function parseProjectSummaryFromFile(
  locale: Locale,
  slug: string,
  filePath: string
): { summaryItem: ProjectSummary; content: string } {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const frontmatter = ProjectFrontmatterSchema.parse(data);

  const summaryItem: ProjectSummary = {
    title: frontmatter.title ?? slug,
    slug: frontmatter.slug ?? slug,
    summary: frontmatter.summary,
    date: frontmatter.date,
    period: frontmatter.period,
    role: frontmatter.role,
    category: frontmatter.category,
    featured: frontmatter.featured,
    tags: frontmatter.tags,
    coverImage: frontmatter.coverImage,
    githubUrl: frontmatter.githubUrl,
    demoUrl: frontmatter.demoUrl,
    embedUrl: frontmatter.embedUrl,
    embedProvider: frontmatter.embedProvider,
    metrics: frontmatter.metrics,
    locale,
    readingTimeMinutes: calculateReadingTime(content),
  };

  return { summaryItem, content };
}

/**
 * ดึงรายการสรุปผลงาน (ไม่รวม content/htmlContent) สำหรับส่งให้ Client Component ลดขนาด RSC Payload
 */
export function getProjectSummaries(locale: Locale): ProjectSummary[] {
  const dirPath = path.join(CONTENT_DIR, 'projects', locale);
  const slugs = getAllProjectSlugs(locale);

  const items: ProjectSummary[] = [];
  for (const slug of slugs) {
    const filePath = findFileBySlug(dirPath, slug);
    if (!filePath) continue;
    const { summaryItem } = parseProjectSummaryFromFile(locale, slug, filePath);
    items.push(summaryItem);
  }

  return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export async function getProjectBySlug(
  locale: Locale,
  slug: string
): Promise<ProjectItem | null> {
  const dirPath = path.join(CONTENT_DIR, 'projects', locale);
  const filePath = findFileBySlug(dirPath, slug);
  if (!filePath) {
    return null;
  }

  const { summaryItem, content } = parseProjectSummaryFromFile(locale, slug, filePath);
  const { html } = await markdownToHtml(content);

  return {
    ...summaryItem,
    content,
    htmlContent: html,
  };
}

export async function getProjects(locale: Locale): Promise<ProjectItem[]> {
  const slugs = getAllProjectSlugs(locale);
  const projects = await Promise.all(slugs.map((slug) => getProjectBySlug(locale, slug)));
  return projects
    .filter((item): item is ProjectItem => item !== null)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export async function getFeaturedProjects(locale: Locale): Promise<ProjectItem[]> {
  const projects = await getProjects(locale);
  return projects.filter((project) => project.featured);
}

export function getAllBlogSlugs(locale: Locale, includeDrafts = false): string[] {
  const dirPath = path.join(CONTENT_DIR, 'blog', locale);
  return listContentFiles(dirPath)
    .map((file) => {
      const slug = file.replace(/\.(mdx|md)$/, '');
      if (!includeDrafts) {
        const raw = fs.readFileSync(path.join(dirPath, file), 'utf-8');
        const { data } = matter(raw);
        if (data?.draft === true) {
          return null;
        }
      }
      return slug;
    })
    .filter((slug): slug is string => slug !== null);
}

function parseBlogSummaryFromFile(
  locale: Locale,
  slug: string,
  filePath: string,
  includeDrafts = false
): { summaryItem: BlogPostSummary; content: string } | null {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const frontmatter = BlogFrontmatterSchema.parse(data);

  if (!includeDrafts && frontmatter.draft === true) {
    return null;
  }

  const summaryItem: BlogPostSummary = {
    title: frontmatter.title ?? slug,
    slug: frontmatter.slug ?? slug,
    summary: frontmatter.summary,
    publishedAt: frontmatter.publishedAt,
    updatedAt: frontmatter.updatedAt,
    tags: frontmatter.tags,
    coverImage: frontmatter.coverImage,
    featured: frontmatter.featured,
    draft: frontmatter.draft,
    locale,
    readingTimeMinutes: calculateReadingTime(content),
  };

  return { summaryItem, content };
}

/**
 * ดึงรายการสรุปบทความ (ไม่รวม content/htmlContent/headings) สำหรับส่งให้ Client Component ลดขนาด RSC Payload
 */
export function getBlogPostSummaries(
  locale: Locale,
  includeDrafts = false
): BlogPostSummary[] {
  const dirPath = path.join(CONTENT_DIR, 'blog', locale);
  const slugs = getAllBlogSlugs(locale, includeDrafts);

  const items: BlogPostSummary[] = [];
  for (const slug of slugs) {
    const filePath = findFileBySlug(dirPath, slug);
    if (!filePath) continue;
    const parsed = parseBlogSummaryFromFile(locale, slug, filePath, includeDrafts);
    if (parsed) {
      items.push(parsed.summaryItem);
    }
  }

  return items.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
}

export async function getBlogPostBySlug(
  locale: Locale,
  slug: string,
  includeDrafts = false
): Promise<BlogPost | null> {
  const dirPath = path.join(CONTENT_DIR, 'blog', locale);
  const filePath = findFileBySlug(dirPath, slug);
  if (!filePath) {
    return null;
  }

  const parsed = parseBlogSummaryFromFile(locale, slug, filePath, includeDrafts);
  if (!parsed) {
    return null;
  }

  const { html, headings } = await markdownToHtml(parsed.content, {
    coverImage: parsed.summaryItem.coverImage,
  });

  return {
    ...parsed.summaryItem,
    content: parsed.content,
    htmlContent: html,
    headings,
  };
}

export async function getBlogPosts(
  locale: Locale,
  includeDrafts = false
): Promise<BlogPost[]> {
  const slugs = getAllBlogSlugs(locale, includeDrafts);
  const posts = await Promise.all(
    slugs.map((slug) => getBlogPostBySlug(locale, slug, includeDrafts))
  );
  return posts
    .filter((post): post is BlogPost => post !== null)
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
}

/**
 * ตรวจสอบว่ามีเนื้อหาคู่ขนานในภาษาเป้าหมายจริงหรือไม่ (และไม่ใช่ draft)
 * ใช้ทั้งสำหรับ Language Switcher และ SEO hreflang เพื่อไม่ให้เกิดลิงก์ 404
 */
export function hasTranslation(
  type: 'projects' | 'blog',
  slug: string,
  targetLocale: Locale
): boolean {
  const dirPath = path.join(CONTENT_DIR, type, targetLocale);
  const filePath = findFileBySlug(dirPath, slug);
  if (!filePath) {
    return false;
  }

  if (type === 'blog') {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const { data } = matter(raw);
    if (data?.draft === true) {
      return false;
    }
  }

  return true;
}
