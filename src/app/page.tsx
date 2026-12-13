"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Copy, FileUp, ImagePlus, LogOut, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Mark } from "@/components/brand";
import Modal from "@/components/Modal";
import TemplateCard from "@/components/TemplateCard";
import { PageThumb } from "@/components/render/PageSvg";
import { createDesign, createFromTemplate } from "@/lib/create";
import { cloneDoc, makeDesign, makeEl, makePage, parseDesignFile, solid } from "@/lib/factory";
import { getRepo, localRepo, type Repo } from "@/lib/repo";
import { supabase, supabaseReady } from "@/lib/supabase/client";
import { SIZE_PRESETS, TEMPLATES } from "@/lib/templates";
import type { Design } from "@/lib/types";

const GROUPS = [...new Set(SIZE_PRESETS.map((p) => p.group))];
const CATEGORIES = ["Tümü", ...new Set(TEMPLATES.map((t) => t.category))];
type Sort = "yeni" | "eski" | "ad";

export default function Home() {
  const router = useRouter();
  const [repo, setRepo] = useState<Repo | null>(null);
  const [designs, setDesigns] = useState<Design[] | null>(null);
  const [guestCount, setGuestCount] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("yeni");
  const [category, setCategory] = useState("Tümü");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [group, setGroup] = useState(GROUPS[0]);
  const [custom, setCustom] = useState({ w: 1200, h: 800 });
  const [rename, setRename] = useState<Design | null>(null);
  const [remove, setRemove] = useState<Design | null>(null);

  const refresh = useCallback(async () => {
    const r = await getRepo();
    setRepo(r);
    setDesigns(await r.list());
    if (r.kind === "cloud") setGuestCount((await localRepo.list()).length);
  }, []);
  useEffect(() => {
    refresh().catch((e) => {
      const m = e instanceof Error ? e.message : String(e);
      setError(/permission denied/i.test(m)
        ? "Veritabanı izni eksik: Supabase SQL Editor'da supabase/fix-403.sql dosyasını bir kez çalıştır."
        : `Tasarımlar yüklenemedi: ${m}`);
      setDesigns([]);
    });
  }, [refresh]);

  async function run(job: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try { await job(); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }
  const open = (make: () => Promise<string>) => run(async () => router.push(await make()));

  const editPhoto = (file: File) => open(async () => {
    const asset = await (await getRepo()).upload(file);
    const img = new Image();
    img.src = asset.url;
    await img.decode();
    const k = Math.min(1, 4000 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(16, Math.round((img.naturalWidth || 1200) * k)), h = Math.max(16, Math.round((img.naturalHeight || 800) * k));
    const el = makeEl("image", { src: asset.url, width: w, height: h, name: file.name });
    return createDesign(file.name.replace(/\.[^.]+$/, ""), w, h, { version: 1, pages: [makePage("Sayfa 1", solid("#ffffff"), [el])] });
  });

  const importFile = (file: File) => open(async () => {
    const data = parseDesignFile(await file.text());
    return createDesign(data.name, data.width, data.height, cloneDoc(data.doc));
  });

  const migrate = () => run(async () => {
    const cloud = await getRepo();
    for (const d of await localRepo.list()) {
      const doc = structuredClone(d.doc);
      const uploaded = new Map<string, string>();
      for (const p of doc.pages) for (const e of p.elements) {
        if (!e.src?.startsWith("data:")) continue;
        if (!uploaded.has(e.src)) {
          const blob = await (await fetch(e.src)).blob();
          uploaded.set(e.src, (await cloud.upload(new File([blob], e.name, { type: blob.type }))).url);
        }
        e.src = uploaded.get(e.src);
      }
      await cloud.save({ ...d, doc });
      await localRepo.remove(d.id);
    }
    await refresh();
  });

  const shown = designs
    ?.filter((d) => d.name.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")))
    .sort((a, b) => sort === "ad" ? a.name.localeCompare(b.name, "tr") : sort === "eski" ? a.updatedAt.localeCompare(b.updatedAt) : b.updatedAt.localeCompare(a.updatedAt));
  const templates = TEMPLATES.filter((t) => category === "Tümü" || t.category === category);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-altin/60 bg-lacivert/95 text-fildisi backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3">
          <span className="flex items-center gap-2 font-display text-xl"><Mark size={30} /> Üsküdar</span>
          {repo?.kind === "cloud" ? (
            <div className="flex min-w-0 items-center gap-3 text-sm">
              <span className="hidden truncate sm:inline">{repo.email}</span>
              <button className="btn btn-gold !px-3 !py-1.5" onClick={() => run(async () => { await supabase().auth.signOut(); await refresh(); })}><LogOut size={15} /> Çıkış yap</button>
            </div>
          ) : (
            <Link href="/giris" className="btn btn-gold !px-3 !py-1.5">Giriş yap / Kaydol</Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-14 px-5 py-8">
        {repo?.kind === "local" && (
          <p className="card flex flex-wrap items-center gap-2 !border-altin !bg-altin-acik/60 px-4 py-2.5 text-sm">
            Misafir olarak çalışıyorsun: tasarımlar yalnızca bu tarayıcıda saklanıyor.
            {supabaseReady ? <Link href="/giris" className="font-bold underline">Hesabınla giriş yap</Link> : <span>Bulut kaydı için <code>.env.local</code> dosyasına Supabase anahtarlarını ekle.</span>}
          </p>
        )}
        {guestCount > 0 && (
          <p className="card flex flex-wrap items-center gap-3 !border-altin !bg-altin-acik/60 px-4 py-2.5 text-sm">
            Bu tarayıcıda hesabına taşınmamış {guestCount} tasarım var.
            <button className="btn btn-navy !py-1" disabled={busy} onClick={migrate}>Hesabıma taşı</button>
          </p>
        )}
        {error && <p role="alert" className="rounded-xl bg-erguvan px-4 py-3 text-sm font-medium text-white">{error}</p>}

        {/* Yeni tasarım */}
        <section aria-labelledby="yeni">
          <div className="card overflow-hidden">
            <div className="bg-gradient-to-br from-[#f7dd9a] via-[#ecbd5d] to-[#d9902f] px-6 py-6 text-lacivert">
              <h1 id="yeni" className="font-display text-3xl sm:text-4xl">Ne tasarlıyoruz?</h1>
              <p className="mt-1 text-sm font-medium">Bir ölçü seç, boş tuvalle başla.</p>
            </div>
            <div className="p-5">
              <div role="tablist" className="mb-4 flex flex-wrap gap-2">
                {GROUPS.map((g) => (
                  <button key={g} role="tab" aria-selected={g === group} onClick={() => setGroup(g)}
                    className={`rounded-full border px-4 py-1.5 text-sm font-bold ${g === group ? "border-lacivert bg-lacivert text-fildisi" : "border-tas bg-white hover:border-altin"}`}>{g}</button>
                ))}
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {SIZE_PRESETS.filter((p) => p.group === group).map((p) => (
                  <li key={p.name}>
                    <button disabled={busy} onClick={() => open(() => createDesign(p.name, p.width, p.height))}
                      className="flex w-full items-center gap-3 rounded-xl border border-tas bg-white p-3 text-left hover:border-altin-koyu hover:bg-fildisi">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-kum">
                        <span className="block rounded-[3px] border-2 border-altin-koyu bg-white" style={{ width: 28 * Math.min(1, p.width / p.height), height: 28 * Math.min(1, p.height / p.width) }} />
                      </span>
                      <span className="min-w-0"><span className="block truncate font-bold">{p.name}</span><span className="text-xs text-[#6d6654]">{p.width}×{p.height}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-tas pt-5">
                <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); open(() => createDesign("Özel tasarım", custom.w, custom.h)); }}>
                  <input className="field !w-24" type="number" min={16} max={8000} required aria-label="Genişlik" value={custom.w} onChange={(e) => setCustom({ ...custom, w: Number(e.target.value) })} />
                  <span>×</span>
                  <input className="field !w-24" type="number" min={16} max={8000} required aria-label="Yükseklik" value={custom.h} onChange={(e) => setCustom({ ...custom, h: Number(e.target.value) })} />
                  <button className="btn btn-navy" disabled={busy}><Plus size={16} /> Özel ölçü</button>
                </form>
                <label className="btn btn-line cursor-pointer"><ImagePlus size={16} /> Fotoğraf düzenle
                  <input type="file" accept="image/*" className="sr-only" data-testid="edit-photo" onChange={(e) => { const f = e.target.files?.[0]; if (f) editPhoto(f); e.target.value = ""; }} />
                </label>
                <label className="btn btn-line cursor-pointer"><FileUp size={16} /> Proje dosyası aç
                  <input type="file" accept=".json,application/json" className="sr-only" data-testid="import" onChange={(e) => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = ""; }} />
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Kayıtlı tasarımlar */}
        <section aria-labelledby="tasarimlarim">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="tasarimlarim" className="font-display text-3xl">Tasarımlarım</h2>
            <div className="flex flex-wrap items-center gap-2">
            <select className="field !w-auto !rounded-full !py-2" aria-label="Sırala" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="yeni">En son düzenlenen</option><option value="eski">En eski</option><option value="ad">Ada göre</option>
            </select>
            <label className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6d6654]" />
              <input className="field !w-64 !rounded-full !py-2 !pl-9" placeholder="Adına göre ara" aria-label="Tasarımlarda ara" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            </div>
          </div>
          {!shown ? <p className="mt-4">Yükleniyor…</p> : !shown.length ? (
            <p className="mt-4 rounded-2xl border-2 border-dashed border-tas p-8 text-center">{query ? "Bu adla bir tasarım yok." : "Henüz tasarımın yok. Yukarıdan bir ölçü seç ya da aşağıdan bir şablonla başla."}</p>
          ) : (
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {shown.map((d) => (
                <li key={d.id} className="card overflow-hidden transition-shadow hover:shadow-lg">
                  <Link href={`/editor/${d.id}`} className="flex h-48 items-center justify-center bg-kum p-4" aria-label={`${d.name} tasarımını düzenle`}>
                    <PageThumb page={d.doc.pages[0]} width={d.width} height={d.height} scope={`my-${d.id}`} className="h-full w-full drop-shadow-md" />
                  </Link>
                  <div className="flex items-center gap-1 p-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{d.name}</p>
                      <p className="text-xs text-[#6d6654]">{new Date(d.updatedAt).toLocaleDateString("tr-TR")}, {d.width}×{d.height}</p>
                    </div>
                    <Link href={`/editor/${d.id}`} className="btn btn-gold !px-2.5 !py-1">Düzenle</Link>
                    <button className="rounded p-1.5 hover:bg-kum" aria-label={`${d.name}: adını değiştir`} title="Adını değiştir" onClick={() => setRename(d)}><Pencil size={15} /></button>
                    <button className="rounded p-1.5 hover:bg-kum" aria-label={`${d.name}: kopyala`} title="Kopyala" onClick={() => run(async () => { await repo!.save(makeDesign(`${d.name} kopyası`, d.width, d.height, cloneDoc(d.doc))); await refresh(); })}><Copy size={15} /></button>
                    <button className="rounded p-1.5 text-erguvan hover:bg-kum" aria-label={`${d.name}: sil`} title="Sil" onClick={() => setRemove(d)}><Trash2 size={15} /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Şablonlar */}
        <section aria-labelledby="sablonlar">
          <h2 id="sablonlar" className="font-display text-3xl">Şablonlar</h2>
          <p className="mt-1 text-sm text-[#6d6654]">{TEMPLATES.length} şablon. Her yazıyı, rengi ve şekli değiştirebilirsin.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button key={c} onClick={() => setCategory(c)} aria-pressed={c === category}
                className={`rounded-full border px-3.5 py-1 text-sm font-bold ${c === category ? "border-lacivert bg-lacivert text-fildisi" : "border-tas bg-white hover:border-altin"}`}>{c}</button>
            ))}
          </div>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {templates.map((t) => <TemplateCard key={t.id} t={t} onPick={() => open(() => createFromTemplate(t.id))} />)}
          </div>
        </section>
      </main>

      <footer className="border-t border-tas px-5 py-8 text-center text-sm text-[#6d6654]">
        <p className="flex items-center justify-center gap-2"><Mark size={18} /> Üsküdar, Boğaz&apos;ın Anadolu yakasından bir tasarım aracı.</p>
        <p className="mt-1">Developer <span className="font-bold text-lacivert">cnKy</span></p>
      </footer>

      {rename && (
        <Modal title="Tasarımın adı" onClose={() => setRename(null)}>
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            const name = String(new FormData(e.currentTarget).get("name")).trim();
            if (name) run(async () => { await repo!.save({ ...rename, name, updatedAt: new Date().toISOString() }); await refresh(); });
            setRename(null);
          }}>
            <input className="field" name="name" aria-label="Yeni ad" defaultValue={rename.name} maxLength={200} autoFocus />
            <button className="btn btn-navy w-full">Adı kaydet</button>
          </form>
        </Modal>
      )}
      {remove && (
        <Modal title="Tasarım silinsin mi?" onClose={() => setRemove(null)}>
          <p className="mb-4 text-sm">“{remove.name}” ve sürüm geçmişi kalıcı olarak silinecek.</p>
          <div className="flex justify-end gap-2">
            <button className="btn btn-line" onClick={() => setRemove(null)}>Vazgeç</button>
            <button className="btn !bg-erguvan text-white" onClick={() => { const d = remove; setRemove(null); run(async () => { await repo!.remove(d.id); await refresh(); }); }}>Sil</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
