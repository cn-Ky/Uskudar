"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import Present from "@/components/editor/Present";
import { fromRow } from "@/lib/repo";
import { supabase, supabaseReady } from "@/lib/supabase/client";
import type { Design } from "@/lib/types";

export default function Shared({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [design, setDesign] = useState<Design | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const gone = "Bu bağlantı geçerli değil ya da paylaşım kapatılmış.";
    if (!supabaseReady || !/^[0-9a-f-]{36}$/i.test(token)) return setError(gone);
    supabase().rpc("get_shared_design", { token }).then(({ data, error }) => {
      if (error) setError(`Tasarım yüklenemedi: ${error.message}`);
      else if (!data?.[0]) setError(gone);
      else setDesign(fromRow(data[0]));
    });
  }, [token]);

  if (design) return <Present design={design} />;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p>{error || "Yükleniyor…"}</p>
      {error && <Link href="/" className="btn btn-navy">Üsküdar&apos;a git</Link>}
    </main>
  );
}
