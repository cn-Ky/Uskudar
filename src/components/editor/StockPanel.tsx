"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

interface Photo { id: number; thumb: string; url: string; width: number; height: number; author: string; page: string; alt: string }
const TOPICS = ["doğa", "deniz", "şehir", "kahve", "ofis", "insanlar", "yemek", "seyahat", "soyut", "mimari"];
const MESSAGES: Record<string, string> = {
  not_configured: "Stok fotoğraf için sunucuya PEXELS_API_KEY eklenmeli (ücretsiz: pexels.com/api). Eklenince bu bölüm çalışır.",
  rate_limited: "Pexels saatlik istek sınırına ulaşıldı. Biraz sonra yeniden dene.",
  upstream: "Pexels şu an yanıt vermiyor. Biraz sonra yeniden dene.",
  network: "Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.",
};

export default function StockPanel({ upload }: { upload: (f: File[]) => void }) {
  const [q, setQ] = useState("");
  const [orientation, setOrientation] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState<number | null>(null);
  const seq = useRef(0);

  const load = useCallback(async (query: string, pg: number, o: string) => {
    const mine = ++seq.current;
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`/api/stock?q=${encodeURIComponent(query)}&page=${pg}${o ? `&o=${o}` : ""}`);
      const data = await r.json();
      if (mine !== seq.current) return;
      if (!r.ok) { setError(MESSAGES[data.error] ?? "Fotoğraflar yüklenemedi."); if (pg === 1) setPhotos([]); return; }
      setPhotos((old) => (pg === 1 ? data.photos : [...old, ...data.photos]));
      setMore(data.hasMore);
      setPage(pg);
    } catch {
      if (mine === seq.current) setError(MESSAGES.network);
    } finally {
      if (mine === seq.current) setBusy(false);
    }
  }, []);

  useEffect(() => { load("", 1, ""); }, [load]);

  async function add(p: Photo) {
    setAdding(p.id);
    try {
      const blob = await (await fetch(p.url)).blob();
      upload([new File([blob], `pexels-${p.id}.jpg`, { type: blob.type || "image/jpeg" })]);
    } catch {
      setError("Fotoğraf indirilemedi. Yeniden dene.");
    } finally {
      setAdding(null);
    }
  }

  return (
    <div className="space-y-2">
      <form className="relative" onSubmit={(e) => { e.preventDefault(); load(q, 1, orientation); }}>
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6d6654]" />
        <input className="field !pl-9" placeholder="Stok fotoğraf ara" aria-label="Stok fotoğraf ara" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <div className="flex flex-wrap gap-1">
        {TOPICS.map((t) => (
          <button key={t} className="rounded-full border border-tas bg-white px-2 py-0.5 text-[11px] font-bold hover:border-altin" onClick={() => { setQ(t); load(t, 1, orientation); }}>{t}</button>
        ))}
      </div>
      <select className="field" aria-label="Yön" value={orientation} onChange={(e) => { setOrientation(e.target.value); load(q, 1, e.target.value); }}>
        <option value="">Her yön</option><option value="landscape">Yatay</option><option value="portrait">Dikey</option><option value="square">Kare</option>
      </select>
      {error && <p role="alert" className="text-xs font-medium text-erguvan">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        {photos.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-lg border border-tas bg-white">
            <button className="block w-full" disabled={adding === p.id} onClick={() => add(p)} aria-label={`Fotoğrafı ekle: ${p.alt || p.author}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.thumb} alt={p.alt} loading="lazy" className={`h-24 w-full object-cover ${adding === p.id ? "opacity-50" : ""}`} />
            </button>
            <a href={p.page} target="_blank" rel="noreferrer" className="block truncate px-1.5 py-0.5 text-[10px] text-[#6d6654] underline">{p.author}</a>
          </div>
        ))}
      </div>
      {busy && <p className="text-xs">Yükleniyor…</p>}
      {more && !busy && <button className="btn btn-line w-full !py-1.5 !text-xs" onClick={() => load(q, page + 1, orientation)}>Daha fazla</button>}
      <p className="text-[10px] text-[#6d6654]">Fotoğraflar <a className="underline" href="https://www.pexels.com" target="_blank" rel="noreferrer">Pexels</a> üzerinden, ücretsiz lisansla sunulur. Eklenen fotoğraf Görsellerim listene kaydedilir.</p>
    </div>
  );
}
