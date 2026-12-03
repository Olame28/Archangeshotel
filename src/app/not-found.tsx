import Link from "next/link";
import { Home, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <main id="contenu" className="flex min-h-[100svh] flex-1 flex-col items-center justify-center overflow-hidden bg-[var(--theme-secondary)] px-6 text-center">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[var(--gold)]/10 blur-[120px]" />
      <p className="display-serif text-[clamp(5rem,18vw,10rem)] font-light leading-none text-white/10">
        404
      </p>
      <span className="eyebrow eyebrow--center mt-2 text-[var(--gold-light)]">
        Page introuvable
      </span>
      <h1 className="display-serif mt-6 max-w-md text-3xl font-light text-white sm:text-4xl">
        Cette page s&apos;est envolée comme une mouette sur le lac
      </h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
        Le lien est peut-être incorrect ou la page a été déplacée. Retournez à
        l&apos;accueil pour continuer votre visite.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link href="/" className="btn btn-light">
          <Home className="h-4 w-4" /> Retour à l&apos;accueil
        </Link>
        <Link href="/reservation" className="btn btn-ghost !border-white/25 !text-white hover:!bg-white/10">
          Réserver <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
