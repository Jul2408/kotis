"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

const containerVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1] as const,
      staggerChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function ConnexionPage() {
  const router = useRouter();
  const supabase = createClient();
  const [authMethod, setAuthMethod] = useState<"phone" | "email">("phone");
  const [countryCode, setCountryCode] = useState("+237");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleMethodChange = (method: "phone" | "email") => {
    setAuthMethod(method);
    setStatusMessage(null);
    setPin("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setStatusMessage(null);
    setLoading(true);

    try {
      if (!isSupabaseClientConfigured()) {
        setStatusMessage({ type: "success", text: "Connexion vérifiée (mode démo). Redirection vers votre espace Kotis..." });
        setTimeout(() => router.push("/tableau-de-bord"), 700);
        return;
      }

      if (authMethod === "phone") {
        const { error } = await supabase.auth.signInWithPassword({
          phone: countryCode + phone.replace(/\s/g, ""),
          password: pin,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: pin,
        });
        if (error) throw error;
      }
      setStatusMessage({ type: "success", text: "Connexion sécurisée vérifiée. Redirection vers votre espace Kotis..." });
      setTimeout(() => router.push("/tableau-de-bord"), 600);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setStatusMessage({
        type: "error",
        text:
          msg.includes("Email not confirmed")
            ? "Votre email n'est pas encore confirmé. Vérifiez votre boîte de réception."
            : msg.includes("fetch") || msg.includes("network")
            ? "Erreur réseau. Vérifiez votre connexion internet et réessayez."
            : "Identifiants incorrects. Vérifiez votre identifiant et votre code PIN / mot de passe.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLogin = async () => {
    setStatusMessage(null);
    const fullPhone = countryCode + phone.replace(/\s/g, "");
    if (phone.replace(/\s/g, "").length < 8) {
      setStatusMessage({ type: "error", text: "Saisissez d'abord votre numéro de téléphone pour recevoir un OTP SMS." });
      return;
    }
    if (!isSupabaseClientConfigured()) {
      setStatusMessage({ type: "success", text: `OTP SMS disponible dès que Supabase Auth SMS est configuré (${fullPhone}).` });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({ phone: fullPhone });
      if (error) throw error;
      setStatusMessage({ type: "success", text: `Code OTP envoyé par SMS au ${fullPhone}.` });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Impossible d'envoyer le code OTP SMS.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-surface p-margin-mobile md:p-margin">
      <div className="flex flex-col w-full">
        <div className="w-full max-w-7xl mx-auto min-h-[calc(100vh-4rem)] flex items-center justify-center p-0 lg:p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.985, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full bg-surface-container-lowest rounded-xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[760px]"
          >
            {/* COLONNE GAUCHE (Formulaire d'authentification) */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-12 bg-surface-container-lowest"
            >
              {/* Header & Nav Top */}
              <div>
                <motion.div
                  variants={itemVariants}
                  className="flex items-center justify-between mb-8"
                >
                  <Link href="/" className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-on-primary shadow-sm group-hover:bg-primary transition-colors">
                      <span
                        className="material-symbols-outlined text-[24px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        shield_lock
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm text-primary leading-tight">
                        Kotis
                      </span>
                      <span className="font-label-sm text-label-sm tracking-wider uppercase text-outline">
                        Épargne Intelligente
                      </span>
                    </div>
                  </Link>
                  <Link
                    className="inline-flex items-center space-x-1 font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors py-1.5 px-3 rounded-lg hover:bg-surface-container-low"
                    href="/"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      arrow_back
                    </span>
                    <span>Retour au site public</span>
                  </Link>
                </motion.div>

                {/* Greeting & Headline */}
                <motion.div variants={itemVariants} className="mb-6">
                  <h1 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2">
                    Bon retour parmi nous{" "}
                    <span className="inline-block animate-pulse">👋</span>
                  </h1>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-1.5">
                    Accédez à vos dossiers de projets, tirelires et séquestres
                    sécurisés.
                  </p>
                </motion.div>

                {/* Tab Selector Method */}
                <motion.div
                  variants={itemVariants}
                  className="p-1 bg-surface-container-low rounded-xl flex items-center mb-6"
                >
                  <button
                    className={`flex-1 py-2 px-3 rounded-lg font-label-md text-label-md transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                      authMethod === "phone"
                        ? "bg-surface-container-lowest text-primary shadow-sm font-semibold"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                    id="tab-phone"
                    type="button"
                    onClick={() => handleMethodChange("phone")}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      smartphone
                    </span>
                    <span>Numéro Téléphone (MoMo)</span>
                  </button>
                  <button
                    className={`flex-1 py-2 px-3 rounded-lg font-label-md text-label-md transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                      authMethod === "email"
                        ? "bg-surface-container-lowest text-primary shadow-sm font-semibold"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                    id="tab-email"
                    type="button"
                    onClick={() => handleMethodChange("email")}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      mail
                    </span>
                    <span>Email &amp; Mot de passe</span>
                  </button>
                </motion.div>

                {/* Login Form */}
                <motion.form
                  variants={itemVariants}
                  className="space-y-4"
                  onSubmit={handleSubmit}
                >
                  <AnimatePresence mode="wait">
                    {authMethod === "phone" ? (
                      <motion.div
                        key="phone-field"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-1.5"
                        id="phone-field-wrapper"
                      >
                        <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Numéro de Téléphone (Cameroun, Gabon, Congo)
                        </label>
                        <div className="flex rounded-lg bg-surface-container-low overflow-hidden focus-within:bg-surface-container-lowest focus-within:shadow-md transition-all">
                          <div className="flex items-center space-x-2 px-3 bg-surface-container text-on-surface font-label-md text-label-md shrink-0">
                            <span className="text-base">
                              {countryCode === "+237"
                                ? "🇨🇲"
                                : countryCode === "+241"
                                ? "🇬🇦"
                                : "🇨🇬"}
                            </span>
                            <select
                              value={countryCode}
                              onChange={(e) => setCountryCode(e.target.value)}
                              className="bg-transparent text-on-surface font-semibold focus:outline-none cursor-pointer pr-1"
                            >
                              <option value="+237">+237</option>
                              <option value="+241">+241</option>
                              <option value="+242">+242</option>
                            </select>
                          </div>
                          <input
                            className="w-full py-2.5 px-3 bg-transparent text-on-surface font-headline-sm text-headline-sm tracking-wide focus:outline-none placeholder:text-outline"
                            placeholder="670 12 34 56"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="email-field"
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-1.5"
                        id="email-field-wrapper"
                      >
                        <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Adresse Email vérifiée
                        </label>
                        <div className="flex items-center rounded-lg bg-surface-container-low px-3 focus-within:bg-surface-container-lowest focus-within:shadow-md transition-all">
                          <span className="material-symbols-outlined text-outline text-[20px] mr-2">
                            alternate_email
                          </span>
                          <input
                            className="w-full py-2.5 bg-transparent text-on-surface font-body-md text-body-md focus:outline-none placeholder:text-outline"
                            placeholder="nom@exemple.com"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Secret PIN / Password Field */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label
                        className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"
                        id="pin-label"
                      >
                        {authMethod === "phone"
                          ? "Code PIN secret (4 à 6 chiffres)"
                          : "Mot de passe de compte"}
                      </label>
                    </div>
                    <div className="relative flex items-center rounded-lg bg-surface-container-low px-3 focus-within:bg-surface-container-lowest focus-within:shadow-md transition-all">
                      <span className="material-symbols-outlined text-outline text-[20px] mr-2">
                        key
                      </span>
                      <input
                        className="w-full py-2.5 bg-transparent text-on-surface font-headline-sm text-headline-sm tracking-widest focus:outline-none placeholder:text-outline"
                        id="pin-input"
                        placeholder={
                          authMethod === "phone"
                            ? "••••"
                            : "Votre mot de passe"
                        }
                        type={showPin ? "text" : "password"}
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                      />
                      <button
                        className="p-1 text-outline hover:text-on-surface transition-colors cursor-pointer"
                        id="toggle-pin-visibility"
                        type="button"
                        onClick={() => setShowPin((prev) => !prev)}
                      >
                        <span
                          className="material-symbols-outlined text-[20px]"
                          id="pin-icon"
                        >
                          {showPin ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Extras (Remember & Forgot) */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center space-x-2.5 cursor-pointer">
                      <input
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded text-primary-container focus:ring-primary-container accent-primary-container bg-surface-container-low cursor-pointer"
                        type="checkbox"
                      />
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Se souvenir de moi
                      </span>
                    </label>
                    <Link
                      href="/mot-de-passe-oublie"
                      className="font-label-md text-label-md text-primary font-semibold hover:underline cursor-pointer"
                    >
                      Mot de passe / Code PIN oublié ?
                    </Link>
                  </div>

                  {statusMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-3 rounded-lg font-body-sm text-body-sm flex items-center gap-2 ${
                        statusMessage.type === "error"
                          ? "bg-error-container text-on-error-container"
                          : "bg-secondary-container/30 text-on-secondary-container"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {statusMessage.type === "error" ? "error" : "check_circle"}
                      </span>
                      <span>{statusMessage.text}</span>
                    </motion.div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    whileTap={{ scale: 0.99 }}
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-60 text-on-primary font-label-lg text-label-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 mt-2 cursor-pointer"
                    type="submit"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {loading ? "progress_activity" : "lock_open"}
                    </span>
                    <span>{loading ? "Vérification en cours..." : "Se connecter à mon espace"}</span>
                  </motion.button>
                </motion.form>

                {/* Divider */}
                <motion.div
                  variants={itemVariants}
                  className="relative my-6 flex items-center justify-center"
                >
                  <div className="w-full h-px bg-surface-container-high"></div>
                  <span className="absolute px-3 bg-surface-container-lowest font-label-sm text-label-sm text-outline tracking-wider uppercase">
                    OU PAR SMS
                  </span>
                </motion.div>

                {/* Quick Access Alternative */}
                <motion.div variants={itemVariants}>
                  <button
                    className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-all cursor-pointer"
                    type="button"
                    disabled={loading}
                    onClick={handleOtpLogin}
                  >
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      mark_chat_read
                    </span>
                    <span className="font-label-md text-label-md">
                      Recevoir un code OTP par SMS
                    </span>
                  </button>
                </motion.div>

                {/* Sign Up Link */}
                <motion.div variants={itemVariants} className="text-center mt-6">
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Pas encore de compte ?{" "}
                    <Link
                      className="font-label-md text-label-md text-primary font-bold hover:underline ml-1"
                      href="/inscription"
                    >
                      S&apos;inscrire gratuitement
                    </Link>
                  </p>
                </motion.div>
              </div>

              {/* Security Footer */}
              <motion.div
                variants={itemVariants}
                className="mt-8 pt-4 bg-surface-container-lowest flex items-center justify-center flex-wrap gap-x-3 gap-y-1 font-label-sm text-label-sm text-outline"
              >
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-primary">
                    verified_user
                  </span>
                  Chiffrement SSL 256-bit
                </span>
                <span>•</span>
                <span>Agréé COBAC</span>
                <span>•</span>
                <span className="font-mono text-on-surface font-semibold bg-surface-container-low px-1.5 py-0.5 rounded">
                  USSD *848#
                </span>
              </motion.div>
            </motion.div>

            {/* COLONNE DROITE (Branded Showcase) */}
            <div className="lg:col-span-6 relative bg-gradient-to-br from-primary-container via-[#066447] to-[#043d2b] p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden text-on-primary">
              {/* Abstract Brand Elements */}
              <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-secondary-container/10 blur-3xl pointer-events-none"></div>
              <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-tertiary-fixed/10 blur-2xl pointer-events-none"></div>
              <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]"></div>

              {/* Top Section Showcase */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="relative z-10"
              >
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-on-primary/10 backdrop-blur-md text-tertiary-fixed mb-6">
                  <span className="material-symbols-outlined text-[16px]">
                    stars
                  </span>
                  <span className="font-label-sm text-label-sm tracking-wide uppercase font-bold">
                    Plateforme Régulée CEMAC
                  </span>
                </div>
                <h2 className="font-display-lg text-display-lg leading-tight font-extrabold max-w-md">
                  Votre argent a un objectif. <br />
                  <span className="text-tertiary-fixed">
                    Donnez-lui une place.
                  </span>
                </h2>
                <p className="font-body-lg text-body-lg text-on-primary-container/90 mt-4 max-w-sm">
                  Plus de 85 000 épargnants construisent leur futur avec les
                  tirelires automatisées et la tontine digitale Kotis.
                </p>
              </motion.div>

              {/* Mock Dashboard Cards Overlap */}
              <div className="relative z-10 my-8 space-y-4">
                {/* Card 1: Portefeuille Principal */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.25 }}
                  whileHover={{ y: -4 }}
                  className="w-full max-w-md mx-auto bg-surface-container-lowest/95 backdrop-blur-md rounded-xl p-5 shadow-xl text-on-surface transition-transform"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
                        Portefeuille Actif Flexible
                      </span>
                    </div>
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-secondary-container/30 text-on-secondary-container font-label-sm text-label-sm font-bold">
                      <span className="material-symbols-outlined text-[14px]">
                        trending_up
                      </span>
                      <span>+11.4% / an</span>
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="font-currency-display text-currency-display text-on-surface">
                      245 000{" "}
                      <span className="font-headline-sm text-headline-sm text-outline font-semibold">
                        FCFA
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 text-primary font-label-md text-label-md font-semibold">
                      <span>Disponible</span>
                      <span className="material-symbols-outlined text-[16px]">
                        check_circle
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Card 2: Tirelire Projet Maison */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.35 }}
                  whileHover={{ y: -4 }}
                  className="w-full max-w-md mx-auto bg-surface-container-lowest/90 backdrop-blur-md rounded-xl p-4 shadow-lg text-on-surface ml-4 sm:ml-8 transition-transform"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">
                          home
                        </span>
                      </div>
                      <div>
                        <h4 className="font-title-md text-title-md text-on-surface leading-tight">
                          Projet Terrain &amp; Maison
                        </h4>
                        <p className="font-body-sm text-body-sm text-outline">
                          Échéance : Décembre 2025
                        </p>
                      </div>
                    </div>
                    <span className="font-headline-sm text-headline-sm font-bold text-primary">
                      48%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-surface-container-high rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-gradient-to-r from-primary-container to-tertiary-fixed rounded-full w-[48%]"></div>
                  </div>
                  <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant font-medium">
                    <span>Épargné : 145 000 FCFA</span>
                    <span className="text-outline">Cible : 300 000 FCFA</span>
                  </div>
                </motion.div>

                {/* Card 3: Security Toast / Scrutin */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.45 }}
                  className="w-full max-w-sm mx-auto bg-inverse-surface text-inverse-on-surface rounded-xl p-3.5 shadow-xl flex items-center space-x-3 -ml-2 sm:-ml-4"
                >
                  <div className="w-9 h-9 rounded-full bg-secondary-container/20 flex items-center justify-center text-secondary-fixed shrink-0">
                    <span className="material-symbols-outlined text-[20px]">
                      how_to_reg
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-label-md text-label-md font-bold truncate">
                      Scrutin Séquestre Obala
                    </p>
                    <p className="font-body-sm text-body-sm text-surface-container-highest/80 truncate">
                      Quorum de validation atteint (83.3%)
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-secondary-fixed text-[18px]">
                    verified
                  </span>
                </motion.div>
              </div>

              {/* Bottom Guarantee Banner */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.5 }}
                className="relative z-10 pt-4 bg-on-primary/10 rounded-xl p-4 backdrop-blur-sm flex items-center space-x-4"
              >
                <div className="w-10 h-10 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center font-bold shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    account_balance
                  </span>
                </div>
                <div className="text-xs">
                  <div className="font-label-md text-label-md font-bold text-on-primary">
                    Garantie FOGADAC jusqu&apos;à 50 000 000 FCFA
                  </div>
                  <div className="font-body-sm text-body-sm text-on-primary-container/80">
                    Fonds cantonnés et séparés chez nos partenaires bancaires
                    institutionnels.
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
