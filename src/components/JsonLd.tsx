interface JsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

// คอมโพเนนต์สำหรับแทรก Structured Data (JSON-LD) ลงใน Static HTML เพื่อ SEO และ AI Search (GEO)
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
