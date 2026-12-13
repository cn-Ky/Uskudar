"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Mark } from "@/components/brand";
import { MOTIFS } from "@/lib/library";
import { supabase, supabaseReady } from "@/lib/supabase/client";

type Mode = "giris" | "kayit" | "unuttum" | "yeni";

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("giris");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("sifre") === "yeni") setMode("yeni");
    if (q.get("hata")) setMessage({ ok: false, text: "Oturum bağlantısı geçersiz ya da süresi dolmuş. Yeniden dene." });
  }, []);

  async function run(job: () => Promise<{ error: { message: string } | null }>, done: () => void) {
    setBusy(true);
    setMessage(null);
    const { error } = await job();
    setBusy(false);
    if (error) setMessage({ ok: false, text: error.message === "Invalid login credentials" ? "E-posta ya da şifre yanlış." : error.message });
    else done();
  }
  const redirect = () => `${location.origin}/auth/callback`;
  const info = (text: string) => () => setMessage({ ok: true, text });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const auth = supabase().auth;
    if (mode === "giris") run(() => auth.signInWithPassword({ email, password }), () => router.push("/panel"));
    else if (mode === "kayit")
      run(async () => {
        const res = await auth.signUp({ email, password, options: { emailRedirectTo: redirect() } });
        if (res.data.session) router.push("/panel");
        return res;
      }, info("E-postana doğrulama bağlantısı gönderdik. Bağlantıya tıklayınca hesabın açılır."));
    else if (mode === "unuttum")
      run(() => auth.resetPasswordForEmail(email, { redirectTo: `${redirect()}?sifre=1` }), info("Şifre yenileme bağlantısını e-postana gönderdik."));
    else run(() => auth.updateUser({ password }), () => router.push("/panel"));
  }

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
              <Link href="/panel" className="btn btn-navy w-full">Misafir olarak devam et</Link>
            </div>
          ) : (
            <>
              <form onSubmit={submit} className="space-y-3">
                {mode !== "yeni" && <label className="block text-sm font-bold">E-posta<input className="field mt-1 !py-2 font-normal" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>}
                {mode !== "unuttum" && <label className="block text-sm font-bold">Şifre<input className="field mt-1 !py-2 font-normal" type="password" required minLength={8} autoComplete={mode === "giris" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
                <button className="btn btn-navy w-full !py-2.5" disabled={busy}>{action}</button>
              </form>
              {message && <p role="alert" className={`mt-3 text-sm font-medium ${message.ok ? "text-bogaz" : "text-erguvan"}`}>{message.text}</p>}
              {mode !== "yeni" && (
                <div className="mt-4 space-y-3 text-sm">
                  <button className="btn btn-line w-full" disabled={busy} onClick={() => run(() => supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect() } }), () => {})}>Google ile devam et</button>
                  <button className="btn btn-line w-full" disabled={busy || !email} onClick={() => run(() => supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: redirect() } }), info("Giriş bağlantısı e-postana gönderildi."))}>E-postama giriş bağlantısı gönder</button>
                  <div className="flex justify-between font-bold">
                    <button onClick={() => { setMode(mode === "giris" ? "kayit" : "giris"); setMessage(null); }}>{mode === "giris" ? "Hesabın yok mu? Kaydol" : "Girişe dön"}</button>
                    {mode === "giris" && <button onClick={() => { setMode("unuttum"); setMessage(null); }}>Şifremi unuttum</button>}
                  </div>
                  <Link href="/panel" className="block text-center underline">Giriş yapmadan dene</Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
