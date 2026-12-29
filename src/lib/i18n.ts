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
    skipToContent: string;
  };
  home: {
    featuredProjectsTitle: string;
    featuredProjectsSubtitle: string;
    viewAllProjects: string;
    viewResume: string;
    downloadCv: string;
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
    readPublication: string;
    skillsTitle: string;
    softSkillsTitle: string;
    languagesTitle: string;
    certificationsTitle: string;
    certificationsSubtitleTemplate: string;
    featuredCertsLabel: string;
    allCertsLabel: string;
    verifyCredential: string;
    filterAll: string;
    searchCertsPlaceholder: string;
    showMoreCerts: string;
    showingCountTemplate: string;
    noCertsFound: string;
  };
  projects: {
    title: string;
    subtitle: string;
    filterAll: string;
    readCaseStudy: string;
    readingTimeSuffix: string;
    viewGithub: string;
    liveDemo: string;
    interactiveDashboard: string;
    openFullscreen: string;
    metricsTitle: string;
    backToProjects: string;
    noProjects: string;
    previousProject: string;
    nextProject: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaButton: string;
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
    previousArticle: string;
    nextArticle: string;
    aboutAuthor: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaButton: string;
  };
  contact: {
    title: string;
    subtitle: string;
    emailLabel: string;
    sendEmail: string;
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
      skipToContent: 'Skip to main content',
    },
    home: {
      featuredProjectsTitle: 'Featured Case Studies',
      featuredProjectsSubtitle:
        'Real-world BI systems, predictive models, full-stack data apps, and peer-reviewed statistical research.',
      viewAllProjects: 'View all projects',
      viewResume: 'View Web Resume',
      downloadCv: 'Download CV (PDF)',
      servicesTitle: 'How I Can Help',
      servicesSubtitle:
        'Available for full-time Data roles and focused freelance engagements.',
      latestBlogTitle: 'Latest Writing',
      latestBlogSubtitle:
        'Practical notes on Power BI architecture, SQL pipelines, applied systems, and AI trends.',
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
      printResume: 'Print',
      downloadPdf: 'Download Resume PDF',
      experienceTitle: 'Work Experience',
      educationTitle: 'Education',
      thesisLabel: 'Senior Thesis',
      gpaLabel: 'GPA',
      publicationTitle: 'Peer-Reviewed Publication',
      readPublication: 'Read Full Article',
      skillsTitle: 'Technical Skills',
      softSkillsTitle: 'Core Strengths & Working Style',
      languagesTitle: 'Languages',
      certificationsTitle: 'Verified Certifications',
      certificationsSubtitleTemplate:
        'All {count} verifiable credentials across Data Analytics, BI, Cloud, SQL, Python, AI, TH-AI Passport, and ThaiMOOC.',
      featuredCertsLabel: 'Featured Certifications',
      allCertsLabel: 'All Certifications',
      verifyCredential: 'Verify',
      filterAll: 'All',
      searchCertsPlaceholder: 'Search certifications by title or issuer...',
      showMoreCerts: 'Show more',
      showingCountTemplate: 'Showing {shown} of {total} certifications',
      noCertsFound: 'No certifications match your search.',
    },
    projects: {
      title: 'Projects & Case Studies',
      subtitle:
        'NDA-compliant case studies spanning Business Intelligence, Data Engineering, Machine Learning, and Clinical Research.',
      filterAll: 'All',
      readCaseStudy: 'Read case study',
      readingTimeSuffix: 'min read',
      viewGithub: 'GitHub Repository',
      liveDemo: 'Live Demo',
      interactiveDashboard: 'Interactive Dashboard',
      openFullscreen: 'Open full screen',
      metricsTitle: 'Key Outcomes',
      backToProjects: 'Back to all projects',
      noProjects: 'No projects found in this category.',
      previousProject: 'Previous case study',
      nextProject: 'Next case study',
      ctaTitle: 'Interested in a similar BI or Data solution?',
      ctaSubtitle:
        'I am available for full-time Data Analyst / BI Developer roles and scoped freelance engagements.',
      ctaButton: 'Discuss a project',
    },
    blog: {
      title: 'Blog & Technical Notes',
      subtitle:
        'Field-tested patterns in Power BI, SQL modeling, data pipelines, and emerging AI trends.',
      filterAll: 'All Topics',
      readingTimeSuffix: 'min read',
      publishedOn: 'Published',
      updatedOn: 'Updated',
      tocTitle: 'On this page',
      backToBlog: 'Back to all articles',
      noPosts: 'No articles found for this tag.',
      previousArticle: 'Previous article',
      nextArticle: 'Next article',
      aboutAuthor: 'Written by',
      ctaTitle: 'Enjoyed this article? Let’s connect.',
      ctaSubtitle:
        'Explore my production BI case studies or reach out directly for Data & BI opportunities.',
      ctaButton: 'Get in touch',
    },
    contact: {
      title: 'Direct Contact',
      subtitle:
        'No contact forms or middlemen — reach out directly on the channel that works best for you.',
      emailLabel: 'Email',
      sendEmail: 'Send email',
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
      skipToContent: 'ข้ามไปยังเนื้อหาหลัก',
    },
    home: {
      featuredProjectsTitle: 'ผลงานและกรณีศึกษาเด่น',
      featuredProjectsSubtitle:
        'ระบบ BI ระดับโปรดักชัน โมเดลทำนายผล ระบบข้อมูลใช้งานจริง และงานวิจัยทางสถิติที่ได้รับการตีพิมพ์',
      viewAllProjects: 'ดูผลงานทั้งหมด',
      viewResume: 'ดูเรซูเม่บนเว็บไซต์',
      downloadCv: 'ดาวน์โหลด CV (PDF)',
      servicesTitle: 'บริการและความเชี่ยวชาญ',
      servicesSubtitle:
        'เปิดรับทั้งโอกาสงานประจำสาย Data และงานฟรีแลนซ์ที่มีขอบเขตชัดเจน',
      latestBlogTitle: 'บทความล่าสุด',
      latestBlogSubtitle:
        'สรุปประสบการณ์จริงด้าน Power BI, SQL Data Pipeline, ระบบข้อมูล และมุมมองเทคโนโลยี AI',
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
      printResume: 'พิมพ์หน้านี้',
      downloadPdf: 'ดาวน์โหลด Resume PDF',
      experienceTitle: 'ประสบการณ์การทำงาน',
      educationTitle: 'การศึกษา',
      thesisLabel: 'วิทยานิพนธ์',
      gpaLabel: 'เกรดเฉลี่ยสะสม',
      publicationTitle: 'ผลงานวิจัยตีพิมพ์ในวารสารวิชาการ',
      readPublication: 'อ่านบทความวิจัยฉบับเต็ม',
      skillsTitle: 'ทักษะทางเทคนิค',
      softSkillsTitle: 'จุดแข็งและแนวทางการทำงาน',
      languagesTitle: 'ทักษะทางภาษา',
      certificationsTitle: 'ใบรับรองและวุฒิบัตรที่ตรวจสอบได้',
      certificationsSubtitleTemplate:
        'รวมใบรับรองทั้งหมด {count} รายการ ด้าน Data Analytics, BI, Cloud, SQL, Python, AI, TH-AI Passport และ ThaiMOOC พร้อมลิงก์ตรวจสอบจริง',
      featuredCertsLabel: 'ใบรับรองสำคัญ (Featured)',
      allCertsLabel: 'ใบรับรองทั้งหมด',
      verifyCredential: 'ตรวจสอบลิงก์',
      filterAll: 'ทั้งหมด',
      searchCertsPlaceholder: 'ค้นหาชื่อใบรับรองหรือหน่วยงานผู้ออก...',
      showMoreCerts: 'แสดงเพิ่มเติม',
      showingCountTemplate: 'แสดง {shown} จาก {total} รายการ',
      noCertsFound: 'ไม่พบใบรับรองที่ตรงกับคำค้นหา',
    },
    projects: {
      title: 'ผลงานและกรณีศึกษา',
      subtitle:
        'รวม Case Study ที่ปฏิบัติตามข้อตกลง NDA ครอบคลุมงาน BI, Data Engineering, Machine Learning และงานวิจัยทางคลินิก',
      filterAll: 'ทั้งหมด',
      readCaseStudy: 'อ่านกรณีศึกษา',
      readingTimeSuffix: 'นาทีในการอ่าน',
      viewGithub: 'ดูโค้ดบน GitHub',
      liveDemo: 'เปิดดู Live Demo',
      interactiveDashboard: 'แดชบอร์ดแบบโต้ตอบได้',
      openFullscreen: 'เปิดดูเต็มหน้าจอ',
      metricsTitle: 'ผลลัพธ์สำคัญ',
      backToProjects: 'กลับไปหน้ารวมผลงาน',
      noProjects: 'ไม่พบผลงานในหมวดหมู่นี้',
      previousProject: 'ผลงานก่อนหน้า',
      nextProject: 'ผลงานถัดไป',
      ctaTitle: 'สนใจวางระบบ BI หรือโซลูชันข้อมูลในลักษณะนี้?',
      ctaSubtitle:
        'พร้อมรับทั้งตำแหน่งงานประจำสาย Data Analyst / BI Developer และโปรเจกต์ฟรีแลนซ์ที่มีขอบเขตชัดเจน',
      ctaButton: 'พูดคุยรายละเอียดงาน',
    },
    blog: {
      title: 'บทความและบันทึกทางเทคนิค',
      subtitle:
        'แนวทางปฏิบัติจริงด้านการออกแบบ Power BI, การสร้าง SQL View/Pipeline และการวิเคราะห์เทรนด์ AI',
      filterAll: 'ทุกหัวข้อ',
      readingTimeSuffix: 'นาทีในการอ่าน',
      publishedOn: 'เผยแพร่เมื่อ',
      updatedOn: 'อัปเดตล่าสุด',
      tocTitle: 'สารบัญบทความ',
      backToBlog: 'กลับไปหน้ารวมบทความ',
      noPosts: 'ไม่พบบทความในหัวข้อนี้',
      previousArticle: 'บทความก่อนหน้า',
      nextArticle: 'บทความถัดไป',
      aboutAuthor: 'เขียนโดย',
      ctaTitle: 'บทความนี้มีประโยชน์ไหมครับ? มาพูดคุยกันได้',
      ctaSubtitle:
        'ดูกรณีศึกษาด้าน BI และระบบข้อมูลเพิ่มเติม หรือติดต่อโดยตรงสำหรับโอกาสงานประจำและฟรีแลนซ์',
      ctaButton: 'ติดต่อโดยตรง',
    },
    contact: {
      title: 'ช่องทางติดต่อโดยตรง',
      subtitle:
        'ติดต่อสื่อสารได้โดยตรงผ่านช่องทางที่สะดวก ไม่ต้องกรอกฟอร์มรอคิว',
      emailLabel: 'อีเมล',
      sendEmail: 'ส่งอีเมล',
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
