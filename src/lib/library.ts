import { makeEl, solid, uid } from "./factory";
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
  { label: "Gövde metni ekle", props: { text: "Metnini buraya yaz.", fontFamily: "Manrope", fontSize: 24, fontWeight: 400, width: 440, lineHeight: 1.5 } },
];

export const FONT_PAIRS: { name: string; title: string; body: string }[] = [
  { name: "Saray", title: "Marcellus", body: "Manrope" },
  { name: "Dergi", title: "Playfair Display", body: "Lora" },
  { name: "Afiş", title: "Bebas Neue", body: "Montserrat" },
  { name: "El yazısı", title: "Dancing Script", body: "Poppins" },
  { name: "Teknik", title: "Space Grotesk", body: "Inter" },
];

export const PALETTES: { name: string; colors: string[] }[] = [
  { name: "Altın Şehir", colors: ["#13233f", "#d4a23f", "#f1d48a", "#fbf6ea", "#9b3d6e", "#1f6f78"] },
  { name: "Erguvan baharı", colors: ["#5b1e46", "#9b3d6e", "#d987ae", "#f8e4ee", "#4f7d4a", "#27351f"] },
  { name: "Boğaz sabahı", colors: ["#0c3b46", "#1f6f78", "#7fb7b4", "#e3f1ef", "#e2a64b", "#32424a"] },
  { name: "Çini", colors: ["#14357a", "#1d7fbf", "#2bb3a8", "#f4f8fb", "#c4432b", "#101a33"] },
  { name: "Gece vapuru", colors: ["#070d1c", "#1c2b52", "#44598f", "#ffd27a", "#ff8f5c", "#f3f1ea"] },
];
