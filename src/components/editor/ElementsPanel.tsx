"use client";
import { useMemo, useState } from "react";
import { Circle, Hexagon, Minus, MoveRight, Square, Star, Triangle, type LucideIcon } from "lucide-react";
import { PageContent } from "@/components/render/PageSvg";
import { makeEl, solid } from "@/lib/factory";
import { unionBounds } from "@/lib/geometry";
import { ICON_CATEGORIES } from "@/lib/icon-data";
import { CHARTS, EMOJIS, MOTIFS, txt, vectorEl, type Vector } from "@/lib/library";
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
  | { kind: "vec"; name: string; v: Vector; size: number; keys?: string }
  | { kind: "group"; name: string; build: () => El[] }
  | { kind: "emoji"; name: string; ch: string };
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
      { id: "emoji", label: "Emoji", cols: 6, items: EMOJIS.flatMap((g) => g.items.map((ch): Item => ({ kind: "emoji", name: ch, ch }))) },
      { id: "uskudar", label: "Üsküdar süslemeleri", cols: 4, items: MOTIFS.map((v) => ({ kind: "vec", name: v.name, v, size: unit * 1.3 })) },
    ];
  }, [unit]);

  function insert(it: Item) {
    if (it.kind === "vec") st.add([vectorEl(it.v, it.size, color)]);
    else if (it.kind === "group") st.add(it.build());
    else st.add([txt(0, 0, unit * 0.6, it.ch, unit * 0.45, "#000000", { align: "center", name: "Emoji", fontFamily: "Manrope" })]);
  }

  const q = query.trim().toLocaleLowerCase("tr");
  const matches = (it: Item) => it.name.toLocaleLowerCase("tr").includes(q) || (it.kind === "vec" && it.keys?.toLocaleLowerCase("tr").includes(q));
  const visible = q
    ? [{ id: "ara", label: "Arama sonuçları", cols: 6, items: sections.filter((s) => s.id !== "emoji").flatMap((s) => s.items.filter(matches)) }]
    : cat === "hepsi" ? sections : sections.filter((s) => s.id === cat);

  const button = (it: Item, i: number) => {
    const key = `${it.name}-${i}`;
    if (it.kind === "vec") return (
      <button key={key} title={it.name} aria-label={it.name} className={tile} onClick={() => insert(it)}>
        <svg viewBox={`0 0 ${it.v.viewBox[0]} ${it.v.viewBox[1]}`} className="max-h-full max-w-full" style={{ fill: color, width: it.v.viewBox[0] >= it.v.viewBox[1] ? "100%" : "auto", height: it.v.viewBox[0] >= it.v.viewBox[1] ? "auto" : "100%" }}><path d={it.v.d} /></svg>
      </button>
    );
    if (it.kind === "emoji") return <button key={key} title={it.ch} aria-label={`Emoji ${it.ch}`} className={`${tile} text-2xl`} onClick={() => insert(it)}>{it.ch}</button>;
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
      {q && !visible[0].items.length && <p className="text-sm">“{query}” için sonuç yok. Başka bir sözcük dene.</p>}
    </div>
  );
}
