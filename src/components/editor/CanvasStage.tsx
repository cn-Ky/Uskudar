"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Trash2, ArrowUpToLine, ArrowDownToLine, Lock, ClipboardPaste, Group, Ungroup, Minus, Plus, Maximize } from "lucide-react";
import { PageContent, useFontTick } from "@/components/render/PageSvg";
import { makeEl, solid } from "@/lib/factory";
import { bounds, intersects, resizeBox, rotatePoint, smoothPath, snap, unionBounds, type Box, type Guide, type Handle } from "@/lib/geometry";
import { normalize, useEditor, useSelected } from "@/store/editor";
import type { El } from "@/lib/types";

type Drag =
  | { kind: "move"; sx: number; sy: number; start: El[]; moved: boolean }
  | { kind: "resize"; handle: Handle; start: El[]; box: Box & { rotation: number }; moved: boolean }
  | { kind: "rotate"; start: El; offset: number; moved: boolean }
  | { kind: "marquee"; sx: number; sy: number; base: string[] }
  | { kind: "draw"; points: [number, number][] }
  | { kind: "pan"; cx: number; cy: number; left: number; top: number };

const HANDLES: [Handle, number, number][] = [
  ["nw", 0, 0], ["n", 0.5, 0], ["ne", 1, 0], ["e", 1, 0.5], ["se", 1, 1], ["s", 0.5, 1], ["sw", 0, 1], ["w", 0, 0.5],
];

