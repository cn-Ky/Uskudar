"use client";
// Tek çizici: editör, küçük resim, sunum, paylaşım ve dışa aktarma aynı bileşeni kullanır.
import { frameOf } from "@/lib/frames";
import { useSyncExternalStore } from "react";
import type { El, Page, Paint } from "@/lib/types";
import { wrapText } from "@/lib/textLayout";

const noSubscribe = () => () => {};
let fontTick = 0;
function subscribeFonts(cb: () => void) {
  const done = () => { fontTick++; cb(); };
  document.fonts.addEventListener("loadingdone", done);
  return () => document.fonts.removeEventListener("loadingdone", done);
}
/** Web fontu yüklenince satır kırılımlarını yeniden hesaplatır. */
export const useFontTick = () => useSyncExternalStore(subscribeFonts, () => fontTick, () => 0);

function gradient(id: string, paint: Extract<Paint, { type: "linear" }>) {
  const a = ((paint.angle - 90) * Math.PI) / 180;
  const x = Math.cos(a) / 2, y = Math.sin(a) / 2;
  return (
    <linearGradient id={id} x1={0.5 - x} y1={0.5 - y} x2={0.5 + x} y2={0.5 + y}>
      <stop offset="0" stopColor={paint.from} />
      <stop offset="1" stopColor={paint.to} />
    </linearGradient>
  );
}

function starPoints(w: number, h: number, n: number, inner: number) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2, k = i % 2 ? inner : 1;
    return `${w / 2 + (Math.cos(a) * w * k) / 2},${h / 2 + (Math.sin(a) * h * k) / 2}`;
  }).join(" ");
}

const polygonPoints = (w: number, h: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return `${w / 2 + (Math.cos(a) * w) / 2},${h / 2 + (Math.sin(a) * h) / 2}`;
  }).join(" ");

function Shape({ el, uid }: { el: El; uid: string }) {
  const w = el.width, h = el.height;
  const fill = el.fill.type === "solid" ? el.fill.color : `url(#${uid}-g)`;
  const common = {
    fill,
    stroke: el.strokeWidth ? el.stroke : "none",
    strokeWidth: el.strokeWidth,
    strokeDasharray: el.dash ? `${el.dash} ${el.dash}` : undefined,
  };
  switch (el.type) {
    case "rect":
      return <rect width={w} height={h} rx={Math.min(el.radius ?? 0, w / 2, h / 2)} {...common} />;
    case "ellipse":
      return <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} {...common} />;
    case "polygon":
      return <polygon points={polygonPoints(w, h, el.sides ?? 3)} strokeLinejoin="round" {...common} />;
    case "star":
      return <polygon points={starPoints(w, h, el.sides ?? 5, el.sides === 8 ? 0.62 : 0.42)} strokeLinejoin="round" {...common} />;
    case "path":
    case "draw": {
      const [vw, vh] = el.viewBox ?? [w, h];
      return (
        <svg width={w} height={h} viewBox={`0 0 ${vw} ${vh}`} preserveAspectRatio="none" overflow="visible">
          <path
            d={el.d} {...common}
            fill={el.type === "draw" ? "none" : fill}
            stroke={el.type === "draw" ? fill : common.stroke}
            strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
          />
        </svg>
      );
    }
    case "line": {
      const t = Math.max(el.strokeWidth, 1), head = t * 3 + 6;
      return (
        <g stroke={fill === `url(#${uid}-g)` ? (el.fill as { from: string }).from : fill} strokeWidth={t} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <rect width={w} height={h} fill="transparent" stroke="none" />
          <line x1={0} y1={h / 2} x2={w} y2={h / 2} strokeDasharray={common.strokeDasharray} />
          {el.arrowStart && <path d={`M${head} ${h / 2 - head / 2} L0 ${h / 2} L${head} ${h / 2 + head / 2}`} />}
          {el.arrowEnd && <path d={`M${w - head} ${h / 2 - head / 2} L${w} ${h / 2} L${w - head} ${h / 2 + head / 2}`} />}
        </g>
      );
    }
    case "text": {
      const size = el.fontSize ?? 48, lh = size * (el.lineHeight ?? 1.25);
      const anchor = el.align === "center" ? "middle" : el.align === "right" ? "end" : "start";
      const x = el.align === "center" ? w / 2 : el.align === "right" ? w : 0;
      return (
        <g>
          <rect width={w} height={h} fill="transparent" />
          <text
            fontFamily={`"${el.fontFamily}", sans-serif`} fontSize={size} fontWeight={el.fontWeight}
            fontStyle={el.italic ? "italic" : "normal"} textDecoration={el.underline ? "underline" : undefined}
            letterSpacing={el.letterSpacing || undefined} textAnchor={anchor} {...common}
            paintOrder="stroke" style={{ whiteSpace: "pre" }}
          >
            {wrapText(el).map((line, i) => (
              <tspan key={i} x={x} y={i * lh + lh / 2} dominantBaseline="central">{line || " "}</tspan>
            ))}
          </text>
        </g>
      );
    }
    case "image": {
      // SVG iç görünümü ile kırpma: odak noktası ve yakınlaştırma
      const zoom = el.zoom ?? 1;
      const iw = w * zoom, ih = h * zoom;
      const align = el.fit === "contain" ? "meet" : "slice";
      const fr = frameOf(el.frame);
      const sx = fr ? w / fr.viewBox[0] : 1, sy = fr ? h / fr.viewBox[1] : 1;
      return (
        <g clipPath={`url(#${uid}-c)`}>
          <clipPath id={`${uid}-c`}>
            {fr ? <path d={fr.d} transform={`scale(${sx} ${sy})`} /> : <rect width={w} height={h} rx={Math.min(el.radius ?? 0, w / 2, h / 2)} />}
          </clipPath>
          <svg width={w} height={h} overflow="hidden">
            <svg
              x={(w - iw) * (el.focusX ?? 0.5)} y={(h - ih) * (el.focusY ?? 0.5)} width={iw} height={ih}
              overflow="hidden"
            >
              <image href={el.src} width="100%" height="100%" preserveAspectRatio={`xMidYMid ${align}`} />
            </svg>
          </svg>
          {el.strokeWidth > 0 && (fr
            ? <path d={fr.d} transform={`scale(${sx} ${sy})`} fill="none" stroke={el.stroke} strokeWidth={(el.strokeWidth * 2) / ((sx + sy) / 2)} strokeLinejoin="round" />
            : <rect width={w} height={h} rx={el.radius ?? 0} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth * 2} />)}
        </g>
      );
    }
  }
}

