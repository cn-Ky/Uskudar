import { linear, makeEl, solid, uid } from "./factory";
import type { El } from "./types";

export interface Vector { name: string; d: string; viewBox: [number, number]; ratio?: number }

/** Üsküdar ve İstanbul'dan ilham alan vektör süslemeler */
export const MOTIFS: Vector[] = [
  { name: "Kız Kulesi", viewBox: [100, 130], d: "M49 2h2v14h-2zM51 4l11 3-11 4zM50 14c6 5 9 9 9 14H41c0-5 3-9 9-14zM39 28h22v5H39zM42 33h16v17H42zM46 37v9h3v-9zM52 37v9h3v-9zM36 50h28v6H36zM38 56h24l2 34H36zM47 66v10h6V66zM24 80h12v10H24zM64 76h20v14H64zM66 76l8-8 8 8zM14 90h74l6 14H8zM4 110c8 0 8-4 16-4s8 4 16 4 8-4 16-4 8 4 16 4 8-4 16-4 8 4 14 4v5c-7 0-6-4-14-4s-8 4-16 4-8-4-16-4-8 4-16 4-8-4-16-4-8 4-16 4z" },
  { name: "Lale", viewBox: [80, 120], d: "M40 8c8 9 13 18 13 27 7-6 12-12 18-14 3 22-3 45-28 50v17c6-13 16-20 28-20-3 17-14 27-28 29v17h-6V97C23 95 12 85 9 68c12 0 22 7 28 20V71C12 66 6 43 9 21c6 2 11 8 18 14 0-9 5-18 13-27z" },
  { name: "Sivri kemer", viewBox: [100, 140], d: "M0 140V70C0 36 22 16 50 0c28 16 50 36 50 70v70z" },
  { name: "Selçuklu yıldızı", viewBox: [100, 100], d: "M50 0l14.6 14.6H85.4V35.4L100 50 85.4 64.6V85.4H64.6L50 100 35.4 85.4H14.6V64.6L0 50l14.6-14.6V14.6h20.8z" },
  { name: "Hilal", viewBox: [100, 100], d: "M62 4a48 48 0 1 0 0 92A40 40 0 1 1 62 4z" },
  { name: "Boğaz dalgası", viewBox: [200, 40], d: "M0 20C17 4 33 4 50 20s33 16 50 0 33-16 50 0 33 16 50 0v20H0z" },
  { name: "Martı", viewBox: [100, 40], d: "M0 26C16 2 36 2 50 24 64 2 84 2 100 26 82 14 66 16 50 40 34 16 18 14 0 26z" },
  { name: "Kubbe ve minare", viewBox: [160, 120], d: "M18 4l5 16v100H13V20zM142 4l5 16v100h-10V20zM80 16h2v12c24 4 40 22 40 46H40c0-24 16-42 40-46zM34 74h94v8H34zM40 82h82v38H92v-18c0-16-22-16-22 0v18H40z" },
  { name: "Vapur", viewBox: [140, 80], d: "M58 6h14v18H58zM30 24h72v18H30zM38 29v8h8v-8zM54 29v8h8v-8zM70 29v8h8v-8zM86 29v8h8v-8zM6 46h130l-18 24H24zM0 76c12 0 12-5 23-5s12 5 23 5 12-5 24-5 12 5 23 5 12-5 24-5 12 5 23 5v4c-12 0-12-5-23-5s-12 5-24 5-12-5-23-5-12 5-24 5-12-5-23-5-11 5-23 5z" },
  { name: "Galata Kulesi", viewBox: [60, 130], d: "M30 2l16 38H14zM12 40h36v8H12zM16 48h28l3 82H13zM24 64h12v14H24zM24 90h12v14H24z" },
  { name: "Çay bardağı", viewBox: [60, 90], d: "M10 14h40c0 34-6 56-20 56S10 48 10 14zM2 76h56v6H2zM26 0c-4 4 4 6 0 10M34 0c-4 4 4 6 0 10" },
  { name: "Selvi", viewBox: [60, 130], d: "M30 0c14 22 22 50 22 80 0 22-9 36-22 36S8 102 8 80C8 50 16 22 30 0zM28 114h4v16h-4z" },
  { name: "Boğaz Köprüsü", viewBox: [200, 80], d: "M22 0h6v72h-6zM172 0h6v72h-6zM0 66h200v7H0zM25 6C70 62 130 62 175 6l-1-4C130 50 70 50 26 2zM60 48h2v18h-2zM90 54h2v12h-2zM108 54h2v12h-2zM138 48h2v18h-2z" },
  { name: "Hilal ve yıldız", viewBox: [100, 100], d: "M62 4a48 48 0 1 0 0 92A40 40 0 1 1 62 4zM80 36l4 11h11l-9 7 3 11-9-7-9 7 3-11-9-7h11z" },
  { name: "Çiçek", viewBox: [100, 100], d: "M50 50Q68.0 23.6 50.0 2.0Q32.0 23.6 50 50zM50 50Q81.4 44.1 83.9 16.1Q55.9 18.6 50 50zM50 50Q76.4 68.0 98.0 50.0Q76.4 32.0 50 50zM50 50Q55.9 81.4 83.9 83.9Q81.4 55.9 50 50zM50 50Q32.0 76.4 50.0 98.0Q68.0 76.4 50 50zM50 50Q18.6 55.9 16.1 83.9Q44.1 81.4 50 50zM50 50Q23.6 32.0 2.0 50.0Q23.6 68.0 50 50zM50 50Q44.1 18.6 16.1 16.1Q18.6 44.1 50 50z" },
  { name: "Çini yıldızı", viewBox: [100, 100], d: "M50.0 2.0L57.8 21.0L74.0 8.4L71.2 28.8L91.6 26.0L79.0 42.2L98.0 50.0L79.0 57.8L91.6 74.0L71.2 71.2L74.0 91.6L57.8 79.0L50.0 98.0L42.2 79.0L26.0 91.6L28.8 71.2L8.4 74.0L21.0 57.8L2.0 50.0L21.0 42.2L8.4 26.0L28.8 28.8L26.0 8.4L42.2 21.0z" },
  { name: "Işık huzmesi", viewBox: [100, 100], d: "M50.0 36.0L46.7 2.1L53.3 2.1zM55.4 37.1L65.2 4.5L71.4 7.0zM59.9 40.1L81.5 13.8L86.2 18.5zM62.9 44.6L93.0 28.6L95.5 34.8zM64.0 50.0L97.9 46.7L97.9 53.3zM62.9 55.4L95.5 65.2L93.0 71.4zM59.9 59.9L86.2 81.5L81.5 86.2zM55.4 62.9L71.4 93.0L65.2 95.5zM50.0 64.0L53.3 97.9L46.7 97.9zM44.6 62.9L34.8 95.5L28.6 93.0zM40.1 59.9L18.5 86.2L13.8 81.5zM37.1 55.4L7.0 71.4L4.5 65.2zM36.0 50.0L2.1 53.3L2.1 46.7zM37.1 44.6L4.5 34.8L7.0 28.6zM40.1 40.1L13.8 18.5L18.5 13.8zM44.6 37.1L28.6 7.0L34.8 4.5z" },
  { name: "Üsküdar kedisi", viewBox: [100, 90], d: "M16 8l16 16c12-5 24-5 36 0L84 8l4 30c6 10 4 24-6 32-10 8-22 12-32 12S28 78 18 70C8 62 6 48 12 38zM34 40a5 5 0 1 0 0 .1zM66 40a5 5 0 1 0 0 .1zM46 54h8l-4 6z" },
  { name: "Kemerli pencere", viewBox: [60, 100], d: "M0 100V40C0 20 14 8 30 0c16 8 30 20 30 40v60zM8 96h44V42c0-14-8-24-22-32-14 8-22 18-22 32z" },
  { name: "Yelkenli", viewBox: [100, 100], d: "M48 4v66H10zM54 20c20 12 32 30 36 50H54zM8 78h84l-12 16H20z" },
  { name: "Balık", viewBox: [100, 60], d: "M2 30C20 6 56 2 78 22l20-14v44L78 38C56 58 20 54 2 30z" },
  { name: "Yaprak", viewBox: [80, 100], d: "M40 0c30 20 40 50 28 76-8 14-20 20-28 24-8-4-20-10-28-24C0 50 10 20 40 0z" },
  { name: "Güneş ışınları", viewBox: [100, 100], d: "M50 30a20 20 0 1 1 0 40 20 20 0 0 1 0-40zM47 0h6v22h-6zM47 78h6v22h-6zM0 47h22v6H0zM78 47h22v6H78zM13 17l4-4 16 15-4 5zM67 72l5-5 15 16-4 4zM13 83l16-16 4 5-16 15zM67 28l16-15 4 4-15 16z" },
];

