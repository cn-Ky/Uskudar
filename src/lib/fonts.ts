/** Yazı tipleri, kategorilere göre. Hepsi Türkçe karakterleri (ğ, ş, ı, İ) destekler. */
export const FONT_GROUPS: { group: string; fonts: string[] }[] = [
  { group: "Sade (sans-serif)", fonts: ["Manrope", "Inter", "Montserrat", "Poppins", "Raleway", "Nunito", "Rubik", "Josefin Sans", "Space Grotesk"] },
  { group: "Klasik (serif)", fonts: ["Marcellus", "Playfair Display", "Cormorant Garamond", "Lora", "Merriweather", "Libre Baskerville", "Cinzel", "Bitter", "Zilla Slab"] },
  { group: "Başlık ve afiş", fonts: ["DM Serif Display", "Abril Fatface", "Bebas Neue", "Oswald", "Anton", "Archivo Black", "Righteous"] },
  { group: "Yumuşak ve eğlenceli", fonts: ["Fredoka", "Comfortaa", "Amatic SC"] },
  { group: "El yazısı", fonts: ["Caveat", "Dancing Script", "Pacifico", "Lobster", "Great Vibes"] },
];
export const FONTS = FONT_GROUPS.flatMap((g) => g.fonts);
