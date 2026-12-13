"use client";
import dynamic from "next/dynamic";
import { use } from "react";

const Editor = dynamic(() => import("@/components/editor/Editor"), {
  ssr: false,
  loading: () => <main className="flex min-h-screen items-center justify-center font-display text-lg">Atölye açılıyor…</main>,
});

export default function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  return <Editor id={use(params).id} />;
}
