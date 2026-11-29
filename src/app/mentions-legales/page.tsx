import Link from "next/link";

export default function MentionsLegalesPage() {
  return (
    <main className="min-h-screen bg-surface text-on-surface py-12 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto bg-surface-container-lowest rounded-3xl p-6 sm:p-10 shadow-sm border border-outline-variant/50 space-y-8">
        <div className="flex items-center justify-between border-b border-outline-variant/40 pb-5">
          <Link href="/" className="flex items-center gap-2.5 text-primary font-bold">
            <span className="material-symbols-outlined">shield_locked</span>
            <span className="font-title-lg text-title-lg">Kotis Épargne</span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-primary hover:underline">
            Retour à l&apos;accueil
          </Link>
        </div>

        <h1 className="font-headline-lg text-headline-lg">Mentions Légales</h1>

        <section className="space-y-2">
          <h2 className="font-title-lg text-title-lg text-primary">1. Éditeur de la plateforme</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            La plateforme Kotis Épargne est éditée par <strong>Kotis SAS</strong>, société de technologie financière immatriculée à Yaoundé, République du Cameroun (Quartier Bastos).
          </p>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Contact officiel : <a href="mailto:contact@kotis.cm" className="text-primary underline">contact@kotis.cm</a>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-title-lg text-title-lg text-primary">2. Agrément et Régulation CEMAC</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Les opérations de collecte d&apos;épargne et de séquestre notarié s&apos;appuient sur l&apos;agrément bancaire partenaire <strong>COBAC N°BK-YAO-019</strong> et bénéficient de la garantie des dépôts <strong>FOGADAC</strong> en zone CEMAC.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-title-lg text-title-lg text-primary">3. Hébergement &amp; Infrastructure</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            L&apos;infrastructure applicative et les bases de données chiffrées sont hébergées sur des serveurs conformes aux standards de sécurité bancaire via <strong>Vercel</strong> et <strong>Supabase</strong> (chiffrement AES-256 et TLS 1.3).
          </p>
        </section>

        <footer className="pt-6 border-t border-outline-variant/40 flex flex-wrap gap-4 text-xs text-on-surface-variant">
          <Link href="/cgu" className="hover:text-primary underline">Conditions Générales d&apos;Utilisation</Link>
          <Link href="/confidentialite" className="hover:text-primary underline">Politique de Confidentialité</Link>
        </footer>
      </div>
    </main>
  );
}
