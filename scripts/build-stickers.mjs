// Çıkartmalar: Twemoji (CC-BY 4.0) SVG dosyalarını public/stickers içine kopyalar, liste src/lib/sticker-data.ts'e yazılır.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { STICKERS } from "./sticker-list.mjs";
const SRC = "node_modules/@twemoji/svg", DST = "public/stickers";
mkdirSync(DST, { recursive: true });
const hex = (s, strip) => [...s].map((c) => c.codePointAt(0).toString(16)).filter((h) => !(strip && h === "fe0f")).join("-");
const out = [], missing = [], seen = new Set();
for (const [category, line] of Object.entries(STICKERS)) {
  const items = [];
  for (const part of line.split("|")) {
    const sp = part.indexOf(" "), ch = part.slice(0, sp), name = part.slice(sp + 1);
    const id = [hex(ch, true), hex(ch, false)].find((h) => existsSync(`${SRC}/${h}.svg`));
    if (!id) { missing.push(part); continue; }
    if (seen.has(id)) continue;
    seen.add(id);
    copyFileSync(`${SRC}/${id}.svg`, `${DST}/${id}.svg`);
    items.push([name, id]);
  }
  out.push({ category, items });
}
writeFileSync("src/lib/sticker-data.ts", `// Bu dosya scripts/build-stickers.mjs ile üretilir. Çizimler Twemoji'den (CC-BY 4.0, Twitter/X ve katkıda bulunanlar).
export const STICKER_CATEGORIES: { category: string; items: [name: string, id: string][] }[] = ${JSON.stringify(out)};\n`);
console.log(seen.size, "çıkartma; eksik:", missing.join(" "));
