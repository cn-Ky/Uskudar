import type { El } from "./types";

let ctx: CanvasRenderingContext2D | null | undefined;

function measurer(el: El) {
  if (ctx === undefined) ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  const size = el.fontSize ?? 48;
  if (ctx) ctx.font = `${el.italic ? "italic " : ""}${el.fontWeight ?? 400} ${size}px "${el.fontFamily}"`;
  return (s: string) => (ctx ? ctx.measureText(s).width : s.length * size * 0.55) + s.length * (el.letterSpacing ?? 0);
}

/** Metni kutu genişliğine göre satırlara böler (SVG kendiliğinden sarmaz). */
export function wrapText(el: El): string[] {
  const measure = measurer(el);
  const raw = el.uppercase ? (el.text ?? "").toLocaleUpperCase("tr-TR") : el.text ?? "";
  const lines: string[] = [];
  for (const para of raw.split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= el.width + 1) { line = next; continue; }
      if (line) lines.push(line);
      line = word;
      // tek başına sığmayan kelimeyi harflerden böl
      while (line.length > 1 && measure(line) > el.width + 1) {
        let i = line.length - 1;
        while (i > 1 && measure(line.slice(0, i)) > el.width) i--;
        lines.push(line.slice(0, i));
        line = line.slice(i);
      }
    }
    lines.push(line);
  }
  return lines;
}

export const textHeight = (el: El) => Math.ceil(wrapText(el).length * (el.fontSize ?? 48) * (el.lineHeight ?? 1.25));
