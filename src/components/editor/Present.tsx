"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PageContent } from "@/components/render/PageSvg";
import type { Design } from "@/lib/types";

/** Sunum ve prototip oynatıcı */
export default function Present({ design, start = 0, onClose }: { design: Design; start?: number; onClose?: () => void }) {
  const [i, setI] = useState(start);
  const [hint, setHint] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pages = design.doc.pages;
  const page = pages[Math.min(i, pages.length - 1)];
  const links = page.elements.filter((e) => e.link && !e.hidden);
  const go = useCallback((d: number) => setI((n) => Math.min(pages.length - 1, Math.max(0, n + d))), [pages.length]);

  useEffect(() => {
    root.current?.focus();
    const key = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape") onClose?.();
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) go(-1);
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [go, onClose]);

  return (
    <div ref={root} tabIndex={-1} role="dialog" aria-label="Sunum" className="fixed inset-0 z-[60] flex flex-col bg-[#070d1c] outline-none">
      <div className="min-h-0 flex-1 p-4">
        <svg viewBox={`0 0 ${design.width} ${design.height}`} className="h-full w-full">
          <svg
            width={design.width} height={design.height} overflow="hidden"
            onClick={(e) => {
              const id = (e.target as Element).closest("[data-el]")?.getAttribute("data-el");
              const link = links.find((l) => l.id === id)?.link;
              const target = pages.findIndex((p) => p.id === link);
              if (target >= 0) setI(target);
              else if (links.length) { setHint(true); setTimeout(() => setHint(false), 700); }
              else go(1);
            }}
          >
            <PageContent page={page} width={design.width} height={design.height} scope="present" />
            {links.map((l) => (
              <rect key={l.id} x={l.x} y={l.y} width={l.width} height={l.height} transform={`rotate(${l.rotation} ${l.x + l.width / 2} ${l.y + l.height / 2})`}
                fill={hint ? "rgba(212,162,63,.4)" : "transparent"} style={{ cursor: "pointer" }}
                onClick={(e) => { e.stopPropagation(); const t = pages.findIndex((p) => p.id === l.link); if (t >= 0) setI(t); }} />
            ))}
          </svg>
        </svg>
      </div>
      <div className="flex items-center justify-center gap-4 pb-3 text-sm text-fildisi">
        <button aria-label="Önceki sayfa" disabled={i === 0} onClick={() => go(-1)}><ChevronLeft /></button>
        <span>{i + 1} / {pages.length}, {page.name}</span>
        <button aria-label="Sonraki sayfa" disabled={i === pages.length - 1} onClick={() => go(1)}><ChevronRight /></button>
        {onClose && <button aria-label="Sunumu kapat" onClick={onClose} className="ml-4"><X /></button>}
      </div>
    </div>
  );
}
