import { cloneDoc, makeDesign } from "./factory";
import { getRepo } from "./repo";
import { TEMPLATES } from "./templates";
import type { Doc } from "./types";

/** Yeni tasarımı kaydeder ve editör adresini döndürür. */
export async function createDesign(name: string, width: number, height: number, doc?: Doc) {
  const design = makeDesign(name, width, height, doc);
  await (await getRepo()).save(design);
  return `/editor/${design.id}`;
}

export function createFromTemplate(id: string) {
  const t = TEMPLATES.find((x) => x.id === id)!;
  return createDesign(t.name, t.width, t.height, cloneDoc(t.build()));
}
