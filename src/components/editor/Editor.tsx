"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Undo2, Redo2, Play, Download, Share2, History, Keyboard, Hand, MousePointer2, SlidersHorizontal } from "lucide-react";
import CanvasStage from "./CanvasStage";
import Inspector from "./Inspector";
import LeftPanel, { addImage, type Tab } from "./LeftPanel";
import PagesBar from "./PagesBar";
import Present from "./Present";
import Modal from "@/components/Modal";
import { Mark } from "@/components/brand";
import { PageThumb } from "@/components/render/PageSvg";
import { exportDesign, type ExportFormat } from "@/lib/exporter";
import { uid } from "@/lib/factory";
import { getRepo, type Asset, type Repo } from "@/lib/repo";
import { useEditor } from "@/store/editor";
import type { Version } from "@/lib/types";

type SaveState = "kaydedildi" | "bekliyor" | "kaydediliyor" | "hata";
type Dialog = "export" | "share" | "history" | "keys" | null;

export default function Editor({ id }: { id: string }) {
  const design = useEditor((s) => s.design);
  const [repo, setRepo] = useState<Repo | null>(null);
  const [missing, setMissing] = useState("");
  const [save, setSave] = useState<SaveState>("kaydedildi");
  const [assets, setAssets] = useState<Asset[]>([]);
  const [tab, setTab] = useState<Tab>(null);
  const [panel, setPanel] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [presenting, setPresenting] = useState(false);
  const [notice, setNotice] = useState("");
  const savedStamp = useRef("");

  const report = useCallback((e: unknown, what: string) => {
    setNotice(`${what}: ${e instanceof Error ? e.message : String(e)}`);
    setTimeout(() => setNotice(""), 7000);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const r = await getRepo();
      const d = await r.get(id);
      if (!alive) return;
      if (!d) return setMissing("Bu tasarım bulunamadı. Silinmiş olabilir ya da başka bir hesapta kayıtlıdır.");
      savedStamp.current = d.updatedAt;
      useEditor.getState().load(d);
      setRepo(r);
      if (window.innerWidth >= 768) setTab("sablon");
      r.assets().then(setAssets).catch((e) => report(e, "Görseller yüklenemedi"));
    })().catch((e) => setMissing(`Tasarım açılamadı: ${e.message}`));
    return () => { alive = false; };
  }, [id, report]);

  const flush = useCallback(async () => {
    const d = useEditor.getState().design;
    if (!repo || !d || d.id !== id || d.updatedAt === savedStamp.current) return;
    const stamp = d.updatedAt;
    setSave("kaydediliyor");
    try {
      await repo.save(d);
      savedStamp.current = stamp;
      setSave(useEditor.getState().design!.updatedAt === stamp ? "kaydedildi" : "bekliyor");
    } catch (e) {
      setSave("hata");
      report(e, "Kaydedilemedi");
    }
  }, [repo, id, report]);

  // Otomatik kayıt
  useEffect(() => {
    if (!design || !repo || design.updatedAt === savedStamp.current) return;
    setSave("bekliyor");
    const t = setTimeout(flush, 900);
    return () => clearTimeout(t);
  }, [design, repo, flush]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (useEditor.getState().design?.updatedAt !== savedStamp.current) { flush(); e.preventDefault(); }
    };
    const hide = () => document.visibilityState === "hidden" && flush();
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", hide);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("visibilitychange", hide); flush(); };
  }, [flush]);

  const upload = useCallback(async (files: File[]) => {
    if (!repo) return;
    for (const file of files) {
      try {
        const a = await repo.upload(file);
        setAssets((list) => [a, ...list]);
        addImage(a.url, a.name);
      } catch (e) {
        report(e, `${file.name} yüklenemedi`);
      }
    }
  }, [repo, report]);

  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest("input,textarea,select,dialog,[contenteditable]");
    const key = (e: KeyboardEvent) => {
      if (typing(e.target) || !useEditor.getState().design) return;
      const s = useEditor.getState();
      const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      const run = (fn: () => void) => { e.preventDefault(); fn(); };
      if (mod && k === "z") run(e.shiftKey ? s.redo : s.undo);
      else if (mod && k === "y") run(s.redo);
      else if (mod && k === "c") s.copy();
      else if (mod && k === "x") run(() => { s.copy(); s.remove(); });
      else if (mod && k === "d") run(s.duplicate);
      else if (mod && k === "a") run(() => s.select(s.design!.doc.pages[s.pageIndex].elements.filter((x) => !x.locked && !x.hidden).map((x) => x.id)));
      else if (mod && k === "g") run(e.shiftKey ? s.ungroup : s.group);
      else if (mod && e.code === "BracketRight") run(() => s.reorder("front"));
      else if (mod && e.code === "BracketLeft") run(() => s.reorder("back"));
      else if (mod && k === "s") run(flush);
      else if (mod) return;
      else if (k === "delete" || k === "backspace") run(s.remove);
      else if (k === "escape") s.select([]);
      else if (k === "enter" && s.selection.length === 1) {
        const el = s.design!.doc.pages[s.pageIndex].elements.find((x) => x.id === s.selection[0]);
        if (el?.type === "text") run(() => s.set({ editingText: el.id }));
      }
      else if (k === "v") s.set({ tool: "select" });
      else if (k === "h") s.set({ tool: "hand" });
      else if (e.key.startsWith("Arrow") && s.selection.length) {
        const n = e.shiftKey ? 10 : 1;
        const dx = k === "arrowleft" ? -n : k === "arrowright" ? n : 0;
        const dy = k === "arrowup" ? -n : k === "arrowdown" ? n : 0;
        run(() => s.update(s.selection, (el) => (el.locked ? {} : { x: el.x + dx, y: el.y + dy }), "nudge"));
      }
    };
    // Sistem panosundaki görseli ya da kopyalanan öğeyi yapıştır
    const paste = (e: ClipboardEvent) => {
      if (typing(e.target)) return;
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length) upload(files);
      else useEditor.getState().paste();
    };
    window.addEventListener("keydown", key);
    // Öğe kopyalanınca sistem panosundaki eski görselin yapıştırılmasını engelle
    const copy = (e: ClipboardEvent) => {
      if (typing(e.target) || !useEditor.getState().selection.length) return;
      e.clipboardData?.setData("text/plain", "");
      e.preventDefault();
    };
    window.addEventListener("copy", copy);
    window.addEventListener("cut", copy);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("keydown", key); window.removeEventListener("paste", paste);
      window.removeEventListener("copy", copy); window.removeEventListener("cut", copy);
    };
  }, [flush, upload]);

  if (missing)
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="max-w-md">{missing}</p>
        <Link href="/panel" className="btn btn-navy">Tasarımlarıma dön</Link>
      </main>
    );
  if (!design || !repo || design.id !== id)
    return <main className="flex min-h-screen items-center justify-center font-display text-lg">Tasarım açılıyor…</main>;

  return <Shell {...{ design, repo, save, assets, setAssets, tab, setTab, panel, setPanel, dialog, setDialog, presenting, setPresenting, notice, report, upload, flush }} />;
}

