import type { El } from "./types";

export interface Box { x: number; y: number; width: number; height: number }

export const rad = (deg: number) => (deg * Math.PI) / 180;

export function rotatePoint(px: number, py: number, cx: number, cy: number, deg: number) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return { x: cx + (px - cx) * c - (py - cy) * s, y: cy + (px - cx) * s + (py - cy) * c };
}

/** Döndürülmüş öğenin eksen hizalı sınır kutusu */
export function bounds(el: Box & { rotation?: number }): Box {
  if (!el.rotation) return { x: el.x, y: el.y, width: el.width, height: el.height };
  const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
  const pts = [[el.x, el.y], [el.x + el.width, el.y], [el.x + el.width, el.y + el.height], [el.x, el.y + el.height]]
    .map(([x, y]) => rotatePoint(x, y, cx, cy, el.rotation!));
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
}

export function unionBounds(els: El[]): Box {
  const bs = els.map(bounds);
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  return {
    x, y,
    width: Math.max(...bs.map((b) => b.x + b.width)) - x,
    height: Math.max(...bs.map((b) => b.y + b.height)) - y,
  };
}

export const intersects = (a: Box, b: Box) =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

export interface Guide { axis: "x" | "y"; pos: number }

/** Taşınan kutuyu sayfa ve diğer öğelerin kenar/merkezlerine yapıştırır. */
export function snap(box: Box, others: Box[], page: Box, threshold: number) {
  const guides: Guide[] = [];
  const solve = (axis: "x" | "y") => {
    const size = axis === "x" ? "width" : "height";
    const targets = [page, ...others].flatMap((o) => [o[axis], o[axis] + o[size] / 2, o[axis] + o[size]]);
    let best: { delta: number; pos: number } | null = null;
    for (const own of [box[axis], box[axis] + box[size] / 2, box[axis] + box[size]])
      for (const t of targets) {
        const delta = t - own;
        if (Math.abs(delta) <= threshold && (!best || Math.abs(delta) < Math.abs(best.delta))) best = { delta, pos: t };
      }
    if (best) guides.push({ axis, pos: best.pos });
    return best?.delta ?? 0;
  };
  return { dx: solve("x"), dy: solve("y"), guides };
}

export type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

/** Döndürülmüş öğeyi, karşı köşe sabit kalacak şekilde yeniden boyutlandırır. */
export function resizeBox(el: Box & { rotation: number }, handle: Handle, px: number, py: number, keepRatio: boolean): Box {
  const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
  const p = rotatePoint(px, py, cx, cy, -el.rotation);
  let l = el.x, t = el.y, r = el.x + el.width, b = el.y + el.height;
  if (handle.includes("w")) l = Math.min(p.x, r - 4);
  if (handle.includes("e")) r = Math.max(p.x, l + 4);
  if (handle.includes("n")) t = Math.min(p.y, b - 4);
  if (handle.includes("s")) b = Math.max(p.y, t + 4);
  let w = r - l, h = b - t;
  if (keepRatio && handle.length === 2) {
    const k = Math.max(w / el.width, h / el.height);
    w = el.width * k; h = el.height * k;
    if (handle.includes("w")) l = r - w;
    if (handle.includes("n")) t = b - h;
  }
  const center = rotatePoint(l + w / 2, t + h / 2, cx, cy, el.rotation);
  return { x: center.x - w / 2, y: center.y - h / 2, width: w, height: h };
}

/** Serbest çizim noktalarından yumuşatılmış SVG yolu üretir. */
export function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]} ${pts[0][1]} l0.1 0` : "";
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    d += ` Q${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${f(last[0])} ${f(last[1])}`;
}
