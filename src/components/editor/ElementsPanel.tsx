"use client";
import { useMemo, useState } from "react";
import { Circle, Hexagon, Minus, MoveRight, Square, Star, Triangle, type LucideIcon } from "lucide-react";
import { PageContent } from "@/components/render/PageSvg";
import { makeEl, solid } from "@/lib/factory";
import { unionBounds } from "@/lib/geometry";
import { BRAND_CATEGORIES } from "@/lib/brand-data";
import { FRAMES, PLACEHOLDER } from "@/lib/frames";
import { ICON_CATEGORIES } from "@/lib/icon-data";
import { STICKER_CATEGORIES } from "@/lib/sticker-data";
import { CHARTS, MOTIFS, vectorEl, type Vector } from "@/lib/library";
import { SHAPE_CATEGORIES } from "@/lib/shape-data";
import { useEditor } from "@/store/editor";
import { ColorInput } from "./controls";
import type { El } from "@/lib/types";

export function UiPreview({ build }: { build: () => El[] }) {
  const els = build();
  const b = unionBounds(els);
  return (
    <svg viewBox={`${b.x - 8} ${b.y - 8} ${b.width + 16} ${b.height + 16}`} className="h-16 w-full" aria-hidden>
      <PageContent page={{ id: "u", name: "", background: solid("transparent"), elements: els }} width={0} height={0} scope={`ui-${els[0].id}`} />
    </svg>
  );
}

type Item =
  | { kind: "vec"; name: string; v: Vector; size: number; keys?: string; color?: string }
  | { kind: "frame"; name: string; key: string }
  | { kind: "sticker"; name: string; id: string }
  | { kind: "group"; name: string; build: () => El[] }
interface Section { id: string; label: string; cols: number; items: Item[] }

const tile = "flex aspect-square items-center justify-center rounded-lg border border-tas bg-white p-1.5 hover:border-altin hover:bg-fildisi";