export const ICONS: Vector[] = [
  ["Kalp", "M12 21S3 15 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.500C21 15 12 21 12 21z"],
  ["Onay", "M9 16.2l-4.2-4.2L3 13.800 9 19.8 21 7.8 19.2 6z"],
  ["Ok", "M4 11h12.200l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.600-5.6H4z"],
  ["Artı", "M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z"],
  ["Ev", "M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z"],
  ["Kişi", "M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zm-8 9c0-4.4 3.600-7 8-7s8 2.600 8 7z"],
  ["Arama", "M10 3a7 7 0 0 1 5.600 11.2l5.4 5.4-1.4 1.4-5.400-5.4A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"],
  ["Konum", "M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"],
  ["Zil", "M12 2a2 2 0 0 1 2 2.200A6 6 0 0 1 18 10v5l2 3H4l2-3v-5a6 6 0 0 1 4-5.800A2 2 0 0 1 12 2zm-2.500 17h5a2.500 2.500 0 0 1-5 0z"],
  ["Mesaj", "M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 0-1z"],
  ["Kamera", "M9 4h6l1.500 2.500H21V20H3V6.500h4.500zm3 5a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400z"],
  ["Takvim", "M7 2h2v3h6V2h2v3h4v16H3V5h4zM5 10v9h14v-9z"],
  ["Şimşek", "M13 2L4 14h6l-1 8 9-12h-6z"],
  ["Oynat", "M7 4l13 8-13 8z"],
  ["Konuşma balonu", "M12 3c5.500 0 10 3.600 10 8s-4.500 8-10 8c-1 0-2-.100-2.900-.400L4 21l1.400-4.200C3.300 15.300 2 13.300 2 11c0-4.400 4.500-8 10-8z"],
  ["Menü", "M3 5h18v2.500H3zM3 10.800h18v2.400H3zM3 16.500h18V19H3z"],
  ["Yıldız", "M12 2l3.100 6.300 6.900 1-5 4.900 1.200 6.900L12 17.800 5.800 21.100 7 14.200 2 9.300l6.900-1z"],
  ["E-posta", "M3 5h18v2.200l-9 5.600-9-5.600zM3 10l9 5.600 9-5.600V19H3z"],
  ["Telefon", "M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25c1.100.37 2.300.57 3.600.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.600a1 1 0 0 1-.25 1z"],
  ["İndir", "M5 20h14v-2H5zM19 9h-4V3H9v6H5l7 7z"],
  ["Yükle", "M5 20h14v-2H5zM5 11h4v6h6v-6h4l-7-7z"],
  ["Kapat", "M6.400 5L12 10.600 17.600 5 19 6.400 13.400 12 19 17.600 17.600 19 12 13.400 6.400 19 5 17.600 10.600 12 5 6.400z"],
  ["Bayrak", "M5 3h2v18H5zM8 4h11l-2.500 4.500L19 13H8z"],
  ["Kalem", "M3 17.250V21h3.750L17.810 9.940l-3.750-3.750zM20.710 7.040a1 1 0 0 0 0-1.410l-2.340-2.340a1 1 0 0 0-1.410 0l-1.830 1.830 3.750 3.750z"],
  ["Müzik", "M12 3v10.550A4 4 0 1 0 14 17V7h4V3z"],
  ["Elmas", "M12 2l9 8-9 12L3 10z"],
  ["Bulut", "M19 18H7a5 5 0 0 1-.7-9.950A6 6 0 0 1 18 9a4.500 4.500 0 0 1 1 9z"],
  ["Ay", "M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"],
  ["Güneş", "M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM4.200 5.600l1.400-1.400 2.100 2.100-1.400 1.400zM16.300 17.700l1.400-1.400 2.100 2.100-1.400 1.400zM4.200 18.400l2.100-2.100 1.400 1.400-2.100 2.100zM16.300 6.300l2.100-2.100 1.400 1.400-2.100 2.100z"],
  ["Sepet", "M3 3h3l.8 3H21l-2 9H8.500L8 17h12v2H6l1.500-3L4.200 5H3zM9 20.500a1.500 1.500 0 1 0 0 .1zM17 20.500a1.500 1.500 0 1 0 0 .1z"],
  ["Paylaş", "M18 3a3 3 0 1 1-2.400 4.800L9 10.800v2.400l6.600 3A3 3 0 1 1 15 18l-6.600-3A3 3 0 1 1 8.400 9l6.600-3A3 3 0 0 1 18 3z"],
  ["Yaprak simgesi", "M20 3C9 3 4 9 4 15c0 1.500.4 2.800 1 4 2-3 5-5 8-6-3 2-5 4.500-6 8 .6.4 1.300.7 2 .9C17 21 21 12 20 3z"],
  ["Gülen yüz", "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8.500 9a1.300 1.300 0 1 0 0 .1zM15.500 9a1.300 1.300 0 1 0 0 .1zM7 14h10a5 4 0 0 1-10 0z"],
  ["Tik çifti", "M2 12.500l1.400-1.400 4.100 4.100L5.200 17.500zM8.500 16.500L19.600 5.400 21 6.800 9.900 17.900z"],
  ["Link", "M9 7h3v2H9a3 3 0 0 0 0 6h3v2H9A5 5 0 0 1 9 7zM15 7h-3v2h3a3 3 0 0 1 0 6h-3v2h3a5 5 0 0 0 0-10zM8 11h8v2H8z"],
].map(([name, d]) => ({ name, d, viewBox: [24, 24] as [number, number] }));