interface ShellProps {
  design: NonNullable<ReturnType<typeof useEditor.getState>["design"]>; repo: Repo; save: SaveState;
  assets: Asset[]; setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;
  tab: Tab; setTab: (t: Tab) => void; panel: boolean; setPanel: (b: boolean) => void;
  dialog: Dialog; setDialog: (d: Dialog) => void; presenting: boolean; setPresenting: (b: boolean) => void;
  notice: string; report: (e: unknown, what: string) => void; upload: (f: File[]) => void; flush: () => Promise<void>;
}

function Shell(p: ShellProps) {
  const { design, repo, dialog, setDialog } = p;
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const tool = useEditor((s) => s.tool);
  const pageIndex = useEditor((s) => s.pageIndex);
  const st = useEditor.getState();
  const top = "shrink-0 rounded-md p-1.5 text-fildisi hover:bg-lacivert-3 sm:p-2";

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex shrink-0 items-center gap-1 border-b-2 border-altin bg-lacivert px-2 py-1.5">
        <Link href="/panel" className="flex items-center gap-2 rounded-md p-1.5 text-fildisi hover:bg-lacivert-3" title="Tasarımlarım" aria-label="Tasarımlarıma dön">
          <Mark size={26} /><span className="hidden font-display text-lg lg:inline">Üsküdar</span>
        </Link>
        <input
          aria-label="Tasarım adı" value={design.name} maxLength={200}
          onChange={(e) => st.patchDesign({ name: e.target.value })}
          className="w-full min-w-0 flex-1 rounded-md border border-lacivert-3 bg-lacivert-2 px-2 py-1 text-sm font-bold text-fildisi focus:border-altin focus:outline-none sm:w-56 sm:flex-none"
        />
        <button className={top} aria-label="Geri al" title="Geri al (Ctrl Z)" disabled={!canUndo} onClick={st.undo}><Undo2 size={18} /></button>
        <button className={top} aria-label="Yinele" title="Yinele (Ctrl ⇧ Z)" disabled={!canRedo} onClick={st.redo}><Redo2 size={18} /></button>
        <button className={`${top} hidden sm:block ${tool === "select" ? "bg-lacivert-3" : ""}`} aria-label="Seçim aracı" title="Seçim (V)" onClick={() => st.set({ tool: "select" })}><MousePointer2 size={18} /></button>
        <button className={`${top} hidden sm:block ${tool === "hand" ? "bg-lacivert-3" : ""}`} aria-label="El aracı" title="Tuvali kaydır (H ya da boşluk)" onClick={() => st.set({ tool: tool === "hand" ? "select" : "hand" })}><Hand size={18} /></button>
        <span role="status" data-testid="save-state" className={`ml-1 hidden text-xs md:inline ${p.save === "hata" ? "text-[#ff9d9d]" : "text-altin-acik"}`}>
          {p.save === "kaydedildi" ? (repo.kind === "cloud" ? "Buluta kaydedildi" : "Bu tarayıcıya kaydedildi") : p.save === "hata" ? "Kaydedilemedi" : "Kaydediliyor…"}
        </span>
        <div className="hidden flex-1 sm:block" />
        <button className={`${top} hidden sm:block`} aria-label="Kısayollar" title="Kısayollar" onClick={() => setDialog("keys")}><Keyboard size={18} /></button>
        <button className={top} aria-label="Sürüm geçmişi" title="Sürüm geçmişi" onClick={() => setDialog("history")}><History size={18} /></button>
        <button className={top} aria-label="Sunumu başlat" title="Sunum ve prototip" onClick={() => p.setPresenting(true)}><Play size={18} /></button>
        <button className={top} aria-label="Paylaş" title="Paylaş" onClick={() => setDialog("share")}><Share2 size={18} /></button>
        <button className={`${top} lg:hidden`} aria-label="Özellikler paneli" aria-pressed={p.panel} onClick={() => p.setPanel(!p.panel)}><SlidersHorizontal size={18} /></button>
        <button className="btn btn-gold !px-3 !py-1.5" onClick={() => setDialog("export")}><Download size={16} /><span className="hidden sm:inline">İndir</span></button>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        <LeftPanel tab={p.tab} setTab={p.setTab} repo={repo} assets={p.assets} upload={p.upload}
          removeAsset={(a) => repo.removeAsset(a).then(() => p.setAssets((l) => l.filter((x) => x.id !== a.id))).catch((e) => p.report(e, "Silinemedi"))} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <CanvasStage onDropFiles={p.upload} />
          <PagesBar />
        </div>
        <aside aria-label="Özellikler" className={`scroll-ince absolute bottom-0 right-0 top-0 z-40 w-[268px] overflow-y-auto border-l border-tas bg-fildisi shadow-xl lg:static lg:block lg:shadow-none ${p.panel ? "block" : "hidden"}`}>
          <Inspector />
        </aside>
      </div>

      {p.notice && <div role="alert" className="fixed left-1/2 top-16 z-[70] max-w-[90vw] -translate-x-1/2 rounded-lg bg-erguvan px-4 py-2 text-sm font-medium text-white shadow-lg">{p.notice}</div>}
      {p.presenting && <Present design={design} start={pageIndex} onClose={() => p.setPresenting(false)} />}
      {dialog === "export" && <ExportDialog onClose={() => setDialog(null)} report={p.report} />}
      {dialog === "share" && <ShareDialog onClose={() => setDialog(null)} repo={repo} flush={p.flush} />}
      {dialog === "history" && <HistoryDialog onClose={() => setDialog(null)} repo={repo} report={p.report} />}
      {dialog === "keys" && (
        <Modal title="Kısayollar" onClose={() => setDialog(null)}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            {[["Ctrl Z / Ctrl ⇧ Z", "Geri al / yinele"], ["Ctrl C, X, V", "Kopyala, kes, yapıştır"], ["Ctrl D veya Alt + sürükle", "Çoğalt"], ["Ctrl A", "Tümünü seç"], ["Ctrl G / Ctrl ⇧ G", "Grupla / grubu çöz"], ["Ctrl ] / Ctrl [", "En öne / en arkaya"], ["Ok tuşları (⇧ ile 10 px)", "Kaydır"], ["Enter veya çift tık", "Metni düzenle"], ["Ctrl + tekerlek", "Yakınlaştır"], ["Boşluk + sürükle", "Tuvali kaydır"], ["⇧ + döndür", "15° adımlar"], ["Ctrl + sürükle", "Yapıştırmadan taşı"]].map(([k, v]) => (
              <div key={k} className="contents"><dt className="font-bold text-altin-koyu">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </Modal>
      )}
    </div>
  );
}

function ExportDialog({ onClose, report }: { onClose: () => void; report: ShellProps["report"] }) {
  const design = useEditor((s) => s.design)!;
  const pageIndex = useEditor((s) => s.pageIndex);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState(false);
  const info: Record<ExportFormat, string> = {
    png: "Seçili sayfa, kayıpsız görsel", jpg: "Seçili sayfa, küçük dosya", pdf: `Tüm sayfalar (${design.doc.pages.length})`,
    svg: "Seçili sayfa, vektör", json: "Yeniden düzenlenebilir proje dosyası",
  };
  return (
    <Modal title="Tasarımı indir" onClose={onClose}>
      <div className="mb-3 grid grid-cols-5 gap-1">
        {(Object.keys(info) as ExportFormat[]).map((f) => (
          <button key={f} onClick={() => setFormat(f)} aria-pressed={format === f} className={`rounded-md border py-2 text-xs font-bold uppercase ${format === f ? "border-altin bg-altin-acik" : "border-tas bg-white"}`}>{f}</button>
        ))}
      </div>
      <p className="mb-3 text-sm">{info[format]}</p>
      {(format === "png" || format === "jpg" || format === "pdf") && (
        <label className="mb-3 block text-sm">Çözünürlük
          <select className="field mt-1" value={scale} onChange={(e) => setScale(Number(e.target.value))}>
            {[1, 2, 3].map((s) => <option key={s} value={s} disabled={format === "pdf" && s === 3}>{s}× ({design.width * s}×{design.height * s})</option>)}
          </select>
        </label>
      )}
      <button className="btn btn-navy w-full" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await exportDesign(design, format, { pageIndex, scale }); onClose(); }
        catch (e) { report(e, "İndirme başarısız"); onClose(); }
        finally { setBusy(false); }
      }}>{busy ? "Hazırlanıyor…" : `${format.toUpperCase()} indir`}</button>
    </Modal>
  );
}