export default function CanvasStage({ onDropFiles }: { onDropFiles: (files: File[]) => void }) {
  const design = useEditor((s) => s.design)!;
  const pageIndex = useEditor((s) => s.pageIndex);
  const selection = useEditor((s) => s.selection);
  const tool = useEditor((s) => s.tool);
  const zoom = useEditor((s) => s.zoom);
  const brush = useEditor((s) => s.brush);
  const editingText = useEditor((s) => s.editingText);
  const selected = useSelected();
  const page = design.doc.pages[pageIndex];
  const fontTick = useFontTick();

  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [marquee, setMarquee] = useState<Box | null>(null);
  const [stroke, setStroke] = useState<[number, number][] | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [space, setSpace] = useState(false);
  const [pad, setPad] = useState(96);

  const fit = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const small = el.clientWidth < 640;
    setPad(small ? 20 : 96);
    const gap = small ? 40 : 128;
    const z = Math.min((el.clientWidth - gap) / design.width, (el.clientHeight - gap) / design.height, 2);
    useEditor.getState().set({ zoom: Math.max(0.05, z) });
  }, [design.width, design.height]);

  useEffect(() => { fit(); }, [fit, design.id]);

  // Menü dışında bir yere basılınca ya da Esc ile kapat
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest("[data-menu]")) setMenu(null);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", close); };
  }, [menu]);

  // Font yüklenince metin kutularının yüksekliğini güncelle (geri alma geçmişine yazmadan)
  useEffect(() => {
    const s = useEditor.getState();
    const p = s.design!.doc.pages[s.pageIndex];
    if (p.elements.some((e) => e.type === "text" && normalize(e).height !== e.height))
      s.setPage((pg) => ({ ...pg, elements: pg.elements.map(normalize) }));
  }, [fontTick, pageIndex]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target as HTMLElement).closest("input,textarea,select,button")) { e.preventDefault(); setSpace(true); }
    };
    const up = (e: KeyboardEvent) => e.code === "Space" && setSpace(false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  // Ctrl/⌘ + tekerlek ile yakınlaştırma
  useEffect(() => {
    const el = wrap.current!;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const s = useEditor.getState();
      s.set({ zoom: Math.min(6, Math.max(0.05, s.zoom * Math.exp(-e.deltaY * 0.0025))) });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const toPage = (e: { clientX: number; clientY: number }) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom };
  };

  /** Gruba tıklamak tüm grubu seçer. */
  const withGroup = (el: El) => (el.groupId ? page.elements.filter((e) => e.groupId === el.groupId).map((e) => e.id) : [el.id]);

  function down(e: React.PointerEvent) {
    setMenu(null);
    const s = useEditor.getState();
    if (s.editingText) s.set({ editingText: null });
    (document.activeElement as HTMLElement | null)?.blur?.();
    const capture = () => wrap.current!.setPointerCapture(e.pointerId);
    if (tool === "hand" || space || e.button === 1) {
      capture();
      drag.current = { kind: "pan", cx: e.clientX, cy: e.clientY, left: wrap.current!.scrollLeft, top: wrap.current!.scrollTop };
      return;
    }
    if (e.button !== 0) return;
    const p = toPage(e);
    const target = e.target as Element;
    if (tool === "draw") {
      capture();
      drag.current = { kind: "draw", points: [[p.x, p.y]] };
      setStroke([[p.x, p.y]]);
      return;
    }
    const handle = target.closest("[data-handle]")?.getAttribute("data-handle");
    if (handle) {
      capture();
      if (handle === "rotate") {
        const el = selected[0];
        const angle = (Math.atan2(p.y - (el.y + el.height / 2), p.x - (el.x + el.width / 2)) * 180) / Math.PI;
        drag.current = { kind: "rotate", start: el, offset: el.rotation - angle, moved: false };
      } else {
        const box = selected.length === 1 ? selected[0] : { ...unionBounds(selected), rotation: 0 };
        drag.current = { kind: "resize", handle: handle as Handle, start: selected, box, moved: false };
      }
      return;
    }
    const id = target.closest("[data-el]")?.getAttribute("data-el");
    const el = page.elements.find((x) => x.id === id);
    if (el && !el.locked) {
      capture();
      const ids = withGroup(el);
      let next = selection;
      if (e.shiftKey) next = selection.includes(el.id) ? selection.filter((x) => !ids.includes(x)) : [...selection, ...ids];
      else if (!selection.includes(el.id)) next = ids;
      s.select(next);
      let start = page.elements.filter((x) => next.includes(x.id) && !x.locked);
      // Alt ile sürükleme kopya bırakır
      if (e.altKey && start.length) {
        s.duplicate();
        const st = useEditor.getState();
        st.setPage((pg) => ({ ...pg, elements: pg.elements.map((x) => (st.selection.includes(x.id) ? { ...x, x: x.x - 24, y: x.y - 24 } : x)) }));
        const fresh = useEditor.getState();
        start = fresh.design!.doc.pages[fresh.pageIndex].elements.filter((x) => fresh.selection.includes(x.id));
      }
      drag.current = { kind: "move", sx: p.x, sy: p.y, start, moved: false };
      return;
    }
    capture();
    if (!e.shiftKey) s.select([]);
    drag.current = { kind: "marquee", sx: p.x, sy: p.y, base: e.shiftKey ? selection : [] };
  }

  function apply(changed: El[]) {
    const map = new Map(changed.map((c) => [c.id, c]));
    useEditor.getState().setPage((pg) => ({ ...pg, elements: pg.elements.map((x) => map.get(x.id) ?? x) }));
  }

  function move(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const s = useEditor.getState();
    if (d.kind === "pan") {
      wrap.current!.scrollLeft = d.left - (e.clientX - d.cx);
      wrap.current!.scrollTop = d.top - (e.clientY - d.cy);
      return;
    }
    const p = toPage(e);
    if (d.kind === "draw") {
      d.points.push([p.x, p.y]);
      setStroke([...d.points]);
    } else if (d.kind === "marquee") {
      const box = { x: Math.min(p.x, d.sx), y: Math.min(p.y, d.sy), width: Math.abs(p.x - d.sx), height: Math.abs(p.y - d.sy) };
      setMarquee(box);
      const hit = page.elements.filter((x) => !x.locked && !x.hidden && intersects(bounds(x), box));
      s.select([...new Set([...d.base, ...hit.flatMap(withGroup)])]);
    } else if (d.kind === "move") {
      let dx = p.x - d.sx, dy = p.y - d.sy;
      if (!d.moved && Math.hypot(dx, dy) * zoom < 3) return;
      if (!d.start.length) return;
      if (!d.moved) { s.checkpoint(); d.moved = true; }
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      const box = unionBounds(d.start);
      const others = page.elements.filter((x) => !x.hidden && !d.start.some((y) => y.id === x.id)).map(bounds);
      const snapped = e.ctrlKey || e.metaKey ? { dx: 0, dy: 0, guides: [] }
        : snap({ ...box, x: box.x + dx, y: box.y + dy }, others, { x: 0, y: 0, width: design.width, height: design.height }, 6 / zoom);
      setGuides(snapped.guides);
      apply(d.start.map((x) => ({ ...x, x: x.x + dx + snapped.dx, y: x.y + dy + snapped.dy })));
    } else if (d.kind === "rotate") {
      if (!d.moved) { s.checkpoint(); d.moved = true; }
      const el = d.start;
      let a = (Math.atan2(p.y - (el.y + el.height / 2), p.x - (el.x + el.width / 2)) * 180) / Math.PI + d.offset;
      a = e.shiftKey ? Math.round(a / 15) * 15 : Math.round(a);
      apply([{ ...el, rotation: ((a % 360) + 360) % 360 }]);
    } else if (d.kind === "resize") {
      if (!d.moved) { s.checkpoint(); d.moved = true; }
      const corner = d.handle.length === 2;
      if (d.start.length === 1) {
        const el = d.start[0];
        const keep = corner && (el.type === "image" || el.type === "text" || el.type === "path" || el.type === "draw" ? !e.shiftKey : e.shiftKey);
        const box = resizeBox(el, d.handle, p.x, p.y, keep);
        const k = box.width / el.width;
        const scaled = el.type === "text" && corner ? { fontSize: Math.max(4, el.fontSize! * k), letterSpacing: (el.letterSpacing ?? 0) * k } : {};
        apply([normalize({ ...el, ...box, ...scaled })]);
      } else {
        const b = d.box;
        const box = resizeBox(b, d.handle, p.x, p.y, true);
        const k = box.width / b.width;
        apply(d.start.map((x) => normalize({
          ...x, x: box.x + (x.x - b.x) * k, y: box.y + (x.y - b.y) * k, width: x.width * k, height: x.height * k,
          ...(x.fontSize && { fontSize: x.fontSize * k }), ...(x.radius && { radius: x.radius * k }), strokeWidth: x.strokeWidth * k,
        })));
      }
    }
  }

  function up() {
    const d = drag.current;
    drag.current = null;
    setGuides([]);
    setMarquee(null);
    if (d?.kind === "draw") {
      setStroke(null);
      const xs = d.points.map((p) => p[0]), ys = d.points.map((p) => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      const width = Math.max(1, Math.max(...xs) - x), height = Math.max(1, Math.max(...ys) - y);
      const s = useEditor.getState();
      s.add([makeEl("draw", {
        x, y, width, height, viewBox: [width, height], d: smoothPath(d.points.map(([a, b]) => [a - x, b - y])),
        fill: solid(brush.color), strokeWidth: brush.size, opacity: brush.opacity,
      })], { center: false });
      s.set({ tool: "draw" });
      s.select([]);
    }
  }

  const single = selected.length === 1 ? selected[0] : null;
  const frame = single ?? (selected.length ? { ...unionBounds(selected), rotation: 0 } : null);
  const locked = selected.some((e) => e.locked);
  const editing = page.elements.find((e) => e.id === editingText);
  const W = design.width * zoom, H = design.height * zoom;

  const menuAction = (fn: () => void) => () => { fn(); setMenu(null); };
  const st = useEditor.getState();

  return (
    <div className="relative min-h-0 min-w-0 flex-1">
      <div
        ref={wrap}
        data-testid="stage"
        className="scroll-ince absolute inset-0 overflow-auto bg-tas"
        style={{ cursor: tool === "hand" || space ? "grab" : tool === "draw" ? "crosshair" : "default", touchAction: "none" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={(e) => {
          // işaretçi yakalama olayın hedefini değiştirdiği için noktadaki öğeyi arıyoruz
          const id = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-el]")?.getAttribute("data-el");
          const el = page.elements.find((x) => x.id === id);
          if (el?.type === "text" && !el.locked) { st.select([el.id]); st.set({ editingText: el.id }); }
          else if (el?.groupId) st.select([el.id]);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          const id = (e.target as Element).closest("[data-el]")?.getAttribute("data-el");
          const el = page.elements.find((x) => x.id === id);
          if (el && !selection.includes(el.id)) st.select(withGroup(el));
          setMenu({ x: Math.min(e.clientX, window.innerWidth - 220), y: Math.min(e.clientY, window.innerHeight - 320) });
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); onDropFiles(Array.from(e.dataTransfer.files)); }}
      >
        <div className="flex min-h-full min-w-full items-center justify-center" style={{ width: W + pad * 2, height: H + pad * 2 }}>
          <div className="relative shrink-0" style={{ width: W, height: H }}>
            <svg ref={svg} width={W} height={H} overflow="visible" className="block select-none" style={{ filter: "drop-shadow(0 6px 24px rgba(19,35,63,.18))" }}>
              <svg width={W} height={H} viewBox={`0 0 ${design.width} ${design.height}`} overflow="hidden">
                <PageContent page={editing ? { ...page, elements: page.elements.filter((e) => e.id !== editingText) } : page} width={design.width} height={design.height} scope="stage" />
                {stroke && (
                  <path d={smoothPath(stroke)} fill="none" stroke={brush.color} strokeWidth={brush.size} opacity={brush.opacity} strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>

              {/* seçim katmanı: ekran koordinatlarında */}
              {guides.map((g, i) => (
                g.axis === "x"
                  ? <line key={i} x1={g.pos * zoom} x2={g.pos * zoom} y1={-20} y2={H + 20} stroke="#9b3d6e" strokeWidth={1} />
                  : <line key={i} y1={g.pos * zoom} y2={g.pos * zoom} x1={-20} x2={W + 20} stroke="#9b3d6e" strokeWidth={1} />
              ))}
              {!editing && selected.length > 1 && selected.map((e) => (
                <rect key={e.id} x={e.x * zoom} y={e.y * zoom} width={e.width * zoom} height={e.height * zoom} fill="none" stroke="#b07f1e" strokeWidth={1}
                  transform={`rotate(${e.rotation} ${(e.x + e.width / 2) * zoom} ${(e.y + e.height / 2) * zoom})`} pointerEvents="none" />
              ))}
              {!editing && frame && tool === "select" && (() => {
                const x = frame.x * zoom, y = frame.y * zoom, w = frame.width * zoom, h = frame.height * zoom;
                const handles = HANDLES.filter(([hd]) => hd.length === 2 || (single && single.type !== "line" ? single.type !== "text" || hd === "e" || hd === "w" : single?.type === "line" && (hd === "e" || hd === "w")))
                  .filter(([hd]) => !(single?.type === "line" && hd.length === 2));
                return (
                  <g transform={`rotate(${frame.rotation} ${x + w / 2} ${y + h / 2})`}>
                    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#b07f1e" strokeWidth={1.5} strokeDasharray={locked ? "5 4" : undefined} pointerEvents="none" />
                    {!locked && handles.map(([hd, fx, fy]) => {
                      const cur = rotatePoint(fx - 0.5, fy - 0.5, 0, 0, frame.rotation);
                      const a = ((Math.atan2(cur.y, cur.x) * 180) / Math.PI + 180) % 180;
                      const cursor = a < 22.5 || a >= 157.5 ? "ew-resize" : a < 67.5 ? "nwse-resize" : a < 112.5 ? "ns-resize" : "nesw-resize";
                      return (
                        <g key={hd} data-handle={hd} style={{ cursor }}>
                          <circle cx={x + w * fx} cy={y + h * fy} r={11} fill="transparent" />
                          <circle data-testid={`handle-${hd}`} cx={x + w * fx} cy={y + h * fy} r={5} fill="#fff" stroke="#13233f" strokeWidth={1.5} />
                        </g>
                      );
                    })}
                    {!locked && single && (
                      <g data-handle="rotate" style={{ cursor: "grab" }}>
                        <line x1={x + w / 2} x2={x + w / 2} y1={y} y2={y - 26} stroke="#b07f1e" />
                        <circle data-testid="handle-rotate" cx={x + w / 2} cy={y - 26} r={7} fill="#d4a23f" stroke="#13233f" strokeWidth={1.5} />
                      </g>
                    )}
                  </g>
                );
              })()}
              {marquee && (
                <rect x={marquee.x * zoom} y={marquee.y * zoom} width={marquee.width * zoom} height={marquee.height * zoom} fill="rgba(212,162,63,.18)" stroke="#b07f1e" />
              )}
            </svg>

            {editing && (
              <textarea
                autoFocus
                aria-label="Metni düzenle"
                value={editing.text}
                onFocus={(e) => e.target.select()}
                onPointerDown={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
                onChange={(e) => st.update([editing.id], { text: e.target.value, name: e.target.value.slice(0, 24) || "Metin" }, `text-${editing.id}`)}
                onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") st.set({ editingText: null }); }}
                className="absolute resize-none overflow-hidden border-0 bg-transparent p-0 outline-2 outline-altin"
                style={{
                  left: editing.x * zoom, top: editing.y * zoom, width: editing.width * zoom + 2, height: editing.height * zoom,
                  transform: `rotate(${editing.rotation}deg)`,
                  font: `${editing.italic ? "italic " : ""}${editing.fontWeight} ${editing.fontSize! * zoom}px/${editing.lineHeight} "${editing.fontFamily}"`,
                  letterSpacing: (editing.letterSpacing ?? 0) * zoom,
                  textAlign: editing.align,
                  textTransform: editing.uppercase ? "uppercase" : undefined,
                  color: editing.fill.type === "solid" ? editing.fill.color : editing.fill.from,
                }}
              />
            )}
          </div>
        </div>
      </div>

      <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg border border-tas bg-white p-1 text-xs font-bold shadow-md">
        <button aria-label="Uzaklaştır" className="rounded p-1.5 hover:bg-kum" onClick={() => st.set({ zoom: Math.max(0.05, zoom / 1.2) })}><Minus size={14} /></button>
        <button className="w-12 rounded py-1 hover:bg-kum" title="%100 boyut" onClick={() => st.set({ zoom: 1 })}>%{Math.round(zoom * 100)}</button>
        <button aria-label="Yakınlaştır" className="rounded p-1.5 hover:bg-kum" onClick={() => st.set({ zoom: Math.min(6, zoom * 1.2) })}><Plus size={14} /></button>
        <button aria-label="Ekrana sığdır" title="Ekrana sığdır" className="rounded p-1.5 hover:bg-kum" onClick={fit}><Maximize size={14} /></button>
      </div>

      {menu && (
        <div data-menu="" className="fixed z-50 w-52 rounded-lg border border-tas bg-white p-1 text-sm shadow-xl" style={{ left: menu.x, top: menu.y }} onPointerDown={(e) => e.stopPropagation()}>
          {([
            [Copy, "Çoğalt", "Ctrl D", st.duplicate, !selection.length],
            [ClipboardPaste, "Yapıştır", "Ctrl V", () => st.paste(), false],
            [ArrowUpToLine, "En öne getir", "Ctrl ]", () => st.reorder("front"), !selection.length],
            [ArrowDownToLine, "En arkaya gönder", "Ctrl [", () => st.reorder("back"), !selection.length],
            [Group, "Grupla", "Ctrl G", st.group, selection.length < 2],
            [Ungroup, "Grubu çöz", "Ctrl ⇧ G", st.ungroup, !selected.some((e) => e.groupId)],
            [Lock, "Kilitle", "", () => st.update(selection, { locked: true }), !selection.length],
            [Trash2, "Sil", "Del", st.remove, !selection.length],
          ] as const).map(([Icon, label, key, fn, off]) => (
            <button key={label} disabled={off} onClick={menuAction(fn)} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-kum">
              <Icon size={15} /> <span className="flex-1">{label}</span> <span className="text-xs text-altin-koyu">{key}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
