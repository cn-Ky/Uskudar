"use client";
import { useState } from "react";
import {
  AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignStartHorizontal, AlignStartVertical,
  AlignHorizontalDistributeCenter, AlignVerticalDistributeCenter, AlignLeft, AlignCenter, AlignRight, Italic, Underline,
  CaseUpper, FlipHorizontal2, FlipVertical2, Lock, Unlock, Copy, Trash2, ArrowUp, ArrowDown,
} from "lucide-react";
import { ColorInput, IconButton, NumberInput, Section, Slider } from "./controls";
import { FONT_GROUPS } from "@/lib/fonts";
import { FRAMES, PLACEHOLDER } from "@/lib/frames";
import { NO_FILTERS } from "@/lib/factory";
import { toCss } from "@/lib/css";
import { PALETTES } from "@/lib/library";
import { SIZE_PRESETS } from "@/lib/templates";
import { useEditor, useSelected } from "@/store/editor";
import type { El, Paint } from "@/lib/types";

function PaintEditor({ paint, onChange }: { paint: Paint; onChange: (p: Paint) => void }) {
  const from = paint.type === "solid" ? paint.color : paint.from;
  return (
    <div className="space-y-2">
      <div className="flex gap-1 text-xs font-bold">
        <IconButton label="Düz renk" active={paint.type === "solid"} onClick={() => onChange({ type: "solid", color: from })}>Düz</IconButton>
        <IconButton label="Renk geçişi" active={paint.type === "linear"} onClick={() => paint.type === "solid" && onChange({ type: "linear", from, to: from === "#d4a23f" ? "#9b3d6e" : "#d4a23f", angle: 180 })}>Geçiş</IconButton>
      </div>
      {paint.type === "solid" ? (
        <ColorInput label="Renk" value={paint.color} onChange={(color) => onChange({ type: "solid", color })} />
      ) : (
        <>
          <ColorInput label="Başlangıç" value={paint.from} onChange={(v) => onChange({ ...paint, from: v })} />
          <ColorInput label="Bitiş" value={paint.to} onChange={(v) => onChange({ ...paint, to: v })} />
          <Slider label="Açı" min={0} max={360} step={1} value={paint.angle} onChange={(angle) => onChange({ ...paint, angle })} format={(n) => `${n}°`} />
        </>
      )}
      <div className="flex flex-wrap gap-1.5">
        {PALETTES[0].colors.concat("#ffffff", "#000000").map((c) => (
          <button key={c} aria-label={c} title={c} className="h-5 w-5 rounded-full border border-tas" style={{ background: c }} onClick={() => onChange({ type: "solid", color: c })} />
        ))}
      </div>
    </div>
  );
}

function ResizeDesign() {
  const design = useEditor((s) => s.design)!;
  const [scale, setScale] = useState(true);
  const resize = (w: number, h: number) => useEditor.getState().resize(Math.round(w), Math.round(h), scale);
  return (
    <Section title="Tuval boyutu">
      <select
        className="field" aria-label="Hazır boyut" value=""
        onChange={(e) => { const p = SIZE_PRESETS[Number(e.target.value)]; if (p) resize(p.width, p.height); }}
      >
        <option value="">Hazır boyut seç</option>
        {SIZE_PRESETS.map((p, i) => <option key={p.name} value={i}>{p.name} ({p.width}×{p.height})</option>)}
      </select>
      <div className="grid grid-cols-2 gap-2">
        <NumberInput label="G" min={16} max={8000} value={design.width} onChange={(w) => resize(w, design.height)} />
        <NumberInput label="Y" min={16} max={8000} value={design.height} onChange={(h) => resize(design.width, h)} />
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={scale} onChange={(e) => setScale(e.target.checked)} /> İçeriği de ölçekle</label>
    </Section>
  );
}

