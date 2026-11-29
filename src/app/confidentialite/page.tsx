import Link from "next/link";

export default function ConfidentialitePage() {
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

        <h1 className="font-headline-lg text-headline-lg">Politique de Confidentialité</h1>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">1. Données collectées</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Kotis collecte uniquement les données nécessaires à l&apos;ouverture et la sécurisation de votre épargne : identité, numéro de téléphone Mobile Money, ville, justificatifs KYC et historique de transactions.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">2. Finalités &amp; Notifications</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Vos données servent à exécuter vos dépôts/retraits, calculer vos intérêts, envoyer des rappels intelligents d&apos;échéance et respecter les obligations légales LBC-FT en zone CEMAC.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">3. Conservation &amp; Sécurité</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Les données sont chiffrées au repos et en transit. Les journaux financiers sont conservés pendant la durée légale réglementaire de 10 ans.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-title-md text-title-md text-primary">4. Vos droits &amp; Contact DPO</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Vous disposez d&apos;un droit d&apos;accès, de rectification et d&apos;opposition. Pour exercer vos droits :{" "}
            <a href="mailto:dpo@kotis.cm" className="text-primary underline">dpo@kotis.cm</a>.
          </p>
        </section>

        <footer className="pt-6 border-t border-outline-variant/40 flex flex-wrap gap-4 text-xs text-on-surface-variant">
          <Link href="/mentions-legales" className="hover:text-primary underline">Mentions Légales</Link>
          <Link href="/cgu" className="hover:text-primary underline">Conditions Générales d&apos;Utilisation</Link>
        </footer>
      </div>
    </main>
  );
}
