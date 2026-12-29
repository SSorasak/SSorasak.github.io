import type { Locale } from '@/lib/i18n';

// Keep stable source tags for filtering/SEO and localize only their displayed labels.
// Product names, brands, and familiar technical acronyms remain unchanged.
const THAI_BLOG_TAGS: Readonly<Record<string, string>> = {
  'AI Research': 'งานวิจัย AI',
  'AI Economics': 'เศรษฐศาสตร์ AI',
  'Future of Work': 'อนาคตการทำงาน',
  'AI Safety': 'ความปลอดภัยของ AI',
  'System Design': 'การออกแบบระบบ',
  'Business Intelligence': 'ระบบธุรกิจอัจฉริยะ (BI)',
  'Data Modeling': 'การสร้างแบบจำลองข้อมูล',
  'Executive Dashboards': 'แดชบอร์ดสำหรับผู้บริหาร',
  'AI Governance': 'ธรรมาภิบาล AI',
  'Frontier AI': 'AI แนวหน้า',
  'Post-Quantum': 'ยุคหลังควอนตัม',
  'Tech Policy': 'นโยบายเทคโนโลยี',
  'AI Cybersecurity': 'ความมั่นคงปลอดภัยไซเบอร์ด้วย AI',
  'Agentic Threats': 'ภัยคุกคามจาก AI Agent',
  'Threat Intelligence': 'ข่าวกรองภัยคุกคาม',
  'Algorithms': 'อัลกอริทึม',
  'Mathematics': 'คณิตศาสตร์',
  'Problem Solving': 'การแก้ปัญหา',
  'Data Engineering': 'วิศวกรรมข้อมูล',
};

export function displayBlogTag(tag: string, locale: Locale): string {
  return locale === 'th' && Object.hasOwn(THAI_BLOG_TAGS, tag)
    ? THAI_BLOG_TAGS[tag]
    : tag;
}

export function filterCountLabel(
  locale: Locale,
  kind: 'blog' | 'projects',
  shown: number,
  total: number
): string {
  if (locale === 'th') {
    const label = kind === 'blog' ? 'บทความ' : 'ผลงาน';
    return `แสดง${label} ${shown} จาก ${total} รายการ`;
  }
  const label = kind === 'blog' ? 'articles' : 'projects';
  return `Showing ${shown} of ${total} ${label}`;
}