export default function Inspector() {
  const design = useEditor((s) => s.design)!;
  const pageIndex = useEditor((s) => s.pageIndex);
  const selected = useSelected();
  const page = design.doc.pages[pageIndex];
  const st = useEditor.getState();
  const [copied, setCopied] = useState(false);

  if (!selected.length)
    return (
      <div>
        <Section title="Sayfa">
          <input className="field" aria-label="Sayfa adı" value={page.name} onChange={(e) => { st.checkpoint("pname"); st.setPage((p) => ({ ...p, name: e.target.value })); }} />
        </Section>
        <Section title="Arka plan">
          <PaintEditor paint={page.background} onChange={(background) => { st.checkpoint("bg"); st.setPage((p) => ({ ...p, background })); }} />
        </Section>
        <ResizeDesign />
        <p className="px-3 py-3 text-xs leading-relaxed text-[#6d6654]">Düzenlemek için tuvalden bir öğe seç. Metni değiştirmek için çift tıkla.</p>
      </div>
    );

  const el = selected[0];
  const ids = selected.map((e) => e.id);
  const set = (patch: Partial<El>, key: string) => st.update(ids, patch, `${key}-${ids.join()}`);
  const all = (t: El["type"]) => selected.every((e) => e.type === t);
  const single = selected.length === 1;
  const f = el.filters ?? NO_FILTERS;

  return (
    <div>
      <Section title={single ? el.name || "Öğe" : `${selected.length} öğe seçili`}>
        <div className="flex gap-1">
          <IconButton label="Bir öne" onClick={() => st.reorder("forward")}><ArrowUp size={15} /></IconButton>
          <IconButton label="Bir arkaya" onClick={() => st.reorder("backward")}><ArrowDown size={15} /></IconButton>
          <IconButton label="Çoğalt" onClick={st.duplicate}><Copy size={15} /></IconButton>
          <IconButton label={el.locked ? "Kilidi aç" : "Kilitle"} active={el.locked} onClick={() => set({ locked: !el.locked }, "lock")}>{el.locked ? <Lock size={15} /> : <Unlock size={15} />}</IconButton>
          <IconButton label="Sil" onClick={st.remove}><Trash2 size={15} /></IconButton>
        </div>
        <div className="flex gap-1">
          {([["left", "Sola hizala", AlignStartVertical], ["hcenter", "Yatayda ortala", AlignCenterVertical], ["right", "Sağa hizala", AlignEndVertical],
            ["top", "Üste hizala", AlignStartHorizontal], ["vcenter", "Dikeyde ortala", AlignCenterHorizontal], ["bottom", "Alta hizala", AlignEndHorizontal]] as const).map(([to, label, Icon]) => (
            <IconButton key={to} label={label} onClick={() => st.align(to)}><Icon size={14} /></IconButton>
          ))}
        </div>
        {selected.length > 2 && (
          <div className="flex gap-1">
            <IconButton label="Yatayda eşit dağıt" onClick={() => st.distribute("x")}><AlignHorizontalDistributeCenter size={15} /></IconButton>
            <IconButton label="Dikeyde eşit dağıt" onClick={() => st.distribute("y")}><AlignVerticalDistributeCenter size={15} /></IconButton>
          </div>
        )}
        {single && (
          <div className="grid grid-cols-2 gap-2">
            <NumberInput label="X" value={el.x} onChange={(x) => set({ x }, "x")} />
            <NumberInput label="Y" value={el.y} onChange={(y) => set({ y }, "y")} />
            <NumberInput label="G" min={1} value={el.width} onChange={(width) => set({ width }, "w")} />
            {el.type !== "text" && <NumberInput label="Y↕" min={1} value={el.height} onChange={(height) => set({ height }, "h")} />}
            <NumberInput label="Açı" value={el.rotation} onChange={(rotation) => set({ rotation }, "r")} />
          </div>
        )}
      </Section>

      {all("text") && (
        <Section title="Metin">
          {single && <textarea className="field" rows={3} aria-label="Metin içeriği" value={el.text} onChange={(e) => set({ text: e.target.value, name: e.target.value.slice(0, 24) || "Metin" }, "text")} />}
          <select className="field" aria-label="Yazı tipi" value={el.fontFamily} onChange={(e) => set({ fontFamily: e.target.value }, "font")}>
            {FONT_GROUPS.map((g) => <optgroup key={g.group} label={g.group}>{g.fonts.map((x) => <option key={x} value={x} style={{ fontFamily: x }}>{x}</option>)}</optgroup>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <NumberInput label="Boyut" min={4} max={1000} value={el.fontSize!} onChange={(fontSize) => set({ fontSize }, "fs")} />
            <select className="field" aria-label="Kalınlık" value={el.fontWeight} onChange={(e) => set({ fontWeight: Number(e.target.value) }, "fw")}>
              <option value={400}>Normal</option><option value={500}>Orta</option><option value={700}>Kalın</option><option value={800}>Çok kalın</option>
            </select>
          </div>
          <div className="flex gap-1">
            <IconButton label="Sola yasla" active={el.align === "left"} onClick={() => set({ align: "left" }, "al")}><AlignLeft size={15} /></IconButton>
            <IconButton label="Ortala" active={el.align === "center"} onClick={() => set({ align: "center" }, "al")}><AlignCenter size={15} /></IconButton>
            <IconButton label="Sağa yasla" active={el.align === "right"} onClick={() => set({ align: "right" }, "al")}><AlignRight size={15} /></IconButton>
            <IconButton label="İtalik" active={el.italic} onClick={() => set({ italic: !el.italic }, "it")}><Italic size={15} /></IconButton>
            <IconButton label="Altı çizili" active={el.underline} onClick={() => set({ underline: !el.underline }, "un")}><Underline size={15} /></IconButton>
            <IconButton label="Büyük harf" active={el.uppercase} onClick={() => set({ uppercase: !el.uppercase }, "up")}><CaseUpper size={15} /></IconButton>
          </div>
          <Slider label="Satır aralığı" min={0.8} max={2.5} step={0.05} value={el.lineHeight!} onChange={(lineHeight) => set({ lineHeight }, "lh")} />
          <Slider label="Harf aralığı" min={-5} max={40} step={0.5} value={el.letterSpacing ?? 0} onChange={(letterSpacing) => set({ letterSpacing }, "ls")} />
        </Section>
      )}

      {!all("image") && (
        <Section title={all("draw") || all("line") ? "Renk" : "Dolgu"}>
          <PaintEditor paint={el.fill} onChange={(fill) => set({ fill }, "fill")} />
        </Section>
      )}

      {(all("line") || all("draw")) ? (
        <Section title="Çizgi">
          <Slider label="Kalınlık" min={1} max={80} step={1} value={el.strokeWidth} onChange={(strokeWidth) => set({ strokeWidth }, "sw")} />
          {all("line") && (
            <>
              <Slider label="Kesik aralığı" min={0} max={60} step={1} value={el.dash ?? 0} onChange={(dash) => set({ dash }, "dash")} />
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={!!el.arrowStart} onChange={(e) => set({ arrowStart: e.target.checked }, "as")} /> Başta ok</label>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={!!el.arrowEnd} onChange={(e) => set({ arrowEnd: e.target.checked }, "ae")} /> Sonda ok</label>
            </>
          )}
        </Section>
      ) : (
        <Section title="Kenarlık">
          <ColorInput label="Renk" value={el.stroke} onChange={(stroke) => set({ stroke, strokeWidth: el.strokeWidth || 2 }, "stroke")} />
          <Slider label="Kalınlık" min={0} max={40} step={0.5} value={el.strokeWidth} onChange={(strokeWidth) => set({ strokeWidth }, "sw")} />
          {selected.every((e) => e.type === "rect" || e.type === "image") && (
            <Slider label="Köşe yuvarlaklığı" min={0} max={Math.ceil(Math.min(el.width, el.height) / 2)} step={1} value={el.radius ?? 0} onChange={(radius) => set({ radius }, "rad")} />
          )}
          {(all("polygon") || all("star")) && (
            <Slider label={all("star") ? "Kol sayısı" : "Kenar sayısı"} min={3} max={16} step={1} value={el.sides!} onChange={(sides) => set({ sides }, "sides")} />
          )}
        </Section>
      )}

      {all("image") && (
        <Section title="Fotoğraf">
          <div className="flex gap-1 text-xs font-bold">
            <IconButton label="Kutuyu doldur" active={el.fit === "cover"} onClick={() => set({ fit: "cover" }, "fit")}>Doldur</IconButton>
            <IconButton label="Tamamını göster" active={el.fit === "contain"} onClick={() => set({ fit: "contain" }, "fit")}>Sığdır</IconButton>
          </div>
          <select className="field" aria-label="Çerçeve şekli" value={el.frame ?? ""} onChange={(e) => set({ frame: e.target.value || undefined }, "frame")}>
            <option value="">Çerçeve: yok (dikdörtgen)</option>
            {FRAMES.map((fr) => <option key={fr.key} value={fr.key}>{fr.name}</option>)}
          </select>
          {single && el.src !== PLACEHOLDER && <button className="btn btn-line w-full !py-1 !text-xs" onClick={() => set({ src: PLACEHOLDER }, "clearimg")}>Görseli kaldır, çerçeve boş kalsın</button>}
          <Slider label="Yakınlaştır (kırp)" min={1} max={4} value={el.zoom ?? 1} onChange={(zoom) => set({ zoom }, "zoom")} />
          <Slider label="Yatay odak" min={0} max={1} value={el.focusX ?? 0.5} onChange={(focusX) => set({ focusX }, "fx")} />
          <Slider label="Dikey odak" min={0} max={1} value={el.focusY ?? 0.5} onChange={(focusY) => set({ focusY }, "fy")} />
          {([["brightness", "Parlaklık", 0, 2], ["contrast", "Karşıtlık", 0, 2], ["saturation", "Doygunluk", 0, 3], ["blur", "Bulanıklık", 0, 30], ["grayscale", "Siyah beyaz", 0, 1], ["sepia", "Sepya", 0, 1]] as const).map(([k, label, min, max]) => (
            <Slider key={k} label={label} min={min} max={max} value={f[k]} onChange={(v) => set({ filters: { ...f, [k]: v } }, k)} />
          ))}
          <div className="grid grid-cols-2 gap-1 text-xs font-bold">
            {([["Özgün", {}], ["Altın saat", { sepia: 0.45, saturation: 1.3, brightness: 1.05 }], ["Siyah beyaz", { grayscale: 1, contrast: 1.15 }], ["Canlı", { saturation: 1.6, contrast: 1.1 }]] as const).map(([name, preset]) => (
              <button key={name} className="btn-line btn !px-2 !py-1 !text-xs" onClick={() => set({ filters: { ...NO_FILTERS, ...preset } }, "preset")}>{name}</button>
            ))}
          </div>
        </Section>
      )}

      <Section title="Görünüm">
        <Slider label="Opaklık" min={0.05} max={1} value={el.opacity} onChange={(opacity) => set({ opacity }, "op")} format={(n) => `%${Math.round(n * 100)}`} />
        <div className="flex gap-1">
          <IconButton label="Yatay çevir" active={el.flipX} onClick={() => set({ flipX: !el.flipX }, "flx")}><FlipHorizontal2 size={15} /></IconButton>
          <IconButton label="Dikey çevir" active={el.flipY} onClick={() => set({ flipY: !el.flipY }, "fly")}><FlipVertical2 size={15} /></IconButton>
        </div>
        <select className="field" aria-label="Karışım modu" value={el.blend ?? ""} onChange={(e) => set({ blend: e.target.value || undefined }, "blend")}>
          <option value="">Karışım: normal</option><option value="multiply">Çoğalt</option><option value="screen">Ekran</option>
          <option value="overlay">Kaplama</option><option value="darken">Koyulaştır</option><option value="lighten">Açıklaştır</option>
        </select>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={!!el.shadow} onChange={(e) => set({ shadow: e.target.checked ? { x: 0, y: 12, blur: 24, color: "#13233f", opacity: 0.3 } : null }, "sh")} /> Gölge
        </label>
        {el.shadow && (
          <>
            <ColorInput label="Gölge" value={el.shadow.color} onChange={(color) => set({ shadow: { ...el.shadow!, color } }, "shc")} />
            <Slider label="Yatay" min={-80} max={80} step={1} value={el.shadow.x} onChange={(x) => set({ shadow: { ...el.shadow!, x } }, "shx")} />
            <Slider label="Dikey" min={-80} max={80} step={1} value={el.shadow.y} onChange={(y) => set({ shadow: { ...el.shadow!, y } }, "shy")} />
            <Slider label="Yumuşaklık" min={0} max={120} step={1} value={el.shadow.blur} onChange={(blur) => set({ shadow: { ...el.shadow!, blur } }, "shb")} />
            <Slider label="Yoğunluk" min={0} max={1} value={el.shadow.opacity} onChange={(opacity) => set({ shadow: { ...el.shadow!, opacity } }, "sho")} />
          </>
        )}
      </Section>

      <Section title="Prototip">
        <select className="field" aria-label="Tıklanınca gidilecek sayfa" value={el.link ?? ""} onChange={(e) => set({ link: e.target.value || undefined }, "link")}>
          <option value="">Tıklanınca bir şey olmasın</option>
          {design.doc.pages.map((p, i) => i !== pageIndex && <option key={p.id} value={p.id}>Tıklanınca: {i + 1}. {p.name}</option>)}
        </select>
      </Section>

      {single && (
        <Section title="CSS kodu">
          <pre className="scroll-ince max-h-40 overflow-auto rounded-md bg-lacivert p-2 text-[11px] leading-relaxed text-altin-acik">{toCss(el)}</pre>
          <button className="btn btn-line w-full !py-1.5 !text-xs" onClick={() => navigator.clipboard.writeText(toCss(el)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}>
            {copied ? "Kopyalandı" : "CSS'i kopyala"}
          </button>
        </Section>
      )}
    </div>
  );
}
