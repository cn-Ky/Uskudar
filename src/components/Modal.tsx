"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} onKeyDown={(e) => e.stopPropagation()} onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(92vw,460px)] rounded-2xl border border-tas bg-fildisi p-0 text-murekkep shadow-2xl backdrop:bg-[rgba(7,13,28,.6)]">
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl">{title}</h2>
          <button aria-label="Kapat" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
