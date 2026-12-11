// ระบบจัดการภาษา (i18n) รองรับภาษาอังกฤษ (en) และภาษาไทย (th) สำหรับ Static Export

export type Locale = 'en' | 'th';

export const LOCALES: readonly Locale[] = ['en', 'th'] as const;
export const DEFAULT_LOCALE: Locale = 'en';

export function isValidLocale(value: string): value is Locale {
  return value === 'en' || value === 'th';
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === 'en' ? 'th' : 'en';
}

export interface Dictionary {
  nav: {
    home: string;
    about: string;
    projects: string;
    blog: string;
    contact: string;
    toggleTheme: string;
    switchLanguage: string;
    openMenu: string;
    closeMenu: string;
  };
  home: {
    featuredProjectsTitle: string;
    featuredProjectsSubtitle: string;
    viewAllProjects: string;
    servicesTitle: string;
    servicesSubtitle: string;
    latestBlogTitle: string;
    latestBlogSubtitle: string;
    viewAllPosts: string;
    contactCtaTitle: string;
    contactCtaSubtitle: string;
    contactCtaButton: string;
  };
  about: {
    title: string;
    subtitle: string;
    printResume: string;
    downloadPdf: string;
    experienceTitle: string;
    educationTitle: string;
    thesisLabel: string;
    gpaLabel: string;
    publicationTitle: string;
    skillsTitle: string;
    languagesTitle: string;
    certificationsTitle: string;
    certificationsSubtitle: string;
    featuredCertsLabel: string;
    allCertsLabel: string;
    verifyCredential: string;
    filterAll: string;
  };
  projects: {
    title: string;
    subtitle: string;
    filterAll: string;
    readCaseStudy: string;
    viewGithub: string;
    liveDemo: string;
    interactiveDashboard: string;
    openFullscreen: string;
    metricsTitle: string;
    backToProjects: string;
    noProjects: string;
  };
  blog: {
    title: string;
    subtitle: string;
    filterAll: string;
    readingTimeSuffix: string;
    publishedOn: string;
    updatedOn: string;
    tocTitle: string;
    backToBlog: string;
    noPosts: string;
  };
  contact: {
    title: string;
    subtitle: string;
    emailLabel: string;
    copyEmail: string;
    copiedEmail: string;
    linkedinLabel: string;
    githubLabel: string;
    locationLabel: string;
    lineLabel: string;
    responseNote: string;
  };
  footer: {
    rights: string;
    builtWith: string;
  };
  common: {
    openToWork: string;
    viewDetails: string;
    externalLink: string;
  };
}

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      blog: 'Blog',
      contact: 'Contact',
      toggleTheme: 'Toggle theme',
      switchLanguage: 'Switch to Thai',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    home: {
      featuredProjectsTitle: 'Featured Case Studies',
      featuredProjectsSubtitle:
        'Real-world BI systems, predictive models, and peer-reviewed statistical research.',
      viewAllProjects: 'View all projects',
      servicesTitle: 'How I Can Help',
      servicesSubtitle:
        'Available for full-time Data roles and focused freelance engagements.',
      latestBlogTitle: 'Latest Writing',
      latestBlogSubtitle:
        'Practical notes on Power BI architecture, SQL pipelines, and applied statistics.',
      viewAllPosts: 'Read all articles',
      contactCtaTitle: 'Looking for a Data Analyst, BI Developer, or Freelance Partner?',
      contactCtaSubtitle:
        'Reach out directly via email or LinkedIn — happy to discuss full-time opportunities or scoped data projects.',
      contactCtaButton: 'Get in touch',
    },
    about: {
      title: 'About & Resume',
      subtitle:
        'Statistics & Computer Science hybrid with 2+ years building production BI dashboards and data pipelines in Healthcare Tech.',
      printResume: 'Print / Save PDF',
      downloadPdf: 'Download Resume PDF',
      experienceTitle: 'Work Experience',
      educationTitle: 'Education',
      thesisLabel: 'Senior Thesis',
      gpaLabel: 'GPA',
      publicationTitle: 'Peer-Reviewed Publication',
      skillsTitle: 'Technical Skills',
      languagesTitle: 'Languages',
      certificationsTitle: 'Verified Certifications',
      certificationsSubtitle:
        'All 152 verifiable credentials across Data Analytics, BI, Cloud, SQL, Python, AI, TH-AI Passport, and ThaiMOOC.',
      featuredCertsLabel: 'Featured Certifications',
      allCertsLabel: 'All Certifications',
      verifyCredential: 'Verify',
      filterAll: 'All',
    },
    projects: {
      title: 'Projects & Case Studies',
      subtitle:
        'NDA-compliant case studies spanning Business Intelligence, Data Engineering, Machine Learning, and Clinical Research.',
      filterAll: 'All',
      readCaseStudy: 'Read case study',
      viewGithub: 'GitHub Repository',
      liveDemo: 'Live Demo',
      interactiveDashboard: 'Interactive Dashboard',
      openFullscreen: 'Open full screen',
      metricsTitle: 'Key Outcomes',
      backToProjects: 'Back to all projects',
      noProjects: 'No projects found in this category.',
    },
    blog: {
      title: 'Blog & Technical Notes',
      subtitle:
        'Field-tested patterns in Power BI, SQL modeling, data pipelines, and statistical analysis.',
      filterAll: 'All Topics',
      readingTimeSuffix: 'min read',
      publishedOn: 'Published',
      updatedOn: 'Updated',
      tocTitle: 'On this page',
      backToBlog: 'Back to all articles',
      noPosts: 'No articles found for this tag.',
    },
    contact: {
      title: 'Direct Contact',
      subtitle:
        'No contact forms or middlemen — reach out directly on the channel that works best for you.',
      emailLabel: 'Email',
      copyEmail: 'Copy email',
      copiedEmail: 'Copied!',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      locationLabel: 'Location',
      lineLabel: 'LINE',
      responseNote: 'Typically responds within 24 hours.',
    },
    footer: {
      rights: 'All rights reserved.',
      builtWith: 'Built with Next.js Static Export & Tailwind CSS.',
    },
    common: {
      openToWork: 'Open to Work & Freelance',
      viewDetails: 'View details',
      externalLink: 'External link',
    },
  },
  th: {
    nav: {
      home: 'หน้าแรก',
      about: 'ประวัติ',
      projects: 'ผลงาน',
      blog: 'บทความ',
      contact: 'ติดต่อ',
      toggleTheme: 'สลับโหมดสี',
      switchLanguage: 'เปลี่ยนเป็นภาษาอังกฤษ',
      openMenu: 'เปิดเมนูนำทาง',
      closeMenu: 'ปิดเมนูนำทาง',
    },
    home: {
      featuredProjectsTitle: 'ผลงานและกรณีศึกษาเด่น',
      featuredProjectsSubtitle:
        'ระบบ BI ระดับโปรดักชัน โมเดลทำนายผล และงานวิจัยทางสถิติที่ได้รับการตีพิมพ์จริง',
      viewAllProjects: 'ดูผลงานทั้งหมด',
      servicesTitle: 'บริการและความเชี่ยวชาญ',
      servicesSubtitle:
        'เปิดรับทั้งโอกาสงานประจำสาย Data และงานฟรีแลนซ์ที่มีขอบเขตชัดเจน',
      latestBlogTitle: 'บทความล่าสุด',
      latestBlogSubtitle:
        'สรุปประสบการณ์จริงด้าน Power BI, SQL Data Pipeline และสถิติประยุกต์',
      viewAllPosts: 'อ่านบทความทั้งหมด',
      contactCtaTitle: 'กำลังมองหา Data Analyst, BI Developer หรือผู้ช่วยวางระบบข้อมูล?',
      contactCtaSubtitle:
        'ติดต่อพูดคุยได้โดยตรงผ่าน Email หรือ LinkedIn ยินดีรับฟังทั้งโอกาสงานประจำและโปรเจกต์ฟรีแลนซ์',
      contactCtaButton: 'ติดต่อโดยตรง',
    },
    about: {
      title: 'ประวัติและเรซูเม่',
      subtitle:
        'พื้นฐาน Statistics ผสาน Computer Science พร้อมประสบการณ์จริงกว่า 2 ปีในการพัฒนาระบบ BI และ Data Pipeline ในสาย Healthcare Tech',
      printResume: 'พิมพ์ / บันทึกเป็น PDF',
      downloadPdf: 'ดาวน์โหลดไฟล์ Resume PDF',
      experienceTitle: 'ประสบการณ์การทำงาน',
      educationTitle: 'การศึกษา',
      thesisLabel: 'วิทยานิพนธ์',
      gpaLabel: 'เกรดเฉลี่ยสะสม',
      publicationTitle: 'ผลงานวิจัยตีพิมพ์ในวารสารวิชาการ',
      skillsTitle: 'ทักษะทางเทคนิค',
      languagesTitle: 'ทักษะทางภาษา',
      certificationsTitle: 'ใบรับรองและวุฒิบัตรที่ตรวจสอบได้',
      certificationsSubtitle:
        'รวมใบรับรองทั้งหมด 152 รายการ ด้าน Data Analytics, BI, Cloud, SQL, Python, AI, TH-AI Passport และ ThaiMOOC พร้อมลิงก์ตรวจสอบจริง',
      featuredCertsLabel: 'ใบรับรองสำคัญ (Featured)',
      allCertsLabel: 'ใบรับรองทั้งหมด',
      verifyCredential: 'ตรวจสอบลิงก์',
      filterAll: 'ทั้งหมด',
    },
    projects: {
      title: 'ผลงานและกรณีศึกษา',
      subtitle:
        'รวม Case Study ที่ปฏิบัติตามข้อตกลง NDA ครอบคลุมงาน BI, Data Engineering, Machine Learning และงานวิจัยทางคลินิก',
      filterAll: 'ทั้งหมด',
      readCaseStudy: 'อ่านกรณีศึกษา',
      viewGithub: 'ดูโค้ดบน GitHub',
      liveDemo: 'เปิดดู Live Demo',
      interactiveDashboard: 'แดชบอร์ดแบบโต้ตอบได้',
      openFullscreen: 'เปิดดูเต็มหน้าจอ',
      metricsTitle: 'ผลลัพธ์สำคัญ',
      backToProjects: 'กลับไปหน้ารวมผลงาน',
      noProjects: 'ไม่พบผลงานในหมวดหมู่นี้',
    },
    blog: {
      title: 'บทความและบันทึกทางเทคนิค',
      subtitle:
        'แนวทางปฏิบัติจริงด้านการออกแบบ Power BI, การสร้าง SQL View/Pipeline และการวิเคราะห์ข้อมูลทางสถิติ',
      filterAll: 'ทุกหัวข้อ',
      readingTimeSuffix: 'นาทีในการอ่าน',
      publishedOn: 'เผยแพร่เมื่อ',
      updatedOn: 'อัปเดตล่าสุด',
      tocTitle: 'สารบัญบทความ',
      backToBlog: 'กลับไปหน้ารวมบทความ',
      noPosts: 'ไม่พบบทความในหัวข้อนี้',
    },
    contact: {
      title: 'ช่องทางติดต่อโดยตรง',
      subtitle:
        'ติดต่อสื่อสารได้โดยตรงผ่านช่องทางที่สะดวก ไม่ต้องกรอกฟอร์มรอคิว',
      emailLabel: 'อีเมล',
      copyEmail: 'คัดลอกอีเมล',
      copiedEmail: 'คัดลอกแล้ว!',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      locationLabel: 'ที่อยู่ปัจจุบัน',
      lineLabel: 'LINE',
      responseNote: 'โดยปกติจะตอบกลับภายใน 24 ชั่วโมง',
    },
    footer: {
      rights: 'สงวนลิขสิทธิ์',
      builtWith: 'พัฒนาด้วย Next.js Static Export และ Tailwind CSS',
    },
    common: {
      openToWork: 'พร้อมรับงานประจำและฟรีแลนซ์',
      viewDetails: 'ดูรายละเอียด',
      externalLink: 'ลิงก์ภายนอก',
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

/**
 * สร้าง URL สำหรับสลับภาษาอย่างปลอดภัย (ป้องกัน 404 กรณีบทความหรือโปรเจกต์มีเพียงภาษาเดียว)
 * เช่น ถ้าอยู่ /en/blog/my-post และ translationExists = false จะพาไป /th/blog แทน
 */
export function getSafeSwitchPath(
  currentPath: string,
  targetLocale: Locale,
  translationExists = true
): string {
  const normalized = currentPath.replace(/\/+$/, '') || '/';
  const segments = normalized.split('/').filter(Boolean);

  // ถ้า path เริ่มด้วย locale (en หรือ th) ให้แทนที่ด้วย targetLocale
  if (segments.length > 0 && isValidLocale(segments[0])) {
    const rest = segments.slice(1);
    // กรณีอยู่หน้า detail ของ blog หรือ projects แต่ไม่มีไฟล์แปลในภาษาปลายทาง ให้กลับไปหน้า list
    if (!translationExists && rest.length >= 2 && (rest[0] === 'blog' || rest[0] === 'projects')) {
      return `/${targetLocale}/${rest[0]}/`;
    }
    return rest.length > 0 ? `/${targetLocale}/${rest.join('/')}/` : `/${targetLocale}/`;
  }

  return `/${targetLocale}/`;
}
