"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mark } from "@/components/brand";
import TemplateCard from "@/components/TemplateCard";
import { createFromTemplate } from "@/lib/create";
import { MOTIFS } from "@/lib/library";
import { TEMPLATES } from "@/lib/templates";

const tower = MOTIFS[0];

function Skyline() {
  return (
    <svg viewBox="0 0 1440 300" preserveAspectRatio="xMaxYMax slice" className="block h-40 w-full sm:h-64" aria-hidden>
      {/* tarihi yarımada silueti */}
      <path fill="#8a6216" opacity=".55" d="M0 230h40v-30h12v-60h6v60h20v-18c10-30 70-30 80 0v18h16v-90h6v90h30c6-24 50-24 56 0h60v-20h40v20h50v-70h6v70h24c14-44 100-44 114 0h24v-70h6v70h70v-16h60v16h800v70H0z" />
      <g fill="#13233f">
        <svg x="1010" y="36" width="190" height="247" viewBox="0 0 100 130"><path d={tower.d} /></svg>
        <path d="M0 262c60 0 60-14 120-14s60 14 120 14 60-14 120-14 60 14 120 14 60-14 120-14 60 14 120 14 60-14 120-14 60 14 120 14 60-14 120-14 60 14 120 14 60-14 120-14 60 14 120 14v38H0z" />
        <path d="M300 236h70v-14h-14v-12h-8v12h-30zM286 236h112l-14 16h-84z" />
        <path d="M760 92c12-12 26-12 36 2 10-14 24-14 36-2-14-4-26-1-36 14-10-15-22-18-36-14zM850 60c7-7 15-7 21 1 6-8 14-8 21-1-8-2-15-1-21 8-6-9-13-10-21-8z" />
      </g>
    </svg>
  );
}

export default function Home() {
  const router = useRouter();
  const [error, setError] = useState("");
  const pick = (id: string) => createFromTemplate(id).then((u) => router.push(u)).catch((e) => setError(`Tasarım oluşturulamadı: ${e.message}`));
  return (
    <main>
      <div className="bg-gradient-to-b from-[#f7dd9a] via-[#e9b552] to-[#d9902f] text-lacivert">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span className="flex items-center gap-2 font-display text-2xl"><Mark size={36} /> Üsküdar</span>
          <nav className="flex items-center gap-2 sm:gap-5">
            <a href="#sablonlar" className="hidden text-sm font-bold sm:inline">Şablonlar</a>
            <Link href="/giris" className="whitespace-nowrap text-sm font-bold">Giriş yap</Link>
            <Link href="/panel" className="btn btn-navy !px-3 sm:!px-4"><span className="sm:hidden">Başla</span><span className="hidden sm:inline">Tasarlamaya başla</span></Link>
          </nav>
        </header>
        <div className="mx-auto max-w-6xl px-5 pt-14 sm:pt-24">
          <h1 className="max-w-3xl font-display text-5xl leading-[1.08] sm:text-7xl">Altın Şehir&apos;de tasarım atölyen</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed">
            Antik Chrysopolis&apos;in adını taşıyan Üsküdar ile afiş, gönderi, sunum ve uygulama ekranlarını tarayıcında sıfırdan çiz ya da var olanı düzenle.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/panel" className="btn btn-navy !px-6 !py-3 !text-base">Boş tuvalle başla</Link>
            <a href="#sablonlar" className="btn !border-2 !border-lacivert !px-6 !py-3 !text-base">Şablon seç</a>
          </div>
        </div>
        <Skyline />
      </div>

      <section className="bg-lacivert text-fildisi">
        <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-10 px-5 py-20 md:grid-cols-2">
          {[
            ["Tuval senin", "Şekiller, metin, fırça, fotoğraf filtreleri, katmanlar, gruplar, akıllı hizalama çizgileri ve sınırsız sayfa."],
            ["Arayüz ve prototip", "Telefon, tablet ve web ölçüleri, hazır bileşenler, sayfalar arası tıklanabilir bağlantılar ve her öğenin CSS kodu."],
            ["Kaldığın yerden devam", "Otomatik kayıt ve sürüm geçmişi. Hesap açarsan tasarımların Supabase ile buluta taşınır ve bağlantıyla paylaşılır."],
            ["Her yere götür", "PNG, JPG, SVG ve çok sayfalı PDF indir. Proje dosyasını içe aktarıp yeniden düzenle."],
          ].map(([h, t]) => (
            <div key={h} className="border-l-2 border-altin pl-5">
              <h2 className="font-display text-2xl text-altin-acik">{h}</h2>
              <p className="mt-2 max-w-md leading-relaxed">{t}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="sablonlar" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl">Bir şablonla açılış yap</h2>
        <p className="mt-2 max-w-xl">Her yazıyı, rengi ve şekli değiştirebilirsin.</p>
        {error && <p role="alert" className="mt-3 font-bold text-erguvan">{error}</p>}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEMPLATES.slice(0, 8).map((t) => <TemplateCard key={t.id} t={t} onPick={() => pick(t.id)} />)}
        </div>
        <Link href="/panel" className="btn btn-gold mt-10">Tüm şablonlar ve ölçüler</Link>
      </section>
      <footer className="border-t border-tas px-5 py-8 text-center text-sm text-[#6d6654]">Üsküdar, Boğaz&apos;ın Anadolu yakasından bir tasarım aracı.</footer>
    </main>
  );
}
