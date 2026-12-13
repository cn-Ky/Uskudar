import { NextResponse, type NextRequest } from "next/server";

/**
 * Pexels stok fotoğraf araması. API anahtarı sunucuda kalır (PEXELS_API_KEY).
 * Ücretsiz anahtar: https://www.pexels.com/api/
 */
export async function GET(req: NextRequest) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  const page = Math.min(50, Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1));
  const orientation = ["landscape", "portrait", "square"].includes(req.nextUrl.searchParams.get("o") ?? "") ? req.nextUrl.searchParams.get("o")! : "";
  const url = new URL(q ? "https://api.pexels.com/v1/search" : "https://api.pexels.com/v1/curated");
  if (q) { url.searchParams.set("query", q); url.searchParams.set("locale", "tr-TR"); if (orientation) url.searchParams.set("orientation", orientation); }
  url.searchParams.set("per_page", "24");
  url.searchParams.set("page", String(page));
  try {
    const r = await fetch(url, { headers: { Authorization: key }, next: { revalidate: 600 } });
    if (!r.ok) return NextResponse.json({ error: r.status === 429 ? "rate_limited" : "upstream" }, { status: 502 });
    const data = await r.json();
    const photos = (data.photos ?? []).map((p: { id: number; width: number; height: number; photographer: string; url: string; alt?: string; src: { medium: string; large2x: string } }) => ({
      id: p.id, thumb: p.src.medium, url: p.src.large2x, width: p.width, height: p.height, author: p.photographer, page: p.url, alt: p.alt ?? "",
    }));
    return NextResponse.json({ photos, hasMore: !!data.next_page });
  } catch {
    return NextResponse.json({ error: "network" }, { status: 502 });
  }
}