export function vectorEl(v: Vector, size: number, color: string): El {
  const k = size / Math.max(...v.viewBox);
  return makeEl("path", { name: v.name, d: v.d, viewBox: v.viewBox, width: v.viewBox[0] * k, height: v.viewBox[1] * k, fill: solid(color) });
}

export const rect = (x: number, y: number, width: number, height: number, color: string, p: Partial<El> = {}) =>
  makeEl("rect", { x, y, width, height, fill: solid(color), ...p });

export const txt = (x: number, y: number, width: number, text: string, fontSize: number, color: string, p: Partial<El> = {}) => {
  const lineHeight = p.lineHeight ?? 1.2;
  return makeEl("text", {
    x, y, width, text, fontSize, lineHeight, fill: solid(color), name: text.slice(0, 24),
    height: Math.ceil(text.split("\n").length * fontSize * lineHeight), ...p,
  });
};

export const vec = (name: string, x: number, y: number, size: number, color: string, p: Partial<El> = {}): El => {
  const v = [...MOTIFS, ...ICONS].find((m) => m.name === name)!;
  return { ...vectorEl(v, size, color), x, y, ...p };
};

const group = (els: El[]) => {
  const groupId = uid();
  return els.map((e) => ({ ...e, groupId }));
};

const shadow = { x: 0, y: 8, blur: 24, color: "#13233f", opacity: 0.14 };

