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

  { id: "alinti", name: "Alıntı gönderisi", category: "Sosyal medya", width: 1080, height: 1350, build: () =>
    one(solid(I), [
      vec("Çiçek", 760, -120, 560, GL, { opacity: 0.6 }), vec("Çiçek", -200, 1000, 560, GL, { opacity: 0.6 }),
      vec("Hilal", 460, 150, 160, G),
      txt(120, 420, 840, "“Deniz, şehrin en eski hikâyesidir.”", 78, N, { fontFamily: "Playfair Display", italic: true, align: "center", lineHeight: 1.3 }),
      rect(490, 880, 100, 4, E),
      txt(120, 930, 840, "Üsküdar'dan bir not", 32, E, { align: "center", ...caps, fontSize: 28 }),
    ]) },
  { id: "kahve-menu", name: "Kafe hikâyesi", category: "Sosyal medya", width: 1080, height: 1920, build: () =>
    one(solid("#3b2a20"), [
      vec("Çay bardağı", 360, 160, 360, "#f2a65a"),
      txt(90, 620, 900, "Bugünün\nmenüsü", 150, "#fdf0dc", { fontFamily: "Abril Fatface", align: "center", lineHeight: 1.05 }),
      ...[["Türk kahvesi", "₺80"], ["Demleme çay", "₺35"], ["Sahlep", "₺95"], ["Baklava dilimi", "₺140"]].flatMap(([n, f], i) => [
        txt(140, 1070 + i * 130, 560, n, 52, "#fdf0dc", { fontFamily: "Cormorant Garamond", fontWeight: 700 }),
        txt(740, 1070 + i * 130, 200, f, 52, "#f2a65a", { align: "right", fontWeight: 800 }),
        rect(140, 1140 + i * 130, 800, 2, "#7a5a45"),
      ]),
      txt(90, 1740, 900, "Salacak, Üsküdar", 34, "#f2a65a", { align: "center", ...caps, fontSize: 30 }),
    ]) },
  { id: "etkinlik-gonderi", name: "Etkinlik duyurusu", category: "Sosyal medya", width: 1080, height: 1350, build: () =>
    one(linear("#2d2a4a", "#6b5ca5", 160), [
      circle(640, -160, 700, "#b3a7e0", { opacity: 0.35 }),
      vec("Ay", 130, 130, 180, "#fbf6ea"),
      txt(90, 420, 900, "ATÖLYE", 40, "#e58fb3", { ...caps, fontSize: 40 }),
      txt(90, 490, 900, "Seramik\nGeceleri", 150, "#fbf6ea", { fontFamily: "Playfair Display", lineHeight: 1.05 }),
      rect(90, 860, 150, 6, "#e58fb3"),
      txt(90, 920, 900, "14 Kasım Cuma, 19.00", 50, "#fbf6ea", { fontWeight: 700 }),
      txt(90, 1000, 900, "Kuzguncuk Sanat Evi\nKatılım ücretsiz, kontenjan 20 kişi", 36, "#b3a7e0", { lineHeight: 1.5 }),
      rect(90, 1160, 420, 96, "#e58fb3", { radius: 48 }),
      txt(90, 1187, 420, "Yerini ayırt", 36, "#2d2a4a", { fontWeight: 800, align: "center" }),
    ]) },
  { id: "urun-tanitim", name: "Ürün tanıtımı", category: "Sosyal medya", width: 1080, height: 1080, build: () =>
    one(solid("#f2a65a"), [
      circle(190, 140, 700, "#fdf0dc"),
      vec("Çay bardağı", 360, 270, 360, "#3b2a20"),
      txt(70, 70, 500, "YENİ", 30, "#3b2a20", { ...caps, fontSize: 30 }),
      txt(70, 860, 940, "Demlik çay seti", 90, "#3b2a20", { fontFamily: "DM Serif Display" }),
      txt(70, 975, 700, "El yapımı porselen, 6 kişilik", 32, "#3b2a20"),
      circle(830, 820, 190, "#3b2a20"),
      txt(830, 880, 190, "₺1.290", 40, "#fdf0dc", { fontWeight: 800, align: "center" }),
    ]) },
  { id: "dogum-gunu", name: "Doğum günü davetiyesi", category: "Davetiye", width: 1080, height: 1350, build: () =>
    one(linear("#ffd27a", "#ff8f5c", 160), [
      circle(-120, -120, 460, "#fff0c4", { opacity: 0.7 }), circle(780, 1000, 520, "#fff0c4", { opacity: 0.7 }),
      vec("Yıldız", 120, 140, 130, "#9b3d6e"), vec("Yıldız", 830, 220, 90, "#1f6f78"), vec("Yıldız", 880, 900, 120, "#9b3d6e"),
      txt(90, 330, 900, "Doğum günüme", 70, N, { fontFamily: "Pacifico", align: "center" }),
      txt(90, 450, 900, "BEKLİYORUM", 130, N, { fontFamily: "Anton", align: "center", lineHeight: 1 }),
      txt(90, 700, 900, "Cumartesi, 8 Mart\nSaat 15.00", 54, N, { fontWeight: 800, align: "center", lineHeight: 1.4 }),
      txt(90, 940, 900, "Moda Sahili\nPasta ve oyunlar seni bekliyor!", 38, N, { align: "center", lineHeight: 1.5 }),
    ]) },
  { id: "sertifika", name: "Katılım sertifikası", category: "Belge", width: 1754, height: 1240, build: () =>
    one(solid(I), [
      rect(50, 50, 1654, 1140, I, { strokeWidth: 6, stroke: G }), rect(80, 80, 1594, 1080, I, { strokeWidth: 2, stroke: N }),
      vec("Selçuklu yıldızı", 817, 150, 120, G),
      txt(150, 300, 1454, "SERTİFİKA", 120, N, { fontFamily: "Cinzel", fontWeight: 700, align: "center", letterSpacing: 10 }),
      txt(150, 460, 1454, "Bu belge", 38, "#6d6654", { align: "center" }),
      txt(150, 540, 1454, "Elif Yılmaz", 130, E, { fontFamily: "Great Vibes", align: "center" }),
      txt(250, 720, 1254, "Üsküdar Tasarım Atölyesi'nde düzenlenen 12 saatlik\nsunum tasarımı eğitimini başarıyla tamamladığı için verilmiştir.", 38, N, { align: "center", lineHeight: 1.6 }),
      rect(250, 1000, 400, 2, N), rect(1104, 1000, 400, 2, N),
      txt(250, 1020, 400, "Eğitmen", 28, N, { align: "center" }), txt(1104, 1020, 400, "Tarih", 28, N, { align: "center" }),
    ]) },
  { id: "ozgecmis", name: "Özgeçmiş", category: "Belge", width: 1240, height: 1754, build: () =>
    one(solid("#ffffff"), [
      rect(0, 0, 420, 1754, N),
      circle(110, 90, 200, G),
      txt(40, 340, 340, "Zeynep\nAydın", 64, I, { fontFamily: "Marcellus", lineHeight: 1.1 }),
      txt(40, 500, 340, "Grafik tasarımcı", 28, GL),
      txt(40, 640, 340, "İLETİŞİM", 22, G, { ...caps, fontSize: 22 }),
      txt(40, 690, 340, "zeynep@ornek.com\n0555 000 00 00\nÜsküdar, İstanbul", 24, I, { lineHeight: 1.7 }),
      txt(40, 960, 340, "YETENEKLER", 22, G, { ...caps, fontSize: 22 }),
      txt(40, 1010, 340, "Marka kimliği\nSunum tasarımı\nUI/UX\nİllüstrasyon", 24, I, { lineHeight: 1.8 }),
      txt(490, 100, 700, "Hakkımda", 52, N, { fontFamily: "Marcellus" }),
      txt(490, 180, 700, "Altı yıldır markalar için kimlik, afiş ve arayüz tasarlıyorum. Sade ve okunaklı işleri severim.", 26, "#3a3a3d", { lineHeight: 1.6 }),
      txt(490, 400, 700, "Deneyim", 52, N, { fontFamily: "Marcellus" }),
      ...[["Kıdemli tasarımcı, Atölye Chrysopolis", "2022 - bugün"], ["Tasarımcı, Boğaz Ajans", "2019 - 2022"]].flatMap(([a, b], i) => [
        txt(490, 490 + i * 190, 700, a, 30, N, { fontWeight: 800 }), txt(490, 535 + i * 190, 700, b, 24, E, { fontWeight: 700 }),
        txt(490, 580 + i * 190, 700, "Kampanya, sunum ve dijital ürün tasarımları yürüttüm.", 24, "#3a3a3d", { lineHeight: 1.5 }),
      ]),
    ]) },
  { id: "menu", name: "Restoran menüsü", category: "Baskı", width: 1240, height: 1754, build: () =>
    one(solid("#262b1c"), [
      vec("Yaprak", 60, 60, 160, "#a7b26b"), vec("Yaprak", 1020, 1530, 160, "#a7b26b", { rotation: 180 }),
      txt(100, 150, 1040, "Zeytin Sofrası", 120, "#f6f4e6", { fontFamily: "Abril Fatface", align: "center" }),
      txt(100, 300, 1040, "Üsküdar, 1998'den beri", 30, "#c9a14a", { align: "center", ...caps, fontSize: 28 }),
      ...[["Başlangıçlar", [["Humus", "90"], ["Zeytinyağlı enginar", "120"], ["Çiğ köfte", "100"]]], ["Ana yemekler", [["Karışık ızgara", "340"], ["Fırın levrek", "380"], ["Kuzu tandır", "420"]]]].flatMap(([h, items], g) => [
        txt(100 + g * 540, 480, 500, h as string, 50, "#a7b26b", { fontFamily: "Playfair Display", italic: true }),
        ...(items as string[][]).flatMap(([n, f], i) => [
          txt(100 + g * 540, 590 + i * 110, 380, n, 34, "#f6f4e6", { fontWeight: 700 }),
          txt(480 + g * 540, 590 + i * 110, 120, f, 34, "#c9a14a", { align: "right", fontWeight: 800 }),
        ]),
      ]),
      vec("Boğaz dalgası", 100, 1000, 1040, "#3b4122"),
      txt(100, 1620, 1040, "Rezervasyon: 0216 000 00 00", 32, "#f6f4e6", { align: "center" }),
    ]) },
  { id: "afis-festival", name: "Festival afişi", category: "Afiş", width: 1240, height: 1754, build: () =>
    one(linear("#ff8f5c", "#d1495b", 170), [
      circle(190, 330, 860, "#ffd27a"), vec("Güneş ışınları", 80, 220, 1080, "#fff0c4", { opacity: 0.6 }),
      vec("Vapur", 220, 760, 800, "#10212b"),
      rect(0, 1240, 1240, 514, "#10212b"), vec("Boğaz dalgası", 0, 1200, 1240, "#10212b"),
      txt(60, 70, 1120, "ÜSKÜDAR", 70, "#10212b", { ...caps, fontSize: 70, align: "center", fontWeight: 800 }),
      txt(60, 1290, 1120, "DENİZ FESTİVALİ", 150, "#ffd27a", { fontFamily: "Anton", align: "center", lineHeight: 1 }),
      txt(60, 1470, 1120, "5 - 7 Eylül, Salacak Meydanı", 50, "#fbf6ea", { align: "center", fontWeight: 700 }),
      txt(60, 1570, 1120, "Konserler, atölyeler ve tekne turları. Giriş ücretsiz.", 34, "#a7c9d9", { align: "center" }),
    ]) },
  { id: "youtube-kapak", name: "YouTube kapak resmi", category: "Video", width: 2560, height: 1440, build: () =>
    one(solid("#1c2b52"), [
      circle(1500, -200, 1500, "#ffd27a"), vec("Kubbe ve minare", 1450, 380, 980, "#070d1c"),
      txt(140, 330, 1300, "SİLÜET\nAVCILARI", 260, "#f3f1ea", { fontFamily: "Anton", lineHeight: 1 }),
      rect(140, 880, 700, 120, "#ff8f5c", { radius: 20 }),
      txt(140, 910, 700, "Yeni bölüm: Moda", 56, "#070d1c", { fontWeight: 800, align: "center" }),
    ]) },
  { id: "linkedin-banner", name: "LinkedIn banner", category: "Banner", width: 1584, height: 396, build: () =>
    one(solid(N), [
      vec("Selçuklu yıldızı", 1180, -90, 420, "#1c3157"), vec("Selçuklu yıldızı", 1320, 120, 300, G, { opacity: 0.6 }),
      txt(90, 100, 1000, "Zeynep Aydın", 80, I, { fontFamily: "Marcellus" }),
      txt(90, 220, 1000, "Grafik ve arayüz tasarımcısı, Üsküdar", 34, GL),
    ]) },
  { id: "x-baslik", name: "X (Twitter) başlık görseli", category: "Banner", width: 1500, height: 500, build: () =>
    one(linear("#0c3b46", "#1f6f78", 120), [
      vec("Boğaz dalgası", 0, 380, 1500, "#e3f1ef", { opacity: 0.25 }), vec("Boğaz dalgası", 0, 430, 1500, "#e3f1ef", { opacity: 0.45 }),
      vec("Martı", 1080, 110, 150, "#e3f1ef"), vec("Martı", 1260, 70, 90, "#e3f1ef"),
      txt(90, 150, 900, "Boğaz'dan notlar", 96, "#e3f1ef", { fontFamily: "Playfair Display", italic: true }),
      txt(90, 290, 900, "Her sabah bir fotoğraf, bir cümle.", 36, "#7fb7b4"),
    ]) },
  { id: "pinterest", name: "Pinterest pini", category: "Sosyal medya", width: 1000, height: 1500, build: () =>
    one(solid("#f3f0fb"), [
      rect(60, 60, 880, 760, "#b3a7e0", { radius: 40 }), vec("Çiçek", 200, 160, 600, "#6b5ca5"), vec("Çiçek", 360, 320, 280, "#f3f0fb"),
      txt(60, 900, 880, "10 fikirle\nbalkon bahçesi", 100, "#2d2a4a", { fontFamily: "DM Serif Display", lineHeight: 1.1 }),
      txt(60, 1180, 880, "Küçük alanlar için kolay ve ucuz öneriler.", 40, "#4b4a63", { lineHeight: 1.5 }),
      rect(60, 1310, 420, 96, "#6b5ca5", { radius: 48 }), txt(60, 1337, 420, "Hemen oku", 36, "#ffffff", { fontWeight: 800, align: "center" }),
    ]) },
  { id: "dashboard", name: "Yönetim paneli", category: "UI/UX", width: 1440, height: 1024, build: () =>
    one(solid("#f4f1e8"), [
      ...kit("Yan menü", 0, 0).map((e) => (e.type === "rect" && e.height === 520 ? { ...e, height: 1024 } : e)),
      txt(300, 60, 600, "Genel bakış", 48, N, { fontFamily: "Marcellus" }),
      ...kit("İstatistik kartı", 300, 160), ...kit("İstatistik kartı", 550, 160), ...kit("İstatistik kartı", 800, 160), ...kit("İstatistik kartı", 1050, 160),
      rect(300, 340, 600, 400, "#ffffff", { radius: 16 }), txt(330, 366, 400, "Haftalık ziyaret", 20, N, { fontWeight: 800 }),
      ...[120, 180, 140, 230, 200, 290, 250].map((h, i) => rect(340 + i * 80, 700 - h, 48, h, i === 5 ? G : "#d9cfb6", { radius: 8 })),
      rect(930, 340, 420, 400, "#ffffff", { radius: 16 }), txt(960, 366, 360, "Son etkinlik", 20, N, { fontWeight: 800 }),
      ...kit("Liste satırı", 960, 420), ...kit("Liste satırı", 960, 510), ...kit("Liste satırı", 960, 600),
    ]) },
  { id: "giris-ekrani", name: "Mobil giriş ekranı", category: "UI/UX", width: 390, height: 844, build: () =>
    one(solid(N), [
      vec("Sivri kemer", 125, 90, 140, G), vec("Kız Kulesi", 160, 130, 70, N),
      txt(24, 270, 342, "Üsküdar'a hoş geldin", 34, I, { fontFamily: "Marcellus", align: "center" }),
      ...kit("Metin alanı", 35, 360), ...kit("Metin alanı", 35, 470),
      ...kit("Ana düğme", 85, 610, "Giriş yap").map((e) => (e.type === "rect" ? { ...e, fill: solid(G) } : { ...e, fill: solid(N) })),
      txt(24, 700, 342, "Hesabın yok mu? Kaydol", 16, GL, { align: "center", fontWeight: 700 }),
    ]) },
  { id: "hizli-sunum", name: "Pazarlama sunumu", category: "Sunum", width: 1920, height: 1080, build: () => ({ version: 1, pages: [
    makePage("Kapak", linear("#2d2a4a", "#6b5ca5", 135), [
      vec("Çiçek", 1250, 130, 760, "#b3a7e0", { opacity: 0.5 }),
      txt(140, 300, 1100, "2027 pazarlama planı", 140, "#fbf6ea", { fontFamily: "Playfair Display", lineHeight: 1.1 }),
      txt(140, 700, 1000, "Çeyrek bazında hedefler ve bütçe", 44, "#e58fb3"),
    ]),
    makePage("Rakamlar", solid("#f3f0fb"), [
      txt(140, 100, 1400, "Büyüme hedeflerimiz", 80, "#2d2a4a", { fontFamily: "Playfair Display" }),
      ...[["%40", "Yeni müşteri"], ["%25", "Tekrar satın alma"], ["3 kat", "Sosyal medya erişimi"]].flatMap(([n, l], i) => [
        rect(140 + i * 580, 340, 520, 460, "#ffffff", { radius: 28 }),
        txt(140 + i * 580, 450, 520, n, 140, "#6b5ca5", { fontFamily: "Anton", align: "center", lineHeight: 1 }),
        txt(140 + i * 580, 660, 520, l, 40, "#2d2a4a", { align: "center", fontWeight: 700 }),
      ]),
    ]),
    makePage("Teşekkürler", solid("#2d2a4a"), [
      txt(160, 420, 1600, "Teşekkürler", 160, "#fbf6ea", { fontFamily: "Great Vibes", align: "center" }),
      txt(160, 680, 1600, "Sorular için: pazarlama@ornek.com", 40, "#b3a7e0", { align: "center" }),
    ]),
  ] }) },
];

