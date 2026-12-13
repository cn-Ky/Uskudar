"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Mark } from "@/components/brand";
import { MOTIFS } from "@/lib/library";
import { supabase, supabaseReady } from "@/lib/supabase/client";

type Mode = "giris" | "kayit" | "unuttum" | "yeni";
type Result = { error: { message: string } | null };

/** Supabase'in İngilizce hata mesajlarını anlaşılır Türkçeye çevirir. */
function tr(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-posta ya da şifre yanlış.";
  if (m.includes("email not confirmed")) return "E-postanı henüz doğrulamadın. Gelen kutundaki bağlantıya tıkla.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Bu e-posta zaten kayıtlı. Giriş yapmayı dene.";
  if (m.includes("rate limit") || m.includes("too many")) return "Kısa sürede çok fazla e-posta istendi. Birkaç dakika bekleyip yeniden dene.";
  if (m.includes("provider is not enabled") || m.includes("unsupported provider")) return "Google ile giriş henüz etkinleştirilmemiş. E-posta ve şifreyle devam et.";
  if (m.includes("password should be") || m.includes("weak")) return "Şifre en az 8 karakter olmalı.";
  if (m.includes("same password")) return "Yeni şifre eskisinden farklı olmalı.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Sunucuya ulaşılamadı. İnternet bağlantını ve Supabase adresini kontrol et.";
  return message;
}

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("giris");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("hata")) setMessage({ ok: false, text: "Oturum bağlantısı geçersiz ya da süresi dolmuş. Yeniden dene." });
    if (q.get("sifre") === "yeni") setMode("yeni");
    else if (supabaseReady) supabase().auth.getSession().then(({ data }) => { if (data.session) router.replace("/"); });
  }, [router]);

  const fail = (text: string) => setMessage({ ok: false, text });
  const ok = (text: string) => setMessage({ ok: true, text });
  const redirect = () => `${location.origin}/auth/callback`;

  /** İşi çalıştırır; hata (ağ hatası dahil) her zaman ekranda görünür. */
  async function run(job: () => Promise<void>) {
    setBusy(true);
    setMessage(null);
    try { await job(); }
    catch (e) { fail(tr(e instanceof Error ? e.message : String(e))); }
    finally { setBusy(false); }
  }
  const check = ({ error }: Result) => { if (error) throw new Error(error.message); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const auth = supabase().auth;
    run(async () => {
      if (mode === "giris") {
        check(await auth.signInWithPassword({ email, password }));
        router.replace("/");
      } else if (mode === "kayit") {
        const res = await auth.signUp({ email, password, options: { emailRedirectTo: redirect() } });
        check(res);
        // Kayıtlı bir e-posta ile kayıt denenirse Supabase hata vermez, boş kimlik listesi döner
        if (res.data.user && res.data.user.identities?.length === 0) throw new Error("already registered");
        if (res.data.session) router.replace("/");
        else ok("E-postana doğrulama bağlantısı gönderdik. Bağlantıya tıklayınca hesabın açılır. Gelmediyse spam klasörüne bak.");
      } else if (mode === "unuttum") {
        check(await auth.resetPasswordForEmail(email, { redirectTo: `${redirect()}?sifre=1` }));
        ok("Şifre yenileme bağlantısını e-postana gönderdik.");
      } else {
        check(await auth.updateUser({ password }));
        router.replace("/");
      }
    });
  }

  const go = (m: Mode) => { setMode(m); setMessage(null); };
  const title = { giris: "Hesabına giriş yap", kayit: "Hesap oluştur", unuttum: "Şifreni yenile", yeni: "Yeni şifre belirle" }[mode];
  const action = { giris: "Giriş yap", kayit: "Hesap oluştur", unuttum: "Bağlantı gönder", yeni: "Şifreyi kaydet" }[mode];

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <div className="hidden items-end justify-center bg-gradient-to-b from-[#f7dd9a] to-[#d9902f] md:flex">
        <svg viewBox="0 0 100 130" className="w-3/5 max-w-sm fill-lacivert" aria-hidden><path d={MOTIFS[0].d} /></svg>
      </div>
      <div className="flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2 font-display text-2xl"><Mark size={36} /> Üsküdar</Link>
          <h1 className="mb-5 font-display text-3xl">{title}</h1>
          {!supabaseReady ? (
            <div className="space-y-4 text-sm leading-relaxed">
              <p>Supabase henüz bağlanmamış. Projedeki <code>.env.example</code> dosyasını <code>.env.local</code> adıyla kopyala, anahtarlarını yaz ve sunucuyu yeniden başlat.</p>
              <Link href="/" className="btn btn-navy w-full">Misafir olarak devam et</Link>
            </div>
          ) : (
            <>
              {mode !== "yeni" && mode !== "unuttum" && (
                <div role="tablist" className="mb-4 grid grid-cols-2 rounded-xl bg-kum p-1 text-sm font-bold">
                  {(["giris", "kayit"] as const).map((m) => (
                    <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => go(m)}
                      className={`rounded-lg py-2 ${mode === m ? "bg-white shadow-sm" : "text-[#6d6654]"}`}>{m === "giris" ? "Giriş yap" : "Kaydol"}</button>
                  ))}
                </div>
              )}
              <form onSubmit={submit} className="space-y-3">
                {mode !== "yeni" && <label className="block text-sm font-bold">E-posta<input className="field mt-1 !py-2 font-normal" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>}
                {mode !== "unuttum" && <label className="block text-sm font-bold">Şifre{mode !== "giris" && <span className="font-normal text-[#6d6654]"> (en az 8 karakter)</span>}<input className="field mt-1 !py-2 font-normal" type="password" required minLength={8} autoComplete={mode === "giris" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
                <button className="btn btn-navy w-full !py-2.5" disabled={busy}>{busy ? "Bekle…" : action}</button>
              </form>
              {message && <p role="alert" className={`mt-3 text-sm font-medium ${message.ok ? "text-bogaz" : "text-erguvan"}`}>{message.text}</p>}
              <div className="mt-4 space-y-3 text-sm">
                {(mode === "giris" || mode === "kayit") && (
                  <>
                    <button type="button" className="btn btn-line w-full" disabled={busy} onClick={() => run(async () => check(await supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect() } })))}>Google ile devam et</button>
                    <button type="button" className="btn btn-line w-full" disabled={busy || !email} onClick={() => run(async () => { check(await supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: redirect() } })); ok("Giriş bağlantısı e-postana gönderildi."); })}>E-postama giriş bağlantısı gönder</button>
                  </>
                )}
                <div className="flex justify-between font-bold">
                  {mode === "giris" && <button type="button" onClick={() => go("unuttum")}>Şifremi unuttum</button>}
                  {(mode === "unuttum" || mode === "yeni") && <button type="button" onClick={() => go("giris")}>Girişe dön</button>}
                </div>
                <Link href="/" className="block text-center underline">Giriş yapmadan dene</Link>
              </div>
            </>
          )}
          <p className="mt-10 text-center text-xs text-[#6d6654]">Developer <span className="font-bold text-lacivert">cnKy</span></p>
        </div>
      </div>
    </main>
  );
}
