import type { Metadata, Viewport } from "next";
import "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Üsküdar: Altın Şehir tasarım atölyesi",
  description: "Sosyal medya, sunum, afiş ve arayüz tasarımlarını tarayıcıda oluştur, düzenle ve indir.",
};
export const viewport: Viewport = { themeColor: "#13233f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
