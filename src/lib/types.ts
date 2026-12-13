export type Paint =
  | { type: "solid"; color: string }
  | { type: "linear"; angle: number; from: string; to: string };

export interface Shadow { x: number; y: number; blur: number; color: string; opacity: number }

export interface Filters {
  brightness: number; // 1 = değişiklik yok
  contrast: number;
  saturation: number;
  blur: number;
  grayscale: number; // 0..1
  sepia: number; // 0..1
}

export type ElementType = "rect" | "ellipse" | "polygon" | "star" | "path" | "line" | "text" | "image" | "draw";

export interface El {
  id: string;
  type: ElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  fill: Paint;
  stroke: string;
  strokeWidth: number;
  dash?: number;
  radius?: number;
  shadow?: Shadow | null;
  blend?: string;
  locked?: boolean;
  hidden?: boolean;
  groupId?: string;
  flipX?: boolean;
  flipY?: boolean;
  /** Prototip: tıklanınca gidilecek sayfa */
  link?: string;
  // polygon / star
  sides?: number;
  // path / draw
  d?: string;
  viewBox?: [number, number];
  // line
  arrowStart?: boolean;
  arrowEnd?: boolean;
  // text
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  italic?: boolean;
  underline?: boolean;
  uppercase?: boolean;
  align?: "left" | "center" | "right";
  lineHeight?: number;
  letterSpacing?: number;
  // image
  src?: string;
  fit?: "cover" | "contain";
  focusX?: number; // 0..1 kırpma odağı
  focusY?: number;
  zoom?: number;
  /** Fotoğrafın içine kırpıldığı şekil (bkz. frames.ts) */
  frame?: string;
  filters?: Filters;
}

export interface Page { id: string; name: string; background: Paint; elements: El[] }

export interface Doc { version: 1; pages: Page[] }

export interface Design {
  id: string;
  name: string;
  width: number;
  height: number;
  doc: Doc;
  isPublic: boolean;
  shareToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface Version { id: string; createdAt: string; label: string; doc: Doc; width: number; height: number }
