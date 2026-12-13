// Depolama katmanı: oturum açıksa Supabase, değilse tarayıcıdaki IndexedDB (misafir modu).
import { blobToDataUrl } from "./exporter";
import { uid } from "./factory";
import { supabase, supabaseReady } from "./supabase/client";
import type { Design, Version } from "./types";

export interface Asset { id: string; url: string; name: string }

export interface Repo {
  kind: "cloud" | "local";
  email?: string;
  list(): Promise<Design[]>;
  get(id: string): Promise<Design | null>;
  save(design: Design): Promise<void>;
  remove(id: string): Promise<void>;
  assets(): Promise<Asset[]>;
  upload(file: File): Promise<Asset>;
  removeAsset(asset: Asset): Promise<void>;
  versions(designId: string): Promise<Version[]>;
  addVersion(designId: string, version: Omit<Version, "id" | "createdAt">): Promise<void>;
}

/* ---------- IndexedDB ---------- */
type Store = "designs" | "assets" | "versions";
let dbPromise: Promise<IDBDatabase> | undefined;

function db() {
  dbPromise ??= new Promise((res, rej) => {
    const req = indexedDB.open("uskudar", 1);
    req.onupgradeneeded = () => {
      for (const s of ["designs", "assets", "versions"]) req.result.createObjectStore(s, { keyPath: "id" });
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
  return dbPromise;
}

async function idb<T>(store: Store, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest) {
  const conn = await db();
  return new Promise<T>((res, rej) => {
    const tx = conn.transaction(store, mode);
    const req = run(tx.objectStore(store));
    tx.oncomplete = () => res(req.result as T);
    tx.onerror = tx.onabort = () => rej(tx.error ?? new Error("Tarayıcı depolaması dolu olabilir."));
  });
}

/** Büyük fotoğrafları makul boyuta küçültür (SVG ve GIF olduğu gibi kalır). */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return file;
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  if (k === 1 && file.size < 1_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  return new Promise((res) => canvas.toBlob((b) => res(b ?? file), type, 0.9));
}

function check(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Yalnızca görsel dosyaları yüklenebilir.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Görsel 15 MB'den küçük olmalı.");
}

const byDate = <T extends { updatedAt?: string; createdAt: string }>(a: T, b: T) =>
  (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt);

export const localRepo: Repo = {
  kind: "local",
  list: async () => (await idb<Design[]>("designs", "readonly", (s) => s.getAll())).sort(byDate),
  get: async (id) => (await idb<Design | undefined>("designs", "readonly", (s) => s.get(id))) ?? null,
  save: async (d) => { await idb("designs", "readwrite", (s) => s.put(d)); },
  remove: async (id) => {
    await idb("designs", "readwrite", (s) => s.delete(id));
    for (const v of await localRepo.versions(id)) await idb("versions", "readwrite", (s) => s.delete(v.id));
  },
  assets: () => idb<Asset[]>("assets", "readonly", (s) => s.getAll()),
  upload: async (file) => {
    check(file);
    const asset = { id: uid(), name: file.name, url: await blobToDataUrl(await shrink(file)) };
    await idb("assets", "readwrite", (s) => s.put(asset));
    return asset;
  },
  removeAsset: async (a) => { await idb("assets", "readwrite", (s) => s.delete(a.id)); },
  versions: async (designId) =>
    (await idb<(Version & { designId: string })[]>("versions", "readonly", (s) => s.getAll()))
      .filter((v) => v.designId === designId).sort(byDate),
  addVersion: async (designId, v) => {
    await idb("versions", "readwrite", (s) => s.put({ ...v, designId, id: uid(), createdAt: new Date().toISOString() }));
  },
};

/* ---------- Supabase ---------- */
interface Row {
  id: string; name: string; width: number; height: number; doc: Design["doc"];
  is_public: boolean; share_token: string; created_at: string; updated_at: string;
}

export const fromRow = (r: Row): Design => ({
  id: r.id, name: r.name, width: r.width, height: r.height, doc: r.doc,
  isPublic: r.is_public, shareToken: r.share_token, createdAt: r.created_at, updatedAt: r.updated_at,
});

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

function cloudRepo(userId: string, email?: string): Repo {
  const sb = supabase();
  const bucket = sb.storage.from("assets");
  return {
    kind: "cloud",
    email,
    list: async () => {
      const { data, error } = await sb.from("designs").select("*").order("updated_at", { ascending: false });
      fail(error);
      return (data as Row[]).map(fromRow);
    },
    get: async (id) => {
      const { data, error } = await sb.from("designs").select("*").eq("id", id).maybeSingle();
      fail(error);
      return data ? fromRow(data as Row) : null;
    },
    save: async (d) => {
      const { error } = await sb.from("designs").upsert({
        id: d.id, owner_id: userId, name: d.name, width: d.width, height: d.height, doc: d.doc,
        is_public: d.isPublic, share_token: d.shareToken,
      });
      fail(error);
    },
    remove: async (id) => fail((await sb.from("designs").delete().eq("id", id)).error),
    assets: async () => {
      const { data, error } = await bucket.list(userId, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
      fail(error);
      return data!.filter((f) => f.id).map((f) => ({
        id: `${userId}/${f.name}`, name: f.name, url: bucket.getPublicUrl(`${userId}/${f.name}`).data.publicUrl,
      }));
    },
    upload: async (file) => {
      check(file);
      const blob = await shrink(file);
      const ext = blob.type.split("/")[1]?.replace("svg+xml", "svg") || "png";
      const path = `${userId}/${uid()}.${ext}`;
      fail((await bucket.upload(path, blob, { contentType: blob.type })).error);
      return { id: path, name: file.name, url: bucket.getPublicUrl(path).data.publicUrl };
    },
    removeAsset: async (a) => fail((await bucket.remove([a.id])).error),
    versions: async (designId) => {
      const { data, error } = await sb.from("design_versions").select("*").eq("design_id", designId)
        .order("created_at", { ascending: false }).limit(30);
      fail(error);
      return data!.map((v) => ({ id: v.id, label: v.label, doc: v.doc, width: v.width, height: v.height, createdAt: v.created_at }));
    },
    addVersion: async (designId, v) =>
      fail((await sb.from("design_versions").insert({ design_id: designId, label: v.label, doc: v.doc, width: v.width, height: v.height })).error),
  };
}

export async function getRepo(): Promise<Repo> {
  if (!supabaseReady) return localRepo;
  const { data } = await supabase().auth.getSession();
  const user = data.session?.user;
  return user ? cloudRepo(user.id, user.email) : localRepo;
}
