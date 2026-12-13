import * as mdi from "@mdi/js";
import { writeFileSync } from "node:fs";
import { CATS } from "./icon-list.mjs";
const out = [], missing = [];
for (const [cat, items] of Object.entries(CATS)) {
  const seen = new Set(), list = [];
  for (const [tr, name, kw] of items) {
    const key = "mdi" + name.replace(/\s+/g, "");
    const d = mdi[key];
    if (!d) { missing.push(`${cat}: ${name}`); continue; }
    if (seen.has(d)) continue; // aynı çizimi iki kez koyma
    seen.add(d); list.push([tr, d, kw]);
  }
  out.push({ cat, list });
}
const total = out.reduce((n, c) => n + c.list.length, 0);
const ts = `// Bu dosya scripts/build-icons.mjs ile üretilir. Simgeler Material Design Icons'tan (Apache-2.0, Pictogrammers).
export const ICON_CATEGORIES: { category: string; icons: [name: string, d: string, keywords: string][] }[] = ${JSON.stringify(out.map((c) => ({ category: c.cat, icons: c.list })))};\n`;
writeFileSync("src/lib/icon-data.ts", ts);
console.log("toplam", total, "eksik", missing.length);
console.log(missing.join("\n"));
