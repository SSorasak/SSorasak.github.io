import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';
import rehypeStringify from 'rehype-stringify';
import type { Locale } from './i18n';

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
  | 'TH-AI Passport';

export type CertificationSubCategory =
  | 'Microsoft'
  | 'Google'
  | 'Anthropic'
  | 'OpenAI'
  | 'TH-AI Passport';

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

export interface BlogFrontmatter {
  title: string;
  slug: string;
  summary: string;
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  coverImage?: string;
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

// =========================================================
// Helper Functions สำหรับ Markdown, Reading Time และ Table of Contents
// =========================================================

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
 * แปลงเนื้อหา Markdown / MDX เป็น Static HTML พร้อมตาราง GFM, Heading IDs และ Syntax Highlighting
 */
export async function markdownToHtml(
  markdown: string
): Promise<{ html: string; headings: TocHeading[] }> {
  const processed = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeHighlight, { detect: true, ignoreMissing: true })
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
// Static Content Loaders (อ่านจากไฟล์ใน content/ ตอน Build Time)
// =========================================================

export function getProfile(locale: Locale): ProfileData {
  const filePath = path.join(CONTENT_DIR, 'profile', `${locale}.json`);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as ProfileData;
}

export function getCertificationsData(): CertificationsFile {
  const filePath = path.join(CONTENT_DIR, 'certifications.json');
  if (!fs.existsSync(filePath)) {
    return { total: 0, updatedAt: '', items: [] };
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = JSON.parse(raw) as Certification[] | CertificationsFile;
  if (Array.isArray(parsed)) {
    return { total: parsed.length, updatedAt: '', items: parsed };
  }
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return {
    total: parsed.total ?? items.length,
    updatedAt: parsed.updatedAt ?? '',
    items,
  };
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

export async function getProjectBySlug(
  locale: Locale,
  slug: string
): Promise<ProjectItem | null> {
  const dirPath = path.join(CONTENT_DIR, 'projects', locale);
  const filePath = findFileBySlug(dirPath, slug);
  if (!filePath) {
    return null;
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const frontmatter = data as Partial<ProjectFrontmatter>;
  const { html } = await markdownToHtml(content);

  return {
    title: frontmatter.title ?? slug,
    slug: frontmatter.slug ?? slug,
    summary: frontmatter.summary ?? '',
    date: frontmatter.date ? String(frontmatter.date) : '',
    period: frontmatter.period || undefined,
    role: frontmatter.role || undefined,
    category: (frontmatter.category as ProjectCategory) ?? 'DA/BI',
    featured: Boolean(frontmatter.featured),
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    coverImage: frontmatter.coverImage || undefined,
    githubUrl: frontmatter.githubUrl || undefined,
    demoUrl: frontmatter.demoUrl || undefined,
    embedUrl: frontmatter.embedUrl || undefined,
    embedProvider: (frontmatter.embedProvider as EmbedProvider) || undefined,
    metrics: Array.isArray(frontmatter.metrics) ? frontmatter.metrics : undefined,
    locale,
    content,
    htmlContent: html,
    readingTimeMinutes: calculateReadingTime(content),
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

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const frontmatter = data as Partial<BlogFrontmatter>;

  if (!includeDrafts && frontmatter.draft === true) {
    return null;
  }

  const { html, headings } = await markdownToHtml(content);

  return {
    title: frontmatter.title ?? slug,
    slug: frontmatter.slug ?? slug,
    summary: frontmatter.summary ?? '',
    publishedAt: frontmatter.publishedAt ? String(frontmatter.publishedAt) : '',
    updatedAt: frontmatter.updatedAt ? String(frontmatter.updatedAt) : undefined,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    coverImage: frontmatter.coverImage || undefined,
    draft: Boolean(frontmatter.draft),
    locale,
    content,
    htmlContent: html,
    readingTimeMinutes: calculateReadingTime(content),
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
