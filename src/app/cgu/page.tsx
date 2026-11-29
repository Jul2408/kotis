import Link from "next/link";

export default function CguPage() {
  return (
    <main className="min-h-screen bg-surface text-on-surface py-12 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto bg-surface-container-lowest rounded-3xl p-6 sm:p-10 shadow-sm border border-outline-variant/50 space-y-7">
        <div className="flex items-center justify-between border-b border-outline-variant/40 pb-5">
          <Link href="/" className="flex items-center gap-2.5 text-primary font-bold">
            <span className="material-symbols-outlined">shield_locked</span>
            <span className="font-title-lg text-title-lg">Kotis Épargne</span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-primary hover:underline">
            Retour à l&apos;accueil
          </Link>
        </div>

        <h1 className="font-headline-lg text-headline-lg">Conditions Générales d&apos;Utilisation (CGU)</h1>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">1. Objet</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Les présentes CGU régissent l&apos;utilisation des services d&apos;épargne par objectifs, tirelires verrouillées et salons d&apos;épargne collective sous séquestre fournis par Kotis Épargne.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">2. Accès &amp; Vérification KYC</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            L&apos;accès est réservé aux personnes majeures disposant d&apos;un numéro Mobile Money valide (MTN MoMo, Orange Money ou Wave) en zone CEMAC et soumises aux vérifications réglementaires KYC.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">3. Dépôts &amp; Retraits</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Les dépôts s&apos;effectuent par Push USSD *848# ou virement. Les tirelires en mode « Épargne Bloquée » restent indisponibles jusqu&apos;à l&apos;échéance fixée par l&apos;utilisateur.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">4. Séquestre FOGADAC &amp; Vote Collégial</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Dans les salons collectifs, tout déblocage requiert l&apos;approbation du quorum statutaire (75% par défaut) via signature OTP et validation du séquestre notarié.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">5. Responsabilités &amp; Résiliation</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            L&apos;utilisateur est responsable de la confidentialité de son code PIN. Il peut demander la clôture de son compte à tout moment après libération de ses fonds disponibles.
          </p>
        </section>

        <footer className="pt-6 border-t border-outline-variant/40 flex flex-wrap gap-4 text-xs text-on-surface-variant">
          <Link href="/mentions-legales" className="hover:text-primary underline">Mentions Légales</Link>
          <Link href="/confidentialite" className="hover:text-primary underline">Politique de Confidentialité</Link>
        </footer>
      </div>
    </main>
  );
}