/** UI/UX bileşenleri: her biri (0,0) köşesinden başlayan gruplanmış öğeler */
export const UI_KIT: { name: string; group: string; build: () => El[] }[] = [
  { name: "Ana düğme", group: "Kontroller", build: () => group([
    rect(0, 0, 220, 56, "#13233f", { radius: 12, name: "Düğme zemini" }),
    txt(0, 17, 220, "Devam et", 18, "#fbf6ea", { fontWeight: 700, align: "center" }),
  ]) },
  { name: "Çizgili düğme", group: "Kontroller", build: () => group([
    rect(1, 1, 218, 54, "#ffffff", { radius: 12, strokeWidth: 2, stroke: "#13233f" }),
    txt(0, 17, 220, "Vazgeç", 18, "#13233f", { fontWeight: 700, align: "center" }),
  ]) },
  { name: "Metin alanı", group: "Kontroller", build: () => group([
    txt(0, 0, 320, "E-posta", 14, "#13233f", { fontWeight: 700 }),
    rect(0, 26, 320, 52, "#ffffff", { radius: 10, strokeWidth: 1.5, stroke: "#c9bfa6" }),
    txt(16, 42, 288, "ornek@eposta.com", 16, "#8b8577"),
  ]) },
  { name: "Arama çubuğu", group: "Kontroller", build: () => group([
    rect(0, 0, 340, 52, "#f1ead9", { radius: 26 }),
    vec("Arama", 18, 15, 22, "#6d6654"),
    txt(52, 16, 260, "Üsküdar'da ara", 16, "#6d6654"),
  ]) },
  { name: "Açma anahtarı", group: "Kontroller", build: () => group([
    rect(0, 0, 64, 34, "#1f6f78", { radius: 17 }),
    makeEl("ellipse", { x: 33, y: 3, width: 28, height: 28, fill: solid("#ffffff") }),
  ]) },
  { name: "Etiket", group: "Kontroller", build: () => group([
    rect(0, 0, 120, 34, "#f3dfe9", { radius: 17 }),
    txt(0, 8, 120, "Yeni", 14, "#9b3d6e", { fontWeight: 700, align: "center" }),
  ]) },
  { name: "Kart", group: "Yerleşim", build: () => group([
    rect(0, 0, 320, 340, "#ffffff", { radius: 20, shadow }),
    rect(16, 16, 288, 170, "#efe5cd", { radius: 12, name: "Görsel alanı" }),
    vec("Kız Kulesi", 130, 40, 122, "#8a6216"),
    txt(20, 204, 280, "Salacak sahili", 22, "#13233f", { fontFamily: "Marcellus" }),
    txt(20, 240, 280, "Gün batımını izlemek için\nen güzel duraklardan biri.", 15, "#6d6654", { lineHeight: 1.45 }),
    txt(20, 300, 280, "Yol tarifi al", 15, "#8a6216", { fontWeight: 700 }),
  ]) },
  { name: "Liste satırı", group: "Yerleşim", build: () => group([
    rect(0, 0, 340, 76, "#ffffff", { radius: 14, strokeWidth: 1, stroke: "#e4dcc8" }),
    makeEl("ellipse", { x: 14, y: 14, width: 48, height: 48, fill: solid("#d4a23f") }),
    txt(76, 17, 220, "Elif Yılmaz", 16, "#13233f", { fontWeight: 700 }),
    txt(76, 42, 220, "Dosyayı seninle paylaştı", 14, "#6d6654"),
  ]) },
  { name: "Anahtar (açık)", group: "Kontroller", build: () => group([
    rect(0, 0, 64, 36, "#13233f", { radius: 18, name: "Ray" }),
    makeEl("ellipse", { x: 32, y: 4, width: 28, height: 28, fill: solid("#fbf6ea") }),
  ]) },
  { name: "Etiket", group: "Kontroller", build: () => group([
    rect(0, 0, 120, 36, "#f1d48a", { radius: 18 }),
    txt(0, 9, 120, "Yeni", 15, "#13233f", { fontWeight: 700, align: "center" }),
  ]) },
  { name: "Rozet", group: "Kontroller", build: () => group([
    makeEl("ellipse", { x: 0, y: 0, width: 28, height: 28, fill: solid("#9b3d6e") }),
    txt(0, 6, 28, "3", 14, "#ffffff", { fontWeight: 800, align: "center" }),
  ]) },
  { name: "Bildirim", group: "Kontroller", build: () => group([
    rect(0, 0, 340, 72, "#ffffff", { radius: 14, shadow }),
    rect(0, 0, 6, 72, "#1f6f78", { radius: 3 }),
    txt(24, 14, 300, "Tasarımın kaydedildi", 16, "#13233f", { fontWeight: 700 }),
    txt(24, 40, 300, "Değişiklikler hesabına yazıldı.", 14, "#6d6654"),
  ]) },
  { name: "Seçenek düğmesi", group: "Kontroller", build: () => group([
    makeEl("ellipse", { x: 0, y: 0, width: 28, height: 28, fill: solid("#ffffff"), stroke: "#13233f", strokeWidth: 2 }),
    makeEl("ellipse", { x: 7, y: 7, width: 14, height: 14, fill: solid("#13233f") }),
    txt(40, 4, 200, "Aylık ödeme", 17, "#13233f", { fontWeight: 500 }),
  ]) },
  { name: "İlerleme çubuğu", group: "Kontroller", build: () => group([
    rect(0, 0, 320, 12, "#e4dcc8", { radius: 6 }),
    rect(0, 0, 200, 12, "#d4a23f", { radius: 6 }),
  ]) },
  { name: "İstatistik kartı", group: "Yerleşim", build: () => group([
    rect(0, 0, 220, 130, "#ffffff", { radius: 16, shadow }),
    txt(20, 18, 180, "Aylık ziyaret", 14, "#6d6654", { fontWeight: 500 }),
    txt(20, 44, 180, "12.480", 40, "#13233f", { fontFamily: "Marcellus" }),
    txt(20, 98, 180, "+8,4% geçen aya göre", 13, "#1f6f78", { fontWeight: 700 }),
  ]) },
  { name: "Fiyat kartı", group: "Yerleşim", build: () => group([
    rect(0, 0, 260, 340, "#13233f", { radius: 20 }),
    txt(24, 28, 212, "Pro", 20, "#f1d48a", { fontWeight: 700 }),
    txt(24, 64, 212, "₺149", 56, "#fbf6ea", { fontFamily: "Marcellus" }),
    txt(24, 132, 212, "Sınırsız tasarım\nTüm şablonlar\nÖncelikli destek", 16, "#fbf6ea", { lineHeight: 1.9 }),
    rect(24, 268, 212, 48, "#d4a23f", { radius: 12 }),
    txt(24, 281, 212, "Planı seç", 16, "#13233f", { fontWeight: 800, align: "center" }),
  ]) },
  { name: "Ürün kartı", group: "Yerleşim", build: () => group([
    rect(0, 0, 260, 340, "#ffffff", { radius: 16, shadow }),
    rect(12, 12, 236, 200, "#efe5cd", { radius: 12, name: "Görsel alanı" }),
    txt(20, 226, 220, "El yapımı çini tabak", 18, "#13233f", { fontWeight: 700 }),
    txt(20, 256, 220, "Kütahya işi, 24 cm", 14, "#6d6654"),
    txt(20, 292, 120, "₺890", 22, "#8a6216", { fontWeight: 800 }),
    rect(150, 286, 94, 38, "#13233f", { radius: 10 }),
    txt(150, 296, 94, "Ekle", 14, "#fbf6ea", { fontWeight: 700, align: "center" }),
  ]) },
  { name: "Giriş formu", group: "Yerleşim", build: () => group([
    rect(0, 0, 360, 400, "#ffffff", { radius: 20, shadow }),
    txt(28, 28, 304, "Hoş geldin", 32, "#13233f", { fontFamily: "Marcellus" }),
    rect(28, 96, 304, 52, "#ffffff", { radius: 10, strokeWidth: 1.5, stroke: "#c9bfa6" }),
    txt(44, 112, 272, "E-posta", 16, "#8b8577"),
    rect(28, 164, 304, 52, "#ffffff", { radius: 10, strokeWidth: 1.5, stroke: "#c9bfa6" }),
    txt(44, 180, 272, "Şifre", 16, "#8b8577"),
    rect(28, 244, 304, 52, "#13233f", { radius: 12 }),
    txt(28, 258, 304, "Giriş yap", 18, "#fbf6ea", { fontWeight: 700, align: "center" }),
    txt(28, 328, 304, "Şifreni mi unuttun?", 14, "#8a6216", { fontWeight: 700, align: "center" }),
  ]) },
  { name: "Mesaj balonu", group: "Yerleşim", build: () => group([
    rect(0, 0, 260, 64, "#efe5cd", { radius: 18 }),
    txt(16, 12, 228, "Akşam vapuruna yetişir\nmisin?", 15, "#13233f", { lineHeight: 1.35 }),
  ]) },
  { name: "Başlık çubuğu", group: "Gezinme", build: () => group([
    rect(0, 0, 390, 96, "#13233f"),
    vec("Ok", 20, 52, 28, "#fbf6ea", { rotation: 180 }),
    txt(0, 54, 390, "Ayarlar", 20, "#fbf6ea", { fontFamily: "Marcellus", align: "center" }),
  ]) },
  { name: "Yan menü", group: "Gezinme", build: () => group([
    rect(0, 0, 240, 520, "#13233f"),
    txt(24, 28, 190, "Üsküdar", 24, "#f1d48a", { fontFamily: "Marcellus" }),
    rect(12, 90, 216, 44, "#1c3157", { radius: 10 }),
    txt(28, 102, 190, "Panel", 16, "#fbf6ea", { fontWeight: 700 }),
    txt(28, 156, 190, "Tasarımlarım", 16, "#c9bfa6"),
    txt(28, 204, 190, "Şablonlar", 16, "#c9bfa6"),
    txt(28, 252, 190, "Ayarlar", 16, "#c9bfa6"),
  ]) },
  { name: "Çerçeve: tablet", group: "Cihazlar", build: () => group([
    rect(0, 0, 560, 760, "#13233f", { radius: 40 }),
    rect(16, 16, 528, 728, "#ffffff", { radius: 28, name: "Ekran" }),
  ]) },
  { name: "Çerçeve: dizüstü", group: "Cihazlar", build: () => group([
    rect(60, 0, 840, 520, "#13233f", { radius: 24 }),
    rect(76, 16, 808, 488, "#ffffff", { radius: 12, name: "Ekran" }),
    rect(0, 520, 960, 22, "#c9bfa6", { radius: 11 }),
  ]) },
  { name: "Üst menü", group: "Gezinme", build: () => group([
    rect(0, 0, 960, 72, "#ffffff", { shadow: { ...shadow, y: 2, blur: 10, opacity: 0.08 } }),
    vec("Sivri kemer", 28, 20, 32, "#d4a23f"),
    txt(62, 24, 160, "Altınşehir", 20, "#13233f", { fontFamily: "Marcellus" }),
    txt(480, 27, 360, "Keşfet      Rotalar      Hakkında", 15, "#13233f", { fontWeight: 500 }),
    rect(836, 18, 100, 36, "#13233f", { radius: 8 }),
    txt(836, 28, 100, "Giriş yap", 13, "#fbf6ea", { fontWeight: 700, align: "center" }),
  ]) },
  { name: "Alt sekme çubuğu", group: "Gezinme", build: () => group([
    rect(0, 0, 390, 80, "#ffffff", { shadow: { ...shadow, y: -4 } }),
    vec("Ev", 44, 18, 26, "#8a6216"), vec("Arama", 141, 18, 26, "#8b8577"),
    vec("Kalp", 238, 18, 26, "#8b8577"), vec("Kişi", 325, 18, 26, "#8b8577"),
    txt(17, 50, 80, "Ana sayfa", 12, "#8a6216", { align: "center", fontWeight: 700 }),
    txt(114, 50, 80, "Ara", 12, "#8b8577", { align: "center" }),
    txt(211, 50, 80, "Favoriler", 12, "#8b8577", { align: "center" }),
    txt(298, 50, 80, "Profil", 12, "#8b8577", { align: "center" }),
  ]) },
  { name: "Telefon çerçevesi", group: "Cihazlar", build: () => group([
    rect(0, 0, 390, 800, "#13233f", { radius: 56 }),
    rect(12, 12, 366, 776, "#ffffff", { radius: 46, name: "Ekran" }),
    rect(135, 24, 120, 32, "#13233f", { radius: 16 }),
  ]) },
  { name: "Tarayıcı çerçevesi", group: "Cihazlar", build: () => group([
    rect(0, 0, 960, 640, "#ffffff", { radius: 16, shadow }),
    rect(0, 0, 960, 52, "#efe5cd", { radius: 16 }),
    rect(0, 36, 960, 16, "#efe5cd"),
    ...["#9b3d6e", "#d4a23f", "#1f6f78"].map((c, i) => makeEl("ellipse", { x: 20 + i * 24, y: 19, width: 14, height: 14, fill: solid(c) })),
    rect(280, 11, 400, 30, "#ffffff", { radius: 8 }),
    txt(280, 19, 400, "uskudar.app", 13, "#6d6654", { align: "center" }),
  ]) },
];