export function ElementNode({ el, scope }: { el: El; scope: string }) {
  const uid = `${scope}-${el.id}`;
  const f = el.filters;
  const hasColor = f && (f.brightness !== 1 || f.contrast !== 1 || f.saturation !== 1 || f.grayscale || f.sepia);
  const hasFilter = !!el.shadow || !!hasColor || !!f?.blur;
  const cx = el.width / 2, cy = el.height / 2;
  const s = f?.sepia ?? 0;
  const lerp = (a: number, b: number) => a + (b - a) * s;
  return (
    <g
      data-el={el.id}
      transform={`translate(${el.x} ${el.y}) rotate(${el.rotation} ${cx} ${cy})`}
      opacity={el.opacity}
      style={el.blend ? { mixBlendMode: el.blend as React.CSSProperties["mixBlendMode"] } : undefined}
    >
      <defs>
        {el.fill.type === "linear" && gradient(`${uid}-g`, el.fill)}
        {hasFilter && (
          <filter id={`${uid}-f`} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
            {hasColor && (
              <>
                <feColorMatrix type="saturate" values={String(f.saturation * (1 - f.grayscale))} />
                <feColorMatrix type="matrix" values={[
                  lerp(1, 0.393), lerp(0, 0.769), lerp(0, 0.189), 0, 0,
                  lerp(0, 0.349), lerp(1, 0.686), lerp(0, 0.168), 0, 0,
                  lerp(0, 0.272), lerp(0, 0.534), lerp(1, 0.131), 0, 0,
                  0, 0, 0, 1, 0,
                ].join(" ")} />
                <feComponentTransfer>
                  {(["feFuncR", "feFuncG", "feFuncB"] as const).map((Fn) => (
                    <Fn key={Fn} type="linear" slope={f.brightness * f.contrast} intercept={0.5 - 0.5 * f.contrast} />
                  ))}
                </feComponentTransfer>
              </>
            )}
            {!!f?.blur && <feGaussianBlur stdDeviation={f.blur} />}
            {el.shadow && (
              <feDropShadow dx={el.shadow.x} dy={el.shadow.y} stdDeviation={el.shadow.blur / 2} floodColor={el.shadow.color} floodOpacity={el.shadow.opacity} />
            )}
          </filter>
        )}
      </defs>
      <g filter={hasFilter ? `url(#${uid}-f)` : undefined}>
        <g transform={el.flipX || el.flipY ? `translate(${el.flipX ? el.width : 0} ${el.flipY ? el.height : 0}) scale(${el.flipX ? -1 : 1} ${el.flipY ? -1 : 1})` : undefined}>
          <Shape el={el} uid={uid} />
        </g>
      </g>
    </g>
  );
}

export function PageContent({ page, width, height, scope }: { page: Page; width: number; height: number; scope: string }) {
  useFontTick();
  // Metin ölçümü yalnızca tarayıcıda yapılabilir; sunucu çıktısıyla uyuşmazlığı önler.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const bg = page.background;
  return (
    <>
      {bg.type === "linear" && <defs>{gradient(`${scope}-bg`, bg)}</defs>}
      <rect data-bg="" width={width} height={height} fill={bg.type === "solid" ? bg.color : `url(#${scope}-bg)`} />
      {mounted && page.elements.filter((e) => !e.hidden).map((el) => <ElementNode key={el.id} el={el} scope={scope} />)}
    </>
  );
}

export function PageThumb({ page, width, height, scope, className }: { page: Page; width: number; height: number; scope: string; className?: string }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} preserveAspectRatio="xMidYMid meet" aria-hidden>
      <svg width={width} height={height} overflow="hidden">
        <PageContent page={page} width={width} height={height} scope={scope} />
      </svg>
    </svg>
  );
}
