interface JsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

// คอมโพเนนต์สำหรับแทรก Structured Data (JSON-LD) ลงใน Static HTML เพื่อ SEO และ AI Search (GEO)
// แปลงเครื่องหมาย '<' เป็น '\u003c' เพื่อป้องกัน script-breakout XSS หากข้อมูลมี '</script>'
export function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
