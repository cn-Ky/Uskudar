import { create } from "zustand";
import { cloneElements, makePage, uid } from "@/lib/factory";
import { unionBounds } from "@/lib/geometry";
import { textHeight } from "@/lib/textLayout";
import type { Design, Doc, El, Page } from "@/lib/types";

interface Snapshot { doc: Doc; width: number; height: number }
export type Tool = "select" | "hand" | "draw";
export interface Brush { color: string; size: number; opacity: number }

export const normalize = (el: El): El => (el.type === "text" ? { ...el, height: textHeight(el) } : el);

let lastKey = "", lastAt = 0;
let clipboard: El[] = [];

interface State {
  design: Design | null;
  pageIndex: number;
  selection: string[];
  tool: Tool;
  brush: Brush;
  zoom: number;
  editingText: string | null;
  past: Snapshot[];
  future: Snapshot[];
  load(design: Design): void;
  /** Geri alma noktası oluşturur. Aynı anahtarla art arda çağrılar tek adımda birleşir. */
  checkpoint(key?: string): void;
  setPage(fn: (p: Page) => Page): void;
  update(ids: string[], patch: Partial<El> | ((el: El) => Partial<El>), key?: string): void;
  add(els: El[], opts?: { center?: boolean }): void;
  remove(): void;
  duplicate(): void;
  copy(): void;
  paste(): boolean;
  reorder(to: "front" | "back" | "forward" | "backward"): void;
  moveLayer(id: string, targetId: string): void;
  group(): void;
  ungroup(): void;
  align(to: "left" | "hcenter" | "right" | "top" | "vcenter" | "bottom"): void;
  distribute(axis: "x" | "y"): void;
  select(ids: string[]): void;
  addPage(): void;
  appendPages(pages: Page[]): void;
  duplicatePage(i: number): void;
  removePage(i: number): void;
  movePage(i: number, dir: -1 | 1): void;
  goPage(i: number): void;
  patchDesign(patch: Partial<Pick<Design, "name" | "isPublic" | "shareToken">>): void;
  resize(width: number, height: number, scaleContent: boolean): void;
  restore(snap: Snapshot): void;
  undo(): void;
  redo(): void;
  set(patch: Partial<Pick<State, "tool" | "zoom" | "editingText" | "brush">>): void;
}

const snapshot = (d: Design): Snapshot => ({ doc: d.doc, width: d.width, height: d.height });
const touch = (d: Design, patch: Partial<Design>): Design => ({ ...d, ...patch, updatedAt: new Date().toISOString() });