export const SIZE_PRESETS: { group: string; name: string; width: number; height: number }[] = [
  { group: "Sosyal medya", name: "Instagram gönderisi", width: 1080, height: 1080 },
  { group: "Sosyal medya", name: "Instagram hikâyesi", width: 1080, height: 1920 },
  { group: "Sosyal medya", name: "Video kapağı", width: 1280, height: 720 },
  { group: "Sunum ve baskı", name: "Sunum 16:9", width: 1920, height: 1080 },
  { group: "Sunum ve baskı", name: "Afiş A4", width: 1240, height: 1754 },
  { group: "Sunum ve baskı", name: "Kartvizit", width: 1050, height: 600 },
  { group: "Sunum ve baskı", name: "Logo", width: 800, height: 800 },
  { group: "Sosyal medya", name: "Instagram dikey (4:5)", width: 1080, height: 1350 },
  { group: "Sosyal medya", name: "Pinterest pini", width: 1000, height: 1500 },
  { group: "Sosyal medya", name: "LinkedIn gönderisi", width: 1200, height: 627 },
  { group: "Sosyal medya", name: "Facebook gönderisi", width: 1200, height: 630 },
  { group: "Banner ve kapak", name: "YouTube kapak resmi", width: 2560, height: 1440 },
  { group: "Banner ve kapak", name: "LinkedIn banner", width: 1584, height: 396 },
  { group: "Banner ve kapak", name: "X (Twitter) başlık", width: 1500, height: 500 },
  { group: "Banner ve kapak", name: "Facebook kapak", width: 820, height: 312 },
  { group: "Sunum ve baskı", name: "A4 yatay", width: 1754, height: 1240 },
  { group: "Sunum ve baskı", name: "Davetiye 5×7", width: 1050, height: 1500 },
  { group: "Sunum ve baskı", name: "Kitap kapağı", width: 1600, height: 2560 },
  { group: "Sunum ve baskı", name: "Sticker", width: 600, height: 600 },
  { group: "UI/UX", name: "Telefon ekranı", width: 390, height: 844 },
  { group: "UI/UX", name: "Android ekranı", width: 360, height: 800 },
  { group: "UI/UX", name: "Dizüstü web", width: 1280, height: 800 },
  { group: "UI/UX", name: "Panel (1080p)", width: 1920, height: 1080 },
  { group: "UI/UX", name: "Tablet ekranı", width: 834, height: 1194 },
  { group: "UI/UX", name: "Masaüstü web", width: 1440, height: 1024 },
];
