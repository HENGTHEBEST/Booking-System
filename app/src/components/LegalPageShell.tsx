import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SectionBackground, type BackgroundPattern } from "@/components/ui/PageBackground";

export function LegalPageShell({
  eyebrow,
  title,
  updated,
  pattern,
  children,
}: {
  eyebrow: string;
  title: string;
  updated?: string;
  pattern: BackgroundPattern;
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <SectionBackground pattern={pattern} tint className="pt-28 text-stone-700 sm:pt-36">
        <main className="mx-auto max-w-3xl px-6 pb-24 sm:px-10">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.2em] text-stone-400 transition-colors hover:text-stone-700"
          >
            ← Back to Bookora
          </Link>

          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-stone-400">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl text-stone-900 sm:text-5xl">{title}</h1>
          {updated && <p className="mt-4 text-sm text-stone-400">Last updated {updated}</p>}

          <div className="prose-legal mt-12 flex flex-col gap-10">{children}</div>
        </main>
      </SectionBackground>
      <Footer />
    </>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-serif text-xl text-stone-900">{title}</h2>
      <div className="flex flex-col gap-3 text-sm leading-relaxed text-stone-600">{children}</div>
    </section>
  );
}
