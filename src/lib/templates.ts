import { linear, makeEl, makePage, solid } from "./factory";
import { UI_KIT, rect, txt, vec } from "./library";
import type { Doc, El, Page } from "./types";

export interface Template { id: string; name: string; category: string; width: number; height: number; build: () => Doc }

const N = "#13233f", G = "#d4a23f", GL = "#f1d48a", I = "#fbf6ea", E = "#9b3d6e", B = "#1f6f78";
const one = (bg: Page["background"], elements: El[]): Doc => ({ version: 1, pages: [makePage("Sayfa 1", bg, elements)] });
const circle = (x: number, y: number, d: number, color: string, p: Partial<El> = {}) =>
  makeEl("ellipse", { x, y, width: d, height: d, fill: solid(color), ...p });
const caps = { uppercase: true, letterSpacing: 4, fontWeight: 700 } as const;
const kit = (name: string, x: number, y: number, label?: string) =>
  UI_KIT.find((k) => k.name === name)!.build().map((e) => ({ ...e, x: e.x + x, y: e.y + y, ...(label && e.type === "text" && { text: label, name: label }) }));

export const TEMPLATES: Template[] = [
  { id: "gun-batimi", name: "Gün batımı gönderisi", category: "Sosyal medya", width: 1080, height: 1080, build: () =>
    one(linear("#f6d488", "#c9761f"), [
      circle(340, 390, 400, "#fff0c4"),
      vec("Kız Kulesi", 345, 380, 520, N),
      rect(0, 870, 1080, 210, N, { name: "Deniz" }),
      vec("Boğaz dalgası", 0, 830, 1080, N),
      vec("Martı", 170, 420, 110, N), vec("Martı", 800, 330, 70, N),
      txt(90, 80, 900, "Üsküdar'da akşam", 100, N, { fontFamily: "Marcellus", align: "center" }),
      txt(90, 215, 900, "Salacak sahili, saat 19.40", 34, N, { align: "center", fontWeight: 500 }),
      txt(90, 965, 900, "Her gün aynı deniz, her gün başka renk", 34, GL, { align: "center" }),
    ]) },
  { id: "kemer-davet", name: "Kemerli davetiye", category: "Davetiye", width: 1050, height: 1500, build: () =>
    one(solid(N), [
      vec("Sivri kemer", 115, 130, 1120, I),
      vec("Lale", 465, 320, 180, E),
      txt(175, 550, 700, "Elif ve Kerem", 92, N, { fontFamily: "Marcellus", align: "center" }),
      txt(225, 720, 600, "Hayatlarımızı birleştirdiğimiz bu günde sizi de aramızda görmek isteriz.", 30, N, { align: "center", lineHeight: 1.6 }),
      rect(445, 935, 160, 3, G),
      txt(175, 990, 700, "12 Haziran 2027", 52, E, { fontFamily: "Cormorant Garamond", fontWeight: 700, align: "center" }),
      txt(175, 1080, 700, "Saat 18.00, Boğaz kıyısı, Üsküdar", 28, N, { align: "center" }),
      vec("Boğaz dalgası", 215, 1190, 620, G),
    ]) },
  { id: "kampanya", name: "İndirim hikâyesi", category: "Sosyal medya", width: 1080, height: 1920, build: () =>
    one(solid(E), [
      vec("Selçuklu yıldızı", 140, 460, 800, GL),
      vec("Selçuklu yıldızı", 215, 535, 650, E, { rotation: 22.5 }),
      txt(90, 180, 900, "Çarşı günleri", 120, I, { fontFamily: "Marcellus", align: "center" }),
      txt(190, 700, 700, "%40", 300, I, { fontFamily: "Bebas Neue", align: "center", lineHeight: 1 }),
      txt(190, 1030, 700, "indirim", 80, GL, { fontFamily: "Dancing Script", fontWeight: 700, align: "center" }),
      txt(140, 1420, 800, "Cuma'dan pazara, tüm el yapımı ürünlerde geçerli.", 44, I, { align: "center", lineHeight: 1.5 }),
      rect(290, 1640, 500, 120, I, { radius: 60 }),
      txt(290, 1677, 500, "Dükkâna uğra", 40, E, { fontWeight: 800, align: "center" }),
    ]) },
  { id: "sunum", name: "Proje sunumu", category: "Sunum", width: 1920, height: 1080, build: () => ({ version: 1, pages: [
    makePage("Kapak", solid(N), [
      vec("Sivri kemer", 1200, 150, 930, G),
      vec("Kız Kulesi", 1290, 450, 610, N),
      txt(140, 330, 1000, "Altın Şehir\nprojesi", 150, I, { fontFamily: "Marcellus", lineHeight: 1.1 }),
      txt(140, 720, 900, "Mahallemiz için yeni bir buluşma alanı", 42, GL),
    ]),
    makePage("Hedefler", solid(I), [
      txt(140, 120, 1400, "Üç hedefimiz var", 88, N, { fontFamily: "Marcellus" }),
      ...[["Buluşma", "Komşuların bir araya geleceği açık ve gölgeli bir meydan."], ["Üretim", "Zanaat atölyeleri için haftalık ücretsiz kullanım."], ["Deniz", "Sahile kesintisiz ve erişilebilir bir yürüyüş yolu."]].flatMap(([h, t], i) => {
        const x = 140 + i * 570;
        return [
          vec("Sivri kemer", x, 340, 560, [G, E, B][i]),
          txt(x + 40, 520, 320, h, 56, I, { fontFamily: "Marcellus", align: "center" }),
          txt(x + 40, 630, 320, t, 30, I, { align: "center", lineHeight: 1.5 }),
        ];
      }),
    ]),
    makePage("Kapanış", linear("#f1d48a", "#d4a23f"), [
      txt(160, 420, 1600, "Birlikte kuralım", 140, N, { fontFamily: "Marcellus", align: "center" }),
      txt(160, 640, 1600, "merhaba@altinsehir.org", 40, N, { align: "center" }),
      vec("Boğaz dalgası", 0, 696, 1920, N),
    ]),
  ] }) },
  { id: "konser-afisi", name: "Konser afişi", category: "Afiş", width: 1240, height: 1754, build: () =>
    one(solid(I), [
      rect(60, 60, 1120, 1080, B),
      circle(320, 230, 600, GL),
      vec("Kubbe ve minare", 190, 455, 860, N),
      rect(60, 1100, 1120, 40, N),
      txt(60, 1190, 1120, "Sahilde caz", 190, N, { fontFamily: "Bebas Neue", align: "center", lineHeight: 1 }),
      txt(60, 1400, 1120, "Boğaz kıyısında açık hava gecesi", 48, E, { fontFamily: "Playfair Display", italic: true, align: "center" }),
      txt(90, 1560, 500, "21 Ağustos\nCumartesi 21.00", 38, N, { fontWeight: 700, lineHeight: 1.4 }),
      txt(650, 1560, 500, "Salacak Meydanı\nGiriş ücretsiz", 38, N, { align: "right", lineHeight: 1.4 }),
    ]) },
  { id: "kartvizit", name: "Kartvizit", category: "Kurumsal", width: 1050, height: 600, build: () => ({ version: 1, pages: [
    makePage("Ön yüz", solid(N), [
      vec("Sivri kemer", 455, 100, 196, G), vec("Lale", 500, 170, 100, N),
      txt(125, 350, 800, "Atölye Chrysopolis", 56, I, { fontFamily: "Marcellus", align: "center" }),
      txt(125, 440, 800, "Tasarım ve zanaat", 24, GL, { align: "center", ...caps }),
    ]),
    makePage("Arka yüz", solid(I), [
      rect(0, 0, 24, 600, G),
      txt(100, 100, 700, "Zeynep Aydın", 64, N, { fontFamily: "Marcellus" }),
      txt(100, 195, 700, "Kurucu tasarımcı", 28, E, { fontWeight: 700 }),
      txt(100, 350, 700, "0555 000 00 00\nzeynep@ornek.com\nKuzguncuk, Üsküdar", 28, N, { lineHeight: 1.7 }),
    ]),
  ] }) },
  { id: "logo", name: "Amblem", category: "Logo", width: 800, height: 800, build: () =>
    one(solid(I), [
      vec("Selçuklu yıldızı", 180, 80, 440, N),
      vec("Selçuklu yıldızı", 215, 115, 370, G, { rotation: 22.5 }),
      vec("Kız Kulesi", 281, 135, 310, N),
      txt(50, 560, 700, "Kız Kulesi Kahvesi", 60, N, { fontFamily: "Marcellus", align: "center" }),
      txt(50, 660, 700, "Üsküdar", 28, E, { align: "center", ...caps }),
    ]) },
  { id: "video-kapak", name: "Video kapağı", category: "Video", width: 1280, height: 720, build: () =>
    one(linear("#1c3157", "#0a1326", 135), [
      circle(800, 110, 500, G),
      vec("Vapur", 720, 340, 560, I),
      txt(70, 120, 760, "Bir günde\nÜsküdar", 118, I, { fontFamily: "Montserrat", fontWeight: 800, lineHeight: 1.05 }),
      rect(70, 450, 420, 90, E, { radius: 12 }),
      txt(70, 473, 420, "7 durak, 1 vapur", 36, I, { align: "center", fontWeight: 700 }),
    ]) },
  { id: "mobil-uygulama", name: "Mobil uygulama prototipi", category: "UI/UX", width: 390, height: 844, build: () => {
    const home = makePage("Keşfet", solid(I));
    const detail = makePage("Detay", solid(I));
    const tabs = () => kit("Alt sekme çubuğu", 0, 764);
    home.elements = [
      txt(24, 56, 340, "Günaydın Elif", 30, N, { fontFamily: "Marcellus" }),
      ...kit("Arama çubuğu", 24, 112),
      ...kit("Kart", 35, 190).map((e) => ({ ...e, link: detail.id })),
      ...kit("Liste satırı", 24, 556),
      ...kit("Liste satırı", 24, 644),
      ...tabs(),
    ];
    detail.elements = [
      rect(0, 0, 390, 360, G), circle(95, 80, 200, GL), vec("Kız Kulesi", 110, 70, 270, N),
      vec("Boğaz dalgası", 0, 282, 390, I),
      txt(24, 392, 340, "Salacak sahili", 36, N, { fontFamily: "Marcellus" }),
      txt(24, 450, 340, "Kız Kulesi'ni karşıdan gören basamaklarda otur, çayını al ve güneşin tarihi yarımadanın arkasına inişini izle.", 16, N, { lineHeight: 1.6 }),
      ...kit("Ana düğme", 85, 600, "Yol tarifi al"),
      ...kit("Çizgili düğme", 85, 672, "Geri dön").map((e) => ({ ...e, link: home.id })),
      ...tabs(),
    ];
    return { version: 1, pages: [home, detail] };
  } },
  { id: "web-sayfasi", name: "Web açılış sayfası", category: "UI/UX", width: 1440, height: 1024, build: () =>
    one(solid(I), [
      ...kit("Üst menü", 0, 0).map((e) => (e.type === "rect" && e.width === 960 ? { ...e, width: 1440 } : { ...e, x: e.x > 400 ? e.x + 440 : e.x + 60 })),
      txt(100, 250, 620, "Şehri yürüyerek keşfet", 84, N, { fontFamily: "Marcellus", lineHeight: 1.15 }),
      txt(100, 500, 520, "Yerel rehberlerin hazırladığı rotalarla Üsküdar'ın saklı sokaklarını gez.", 22, N, { lineHeight: 1.6 }),
      ...kit("Ana düğme", 100, 630, "Rotaları gör"), ...kit("Çizgili düğme", 344, 630, "Nasıl çalışır?"),
      vec("Sivri kemer", 840, 160, 720, G),
      vec("Kız Kulesi", 920, 380, 500, N),
      rect(0, 880, 1440, 144, N), vec("Boğaz dalgası", 0, 862, 1440, N),
    ]) },
];

export const SIZE_PRESETS: { group: string; name: string; width: number; height: number }[] = [
  { group: "Sosyal medya", name: "Instagram gönderisi", width: 1080, height: 1080 },
  { group: "Sosyal medya", name: "Instagram hikâyesi", width: 1080, height: 1920 },
  { group: "Sosyal medya", name: "Video kapağı", width: 1280, height: 720 },
  { group: "Sunum ve baskı", name: "Sunum 16:9", width: 1920, height: 1080 },
  { group: "Sunum ve baskı", name: "Afiş A4", width: 1240, height: 1754 },
  { group: "Sunum ve baskı", name: "Kartvizit", width: 1050, height: 600 },
  { group: "Sunum ve baskı", name: "Logo", width: 800, height: 800 },
  { group: "UI/UX", name: "Telefon ekranı", width: 390, height: 844 },
  { group: "UI/UX", name: "Tablet ekranı", width: 834, height: 1194 },
  { group: "UI/UX", name: "Masaüstü web", width: 1440, height: 1024 },
];