function ShareDialog({ onClose, repo, flush }: { onClose: () => void; repo: Repo; flush: () => Promise<void> }) {
  const design = useEditor((s) => s.design)!;
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}/paylas/${design.shareToken}`;
  const set = (patch: { isPublic: boolean; shareToken?: string }) => { useEditor.getState().patchDesign(patch); setTimeout(flush, 0); };
  return (
    <Modal title="Paylaş" onClose={onClose}>
      {repo.kind === "local" ? (
        <div className="space-y-3 text-sm">
          <p>Bağlantıyla paylaşmak için Supabase hesabıyla giriş yapman gerekiyor. Şimdilik İndir menüsünden PNG, PDF ya da proje dosyası gönderebilirsin.</p>
          <Link href="/giris" className="btn btn-navy w-full">Giriş yap</Link>
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={design.isPublic} onChange={(e) => set({ isPublic: e.target.checked })} /> Bağlantıya sahip herkes görüntüleyebilsin</label>
          {design.isPublic && (
            <>
              <input className="field" readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Paylaşım bağlantısı" />
              <button className="btn btn-gold w-full" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))}>{copied ? "Kopyalandı" : "Bağlantıyı kopyala"}</button>
              <button className="btn btn-line w-full" onClick={() => { setCopied(false); set({ isPublic: true, shareToken: uid() }); }}>Bağlantıyı yenile (eskisi çalışmaz)</button>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}

function HistoryDialog({ onClose, repo, report }: { onClose: () => void; repo: Repo; report: ShellProps["report"] }) {
  const design = useEditor((s) => s.design)!;
  const [list, setList] = useState<Version[] | null>(null);
  const [label, setLabel] = useState("");
  const refresh = useCallback(() => repo.versions(design.id).then(setList).catch((e) => { setList([]); report(e, "Sürümler okunamadı"); }), [repo, design.id, report]);
  useEffect(() => { refresh(); }, [refresh]);
  return (
    <Modal title="Sürüm geçmişi" onClose={onClose}>
      <form className="mb-3 flex gap-2" onSubmit={async (e) => {
        e.preventDefault();
        try {
          await repo.save(design);
          await repo.addVersion(design.id, { label: label.trim(), doc: design.doc, width: design.width, height: design.height });
          setLabel("");
          await refresh();
        } catch (err) { report(err, "Sürüm kaydedilemedi"); }
      }}>
        <input className="field" placeholder="Sürüm notu" aria-label="Sürüm notu" value={label} onChange={(e) => setLabel(e.target.value)} />
        <button className="btn btn-navy">Sürümü kaydet</button>
      </form>
      {list && !list.length && <p className="text-sm">Henüz sürüm yok. Büyük bir değişiklikten önce bir sürüm kaydet, istediğinde geri dön.</p>}
      <ul className="scroll-ince max-h-72 space-y-2 overflow-y-auto">
        {list?.map((v) => (
          <li key={v.id} className="flex items-center gap-3 rounded-lg border border-tas bg-white p-2">
            <PageThumb page={v.doc.pages[0]} width={v.width} height={v.height} scope={`ver-${v.id}`} className="h-12 w-16 shrink-0" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-bold">{v.label || "Adsız sürüm"}</p>
              <p className="text-xs text-[#6d6654]">{new Date(v.createdAt).toLocaleString("tr-TR")}</p>
            </div>
            <button className="btn btn-line !px-2 !py-1 !text-xs" onClick={() => { useEditor.getState().restore({ doc: v.doc, width: v.width, height: v.height }); onClose(); }}>Geri yükle</button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
