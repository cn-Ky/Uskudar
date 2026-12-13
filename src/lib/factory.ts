import type { Design, Doc, El, ElementType, Page, Paint } from "./types";

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => ((Math.random() * 16) | 0).toString(16));

export const solid = (color: string): Paint => ({ type: "solid", color });
export const linear = (from: string, to: string, angle = 180): Paint => ({ type: "linear", from, to, angle });

export const NO_FILTERS = { brightness: 1, contrast: 1, saturation: 1, blur: 0, grayscale: 0, sepia: 0 };

const NAMES: Record<ElementType, string> = {
  rect: "Dikdörtgen", ellipse: "Elips", polygon: "Çokgen", star: "Yıldız",
  path: "Şekil", line: "Çizgi", text: "Metin", image: "Görsel", draw: "Çizim",
};

export function makeEl(type: ElementType, props: Partial<El> = {}): El {
  return {
    id: uid(), type, name: NAMES[type], x: 0, y: 0, width: 200, height: 200, rotation: 0, opacity: 1,
    fill: solid("#d4a23f"), stroke: "#13233f", strokeWidth: 0,
    ...(type === "text" && {
      text: "Metin", fontFamily: "Manrope", fontSize: 48, fontWeight: 500, align: "left" as const,
      lineHeight: 1.25, letterSpacing: 0, width: 400, height: 60, fill: solid("#13233f"),
    }),
    ...(type === "line" && { height: 20, strokeWidth: 4, fill: solid("#13233f") }),
    ...(type === "image" && { fit: "cover" as const, focusX: 0.5, focusY: 0.5, zoom: 1, filters: { ...NO_FILTERS } }),
    ...(type === "polygon" && { sides: 3 }),
    ...(type === "star" && { sides: 5 }),
    ...props,
  };
}

export const makePage = (name = "Sayfa 1", background: Paint = solid("#ffffff"), elements: El[] = []): Page => ({
  id: uid(), name, background, elements,
});

export function makeDesign(name: string, width: number, height: number, doc?: Doc): Design {
  const now = new Date().toISOString();
  return {
    id: uid(), name, width, height, doc: doc ?? { version: 1, pages: [makePage()] },
    isPublic: false, shareToken: uid(), createdAt: now, updatedAt: now,
  };
}

/** Sayfayı yeni kimliklerle kopyalar; grup ve öğe kimlikleri çakışmaz. */
export function cloneElements(elements: El[]): El[] {
  const groups = new Map<string, string>();
  return elements.map((el) => {
    let groupId = el.groupId;
    if (groupId) {
      if (!groups.has(groupId)) groups.set(groupId, uid());
      groupId = groups.get(groupId);
    }
    return { ...structuredClone(el), id: uid(), groupId };
  });
}

/** Belgenin tamamını yeni sayfa kimlikleriyle kopyalar, prototip bağlantılarını korur. */
export function cloneDoc(doc: Doc): Doc {
  const ids = new Map(doc.pages.map((p) => [p.id, uid()]));
  return {
    version: 1,
    pages: doc.pages.map((p) => ({
      ...p,
      id: ids.get(p.id)!,
      elements: cloneElements(p.elements).map((e) => (e.link ? { ...e, link: ids.get(e.link) } : e)),
    })),
  };
}

/** Dışarıdan gelen JSON'u doğrular. */
export function parseDesignFile(raw: string): { name: string; width: number; height: number; doc: Doc } {
  const data = JSON.parse(raw);
  const okSize = (n: unknown) => typeof n === "number" && n >= 16 && n <= 8000;
  if (!okSize(data.width) || !okSize(data.height) || !Array.isArray(data.doc?.pages) || !data.doc.pages.length)
    throw new Error("Bu dosya bir Üsküdar tasarımı değil.");
  for (const p of data.doc.pages)
    if (!p.id || !p.background || !Array.isArray(p.elements)) throw new Error("Tasarım dosyası bozuk görünüyor.");
  return { name: String(data.name ?? "İçe aktarılan tasarım"), width: data.width, height: data.height, doc: data.doc };
}
