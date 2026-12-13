import type { Design, Page } from "./types";

const dataUrlCache = new Map<string, Promise<string>>();

export function blobToDataUrl(blob: Blob) {
  return new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}

function toDataUrl(url: string) {
  if (url.startsWith("data:")) return Promise.resolve(url);
  let p = dataUrlCache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`Dosya indirilemedi (${r.status})`);
      return r.blob();
    }).then(blobToDataUrl);
    p.catch(() => dataUrlCache.delete(url));
    dataUrlCache.set(url, p);
  }
  return p;
}

/** Sayfada kullanılan fontların @font-face kurallarını dosyaları gömülü olarak döndürür. */
async function embeddedFonts(page: Page) {
  const used = new Set(page.elements.filter((e) => e.type === "text").map((e) => e.fontFamily));
  if (!used.size) return "";
  const chars = page.elements.map((e) => e.text ?? "").join("");
  const codes = [...new Set([...chars, ...chars.toLocaleUpperCase("tr-TR")].map((c) => c.codePointAt(0)!))];
  const covers = (range: string) =>
    !range || range.split(",").some((part) => {
      const [a, b] = part.trim().replace(/^U\+/i, "").split("-");
      const lo = parseInt(a.replace(/\?/g, "0"), 16), hi = parseInt(b ?? a.replace(/\?/g, "F"), 16);
      return codes.some((c) => c >= lo && c <= hi);
    });
  const jobs: Promise<string>[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const s = rule.style;
      const family = s.getPropertyValue("font-family").replace(/["']/g, "").trim();
      if (!used.has(family) || !covers(s.getPropertyValue("unicode-range"))) continue;
      const src = /url\(["']?([^"')]+\.woff2[^"')]*)["']?\)/.exec(s.getPropertyValue("src"))?.[1];
      if (!src) continue;
      const abs = new URL(src, sheet.href ?? location.href).href;
      jobs.push(toDataUrl(abs).then((data) =>
        `@font-face{font-family:"${family}";font-weight:${s.getPropertyValue("font-weight") || 400};font-style:${s.getPropertyValue("font-style") || "normal"};src:url(${data}) format("woff2");unicode-range:${s.getPropertyValue("unicode-range") || "U+0-10FFFF"}}`,
      ));
    }
  }
  return (await Promise.all(jobs)).join("\n");
}

/** Sayfayı kendi kendine yeten (font ve görseller gömülü) bir SVG metnine çevirir. */
export async function pageToSvg(design: Pick<Design, "width" | "height">, page: Page) {
  const [{ createElement }, { createRoot }, { flushSync }, { PageContent }] = await Promise.all([
    import("react"), import("react-dom/client"), import("react-dom"), import("@/components/render/PageSvg"),
  ]);
  await document.fonts.ready;
  const holder = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  holder.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  // Türkçe büyük harf kuralları (i → İ) dışa aktarımda da korunsun
  holder.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:lang", "tr");
  holder.setAttribute("width", String(design.width));
  holder.setAttribute("height", String(design.height));
  holder.setAttribute("viewBox", `0 0 ${design.width} ${design.height}`);
  const root = createRoot(holder);
  flushSync(() => root.render(createElement(PageContent, { page, width: design.width, height: design.height, scope: "x" })));
  const clone = holder.cloneNode(true) as SVGSVGElement;
  root.unmount();
  for (const img of Array.from(clone.querySelectorAll("image"))) {
    const href = img.getAttribute("href");
    if (href) img.setAttribute("href", await toDataUrl(href));
  }
  const css = await embeddedFonts(page);
  if (css) {
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = css;
    clone.prepend(style);
  }
  return new XMLSerializer().serializeToString(clone);
}

export async function pageToCanvas(design: Pick<Design, "width" | "height">, page: Page, scale = 1) {
  const svg = await pageToSvg(design, page);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // gömülü fontların çizime yetişmesi için kısa bekleme (Safari/Chromium)
    await new Promise((r) => setTimeout(r, 60));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(design.width * scale);
    canvas.height = Math.round(design.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Tarayıcı bu boyutta görsel oluşturamadı. Daha küçük bir ölçek seç.");
    // Dışa aktarımda arka plan hiçbir zaman saydam olmaz
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

const safeName = (s: string) => s.replace(/[^\p{L}\p{N} ._-]+/gu, "").trim() || "tasarim";

const canvasBlob = (c: HTMLCanvasElement, type: string) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Görsel oluşturulamadı."))), type, 0.93));

export type ExportFormat = "png" | "jpg" | "svg" | "pdf" | "json";

export async function exportDesign(design: Design, format: ExportFormat, opts: { pageIndex: number; scale: number }) {
  const name = safeName(design.name);
  const page = design.doc.pages[opts.pageIndex];
  if (format === "json") {
    // Görselleri gömerek taşınabilir dosya üret
    const doc = structuredClone(design.doc);
    for (const p of doc.pages) for (const e of p.elements) if (e.src) e.src = await toDataUrl(e.src);
    const data = { app: "uskudar", name: design.name, width: design.width, height: design.height, doc };
    return download(new Blob([JSON.stringify(data)], { type: "application/json" }), `${name}.uskudar.json`);
  }
  if (format === "svg")
    return download(new Blob([await pageToSvg(design, page)], { type: "image/svg+xml" }), `${name}.svg`);
  if (format === "pdf") {
    const { jsPDF } = await import("jspdf");
    const { width: w, height: h } = design;
    const orientation = w > h ? "landscape" : "portrait";
    const pdf = new jsPDF({ orientation, unit: "px", format: [w, h], hotfixes: ["px_scaling"] });
    for (const [i, p] of design.doc.pages.entries()) {
      if (i) pdf.addPage([w, h], orientation);
      const canvas = await pageToCanvas(design, p, Math.min(opts.scale, 2));
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.93), "JPEG", 0, 0, w, h);
    }
    return pdf.save(`${name}.pdf`);
  }
  const canvas = await pageToCanvas(design, page, opts.scale);
  const blob = await canvasBlob(canvas, format === "png" ? "image/png" : "image/jpeg");
  download(blob, `${name}.${format}`);
}