export default function ElementsPanel({ unit }: { unit: number }) {
  const st = useEditor.getState();
  const [color, setColor] = useState("#13233f");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("hepsi");

  const sections = useMemo<Section[]>(() => {
    const basics: [string, LucideIcon, () => El][] = [
      ["Dikdörtgen", Square, () => makeEl("rect", { width: unit, height: unit })],
      ["Daire", Circle, () => makeEl("ellipse", { width: unit, height: unit })],
      ["Üçgen", Triangle, () => makeEl("polygon", { width: unit, height: unit, sides: 3 })],
      ["Beşgen", Hexagon, () => makeEl("polygon", { name: "Beşgen", width: unit, height: unit, sides: 5 })],
      ["Altıgen", Hexagon, () => makeEl("polygon", { width: unit, height: unit, sides: 6 })],
      ["Sekizgen", Hexagon, () => makeEl("polygon", { name: "Sekizgen", width: unit, height: unit, sides: 8 })],
      ["Eşkenar dörtgen", Square, () => makeEl("polygon", { name: "Eşkenar dörtgen", width: unit, height: unit, sides: 4 })],
      ["Yıldız", Star, () => makeEl("star", { width: unit, height: unit })],
      ["Sekizli yıldız", Star, () => makeEl("star", { name: "Sekizli yıldız", width: unit, height: unit, sides: 8 })],
      ["Çok köşeli yıldız", Star, () => makeEl("star", { name: "Çok köşeli yıldız", width: unit, height: unit, sides: 12 })],
      ["Yuvarlak köşeli", Square, () => makeEl("rect", { name: "Yuvarlak köşeli", width: unit * 1.3, height: unit, radius: unit * 0.18 })],
      ["Kapsül", Square, () => makeEl("rect", { name: "Kapsül", width: unit * 1.6, height: unit * 0.5, radius: unit * 0.25 })],
      ["Çizgi", Minus, () => makeEl("line", { width: unit * 1.5 })],
      ["Kesikli çizgi", Minus, () => makeEl("line", { name: "Kesikli çizgi", width: unit * 1.5, dash: 12 })],
      ["Ok", MoveRight, () => makeEl("line", { name: "Ok", width: unit * 1.5, arrowEnd: true })],
      ["Çift ok", MoveRight, () => makeEl("line", { name: "Çift ok", width: unit * 1.5, arrowStart: true, arrowEnd: true })],
    ];
    const basicItems: Item[] = basics.map(([name, , make]) => ({ kind: "group", name, build: () => [make()] }));
    return [
      { id: "temel", label: "Temel şekiller", cols: 5, items: basicItems },
      ...SHAPE_CATEGORIES.map((c): Section => ({
        id: `s-${c.category}`, label: c.category, cols: 5,
        items: c.shapes.map(([name, d, vb]) => ({ kind: "vec", name, v: { name, d, viewBox: vb ?? [100, 100] }, size: unit * 1.2 })),
      })),
      { id: "grafik", label: "Grafikler ve şemalar", cols: 2, items: CHARTS.map((c) => ({ kind: "group", name: c.name, build: c.build })) },
      ...ICON_CATEGORIES.map((c): Section => ({
        id: `i-${c.category}`, label: `Simgeler: ${c.category}`, cols: 6,
        items: c.icons.map(([name, d, keys]) => ({ kind: "vec", name, v: { name, d, viewBox: [24, 24] }, size: unit * 0.6, keys })),
      })),
      { id: "cerceve", label: "Fotoğraf çerçeveleri", cols: 5, items: FRAMES.map((f): Item => ({ kind: "frame", name: f.name, key: f.key })) },
      ...STICKER_CATEGORIES.map((c): Section => ({
        id: `k-${c.category}`, label: `Çıkartmalar: ${c.category}`, cols: 5,
        items: c.items.map(([name, id]): Item => ({ kind: "sticker", name, id })),
      })),
      ...BRAND_CATEGORIES.map((c): Section => ({
        id: `b-${c.category}`, label: `Marka logoları: ${c.category}`, cols: 6,
        items: c.icons.map(([name, d, hex]): Item => ({ kind: "vec", name, v: { name, d, viewBox: [24, 24] }, size: unit * 0.6, color: hex, keys: "logo marka" })),
      })),
      { id: "uskudar", label: "Üsküdar süslemeleri", cols: 4, items: MOTIFS.map((v) => ({ kind: "vec", name: v.name, v, size: unit * 1.3 })) },
    ];
  }, [unit]);

  function insert(it: Item) {
    const s = useEditor.getState();
    if (it.kind === "vec") st.add([vectorEl(it.v, it.size, it.color ?? color)]);
    else if (it.kind === "group") st.add(it.build());
    else if (it.kind === "sticker") st.add([makeEl("image", { name: it.name, src: `/stickers/${it.id}.svg`, fit: "contain", width: unit * 0.9, height: unit * 0.9 })]);
    else {
      // çerçeve: seçili fotoğrafa uygula, yoksa boş çerçeve ekle
      const sel = s.selection.length === 1 ? s.design!.doc.pages[s.pageIndex].elements.find((e) => e.id === s.selection[0]) : undefined;
      if (sel?.type === "image") { s.update([sel.id], { frame: it.key }); return; }
      const f = FRAMES.find((x) => x.key === it.key)!;
      const w = unit * 1.3, h = (w * f.viewBox[1]) / f.viewBox[0];
      s.add([makeEl("image", { name: `Çerçeve: ${f.name}`, src: PLACEHOLDER, frame: it.key, width: w, height: h })]);
    }
  }

  const q = query.trim().toLocaleLowerCase("tr");
  const matches = (it: Item) => it.name.toLocaleLowerCase("tr").includes(q) || (it.kind === "vec" && it.keys?.toLocaleLowerCase("tr").includes(q));
  const visible = q
    ? [{ id: "ara", label: "Arama sonuçları", cols: 6, items: sections.flatMap((s) => s.items.filter(matches)) }]
    : cat === "hepsi" ? sections : sections.filter((s) => s.id === cat);

  const button = (it: Item, i: number) => {
    const key = `${it.name}-${i}`;
    if (it.kind === "sticker") return (
      <button key={key} title={it.name} aria-label={it.name} className={tile} onClick={() => insert(it)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/stickers/${it.id}.svg`} alt="" loading="lazy" className="h-full w-full object-contain" />
      </button>
    );
    if (it.kind === "frame") {
      const f = FRAMES.find((x) => x.key === it.key)!;
      return (
        <button key={key} title={`${it.name} çerçevesi`} aria-label={`${it.name} çerçevesi`} className={tile} onClick={() => insert(it)}>
          <svg viewBox={`0 0 ${f.viewBox[0]} ${f.viewBox[1]}`} className="max-h-full max-w-full" style={{ fill: "#d9cfb6" }}><path d={f.d} /></svg>
        </button>
      );
    }
    if (it.kind === "vec") return (
      <button key={key} title={it.name} aria-label={it.name} className={tile} onClick={() => insert(it)}>
        <svg viewBox={`0 0 ${it.v.viewBox[0]} ${it.v.viewBox[1]}`} className="max-h-full max-w-full" style={{ fill: it.color ?? color, width: it.v.viewBox[0] >= it.v.viewBox[1] ? "100%" : "auto", height: it.v.viewBox[0] >= it.v.viewBox[1] ? "auto" : "100%" }}><path d={it.v.d} /></svg>
      </button>
    );
    const flat = it.build();
    return (
      <button key={key} title={it.name} aria-label={it.name} className={`${tile} ${flat.length > 1 ? "aspect-auto flex-col" : ""}`} onClick={() => insert(it)}>
        {flat.length > 1 ? <><UiPreview build={it.build} /><span className="mt-1 block text-xs font-medium">{it.name}</span></> : <span className="text-[11px] font-medium leading-tight">{it.name}</span>}
      </button>
    );
  };

  return (
    <div className="space-y-3">
      <input className="field" type="search" placeholder="Ara: kalp, araba, ok, kahve…" aria-label="Öğe ara" value={query} onChange={(e) => setQuery(e.target.value)} />
      {!q && (
        <select className="field" aria-label="Kategori" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="hepsi">Tüm kategoriler</option>
          {sections.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      )}
      <ColorInput label="Öğe rengi" value={color} onChange={setColor} />
      {visible.map((s) => {
        const limit = cat === "hepsi" && !q ? s.cols * 2 : 400;
        return (
          <section key={s.id}>
            <h3 className="mb-2 flex items-center justify-between font-display text-sm text-lacivert">
              {s.label}
              {cat === "hepsi" && !q && s.items.length > limit && (
                <button className="text-xs font-bold underline" onClick={() => setCat(s.id)}>Tümü ({s.items.length})</button>
              )}
            </h3>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${s.cols}, minmax(0, 1fr))` }}>
              {s.items.slice(0, limit).map(button)}
            </div>
          </section>
        );
      })}
      {!q && (cat === "hepsi" || cat.startsWith("k-")) && <p className="text-[10px] text-[#6d6654]">Çıkartmalar: Twemoji (CC-BY 4.0).</p>}
      {!q && (cat === "hepsi" || cat.startsWith("b-")) && <p className="text-[10px] text-[#6d6654]">Logolar: Simple Icons (CC0). Logolar ilgili markaların tescilli markasıdır; kullanım kurallarına uy.</p>}
      {q && !visible[0].items.length && <p className="text-sm">“{query}” için sonuç yok. Başka bir sözcük dene.</p>}
    </div>
  );
}
