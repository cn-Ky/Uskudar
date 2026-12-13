import type { El } from "./types";

const px = (n: number) => `${Math.round(n * 100) / 100}px`;
const rgba = (hex: string, a: number) =>
  `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0).join(", ")}, ${a})`;

/** Seçili öğenin geliştiriciye verilecek CSS karşılığı */
export function toCss(el: El) {
  const paint = el.fill.type === "solid" ? el.fill.color : `linear-gradient(${el.fill.angle}deg, ${el.fill.from}, ${el.fill.to})`;
  const out = ["position: absolute;", `left: ${px(el.x)};`, `top: ${px(el.y)};`, `width: ${px(el.width)};`, `height: ${px(el.height)};`];
  if (el.type === "text") {
    out.push(`font-family: "${el.fontFamily}";`, `font-size: ${px(el.fontSize!)};`, `font-weight: ${el.fontWeight};`, `line-height: ${el.lineHeight};`, `text-align: ${el.align};`);
    if (el.letterSpacing) out.push(`letter-spacing: ${px(el.letterSpacing)};`);
    if (el.italic) out.push("font-style: italic;");
    if (el.fill.type === "solid") out.push(`color: ${paint};`);
    else out.push(`background: ${paint};`, "background-clip: text;", "color: transparent;");
  } else if (el.type !== "image") out.push(`background: ${paint};`);
  if (el.strokeWidth && el.type !== "line" && el.type !== "draw") out.push(`border: ${px(el.strokeWidth)} solid ${el.stroke};`);
  if (el.type === "ellipse") out.push("border-radius: 50%;");
  else if (el.radius) out.push(`border-radius: ${px(el.radius)};`);
  if (el.shadow) out.push(`box-shadow: ${px(el.shadow.x)} ${px(el.shadow.y)} ${px(el.shadow.blur)} ${rgba(el.shadow.color, el.shadow.opacity)};`);
  if (el.opacity < 1) out.push(`opacity: ${Math.round(el.opacity * 100) / 100};`);
  if (el.rotation) out.push(`transform: rotate(${Math.round(el.rotation)}deg);`);
  return out.join("\n");
}
