"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

const SEQUENTIAL_CASES = [
  "0123",
  "1234",
  "2345",
  "3456",
  "4567",
  "5678",
  "6789",
  "9876",
  "8765",
  "7654",
  "6543",
  "5432",
  "4321",
  "3210",
  "123456",
  "654321",
];

const containerVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1] as const,
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function InscriptionPage() {
  const router = useRouter();
  const supabase = createClient();
  const [fullname, setFullname] = useState("");
  const [countryCode, setCountryCode] = useState("+237");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [securityPin, setSecurityPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [showReferral, setShowReferral] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [canResendEmail, setCanResendEmail] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const handleResendConfirmation = async () => {
    if (!email.trim().includes("@")) return;
    if (!isSupabaseClientConfigured()) {
      setFeedback({ type: "error", message: "Supabase n'est pas encore configuré." });
      return;
    }
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: `${origin}/auth/callback?next=/tableau-de-bord` },
      });
      if (error) throw error;
      setFeedback({
        type: "success",
        message: `Email de confirmation renvoyé à ${email.trim()}.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Impossible de renvoyer l'email pour le moment.",
      });
    }
  };

  const validLen = securityPin.length === 4 || securityPin.length === 6;
  const isSequential = SEQUENTIAL_CASES.some((seq) =>
    securityPin.includes(seq)
  );
  const validSeq = securityPin.length >= 4 && !isSequential;
  const isRepeated = /^(\d)\1+$/.test(securityPin) && securityPin.length >= 4;
  const validRep = securityPin.length >= 4 && !isRepeated;

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!termsAccepted) {
      setFeedback({
        type: "error",
        message:
          "Veuillez accepter les Conditions Générales et le protocole de séquestre FOGADAC.",
      });
      return;
    }

    if (!validLen || !validSeq || !validRep) {
      setFeedback({
        type: "error",
        message: "Le code PIN doit comporter 4 ou 6 chiffres non séquentiels.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (!isSupabaseClientConfigured()) {
        setFeedback({
          type: "success",
          message: "Compte créé (mode démo). Redirection vers votre espace Kotis...",
        });
        setTimeout(() => router.push("/tableau-de-bord"), 1200);
        return;
      }

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const hasEmail = email.trim().includes("@");
      const metaData = {
        full_name: fullname.trim() || "Membre Kotis",
        city: "Yaoundé",
        phone: countryCode + phone.replace(/\s/g, ""),
        referral_code: referralCode.trim() || undefined,
      };

      const { error } = hasEmail
        ? await supabase.auth.signUp({
            email: email.trim(),
            password: securityPin,
            options: {
              emailRedirectTo: `${origin}/auth/callback?next=/tableau-de-bord`,
              data: metaData,
            },
          })
        : await supabase.auth.signUp({
            phone: countryCode + phone.replace(/\s/g, ""),
            password: securityPin,
            options: {
              data: metaData,
            },
          });
      if (error) {
        throw error;
      }

      if (hasEmail) setCanResendEmail(true);
      setFeedback({
        type: "success",
        message: hasEmail
          ? `Compte créé ! Un email de confirmation a été envoyé à ${email.trim()}.`
          : `Compte créé ! Redirection vers votre espace Kotis...`,
      });
      if (!hasEmail) {
        setTimeout(() => router.push("/tableau-de-bord"), 1500);
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Erreur lors de l'inscription.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-surface p-margin-mobile md:p-margin">
      <div className="flex flex-col w-full">
        <div className="w-full max-w-7xl mx-auto my-auto py-space-md md:py-space-xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.985, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden shadow-xl bg-surface-container-lowest"
          >
            {/* COLONNE GAUCHE: Formulaire d'inscription & Onboarding (7 cols desktop) */}
            <motion.section
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="lg:col-span-7 p-gutter-mobile sm:p-gutter md:p-space-xl lg:p-space-2xl flex flex-col justify-between bg-surface-container-lowest"
            >
              {/* Header & Breadcrumb Top Navigation */}
              <div>
                <motion.div
                  variants={itemVariants}
                  className="flex items-center justify-between mb-space-lg"
                >
                  {/* Brand Badge */}
                  <Link href="/" className="flex items-center gap-space-sm group">
                    <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-on-primary shadow-sm group-hover:bg-primary transition-colors">
                      <span
                        className="material-symbols-outlined text-headline-sm"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        account_balance_wallet
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm text-primary tracking-tight font-extrabold leading-tight">
                        Kotis
                      </span>
                      <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider -mt-1">
                        Épargne &amp; Tontine
                      </span>
                    </div>
                  </Link>

                  {/* Retour Accueil Link */}
                  <Link
                    className="inline-flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors py-space-xs px-space-sm rounded-lg hover:bg-surface-container-low"
                    href="/"
                  >
                    <span className="material-symbols-outlined text-body-md">
                      arrow_back
                    </span>
                    <span>Retour à l&apos;accueil</span>
                  </Link>
                </motion.div>

                {/* Step Progression Bar */}
                <motion.div variants={itemVariants} className="mb-space-lg">
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-md text-label-md text-primary font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                      Étape 1 sur 3
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                      Identité &amp; Numéro Mobile Money
                    </span>
                  </div>
                  <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden flex">
                    <div className="bg-primary-container h-full w-1/3 rounded-full transition-all duration-500"></div>
                    <div className="bg-surface-container-high h-full w-2/3"></div>
                  </div>
                </motion.div>

                {/* Title & Subtitle Hook */}
                <motion.header variants={itemVariants} className="mb-space-xl">
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mb-space-xs">
                    Créer votre compte Kotis Épargne
                  </h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
                    Donnez enfin une place digne à votre argent en moins de 2
                    minutes.{" "}
                    <span className="font-semibold text-primary">
                      0 FCFA de frais d&apos;ouverture
                    </span>{" "}
                    et activation instantanée via Mobile Money.
                  </p>
                </motion.header>

                {/* Form Fields Container */}
                <motion.form
                  variants={itemVariants}
                  className="space-y-space-md"
                  id="kotis-registration-form"
                  onSubmit={handleRegistration}
                >
                  {/* Nom complet */}
                  <div>
                    <label
                      className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1.5"
                      htmlFor="fullname"
                    >
                      Nom complet (tel que sur votre CNI ou Passeport)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                        <span className="material-symbols-outlined text-body-lg">
                          person
                        </span>
                      </div>
                      <input
                        className="w-full pl-11 pr-4 py-3 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm transition-all"
                        id="fullname"
                        name="fullname"
                        placeholder="ex: Laurent Nguema"
                        required
                        type="text"
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Numéro de téléphone principal + Sélecteur CEMAC */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider"
                        htmlFor="phone-number"
                      >
                        Numéro de téléphone principal (MTN / Orange Money)
                      </label>
                      <div className="flex items-center gap-1.5 text-label-sm font-label-sm text-primary">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary-container"></span>
                        <span>Compte de prélèvement</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      {/* Dropdown pays CEMAC */}
                      <div className="sm:col-span-5 relative">
                        <select
                          className="w-full py-3 pl-3 pr-8 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md appearance-none focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm cursor-pointer"
                          id="country-code"
                          name="country-code"
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                        >
                          <option value="+237">🇨🇲 Cameroun (+237)</option>
                          <option value="+241">🇬🇦 Gabon (+241)</option>
                          <option value="+242">🇨🇬 Congo (+242)</option>
                          <option value="+235">🇹🇩 Tchad (+235)</option>
                          <option value="+236">🇨🇫 RCA (+236)</option>
                          <option value="+240">🇬🇶 Guinée Éq. (+240)</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-outline">
                          <span className="material-symbols-outlined text-body-md">
                            expand_more
                          </span>
                        </div>
                      </div>

                      {/* Input Phone */}
                      <div className="sm:col-span-7 relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                          <span className="material-symbols-outlined text-body-lg">
                            phone_android
                          </span>
                        </div>
                        <input
                          className="w-full pl-11 pr-24 py-3 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm tracking-wide"
                          id="phone-number"
                          name="phone-number"
                          pattern="[0-9\s]{8,14}"
                          placeholder="699 00 00 00"
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                        {/* Badges MoMo / OM in input */}
                        <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center gap-1 pointer-events-none">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 leading-none">
                            MoMo
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-900 leading-none">
                            OM
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5 flex items-center gap-1">
                      <span className="material-symbols-outlined text-label-md text-primary">
                        verified_user
                      </span>
                      Sert pour vos retraits rapides et la validation sécurisée
                      par SMS OTP.
                    </p>
                  </div>

                  {/* Email optionnel */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider"
                        htmlFor="email"
                      >
                        Adresse email
                      </label>
                      <span className="font-label-sm text-label-sm text-outline">
                        Optionnel (reçus notariés &amp; relevés)
                      </span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                        <span className="material-symbols-outlined text-body-lg">
                          email
                        </span>
                      </div>
                      <input
                        className="w-full pl-11 pr-4 py-3 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm"
                        id="email"
                        name="email"
                        placeholder="laurent.nguema@domaine.com"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Code PIN de sécurité */}
                  <div>
                    <label
                      className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1.5"
                      htmlFor="security-pin"
                    >
                      Définir votre Code PIN de sécurité (4 ou 6 chiffres)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                        <span className="material-symbols-outlined text-body-lg">
                          lock
                        </span>
                      </div>
                      <input
                        className="w-full pl-11 pr-12 py-3 bg-surface-container-low text-on-surface rounded-lg font-title-lg text-title-lg tracking-widest focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm"
                        id="security-pin"
                        maxLength={6}
                        name="security-pin"
                        pattern="\d{4,6}"
                        placeholder="••••"
                        required
                        type={showPin ? "text" : "password"}
                        value={securityPin}
                        onChange={(e) =>
                          setSecurityPin(e.target.value.replace(/\D/g, ""))
                        }
                      />
                      <button
                        aria-label="Afficher ou masquer le PIN"
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-on-surface cursor-pointer"
                        onClick={() => setShowPin((prev) => !prev)}
                        type="button"
                      >
                        <span
                          className="material-symbols-outlined text-body-lg"
                          id="pin-eye-icon"
                        >
                          {showPin ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>

                    {/* Pastilles Exigence Sécurité */}
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      <div
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded transition-colors ${
                          validLen
                            ? "bg-secondary-container/30 text-primary"
                            : "bg-surface-container-high text-on-surface-variant"
                        }`}
                        id="rule-length"
                      >
                        <span
                          className={`material-symbols-outlined text-label-md ${
                            validLen ? "text-primary" : "text-outline"
                          }`}
                          id="rule-length-icon"
                        >
                          {validLen
                            ? "check_circle"
                            : "radio_button_unchecked"}
                        </span>
                        <span className="font-label-sm text-label-sm truncate">
                          4 ou 6 chiffres
                        </span>
                      </div>

                      <div
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded transition-colors ${
                          validSeq
                            ? "bg-secondary-container/30 text-primary"
                            : "bg-surface-container-high text-on-surface-variant"
                        }`}
                        id="rule-sequential"
                      >
                        <span
                          className={`material-symbols-outlined text-label-md ${
                            validSeq ? "text-primary" : "text-outline"
                          }`}
                          id="rule-seq-icon"
                        >
                          {validSeq
                            ? "check_circle"
                            : "radio_button_unchecked"}
                        </span>
                        <span className="font-label-sm text-label-sm truncate">
                          Non séquentiel (ex: 1234)
                        </span>
                      </div>

                      <div
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded transition-colors ${
                          validRep
                            ? "bg-secondary-container/30 text-primary"
                            : "bg-surface-container-high text-on-surface-variant"
                        }`}
                        id="rule-repeated"
                      >
                        <span
                          className={`material-symbols-outlined text-label-md ${
                            validRep ? "text-primary" : "text-outline"
                          }`}
                          id="rule-rep-icon"
                        >
                          {validRep
                            ? "check_circle"
                            : "radio_button_unchecked"}
                        </span>
                        <span className="font-label-sm text-label-sm truncate">
                          Non répété (ex: 0000)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Code Parrainage / Salon Accordion */}
                  <div className="pt-1">
                    <button
                      className="flex items-center gap-1.5 font-label-md text-label-md text-primary font-semibold hover:underline cursor-pointer"
                      onClick={() => setShowReferral((prev) => !prev)}
                      type="button"
                    >
                      <span
                        className="material-symbols-outlined text-body-md"
                        id="ref-toggle-icon"
                      >
                        {showReferral ? "do_not_disturb_on" : "add_circle"}
                      </span>
                      <span>
                        Avez-vous un Code de Parrainage ou Code Salon Tontine ?
                      </span>
                    </button>

                    <AnimatePresence>
                      {showReferral && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-2 relative overflow-hidden"
                          id="referral-container"
                        >
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                              <span className="material-symbols-outlined text-body-lg">
                                tag
                              </span>
                            </div>
                            <input
                              className="w-full pl-11 pr-4 py-2.5 bg-surface-container-low text-on-surface uppercase tracking-wider rounded-lg font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm"
                              id="referral-code"
                              name="referral-code"
                              placeholder="ex: #TONT-CMR-8824 ou KOTIS-VIP"
                              type="text"
                              value={referralCode}
                              onChange={(e) => setReferralCode(e.target.value)}
                            />
                          </div>
                          <span className="font-body-sm text-body-sm text-outline mt-1 block">
                            Permet de débloquer automatiquement un bonus de
                            bienvenue de 1 000 FCFA sur votre premier dépôt.
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Checkbox Légal & Séquestre COBAC / FOGADAC */}
                  <div className="pt-2">
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary accent-primary-container bg-surface-container-low cursor-pointer"
                        id="terms-check"
                        name="terms"
                        required
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                      />
                      <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                        J&apos;accepte sans réserve les{" "}
                        <Link
                          className="font-semibold text-primary underline underline-offset-2"
                          href="/cgu"
                        >
                          Conditions Générales d&apos;Utilisation
                        </Link>{" "}
                        et je confirme mon accord avec le protocole de séquestre
                        bancaire garanti{" "}
                        <strong className="text-on-surface">
                          COBAC / FOGADAC
                        </strong>
                        .
                      </span>
                    </label>
                  </div>

                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-3 rounded-lg font-body-sm text-body-sm flex items-center gap-2 ${
                        feedback.type === "error"
                          ? "bg-error-container text-on-error-container"
                          : "bg-secondary-container/30 text-on-secondary-container"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {feedback.type === "error" ? "error" : "check_circle"}
                      </span>
                      <span>{feedback.message}</span>
                      {canResendEmail && (
                        <button
                          type="button"
                          onClick={handleResendConfirmation}
                          className="ml-auto text-xs font-bold underline text-primary hover:opacity-80 shrink-0 cursor-pointer"
                        >
                          Renvoyer l&apos;email
                        </button>
                      )}
                    </motion.div>
                  )}

                  {/* Submit CTA */}
                  <div className="pt-2">
                    <motion.button
                      whileTap={{ scale: 0.99 }}
                      disabled={isSubmitting}
                      className="w-full py-4 px-6 bg-primary-container hover:bg-primary disabled:opacity-75 text-on-primary font-headline-sm text-title-md rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer"
                      type="submit"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="material-symbols-outlined animate-spin text-xl">
                            progress_activity
                          </span>
                          <span>Envoi du code OTP sécurisé...</span>
                        </>
                      ) : (
                        <>
                          <span>
                            Créer mon compte &amp; Recevoir le code OTP
                          </span>
                          <span className="material-symbols-outlined text-title-lg transition-transform group-hover:translate-x-1">
                            arrow_forward
                          </span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.form>
              </div>

              {/* Footer Redirection Connexion */}
              <motion.div
                variants={itemVariants}
                className="mt-space-xl pt-space-md bg-surface-container-low/50 -mx-gutter-mobile sm:-mx-gutter md:-mx-space-xl lg:-mx-space-2xl px-gutter-mobile sm:px-gutter md:px-space-xl lg:px-space-2xl text-center"
              >
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Vous avez déjà un compte Kotis ?{" "}
                  <Link
                    className="font-semibold text-primary hover:text-primary-container underline underline-offset-4 ml-1"
                    href="/connexion"
                  >
                    Se connecter à mon espace
                  </Link>
                </p>
                <div className="flex items-center justify-center gap-4 mt-2 text-outline font-label-sm text-label-sm">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">
                      lock
                    </span>{" "}
                    Chiffrement AES-256
                  </span>
                  <span>•</span>
                  <span>Régulation CEMAC</span>
                  <span>•</span>
                  <span>Assistance 7j/7</span>
                </div>
              </motion.div>
            </motion.section>

            {/* COLONNE DROITE: Showcase Marque, Avantages & Preuve Sociale (5 cols desktop) */}
            <section className="lg:col-span-5 bg-primary-container text-on-primary p-gutter-mobile sm:p-gutter md:p-space-xl lg:p-space-2xl flex flex-col justify-between relative overflow-hidden">
              {/* Subtle Conic/Radial Glow Background Elements */}
              <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-secondary-container/15 blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-tertiary-fixed/15 blur-3xl pointer-events-none"></div>
              <div className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full bg-primary-fixed/10 blur-2xl pointer-events-none"></div>

              {/* Content Container */}
              <div className="relative z-10 flex flex-col h-full justify-between gap-space-xl">
                {/* Top Badge & Header Showcase */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                >
                  <div className="inline-flex items-center gap-2 bg-on-primary/10 backdrop-blur-md px-3.5 py-1.5 rounded-full mb-space-lg text-tertiary-fixed">
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      shield
                    </span>
                    <span className="font-label-sm text-label-sm font-bold uppercase tracking-widest text-on-primary-container">
                      Fintech Agréée CEMAC
                    </span>
                  </div>
                  <h2 className="font-headline-lg text-headline-lg text-on-primary tracking-tight leading-tight mb-space-sm">
                    L&apos;épargne moderne, intelligente et protégée.
                  </h2>
                  <p className="font-body-md text-body-md text-on-primary-container leading-relaxed">
                    Fini l&apos;argent dispersé ou bloqué sans visibilité.
                    Rejoignez la plateforme financière d&apos;Afrique Centrale
                    conçue pour vos grands projets de vie.
                  </p>
                </motion.div>

                {/* 3 Showcase Cards Fidèles au Design System Kotis */}
                <div className="space-y-space-md">
                  {/* Carte 1: Tirelires par Projets */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.25 }}
                    className="bg-surface-container-lowest/10 backdrop-blur-md p-space-md rounded-xl hover:bg-surface-container-lowest/15 transition-all"
                  >
                    <div className="flex items-start gap-space-sm">
                      <div className="w-11 h-11 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 shadow-sm">
                        <span
                          className="material-symbols-outlined text-headline-sm"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          savings
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-title-md text-title-md text-on-primary font-bold">
                            Tirelires par Projets
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary-container text-on-secondary-container uppercase">
                            Flexible
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-primary-container leading-relaxed">
                          Fini l&apos;argent mélangé: séparez votre loyer,
                          scolarité des enfants, fonds de roulement commerce et
                          apport terrain en tirelires étanches.
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Carte 2: Rendement jusqu'à +7.2%/an */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.35 }}
                    className="bg-surface-container-lowest/10 backdrop-blur-md p-space-md rounded-xl hover:bg-surface-container-lowest/15 transition-all"
                  >
                    <div className="flex items-start gap-space-sm">
                      <div className="w-11 h-11 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0 shadow-sm">
                        <span
                          className="material-symbols-outlined text-headline-sm"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          trending_up
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-title-md text-title-md text-on-primary font-bold">
                            Rendement jusqu&apos;à +7.2%/an
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-tertiary-fixed text-on-tertiary-fixed uppercase">
                            Bloqué
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-primary-container leading-relaxed">
                          Capitalisez sans risque de marché. Vos dépôts génèrent
                          des intérêts versés au mois le mois avec garantie
                          bancaire institutionnelle.
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Carte 3: Séquestre Notarié & Tontine */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.45 }}
                    className="bg-surface-container-lowest/10 backdrop-blur-md p-space-md rounded-xl hover:bg-surface-container-lowest/15 transition-all"
                  >
                    <div className="flex items-start gap-space-sm">
                      <div className="w-11 h-11 rounded-lg bg-surface-container-lowest text-primary flex items-center justify-center shrink-0 shadow-sm">
                        <span
                          className="material-symbols-outlined text-headline-sm"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          groups
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-title-md text-title-md text-on-primary font-bold">
                            Séquestre Notarié &amp; Tontine
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-on-primary/20 text-on-primary uppercase">
                            Collectif
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-primary-container leading-relaxed">
                          Protégez vos achats immobiliers et cotisations
                          d&apos;associations grâce à la libération de fonds par
                          vote collégial transparent.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Bottom Trust & Social Proof Section */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.55 }}
                  className="pt-space-md space-y-space-md"
                >
                  {/* Chiffres clés de confiance */}
                  <div className="p-space-md rounded-xl bg-on-primary/10 backdrop-blur-sm">
                    <div className="grid grid-cols-3 gap-2 text-center divide-x divide-white/10">
                      <div className="px-1">
                        <span className="block font-headline-sm text-headline-sm text-on-primary font-extrabold tracking-tight">
                          18 000+
                        </span>
                        <span className="font-label-sm text-[11px] text-on-primary-container uppercase">
                          Membres actifs
                        </span>
                      </div>
                      <div className="px-1">
                        <span className="block font-headline-sm text-headline-sm text-secondary-fixed font-extrabold tracking-tight">
                          4.8 Mrds
                        </span>
                        <span className="font-label-sm text-[11px] text-on-primary-container uppercase">
                          FCFA Sécurisés
                        </span>
                      </div>
                      <div className="px-1">
                        <span className="block font-headline-sm text-headline-sm text-on-primary font-extrabold tracking-tight">
                          100%
                        </span>
                        <span className="font-label-sm text-[11px] text-on-primary-container uppercase">
                          Conforme CEMAC
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* FOGADAC Guarantee Card Badge */}
                  <div className="flex items-center gap-space-sm p-space-sm bg-surface-container-lowest/15 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shrink-0">
                      <span className="material-symbols-outlined text-body-lg">
                        verified
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-label-sm text-label-sm uppercase tracking-wider text-secondary-fixed font-bold">
                        Garantie Légale des Dépôts
                      </div>
                      <div className="font-title-md text-title-md text-on-primary font-extrabold truncate">
                        FOGADAC : 50 000 000 FCFA
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-on-primary-container text-body-md">
                      lock
                    </span>
                  </div>
                </motion.div>
              </div>
            </section>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
