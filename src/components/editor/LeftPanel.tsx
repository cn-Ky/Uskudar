"use client";
import { useEffect, useState } from "react";
import {
  LayoutTemplate, Shapes, Type, Component, ImageUp, Brush, Layers, Palette, Eye, EyeOff, Lock, Unlock, Trash2,
  Square, Circle, Triangle, Star, Minus, MoveRight, Hexagon,
} from "lucide-react";
import { PageContent, PageThumb } from "@/components/render/PageSvg";
import { cloneDoc, linear, makeEl, solid } from "@/lib/factory";
import { FONT_PAIRS, GRADIENTS, ICONS, MOTIFS, PALETTES, TEXT_STYLES, UI_KIT, vectorEl } from "@/lib/library";
import { TEMPLATES } from "@/lib/templates";
import { unionBounds } from "@/lib/geometry";
import { useEditor } from "@/store/editor";
import { ColorInput, Slider } from "./controls";
import type { Asset, Repo } from "@/lib/repo";
import type { El } from "@/lib/types";

const TABS = [
  ["sablon", "Şablonlar", LayoutTemplate], ["oge", "Öğeler", Shapes], ["metin", "Metin", Type], ["ui", "Arayüz", Component],
  ["gorsel", "Görseller", ImageUp], ["cizim", "Çizim", Brush], ["marka", "Renkler", Palette], ["katman", "Katmanlar", Layers],
] as const;
export type Tab = (typeof TABS)[number][0] | null;

const Heading = ({ children }: { children: React.ReactNode }) => <h3 className="mb-2 mt-4 font-display text-sm text-lacivert first:mt-0">{children}</h3>;
const tile = "flex aspect-square items-center justify-center rounded-lg border border-tas bg-white p-2 hover:border-altin hover:bg-fildisi";

export function addImage(url: string, name = "Görsel") {
  const img = new Image();
  img.onload = () => {
    const d = useEditor.getState().design!;
    const k = Math.min(1, (d.width * 0.7) / (img.naturalWidth || 400), (d.height * 0.7) / (img.naturalHeight || 400));
    useEditor.getState().add([makeEl("image", { src: url, name, width: (img.naturalWidth || 400) * k, height: (img.naturalHeight || 400) * k })]);
  };
  img.src = url;
}

function UiPreview({ build }: { build: () => El[] }) {
  const els = build();
  const b = unionBounds(els);
  return (
    <svg viewBox={`${b.x - 8} ${b.y - 8} ${b.width + 16} ${b.height + 16}`} className="h-16 w-full" aria-hidden>
      <PageContent page={{ id: "u", name: "", background: solid("transparent"), elements: els }} width={0} height={0} scope={`ui-${els[0].id}`} />
    </svg>
  );
}

