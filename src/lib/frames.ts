import { MOTIFS } from "./library";
import { SHAPE_CATEGORIES } from "./shape-data";

export interface Frame { key: string; name: string; d: string; viewBox: [number, number] }

const own: [string, string, string][] = [
  ["daire", "Daire", "M50 0a50 50 0 1 1 0 100A50 50 0 0 1 50 0z"],
  ["oval", "Oval", "M50 0a38 50 0 1 1 0 100A38 50 0 0 1 50 0z"],
  ["yuvarlak-kare", "Yuvarlak kare", "M24 0h52a24 24 0 0 1 24 24v52a24 24 0 0 1-24 24H24A24 24 0 0 1 0 76V24A24 24 0 0 1 24 0z"],
  ["kapsul", "Kapsül", "M50 0a32 32 0 0 1 32 32v36a32 32 0 0 1-64 0V32A32 32 0 0 1 50 0z"],
  ["kemer", "Kemer", "M0 100V50C0 22 22 0 50 0s50 22 50 50v50z"],
  ["sivri-kemer", "Sivri kemer", "M0 100V56C0 30 20 14 50 0c30 14 50 30 50 56v44z"],
  ["kose-kesik", "Köşesi kesik", "M0 0h70l30 30v70H30L0 70z"],
];
const fromShapes = ["Kalp", "Yıldız 5 köşe", "Altıgen rozet", "Damla", "Leke 1", "Leke 3", "Patlama 16", "Mühür", "Eşkenar dörtgen", "Üçgen", "Beşgen", "Yarım daire"];
const flat = SHAPE_CATEGORIES.flatMap((c) => c.shapes);

export const FRAMES: Frame[] = [
  ...own.map(([key, name, d]): Frame => ({ key, name, d, viewBox: [100, 100] })),
  ...fromShapes.flatMap((name) => {
    const s = flat.find((x) => x[0] === name);
    return s ? [{ key: name.toLocaleLowerCase("tr").replace(/\s+/g, "-"), name, d: s[1], viewBox: s[2] ?? [100, 100] } as Frame] : [];
  }),
  ...["Çiçek", "Yaprak", "Hilal", "Selçuklu yıldızı"].flatMap((name) => {
    const m = MOTIFS.find((x) => x.name === name);
    return m ? [{ key: name.toLocaleLowerCase("tr").replace(/\s+/g, "-"), name, d: m.d, viewBox: m.viewBox } as Frame] : [];
  }),
];
export const frameOf = (key?: string) => (key ? FRAMES.find((f) => f.key === key) : undefined);

/** Boş çerçevede görünen yer tutucu: bej zemin, dağ ve güneş */
export const PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#efe5cd"/><circle cx="290" cy="130" r="36" fill="#d9cfb6"/><path d="M0 330l110-150 80 100 60-70 150 120v70H0z" fill="#d9cfb6"/></svg>',
)}`;
