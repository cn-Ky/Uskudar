"use client";
import { ChevronLeft, ChevronRight, Copy, Plus, Trash2 } from "lucide-react";
import { PageThumb } from "@/components/render/PageSvg";
import { useEditor } from "@/store/editor";

export default function PagesBar() {
  const design = useEditor((s) => s.design)!;
  const pageIndex = useEditor((s) => s.pageIndex);
  const st = useEditor.getState();
  const pages = design.doc.pages;
  const btn = "rounded p-1.5 hover:bg-kum";
  return (
    <div className="flex shrink-0 items-center gap-3 border-t border-tas bg-fildisi px-3 py-2">
      <div className="scroll-ince flex min-w-0 flex-1 gap-2 overflow-x-auto py-0.5">
        {pages.map((p, i) => (
          <button key={p.id} onClick={() => st.goPage(i)} aria-current={i === pageIndex} title={p.name} aria-label={`${i + 1}. sayfa: ${p.name}`}
            className={`relative h-14 w-20 shrink-0 rounded-md border-2 bg-white p-0.5 ${i === pageIndex ? "border-altin-koyu" : "border-tas"}`}>
            <PageThumb page={p} width={design.width} height={design.height} scope={`bar-${p.id}`} className="h-full w-full" />
            <span className="absolute bottom-0 left-0 rounded-tr bg-lacivert px-1 text-[10px] font-bold text-fildisi">{i + 1}</span>
          </button>
        ))}
        <button onClick={st.addPage} aria-label="Sayfa ekle" title="Sayfa ekle" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border-2 border-dashed border-tas hover:border-altin"><Plus size={20} /></button>
      </div>
      <div className="flex shrink-0">
        <button className={`${btn} hidden sm:block`} aria-label="Sayfayı sola taşı" disabled={pageIndex === 0} onClick={() => st.movePage(pageIndex, -1)}><ChevronLeft size={16} /></button>
        <button className={`${btn} hidden sm:block`} aria-label="Sayfayı sağa taşı" disabled={pageIndex === pages.length - 1} onClick={() => st.movePage(pageIndex, 1)}><ChevronRight size={16} /></button>
        <button className={btn} aria-label="Sayfayı çoğalt" title="Sayfayı çoğalt" onClick={() => st.duplicatePage(pageIndex)}><Copy size={16} /></button>
        <button className={btn} aria-label="Sayfayı sil" title="Sayfayı sil" disabled={pages.length === 1} onClick={() => st.removePage(pageIndex)}><Trash2 size={16} /></button>
      </div>
    </div>
  );
}