export const TEXT_STYLES: { label: string; props: Partial<El> }[] = [
  { label: "Başlık ekle", props: { text: "Altın şehir", fontFamily: "Marcellus", fontSize: 96, fontWeight: 400, width: 640 } },
  { label: "Alt başlık ekle", props: { text: "Boğaz'ın iki yakası", fontFamily: "Manrope", fontSize: 44, fontWeight: 700, width: 560 } },
  { label: "Altın başlık", props: { text: "Altın Şehir", fontFamily: "Cinzel", fontSize: 88, fontWeight: 700, width: 700, letterSpacing: 6, fill: solid("#d4a23f") } },
  { label: "Afiş başlığı", props: { text: "BÜYÜK GECE", fontFamily: "Anton", fontSize: 140, fontWeight: 400, width: 720, lineHeight: 1, uppercase: true } },
  { label: "El yazısı", props: { text: "Sevgiyle", fontFamily: "Great Vibes", fontSize: 110, fontWeight: 400, width: 560 } },
  { label: "Küçük etiket", props: { text: "YENİ KOLEKSİYON", fontFamily: "Montserrat", fontSize: 24, fontWeight: 700, width: 420, letterSpacing: 5, uppercase: true } },
  { label: "Alıntı", props: { text: "“Deniz, şehrin en eski hikâyesidir.”", fontFamily: "Playfair Display", fontSize: 52, italic: true, width: 640, lineHeight: 1.35 } },
  { label: "Gölgeli başlık", props: { text: "Yaz Sonu", fontFamily: "Abril Fatface", fontSize: 120, fontWeight: 400, width: 640, shadow: { x: 6, y: 8, blur: 0, color: "#13233f", opacity: 0.35 } } },
  { label: "Gövde metni ekle", props: { text: "Metnini buraya yaz.", fontFamily: "Manrope", fontSize: 24, fontWeight: 400, width: 440, lineHeight: 1.5 } },
];

