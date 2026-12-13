import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-display text-3xl">Bu sayfa yok</h1>
      <p>Adres yanlış yazılmış ya da sayfa taşınmış olabilir.</p>
      <Link href="/panel" className="btn btn-navy">Tasarımlarıma git</Link>
    </main>
  );
}
