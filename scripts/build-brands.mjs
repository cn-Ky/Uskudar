// Marka logoları: simple-icons (CC0) paketinden seçilenleri src/lib/brand-data.ts dosyasına yazar.
import * as si from "simple-icons";
import { writeFileSync } from "node:fs";
const LIST = {
  "Sosyal medya": ["instagram","facebook","x","youtube","tiktok","whatsapp","telegram","threads","snapchat","pinterest","reddit","discord","twitch","tumblr","bluesky","mastodon","signal","wechat","line","viber","skype","quora","medium","substack","vimeo","kick","vk"],
  "Teknoloji ve araçlar": ["google","apple","android","googlechrome","firefox","safari","github","gitlab","figma","canva","notion","slack","zoom","dropbox","trello","asana","miro","adobephotoshop","adobeillustrator","wordpress","wix","shopify","openai","anthropic","googledrive","gmail","googlemaps","googlecalendar","googlemeet","googleplay","appstore","behance","dribbble","linux","windows11","visualstudiocode","react","nextdotjs","python","javascript","typescript","html5","css3","nodedotjs","docker","vercel","supabase","firebase"],
  "Eğlence ve alışveriş": ["spotify","netflix","applemusic","soundcloud","youtubemusic","primevideo","disneyplus","hbo","steam","playstation","xbox","nintendoswitch","epicgames","amazon","ebay","aliexpress","etsy","airbnb","uber","bookingdotcom","tripadvisor","tesla","patreon","kofi","buymeacoffee","paypal","visa","mastercard","stripe","applepay","googlepay","bitcoin","ethereum","hepsiemlak","trendyol","hepsiburada","getir","yemeksepeti"],
};
const out = [], missing = [];
for (const [category, slugs] of Object.entries(LIST)) {
  const icons = [];
  for (const s of slugs) {
    const k = "si" + s[0].toUpperCase() + s.slice(1);
    const i = si[k];
    if (!i) { missing.push(s); continue; }
    icons.push([i.title, i.path, "#" + i.hex]);
  }
  out.push({ category, icons });
}
writeFileSync("src/lib/brand-data.ts", `// Bu dosya scripts/build-brands.mjs ile üretilir. Logolar Simple Icons'tan (CC0). Logolar ilgili markaların tescilli markasıdır.
export const BRAND_CATEGORIES: { category: string; icons: [name: string, d: string, color: string][] }[] = ${JSON.stringify(out)};\n`);
console.log(out.reduce((n, c) => n + c.icons.length, 0), "logo; eksik:", missing.join(", "));