export const FONT_PAIRS: { name: string; title: string; body: string }[] = [
  { name: "Saray", title: "Marcellus", body: "Manrope" },
  { name: "Dergi", title: "Playfair Display", body: "Lora" },
  { name: "Afiş", title: "Bebas Neue", body: "Montserrat" },
  { name: "El yazısı", title: "Dancing Script", body: "Poppins" },
  { name: "Teknik", title: "Space Grotesk", body: "Inter" },
  { name: "Yumuşak", title: "Fredoka", body: "Nunito" },
  { name: "Gazete", title: "Abril Fatface", body: "Merriweather" },
  { name: "Antik", title: "Cinzel", body: "Libre Baskerville" },
  { name: "Modern", title: "Raleway", body: "Rubik" },
  { name: "Retro", title: "Righteous", body: "Josefin Sans" },
  { name: "Tabela", title: "Anton", body: "Bitter" },
  { name: "Davetiye", title: "Great Vibes", body: "Cormorant Garamond" },
];

export const PALETTES: { name: string; colors: string[] }[] = [
  { name: "Altın Şehir", colors: ["#13233f", "#d4a23f", "#f1d48a", "#fbf6ea", "#9b3d6e", "#1f6f78"] },
  { name: "Erguvan baharı", colors: ["#5b1e46", "#9b3d6e", "#d987ae", "#f8e4ee", "#4f7d4a", "#27351f"] },
  { name: "Boğaz sabahı", colors: ["#0c3b46", "#1f6f78", "#7fb7b4", "#e3f1ef", "#e2a64b", "#32424a"] },
  { name: "Çini", colors: ["#14357a", "#1d7fbf", "#2bb3a8", "#f4f8fb", "#c4432b", "#101a33"] },
  { name: "Kayısı bahçesi", colors: ["#3b2a20", "#c8693a", "#f2a65a", "#fdf0dc", "#7a8b4f", "#5e3a2b"] },
  { name: "Lavanta", colors: ["#2d2a4a", "#6b5ca5", "#b3a7e0", "#f3f0fb", "#e58fb3", "#4b4a63"] },
  { name: "Zeytin", colors: ["#262b1c", "#5d6b2f", "#a7b26b", "#f6f4e6", "#c9a14a", "#3b4122"] },
  { name: "Mercan", colors: ["#2b1b25", "#d1495b", "#f4978e", "#fff1ec", "#2e86ab", "#4a2c3a"] },
  { name: "Kış ışığı", colors: ["#10212b", "#3d6b82", "#a7c9d9", "#f4f8fa", "#e8b04a", "#2c4455"] },
  { name: "Siyah beyaz", colors: ["#0b0b0c", "#3a3a3d", "#9a9aa0", "#f5f5f6", "#ffffff", "#d4a23f"] },
  { name: "Gece vapuru", colors: ["#070d1c", "#1c2b52", "#44598f", "#ffd27a", "#ff8f5c", "#f3f1ea"] },
];

/** Hazır renk geçişleri: [ad, başlangıç, bitiş, açı] */
export const GRADIENTS: [string, string, string, number][] = [
  ["Gün batımı", "#f6d488", "#c9761f", 180], ["Boğaz", "#1f6f78", "#0c3b46", 160], ["Gece", "#1c3157", "#070d1c", 160],
  ["Erguvan", "#d987ae", "#5b1e46", 150], ["Şafak", "#ffd27a", "#ff8f5c", 135], ["Çini", "#2bb3a8", "#14357a", 140],
  ["Zeytin", "#a7b26b", "#3b4122", 170], ["Lavanta", "#b3a7e0", "#2d2a4a", 160], ["Altın", "#f1d48a", "#d4a23f", 135],
  ["Mercan", "#f4978e", "#d1495b", 150], ["Buz", "#f4f8fa", "#a7c9d9", 180], ["Kömür", "#3a3a3d", "#0b0b0c", 180],
];

/* ------------------------------------------------------------------ */
/* Grafikler ve iş şemaları: her biri (0,0) köşesinden başlayan gruplardır */
/* ------------------------------------------------------------------ */
const C = ["#13233f", "#d4a23f", "#1f6f78", "#9b3d6e", "#8a6216"];
const pt = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
/** Daire dilimi (r0 > 0 ise halka dilimi); açılar tepeden saat yönünde derece */
function slice(cx: number, cy: number, r: number, a0: number, a1: number, r0 = 0) {
  const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1), large = a1 - a0 > 180 ? 1 : 0;
  if (!r0) return `M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}z`;
  const [x2, y2] = pt(cx, cy, r0, a1), [x3, y3] = pt(cx, cy, r0, a0);
  return `M${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}z`;
}
const pathEl = (d: string, w: number, h: number, color: string, p: Partial<El> = {}) =>
  makeEl("path", { d, viewBox: [w, h], width: w, height: h, fill: solid(color), name: "Dilim", ...p });