export const useEditor = create<State>((set, get) => {
  const setDoc = (doc: Doc) => set((s) => ({ design: touch(s.design!, { doc }) }));
  const page = () => get().design!.doc.pages[get().pageIndex];
  const selected = () => page().elements.filter((e) => get().selection.includes(e.id));

  return {
    design: null, pageIndex: 0, selection: [], tool: "select",
    brush: { color: "#13233f", size: 8, opacity: 1 },
    zoom: 0.5, editingText: null, past: [], future: [],

    load: (design) => set({ design, pageIndex: 0, selection: [], past: [], future: [], tool: "select", editingText: null }),

    checkpoint: (key = "") => {
      const now = Date.now();
      const merge = key && key === lastKey && now - lastAt < 700;
      lastKey = key; lastAt = now;
      if (!merge) set((s) => ({ past: [...s.past.slice(-99), snapshot(s.design!)], future: [] }));
    },

    setPage: (fn) => {
      const { design, pageIndex } = get();
      setDoc({ ...design!.doc, pages: design!.doc.pages.map((p, i) => (i === pageIndex ? fn(p) : p)) });
    },

    update: (ids, patch, key) => {
      get().checkpoint(key);
      get().setPage((p) => ({
        ...p,
        elements: p.elements.map((e) => (ids.includes(e.id) ? normalize({ ...e, ...(typeof patch === "function" ? patch(e) : patch) }) : e)),
      }));
    },

    add: (els, opts = { center: true }) => {
      const d = get().design!;
      let next = els.map(normalize);
      if (opts.center) {
        const box = unionBounds(next);
        // sayfaya sığmayan bileşenleri orantılı küçült
        const k = Math.min(1, (d.width * 0.9) / box.width, (d.height * 0.9) / box.height);
        const ox = (d.width - box.width * k) / 2, oy = (d.height - box.height * k) / 2;
        next = next.map((e) => normalize({
          ...e, x: ox + (e.x - box.x) * k, y: oy + (e.y - box.y) * k, width: e.width * k, height: e.height * k,
          ...(e.fontSize && { fontSize: e.fontSize * k }), ...(e.radius && { radius: e.radius * k }),
        }));
      }
      get().checkpoint();
      get().setPage((p) => ({ ...p, elements: [...p.elements, ...next] }));
      set({ selection: next.map((e) => e.id), tool: "select" });
    },

    remove: () => {
      const ids = selected().filter((e) => !e.locked).map((e) => e.id);
      if (!ids.length) return;
      get().checkpoint();
      get().setPage((p) => ({ ...p, elements: p.elements.filter((e) => !ids.includes(e.id)) }));
      set({ selection: [] });
    },

    duplicate: () => {
      const els = selected();
      if (!els.length) return;
      get().add(cloneElements(els).map((e) => ({ ...e, x: e.x + 24, y: e.y + 24, locked: false })), { center: false });
    },

    copy: () => { clipboard = structuredClone(selected()); },
    paste: () => {
      if (!clipboard.length) return false;
      clipboard = clipboard.map((e) => ({ ...e, x: e.x + 24, y: e.y + 24 }));
      get().add(cloneElements(clipboard), { center: false });
      return true;
    },

    reorder: (to) => {
      const ids = get().selection;
      if (!ids.length) return;
      get().checkpoint();
      get().setPage((p) => {
        const els = [...p.elements];
        const picked = els.filter((e) => ids.includes(e.id)), rest = els.filter((e) => !ids.includes(e.id));
        if (to === "front") return { ...p, elements: [...rest, ...picked] };
        if (to === "back") return { ...p, elements: [...picked, ...rest] };
        const dir = to === "forward" ? 1 : -1;
        const order = dir === 1 ? [...els.keys()].reverse() : [...els.keys()];
        for (const i of order) {
          const j = i + dir;
          if (ids.includes(els[i].id) && els[j] && !ids.includes(els[j].id)) [els[i], els[j]] = [els[j], els[i]];
        }
        return { ...p, elements: els };
      });
    },

    moveLayer: (id, targetId) => {
      if (id === targetId) return;
      get().checkpoint();
      get().setPage((p) => {
        const els = [...p.elements];
        const from = els.findIndex((e) => e.id === id), to = els.findIndex((e) => e.id === targetId);
        if (from < 0 || to < 0) return p;
        els.splice(to, 0, ...els.splice(from, 1));
        return { ...p, elements: els };
      });
    },

    group: () => {
      const ids = get().selection;
      if (ids.length < 2) return;
      const groupId = uid();
      get().update(ids, { groupId });
    },
    ungroup: () => get().update(get().selection, { groupId: undefined }),

    align: (to) => {
      const els = selected().filter((e) => !e.locked);
      if (!els.length) return;
      const d = get().design!;
      // tek öğe veya tek grup sayfaya, birden çok öğe kendi aralarında hizalanır
      const units = unitsOf(els);
      const frame = units.length === 1 ? { x: 0, y: 0, width: d.width, height: d.height } : unionBounds(els);
      const delta = new Map<string, { dx: number; dy: number }>();
      for (const unit of units) {
        const b = unionBounds(unit);
        const dx = to === "left" ? frame.x - b.x : to === "right" ? frame.x + frame.width - (b.x + b.width)
          : to === "hcenter" ? frame.x + frame.width / 2 - (b.x + b.width / 2) : 0;
        const dy = to === "top" ? frame.y - b.y : to === "bottom" ? frame.y + frame.height - (b.y + b.height)
          : to === "vcenter" ? frame.y + frame.height / 2 - (b.y + b.height / 2) : 0;
        unit.forEach((e) => delta.set(e.id, { dx, dy }));
      }
      get().update([...delta.keys()], (e) => ({ x: e.x + delta.get(e.id)!.dx, y: e.y + delta.get(e.id)!.dy }));
    },

    distribute: (axis) => {
      const units = unitsOf(selected().filter((e) => !e.locked));
      if (units.length < 3) return;
      const size = axis === "x" ? "width" : "height";
      const items = units.map((u) => ({ u, b: unionBounds(u) })).sort((a, b) => a.b[axis] - b.b[axis]);
      const first = items[0].b, last = items[items.length - 1].b;
      const span = last[axis] + last[size] - first[axis];
      const gap = (span - items.reduce((n, i) => n + i.b[size], 0)) / (items.length - 1);
      let cursor = first[axis];
      const delta = new Map<string, number>();
      for (const { u, b } of items) {
        u.forEach((e) => delta.set(e.id, cursor - b[axis]));
        cursor += b[size] + gap;
      }
      get().update([...delta.keys()], (e) => ({ [axis]: e[axis] + delta.get(e.id)! }));
    },

    select: (ids) => set({ selection: ids, editingText: null }),

    addPage: () => {
      const { design, pageIndex } = get();
      get().checkpoint();
      const pages = [...design!.doc.pages];
      pages.splice(pageIndex + 1, 0, makePage(`Sayfa ${pages.length + 1}`, design!.doc.pages[pageIndex].background));
      setDoc({ version: 1, pages });
      set({ pageIndex: pageIndex + 1, selection: [] });
    },
    appendPages: (added) => {
      const pages = get().design!.doc.pages;
      get().checkpoint();
      setDoc({ version: 1, pages: [...pages, ...added] });
      set({ pageIndex: pages.length, selection: [] });
    },
    duplicatePage: (i) => {
      const { design } = get();
      get().checkpoint();
      const src = design!.doc.pages[i];
      const pages = [...design!.doc.pages];
      pages.splice(i + 1, 0, { ...src, id: uid(), name: `${src.name} kopyası`, elements: cloneElements(src.elements) });
      setDoc({ version: 1, pages });
      set({ pageIndex: i + 1, selection: [] });
    },
    removePage: (i) => {
      const { design, pageIndex } = get();
      if (design!.doc.pages.length === 1) return;
      get().checkpoint();
      const gone = design!.doc.pages[i].id;
      const pages = design!.doc.pages.filter((_, j) => j !== i)
        .map((p) => ({ ...p, elements: p.elements.map((e) => (e.link === gone ? { ...e, link: undefined } : e)) }));
      setDoc({ version: 1, pages });
      set({ pageIndex: Math.min(pageIndex > i ? pageIndex - 1 : pageIndex, pages.length - 1), selection: [] });
    },
    movePage: (i, dir) => {
      const { design } = get();
      const j = i + dir;
      if (j < 0 || j >= design!.doc.pages.length) return;
      get().checkpoint();
      const pages = [...design!.doc.pages];
      [pages[i], pages[j]] = [pages[j], pages[i]];
      setDoc({ version: 1, pages });
      set({ pageIndex: j, selection: [] });
    },
    goPage: (i) => set({ pageIndex: i, selection: [], editingText: null }),

    patchDesign: (patch) => set((s) => ({ design: touch(s.design!, patch) })),

    resize: (width, height, scaleContent) => {
      const d = get().design!;
      get().checkpoint();
      const k = Math.min(width / d.width, height / d.height);
      const ox = (width - d.width * k) / 2, oy = (height - d.height * k) / 2;
      const pages = !scaleContent ? d.doc.pages : d.doc.pages.map((p) => ({
        ...p,
        elements: p.elements.map((e) => {
          // sayfayı boydan boya kaplayan zeminler yeni ölçüye esner
          const full = e.x <= 0 && e.width >= d.width;
          return normalize({
            ...e, x: full ? 0 : e.x * k + ox, y: e.y * k + oy, width: full ? width : e.width * k, height: e.height * k,
            strokeWidth: e.strokeWidth * k, ...(e.fontSize && { fontSize: e.fontSize * k }),
            ...(e.radius && { radius: e.radius * k }), ...(e.letterSpacing && { letterSpacing: e.letterSpacing * k }),
          });
        }),
      }));
      set({ design: touch(d, { width, height, doc: { version: 1, pages } }) });
    },

    restore: (snap) => {
      get().checkpoint();
      set((s) => ({ design: touch(s.design!, snap), pageIndex: 0, selection: [] }));
    },

    undo: () => {
      const { past, design, future } = get();
      const prev = past[past.length - 1];
      if (!prev) return;
      lastKey = "";
      set({
        design: touch(design!, prev), past: past.slice(0, -1), future: [snapshot(design!), ...future],
        pageIndex: Math.min(get().pageIndex, prev.doc.pages.length - 1), selection: [], editingText: null,
      });
    },
    redo: () => {
      const { past, design, future } = get();
      const next = future[0];
      if (!next) return;
      lastKey = "";
      set({
        design: touch(design!, next), past: [...past, snapshot(design!)], future: future.slice(1),
        pageIndex: Math.min(get().pageIndex, next.doc.pages.length - 1), selection: [], editingText: null,
      });
    },

    set: (patch) => set(patch),
  };
});

/** Gruplu öğeleri tek birim sayar. */
export function unitsOf(els: El[]) {
  const map = new Map<string, El[]>();
  for (const e of els) {
    const k = e.groupId ?? e.id;
    map.set(k, [...(map.get(k) ?? []), e]);
  }
  return [...map.values()];
}

export const useSelected = () => {
  const design = useEditor((s) => s.design);
  const pageIndex = useEditor((s) => s.pageIndex);
  const selection = useEditor((s) => s.selection);
  return design?.doc.pages[pageIndex]?.elements.filter((e) => selection.includes(e.id)) ?? [];
};
