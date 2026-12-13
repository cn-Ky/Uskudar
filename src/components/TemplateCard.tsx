"use client";
import { useMemo } from "react";
import { PageThumb } from "@/components/render/PageSvg";
import type { Template } from "@/lib/templates";

export default function TemplateCard({ t, onPick }: { t: Template; onPick: () => void }) {
  const doc = useMemo(() => t.build(), [t]);
  return (
    <button onClick={onPick} className="group flex flex-col text-left">
      <span className="flex h-56 w-full items-center justify-center rounded-xl border border-tas bg-kum p-4 group-hover:border-altin-koyu">
        <PageThumb page={doc.pages[0]} width={t.width} height={t.height} scope={`card-${t.id}`} className="h-full w-full drop-shadow-md" />
      </span>
      <span className="mt-2 font-bold">{t.name}</span>
      <span className="text-sm text-[#6d6654]">{t.category}, {t.width}×{t.height}{doc.pages.length > 1 ? `, ${doc.pages.length} sayfa` : ""}</span>
    </button>
  );
}