const pie = (size: number, hole: number, parts: number[]) => {
  const total = parts.reduce((a, b) => a + b, 0);
  let a = 0;
  return parts.map((v, i) => {
    const a1 = a + (v / total) * 360, d = slice(size / 2, size / 2, size / 2, a, a1 - 0.01, hole);
    a = a1;
    return pathEl(d, size, size, C[i % C.length], { name: `Dilim ${i + 1}` });
  });
};
const star5 = (size: number, color: string, x: number) =>
  makeEl("star", { x, y: 0, width: size, height: size, fill: solid(color), name: "Yıldız" });

export const CHARTS: { name: string; build: () => El[] }[] = [
  { name: "Çubuk grafik", build: () => group([
    rect(0, 0, 320, 3, "#c9bfa6", { name: "Eksen", y: 200 } as Partial<El>),
    ...[90, 140, 110, 180, 150].map((h, i) => rect(14 + i * 62, 200 - h, 44, h, i === 3 ? "#d4a23f" : "#13233f", { radius: 6, name: `Çubuk ${i + 1}` })),
  ]) },
  { name: "Yatay çubuk grafik", build: () => group([
    ...[["Pzt", 240], ["Sal", 170], ["Çar", 210], ["Per", 120]].flatMap(([n, w], i) => [
      txt(0, i * 48 + 8, 50, n as string, 15, "#13233f", { fontWeight: 700 }),
      rect(56, i * 48, w as number, 32, i === 0 ? "#d4a23f" : "#13233f", { radius: 8 }),
    ]),
  ]) },
  { name: "Çizgi grafik", build: () => group([
    rect(0, 200, 320, 3, "#c9bfa6"),
    makeEl("path", { name: "Çizgi", d: "M10 160L70 110L130 130L190 60L250 80L310 20", viewBox: [320, 200], width: 320, height: 200, fill: solid("transparent"), stroke: "#13233f", strokeWidth: 5 }),
    ...[[10, 160], [70, 110], [130, 130], [190, 60], [250, 80], [310, 20]].map(([x, y]) => makeEl("ellipse", { x: x - 8, y: y - 8, width: 16, height: 16, fill: solid("#d4a23f"), stroke: "#13233f", strokeWidth: 3, name: "Nokta" })),
  ]) },
  { name: "Alan grafiği", build: () => group([
    makeEl("path", { name: "Alan", d: "M0 200L0 140L60 100L120 120L180 50L240 70L300 20L300 200z", viewBox: [300, 200], width: 300, height: 200, fill: linear("#d4a23f", "#fbf6ea", 180), stroke: "#d4a23f", strokeWidth: 0 }),
  ]) },
  { name: "Pasta grafik", build: () => group(pie(220, 0, [40, 25, 20, 15])) },
  { name: "Halka grafik", build: () => group([...pie(220, 70, [45, 30, 25]), txt(0, 88, 220, "%45", 44, "#13233f", { fontFamily: "Marcellus", align: "center" })]) },
  { name: "İlerleme halkası", build: () => group([
    pathEl(slice(100, 100, 100, 0, 359.9, 80), 200, 200, "#e4dcc8", { name: "Zemin" }),
    pathEl(slice(100, 100, 100, 0, 270, 80), 200, 200, "#d4a23f", { name: "İlerleme" }),
    txt(0, 72, 200, "75%", 52, "#13233f", { fontFamily: "Marcellus", align: "center" }),
  ]) },
  { name: "Gösterge (yarım)", build: () => group([
    pathEl("M0 120A120 120 0 0 1 240 120H190A70 70 0 0 0 50 120z", 240, 120, "#e4dcc8", { name: "Zemin" }),
    pathEl("M0 120A120 120 0 0 1 180 16L156 59A70 70 0 0 0 50 120z", 240, 120, "#1f6f78", { name: "Değer" }),
    txt(0, 76, 240, "%68", 40, "#13233f", { fontFamily: "Marcellus", align: "center" }),
  ]) },
  { name: "Hedef", build: () => group([
    makeEl("ellipse", { x: 0, y: 0, width: 220, height: 220, fill: solid("#13233f") }),
    makeEl("ellipse", { x: 35, y: 35, width: 150, height: 150, fill: solid("#fbf6ea") }),
    makeEl("ellipse", { x: 65, y: 65, width: 90, height: 90, fill: solid("#d4a23f") }),
    makeEl("ellipse", { x: 92, y: 92, width: 36, height: 36, fill: solid("#13233f") }),
  ]) },
  { name: "Zaman çizelgesi", build: () => group([
    rect(20, 18, 560, 4, "#c9bfa6"),
    ...[["2023", "Kuruluş"], ["2024", "İlk ürün"], ["2025", "Büyüme"], ["2026", "Yurt dışı"]].flatMap(([y, t], i) => [
      makeEl("ellipse", { x: 12 + i * 186, y: 8, width: 24, height: 24, fill: solid(i === 3 ? "#d4a23f" : "#13233f"), stroke: "#fbf6ea", strokeWidth: 4 }),
      txt(i * 186 - 28, 48, 100, y as string, 22, "#13233f", { fontFamily: "Marcellus", align: "center" }),
      txt(i * 186 - 28, 82, 100, t as string, 15, "#6d6654", { align: "center" }),
    ]),
  ]) },
  { name: "Süreç akışı", build: () => group([
    ...["Fikir", "Tasarım", "Yayın"].flatMap((t, i) => [
      pathEl(i === 0 ? "M0 0h150l30 40-30 40H0z" : "M0 0h150l30 40-30 40H0l30-40z", 180, 80, C[i], { name: `Adım ${i + 1}`, x: i * 160 } as Partial<El>),
      txt(i * 160 + (i === 0 ? 0 : 20), 28, 150, t, 22, "#fbf6ea", { fontWeight: 700, align: "center" }),
    ]),
  ]) },
  { name: "Kontrol listesi", build: () => group([
    ...["Tasarımı bitir", "Metinleri kontrol et", "Müşteriye gönder", "Yayına al"].flatMap((t, i) => [
      rect(0, i * 52, 32, 32, i < 2 ? "#13233f" : "#ffffff", { radius: 8, strokeWidth: 2, stroke: "#13233f" }),
      ...(i < 2 ? [vec("Onay", 3, i * 52 + 3, 26, "#fbf6ea")] : []),
      txt(48, i * 52 + 5, 260, t, 20, i < 2 ? "#8b8577" : "#13233f", { fontWeight: 500 }),
    ]),
  ]) },
  { name: "2×2 matris", build: () => group([
    ...[0, 1, 2, 3].map((i) => rect((i % 2) * 154, Math.floor(i / 2) * 154, 150, 150, ["#f1d48a", "#d4a23f", "#efe5cd", "#f1d48a"][i], { radius: 14 })),
    ...["Güçlü", "Fırsat", "Zayıf", "Tehdit"].map((t, i) => txt((i % 2) * 154, Math.floor(i / 2) * 154 + 60, 150, t, 24, "#13233f", { fontFamily: "Marcellus", align: "center" })),
  ]) },
  { name: "Piramit", build: () => group([
    pathEl("M120 0L160 70H80z", 240, 70, "#d4a23f", { name: "Tepe" }),
    pathEl("M72 78H168L208 148H32z", 240, 150, "#1f6f78", { name: "Orta", y: 0 } as Partial<El>),
    pathEl("M24 156H216L256 226H-16z", 240, 230, "#13233f", { name: "Taban" }),
  ].map((e, i) => ({ ...e, x: 0, y: i === 0 ? 0 : i === 1 ? 78 : 156, width: i === 2 ? 272 : 240, height: 70, viewBox: i === 0 ? [240, 70] : i === 1 ? [240, 70] : [272, 70] as [number, number], d: ["M120 0L160 70H80z", "M40 0H200L240 70H0z", "M40 0H232L272 70H0z"][i], fill: solid(["#d4a23f", "#1f6f78", "#13233f"][i]) }))) },
  { name: "Venn şeması", build: () => group([
    makeEl("ellipse", { x: 0, y: 0, width: 200, height: 200, fill: solid("#13233f"), opacity: 0.75 }),
    makeEl("ellipse", { x: 120, y: 0, width: 200, height: 200, fill: solid("#d4a23f"), opacity: 0.75 }),
    txt(10, 82, 110, "A", 36, "#fbf6ea", { fontFamily: "Marcellus", align: "center" }),
    txt(200, 82, 110, "B", 36, "#13233f", { fontFamily: "Marcellus", align: "center" }),
  ]) },
  { name: "Yıldız puanı", build: () => group([0, 1, 2, 3, 4].map((i) => star5(44, i < 4 ? "#d4a23f" : "#e4dcc8", i * 52))) },
  { name: "Tablo", build: () => group([
    rect(0, 0, 420, 52, "#13233f", { radius: 10 }),
    ...["Paket", "Fiyat", "Kullanıcı"].map((h, i) => txt(i * 140 + 16, 15, 120, h, 18, "#fbf6ea", { fontWeight: 700 })),
    ...[["Başlangıç", "₺0", "1"], ["Takım", "₺99", "5"], ["Şirket", "₺299", "25"]].flatMap((r, ri) => [
      rect(0, 56 + ri * 52, 420, 48, ri % 2 ? "#ffffff" : "#efe5cd"),
      ...r.map((c, i) => txt(i * 140 + 16, 56 + ri * 52 + 13, 120, c, 17, "#13233f", { fontWeight: i === 0 ? 700 : 400 })),
    ]),
  ]) },
  { name: "Sayaç kartı", build: () => group([
    rect(0, 0, 200, 150, "#13233f", { radius: 20 }),
    txt(0, 30, 200, "1.250", 60, "#d4a23f", { fontFamily: "Marcellus", align: "center" }),
    txt(0, 105, 200, "mutlu müşteri", 18, "#fbf6ea", { align: "center" }),
  ]) },
];

