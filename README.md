# Sorasak Sai-in — Personal Portfolio & Data Knowledge Hub

เว็บไซต์ Portfolio และคลังบทความสายงาน Data (DA / BI / DE / DS / ML) ของ **สรศักดิ์ ทรายอินทร์ (Sorasak Sai-in)**  
พัฒนาด้วย **Next.js 15 (App Router + Static Export)**, **Tailwind CSS**, **Pages CMS** และ Deploy บน **GitHub Pages** แบบฟรี 0 บาทถาวร

- **Live URL:** `https://ssorasak.github.io`
- **Languages:** Bilingual English (`/en`) & Thai (`/th`) with safe fallback & `hreflang`
- **Themes:** Light & Dark Mode (`next-themes`, zero FOUC)
- **SEO & GEO/AEO:** Static HTML, JSON-LD (`Person`, `WebSite`, `ProfilePage`, `CreativeWork`, `BlogPosting`), `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`

---

## 1. การรันบนเครื่อง (Local Development)

### ข้อกำหนดเบื้องต้น / Prerequisites
- Node.js 20 ขึ้นไป (`node -v`)
- npm

### คำสั่งใช้งาน / Commands
```bash
# ติดตั้ง dependencies
npm install

# รันโหมดพัฒนา (Dev Server ที่ http://localhost:3000)
npm run dev

# สร้างไฟล์ SEO/AI Discovery และ Build Static Export ลงโฟลเดอร์ out/
npm run build
```

> **หมายเหตุ:** คำสั่ง `npm run build` จะรัน `prebuild` (`node scripts/generate-discovery.mjs`) อัตโนมัติ เพื่อสร้าง `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt` และ `public/llms-full.txt` ก่อนที่ Next.js จะ Export เว็บทั้งหมดลงโฟลเดอร์ `out/`

---

## 2. การนำขึ้น GitHub และเปิด GitHub Pages (`SSorasak/SSorasak.github.io`)

### ภาษาไทย (Step-by-Step)
1. สร้าง Public Repository บน GitHub ชื่อ **`SSorasak.github.io`** ภายใต้บัญชี `SSorasak`
2. Push โค้ดทั้งหมดในโฟลเดอร์นี้ขึ้น Branch `main`:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial commit: Next.js bilingual portfolio"
   git remote add origin https://github.com/SSorasak/SSorasak.github.io.git
   git push -u origin main
   ```
3. ไปที่หน้า Repository บน GitHub → **Settings** → **Pages**
4. ในหัวข้อ **Build and deployment** → **Source** เลือกเป็น **GitHub Actions**
5. Workflow ใน `.github/workflows/deploy.yml` จะทำงานอัตโนมัติทุกครั้งที่มีการ Push ขึ้น `main` (ใช้เวลาประมาณ 1–2 นาที) จากนั้นเข้าชมเว็บได้ที่ `https://ssorasak.github.io`

### English Summary
1. Create a public GitHub repository named **`SSorasak.github.io`** under the `SSorasak` account.
2. Push this directory to the `main` branch.
3. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Every push to `main` triggers `.github/workflows/deploy.yml`, builds `out/`, and deploys live to `https://ssorasak.github.io`.

---

## 3. การเชื่อมต่อหลังบ้านฟรีผ่าน Pages CMS

เว็บไซต์นี้มีไฟล์ตั้งค่า `.pages.yml` พร้อมใช้งานแล้ว สามารถเพิ่ม/แก้ไขโปรเจกต์ บทความ ข้อมูลโปรไฟล์ หรืออัปโหลดรูปภาพและไฟล์ Resume PDF ผ่านเบราว์เซอร์ได้ทันทีโดยไม่ต้องเปิดโค้ด:

1. เข้าเว็บไซต์ **[https://app.pagescms.org](https://app.pagescms.org)** แล้วล็อกอินด้วยบัญชี GitHub (`SSorasak`)
2. เลือก Repository **`SSorasak/SSorasak.github.io`** — Pages CMS จะอ่านไฟล์ `.pages.yml` อัตโนมัติ
3. เลือกเมนูที่ต้องการแก้ไข:
   - **Profile (English / Thai)** — ข้อมูลหน้าแรก ประสบการณ์ การศึกษา ทักษะ บริการ และช่องทางติดต่อ
   - **Certifications** — รายการใบรับรองทั้งหมดพร้อมลิงก์ตรวจสอบ (จำนวนคำนวณจากรายการจริงอัตโนมัติ)
   - **Projects (English / Thai)** — เพิ่ม/แก้ไข Case Study, ลิงก์ GitHub/Demo และลิงก์ `embedUrl` สำหรับฝัง Power BI / Looker Studio / Tableau
   - **Blog Posts (English / Thai)** — เขียนบทความ Markdown พร้อมตั้งค่า `draft` ได้
   - ใน Profile ทั้งสองภาษา ให้ใช้ `{certificationCount}` ในข้อความที่แสดงจำนวนใบรับรอง ระบบจะแทนด้วยจำนวนรายการจริงจาก `content/certifications.json` เมื่อ build โดยไม่ต้องแก้ตัวเลขเอง
4. กด **Save** → Pages CMS จะ Commit ไฟล์เข้า GitHub และ GitHub Actions จะ Build + Deploy เว็บใหม่ให้อัตโนมัติภายใน 1–2 นาที

---

## 4. โครงสร้างโปรเจกต์ (Project Structure)

```text
portfolio-web/
├── .github/workflows/deploy.yml  # CI/CD Deploy ขึ้น GitHub Pages
├── .pages.yml                    # ตั้งค่า Pages CMS
├── content/                      # ข้อมูลทั้งหมด (JSON & MDX แยก EN/TH)
│   ├── profile/{en,th}.json
│   ├── certifications.json
│   ├── projects/{en,th}/*.mdx
│   └── blog/{en,th}/*.mdx
├── public/
│   ├── .nojekyll                 # ป้องกัน GitHub Pages ตัดโฟลเดอร์ _next/
│   └── images/profile.jpg
├── scripts/
│   └── generate-discovery.mjs    # สร้าง sitemap.xml, robots.txt, llms.txt, llms-full.txt
└── src/
    ├── app/                      # Next.js App Router ([locale] routes + globals.css)
    ├── components/               # UI Components
    └── lib/                      # content.ts, i18n.ts, seo.ts
```

## 5. การเปลี่ยนเป็น Custom Domain ในอนาคต
หากต้องการใช้โดเมนส่วนตัว (เช่น `https://sorasak.dev`):
1. ตั้งค่า Custom Domain ใน **GitHub Repo → Settings → Pages**
2. เพิ่ม Environment Variable `NEXT_PUBLIC_SITE_URL=https://sorasak.dev` ใน GitHub Actions Repository Variables เพื่อให้ `canonical`, `sitemap.xml` และ `llms.txt` อัปเดต URL ใหม่โดยอัตโนมัติ