export default function LeftPanel({ tab, setTab, repo, assets, upload, removeAsset }: {
  tab: Tab; setTab: (t: Tab) => void; repo: Repo; assets: Asset[];
  upload: (files: File[]) => void; removeAsset: (a: Asset) => void;
}) {
  const design = useEditor((s) => s.design)!;
  const pageIndex = useEditor((s) => s.pageIndex);
  const selection = useEditor((s) => s.selection);
  const tool = useEditor((s) => s.tool);
  const brush = useEditor((s) => s.brush);
  const st = useEditor.getState();
  const page = design.doc.pages[pageIndex];
  const [dragId, setDragId] = useState<string | null>(null);
  const [tplCat, setTplCat] = useState("Tümü");
  const [find, setFind] = useState("");

  useEffect(() => {
    if (tab !== "cizim" && useEditor.getState().tool === "draw") useEditor.getState().set({ tool: "select" });
    if (tab === "cizim") useEditor.getState().set({ tool: "draw" });
  }, [tab]);

  const add = (el: El) => st.add([el]);
  const unit = Math.min(design.width, design.height) * 0.3;

  function applyTemplate(id: string) {
    const t = TEMPLATES.find((x) => x.id === id)!;
    const doc = cloneDoc(t.build());
    const empty = design.doc.pages.length === 1 && !page.elements.length;
    if (empty) st.restore({ doc, width: t.width, height: t.height });
    else {
      // mevcut çalışmayı koru: şablonu sayfa ölçüsüne sığdırıp yeni sayfa olarak ekle
      const k = Math.min(design.width / t.width, design.height / t.height);
      const ox = (design.width - t.width * k) / 2, oy = (design.height - t.height * k) / 2;
      const pages = doc.pages.map((p) => ({
        ...p,
        elements: p.elements.map((e) => ({
          ...e, x: e.x * k + ox, y: e.y * k + oy, width: e.width * k, height: e.height * k, strokeWidth: e.strokeWidth * k,
          ...(e.fontSize && { fontSize: e.fontSize * k }), ...(e.radius && { radius: e.radius * k }),
          ...(e.letterSpacing && { letterSpacing: e.letterSpacing * k }),
        })),
      }));
      st.appendPages(pages);
    }
  }

  return (
    <>
      <nav aria-label="Araçlar" className="order-last flex shrink-0 overflow-x-auto border-t border-lacivert-3 bg-lacivert md:order-none md:w-[76px] md:flex-col md:overflow-y-auto md:border-t-0">
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id} onClick={() => setTab(tab === id ? null : id)} aria-pressed={tab === id}
            className={`flex min-w-[68px] flex-col items-center gap-1 px-1 py-3 text-[11px] font-medium ${tab === id ? "bg-fildisi text-lacivert" : "text-fildisi hover:bg-lacivert-2"}`}
          >
            <Icon size={20} className={tab === id ? "text-altin-koyu" : "text-altin"} />
            {label}
          </button>
        ))}
      </nav>
      {tab && (
        <aside className="scroll-ince absolute inset-x-0 bottom-[60px] z-30 max-h-[45%] overflow-y-auto border-t border-tas bg-fildisi p-3 shadow-xl md:static md:max-h-none md:w-[268px] md:shrink-0 md:border-r md:border-t-0 md:shadow-none">
          {tab === "sablon" && (
            <>
            <input className="field mb-2" placeholder="Şablon ara" aria-label="Şablon ara" value={find} onChange={(e) => setFind(e.target.value)} />
            <div className="mb-2 flex flex-wrap gap-1">
              {["Tümü", ...new Set(TEMPLATES.map((t) => t.category))].map((c) => (
                <button key={c} aria-pressed={c === tplCat} onClick={() => setTplCat(c)} className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${c === tplCat ? "border-lacivert bg-lacivert text-fildisi" : "border-tas bg-white"}`}>{c}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.filter((t) => (tplCat === "Tümü" || t.category === tplCat) && t.name.toLocaleLowerCase("tr").includes(find.toLocaleLowerCase("tr"))).map((t) => {
                const d = t.build();
                return (
                  <button key={t.id} onClick={() => applyTemplate(t.id)} className="rounded-lg border border-tas bg-white p-1.5 text-left hover:border-altin">
                    <PageThumb page={d.pages[0]} width={t.width} height={t.height} scope={`side-${t.id}`} className="h-24 w-full" />
                    <span className="mt-1 block text-xs font-medium leading-tight">{t.name}</span>
                  </button>
                );
              })}
            </div>
            </>
          )}

          {tab === "oge" && (
            <>
              <Heading>Temel şekiller</Heading>
              <div className="grid grid-cols-4 gap-2">
                {([
                  ["Dikdörtgen", Square, () => makeEl("rect", { width: unit, height: unit })],
                  ["Daire", Circle, () => makeEl("ellipse", { width: unit, height: unit })],
                  ["Üçgen", Triangle, () => makeEl("polygon", { width: unit, height: unit, sides: 3 })],
                  ["Altıgen", Hexagon, () => makeEl("polygon", { width: unit, height: unit, sides: 6 })],
                  ["Yıldız", Star, () => makeEl("star", { width: unit, height: unit })],
                  ["Sekizli yıldız", Star, () => makeEl("star", { name: "Sekizli yıldız", width: unit, height: unit, sides: 8 })],
                  ["Beşgen", Hexagon, () => makeEl("polygon", { name: "Beşgen", width: unit, height: unit, sides: 5 })],
                  ["Sekizgen", Hexagon, () => makeEl("polygon", { name: "Sekizgen", width: unit, height: unit, sides: 8 })],
                  ["Eşkenar dörtgen", Square, () => makeEl("polygon", { name: "Eşkenar dörtgen", width: unit, height: unit, sides: 4 })],
                  ["Yuvarlak köşeli", Square, () => makeEl("rect", { name: "Yuvarlak köşeli", width: unit * 1.3, height: unit, radius: unit * 0.18 })],
                  ["Kapsül", Square, () => makeEl("rect", { name: "Kapsül", width: unit * 1.6, height: unit * 0.5, radius: unit * 0.25 })],
                  ["Çok köşeli yıldız", Star, () => makeEl("star", { name: "Çok köşeli yıldız", width: unit, height: unit, sides: 12 })],
                  ["Kesikli çizgi", Minus, () => makeEl("line", { name: "Kesikli çizgi", width: unit * 1.5, dash: 12 })],
                  ["Çift ok", MoveRight, () => makeEl("line", { name: "Çift ok", width: unit * 1.5, arrowStart: true, arrowEnd: true })],
                  ["Çizgi", Minus, () => makeEl("line", { width: unit * 1.5 })],
                  ["Ok", MoveRight, () => makeEl("line", { name: "Ok", width: unit * 1.5, arrowEnd: true })],
                ] as const).map(([name, Icon, make]) => (
                  <button key={name} title={name} aria-label={name} className={tile} onClick={() => add(make())}><Icon size={22} /></button>
                ))}
              </div>
              <Heading>Üsküdar süslemeleri</Heading>
              <div className="grid grid-cols-3 gap-2">
                {MOTIFS.map((v) => (
                  <button key={v.name} title={v.name} aria-label={v.name} className={tile} onClick={() => add(vectorEl(v, unit * 1.3, "#13233f"))}>
                    <svg viewBox={`0 0 ${v.viewBox[0]} ${v.viewBox[1]}`} className="h-full w-full fill-lacivert"><path d={v.d} /></svg>
                  </button>
                ))}
              </div>
              <Heading>Simgeler</Heading>
              <div className="grid grid-cols-4 gap-2">
                {ICONS.map((v) => (
                  <button key={v.name} title={v.name} aria-label={v.name} className={tile} onClick={() => add(vectorEl(v, unit * 0.6, "#13233f"))}>
                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-lacivert"><path d={v.d} /></svg>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === "metin" && (
            <>
              <div className="space-y-2">
                {TEXT_STYLES.map((t) => (
                  <button key={t.label} onClick={() => add(makeEl("text", t.props))} className="w-full rounded-lg border border-tas bg-white px-3 py-2.5 text-left hover:border-altin"
                    style={{ fontFamily: t.props.fontFamily, fontWeight: t.props.fontWeight, fontSize: Math.max(14, t.props.fontSize! / 4) }}>
                    {t.label}
                  </button>
                ))}
              </div>
              <Heading>Yazı tipi eşleşmeleri</Heading>
              <div className="space-y-2">
                {FONT_PAIRS.map((p) => (
                  <button key={p.name} className="w-full rounded-lg border border-tas bg-white px-3 py-2 text-left hover:border-altin"
                    onClick={() => st.add([
                      makeEl("text", { text: "Altın şehir", fontFamily: p.title, fontSize: 90, width: 600, height: 110, fontWeight: 400, align: "center" }),
                      makeEl("text", { text: "Boğaz'ın iki yakasından hikâyeler", fontFamily: p.body, fontSize: 28, width: 600, y: 125, height: 40, align: "center" }),
                    ])}>
                    <span className="block text-2xl" style={{ fontFamily: p.title }}>{p.name}</span>
                    <span className="block text-xs text-[#6d6654]" style={{ fontFamily: p.body }}>{p.title} ve {p.body}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === "ui" && [...new Set(UI_KIT.map((k) => k.group))].map((g) => (
            <div key={g}>
              <Heading>{g}</Heading>
              <div className="grid grid-cols-2 gap-2">
                {UI_KIT.filter((k) => k.group === g).map((k) => (
                  <button key={k.name} className="rounded-lg border border-tas bg-white p-1.5 hover:border-altin" onClick={() => st.add(k.build())}>
                    <UiPreview build={k.build} />
                    <span className="block text-xs font-medium">{k.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {tab === "gorsel" && (
            <>
              <label className="btn btn-gold w-full cursor-pointer">
                Görsel yükle
                <input type="file" accept="image/*" multiple className="sr-only" data-testid="upload" onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
              </label>
              <p className="my-2 text-xs text-[#6d6654]">
                Dosyayı tuvale sürükleyebilir ya da yapıştırabilirsin. {repo.kind === "cloud" ? "Görseller hesabına kaydedilir." : "Görseller bu tarayıcıda saklanır."}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {assets.map((a) => (
                  <div key={a.id} className="group relative">
                    <button className="block w-full overflow-hidden rounded-lg border border-tas bg-white hover:border-altin" onClick={() => addImage(a.url, a.name)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.url} alt={a.name} className="h-24 w-full object-cover" />
                    </button>
                    <button aria-label={`${a.name} dosyasını sil`} className="absolute right-1 top-1 rounded bg-white p-1 shadow md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100" onClick={() => confirm("Bu görseli silersen onu kullanan tasarımlarda görünmeyebilir. Silinsin mi?") && removeAsset(a)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "cizim" && (
            <div className="space-y-3">
              <p className="text-xs text-[#6d6654]">Tuvalde sürükleyerek çiz. {tool !== "draw" && <button className="font-bold underline" onClick={() => st.set({ tool: "draw" })}>Fırçayı aç</button>}</p>
              <ColorInput label="Fırça" value={brush.color} onChange={(color) => st.set({ brush: { ...brush, color } })} />
              <Slider label="Kalınlık" min={1} max={80} step={1} value={brush.size} onChange={(size) => st.set({ brush: { ...brush, size } })} />
              <Slider label="Opaklık" min={0.1} max={1} value={brush.opacity} onChange={(opacity) => st.set({ brush: { ...brush, opacity } })} />
              <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                {([["Kalem", 4, 1], ["Keçeli", 16, 1], ["Fosforlu", 36, 0.4]] as const).map(([n, size, opacity]) => (
                  <button key={n} className="btn btn-line !px-1 !text-xs" onClick={() => st.set({ brush: { ...brush, size, opacity }, tool: "draw" })}>{n}</button>
                ))}
              </div>
            </div>
          )}

          {tab === "marka" && (
            <>
              <p className="mb-3 text-xs text-[#6d6654]">Bir renge tıkla: seçili öğe, seçim yoksa arka plan boyanır.</p>
              <Heading>Renk geçişleri</Heading>
              <div className="grid grid-cols-3 gap-2">
                {GRADIENTS.map(([n, from, to, angle]) => (
                  <button key={n} title={n} aria-label={`${n} geçişi`} className="h-12 rounded-md border border-tas text-[10px] font-bold text-white drop-shadow"
                    style={{ background: `linear-gradient(${angle}deg, ${from}, ${to})` }}
                    onClick={() => {
                      if (selection.length) st.update(selection, { fill: linear(from, to, angle) });
                      else { st.checkpoint(); st.setPage((pg) => ({ ...pg, background: linear(from, to, angle) })); }
                    }}>{n}</button>
                ))}
              </div>
              {PALETTES.map((p) => (
                <div key={p.name}>
                  <Heading>{p.name}</Heading>
                  <div className="flex gap-1">
                    {p.colors.map((c) => (
                      <button key={c} aria-label={`${p.name} ${c}`} title={c} className="h-9 flex-1 rounded-md border border-tas" style={{ background: c }}
                        onClick={() => {
                          if (selection.length) st.update(selection, { fill: solid(c) });
                          else { st.checkpoint(); st.setPage((pg) => ({ ...pg, background: solid(c) })); }
                        }} />
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}

          {tab === "katman" && (
            <>
              {!page.elements.length && <p className="text-xs text-[#6d6654]">Bu sayfa boş. Öğeler, Metin veya Arayüz sekmesinden bir şey ekle.</p>}
              <ul className="space-y-1">
                {[...page.elements].reverse().map((el) => (
                  <li
                    key={el.id} draggable onDragStart={() => setDragId(el.id)} onDragOver={(e) => e.preventDefault()}
                    onDrop={() => { if (dragId) st.moveLayer(dragId, el.id); setDragId(null); }}
                    className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs ${selection.includes(el.id) ? "border-altin bg-altin-acik" : "border-tas bg-white"}`}
                  >
                    <button className={`min-w-0 flex-1 truncate py-1 text-left ${el.hidden ? "line-through opacity-50" : ""}`}
                      onClick={(e) => st.select(e.shiftKey ? [...new Set([...selection, el.id])] : [el.id])}>
                      {el.groupId ? "⧉ " : ""}{el.name}
                    </button>
                    <button aria-label={el.hidden ? "Göster" : "Gizle"} onClick={() => st.update([el.id], { hidden: !el.hidden })}>{el.hidden ? <EyeOff size={14} /> : <Eye size={14} />}</button>
                    <button aria-label={el.locked ? "Kilidi aç" : "Kilitle"} onClick={() => st.update([el.id], { locked: !el.locked })}>{el.locked ? <Lock size={14} /> : <Unlock size={14} className="opacity-40" />}</button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      )}
    </>
  );
}