/** Emoji: metin öğesi olarak eklenir, cihazın emoji yazı tipiyle çizilir */
export const EMOJIS: { name: string; items: string[] }[] = [
  { name: "Yüzler", items: ["😀", "😂", "🥹", "😍", "😎", "🤩", "🥳", "😴", "🤔", "😢", "😡", "🙏", "👍", "👏", "💪", "🙌", "👋", "🤝", "✌️", "👀"] },
  { name: "Semboller", items: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "✨", "⭐", "🔥", "💯", "✅", "❌", "⚠️", "❓", "❗", "💡", "🎯", "🏆", "🚀"] },
  { name: "Yiyecek", items: ["☕", "🍵", "🥐", "🍕", "🍔", "🍰", "🍩", "🍓", "🍎", "🍋", "🍉", "🥗", "🍷", "🍺", "🧁", "🍫"] },
  { name: "Doğa ve seyahat", items: ["🌞", "🌙", "🌈", "🌊", "🌸", "🌷", "🌳", "🍂", "🐱", "🐶", "🦋", "🐦", "⛵", "🚢", "🚌", "✈️", "🏠", "🕌", "🏖️", "🗺️"] },
  { name: "Kutlama ve iş", items: ["🎉", "🎊", "🎁", "🎂", "🎈", "💼", "📈", "📊", "📅", "📌", "📎", "✏️", "📚", "💻", "📱", "📷", "🎵", "🛒", "💰", "🔔"] },
];
