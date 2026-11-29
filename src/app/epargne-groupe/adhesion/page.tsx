"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";

const members = [
  { name: "Laurent Nguema", role: "Admin", status: "OUI", amount: "1 500 000 F", share: "21.4%", voted: true },
  { name: "Jeanne Wandji", role: "Nouveau", status: "PIN USSD Validé (OUI)", amount: "1 000 000 F", share: "14.3%", voted: true, isNew: true },
  { name: "Marcelle Biloo", role: null, status: "Vote OUI scellé", amount: "1 200 000 F", share: "17.1%", voted: true },
  { name: "Dr. André Ewane", role: null, status: "Vote OUI scellé", amount: "1 200 000 F", share: "17.1%", voted: true },
  { name: "Fabrice Mballa", role: null, status: "Vote en attente", amount: "900 000 F", share: "12.9%", voted: false },
  { name: "Suzanne Kamga", role: null, status: "Vote en attente", amount: "1 200 000 F", share: "17.1%", voted: false },
];

export default function AdhesionPage() {
  const [liveTimestamp] = useState("Aujourd'hui à 10:29:44 (Horodatage Certifié)");

  return (
    <AppShell>
      <div className="flex flex-col w-full pb-space-2xl">
        {/* Breadcrumb & Status */}
        <div className="px-space-xl pt-space-md pb-space-xs flex items-center justify-between flex-wrap gap-space-sm">
          <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
            <Link href="/epargne-groupe" className="hover:text-primary cursor-pointer transition-colors">Épargne de Groupe</Link>
            <span className="material-symbols-outlined text-xs leading-none">chevron_right</span>
            <span className="hover:text-primary cursor-pointer transition-colors">Tontine Obala #TONT-CMR-8824</span>
            <span className="material-symbols-outlined text-xs leading-none">chevron_right</span>
            <span className="text-primary font-semibold">Acte d&apos;Adhésion Scellé</span>
          </div>
          <div className="flex items-center gap-space-sm">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>USSD PUSH VALIDÉ (ORANGE CM)</span>
            </div>
            <div className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-xs leading-none">lock</span>
              <span>COBAC / BEAC Conforme</span>
            </div>
          </div>
        </div>

        {/* Hero Banner */}
        <div className="px-space-xl pt-space-sm pb-space-md">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-xl bg-inverse-surface text-inverse-on-surface p-space-lg shadow-xl"
          >
            <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-primary-container/20 blur-3xl pointer-events-none" />
            <div className="absolute right-1/3 -bottom-20 w-80 h-80 rounded-full bg-tertiary-fixed/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
              <div className="flex items-start gap-space-md max-w-3xl">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-fixed to-secondary-fixed flex items-center justify-center text-on-primary-fixed flex-shrink-0 shadow-md">
                  <span className="material-symbols-outlined text-3xl font-bold leading-none">verified_user</span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-extrabold uppercase tracking-wider">
                      Adhésion Enregistrée &amp; Scellée (SHA-256)
                    </span>
                    <span className="text-inverse-on-surface/70 font-label-sm text-label-sm flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs leading-none">schedule</span>
                      <span>{liveTimestamp}</span>
                    </span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-surface-bright tracking-tight leading-snug pt-1">
                    Confirmation d&apos;Adhésion &amp; Scellement Quorum — Collectif Nguema &amp; Associés
                  </h1>
                  <p className="font-body-md text-body-md text-inverse-on-surface/80 pt-1 leading-relaxed">
                    Projet : <strong className="text-surface-bright font-semibold">Acquisition Terrain Agricole Obala (#TONT-CMR-8824)</strong> • Adhésion validée par protocole USSD Class-0 sécurisé.
                    Le versement initial de <strong className="text-secondary-fixed font-semibold">1 000 000 FCFA</strong> de Mme Jeanne Wandji a été séquestré avec succès sous mandat COBAC / CEMAC. Le capital total sécurisé passe officiellement de <span className="line-through text-inverse-on-surface/60">4 850 000 FCFA</span> à <strong className="text-surface-bright font-semibold">5 850 000 FCFA</strong> (Objectif final révisé à 7 000 000 FCFA).
                  </p>
                </div>
              </div>
              {/* Receipt Pill */}
              <div className="bg-surface-container-lowest/10 backdrop-blur-md rounded-xl p-space-md flex flex-col gap-2 min-w-[240px] flex-shrink-0 border-t border-white/10">
                <div className="flex items-center justify-between text-surface-bright font-label-sm text-label-sm">
                  <span className="uppercase tracking-wider opacity-80">Réf. Transaction</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 font-mono text-[10px] font-bold">OM-XAF-9021</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-currency-display text-currency-display text-surface-bright font-extrabold">+1 000 000</span>
                  <span className="font-label-md text-label-md text-secondary-fixed font-bold">FCFA</span>
                </div>
                <div className="flex items-center gap-2 pt-1 font-body-sm text-body-sm text-inverse-on-surface/80">
                  <div className="w-5 h-5 rounded-full bg-[#FF7900] flex items-center justify-center text-white text-[10px] font-black">OM</div>
                  <span className="truncate">Orange Money CM (+237 699 ••• 142)</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4 KPI Cards */}
        <div className="px-space-xl py-space-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md">
            {[
              { label: "Total Séquestré Actuel", icon: "account_balance", iconColor: "text-primary", value: "5 850 000", unit: "FCFA", sub: "Progression du séquestre", badge: "83.6%", progress: 83.6 },
              { label: "Nouveau Quorum Collectif", icon: "how_to_reg", iconColor: "text-secondary", value: "4 / 6", unit: "voix requises", sub: "Majorité qualifiée (66.7%)" },
              { label: "Kotis Yield Collectif", icon: "trending_up", iconColor: "text-tertiary", value: "+7.2%", unit: "/ an", sub: "+156 500 FCFA intérêts prévisionnels" },
              { label: "Séquestre Bancaire", icon: "shield_locked", iconColor: "text-on-surface-variant", value: "Protocole 4/6", unit: "Actif", sub: "Banque dépositaire : Afriland First Bank" },
            ].map((kpi, i) => (
              <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                <div className="flex items-center justify-between pb-space-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">{kpi.label}</span>
                  <span className={`material-symbols-outlined ${kpi.iconColor} text-xl`}>{kpi.icon}</span>
                </div>
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight">{kpi.value}</span>
                    <span className="font-title-md text-title-md text-on-surface-variant font-bold">{kpi.unit}</span>
                  </div>
                  {kpi.progress && (
                    <div className="w-full bg-surface-container-high rounded-full h-2 mt-2 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${kpi.progress}%` }} transition={{ duration: 1, delay: 0.3 }}
                        className="bg-gradient-to-r from-primary to-secondary-fixed h-full rounded-full" />
                    </div>
                  )}
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{kpi.sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div className="px-space-xl py-space-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            {/* Left: Convention & Activity Feed */}
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              {/* Convention Card */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-space-md pb-space-sm">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-2xl">description</span>
                      </div>
                      <div>
                        <h2 className="font-title-lg text-title-lg text-on-surface font-bold leading-tight">Convention Tripartite &amp; Attestation d&apos;Entrée au Séquestre</h2>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">Certificat de conformité notarié — Étude Me Ebongue (Yaoundé, Cameroun)</p>
                      </div>
                    </div>
                    <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface font-mono font-bold whitespace-nowrap">#CONV-OBALA-2024-WANDJI</span>
                  </div>

                  {/* Member Identity */}
                  <div className="bg-surface-container-low rounded-xl p-space-md my-space-sm">
                    <div className="flex items-start justify-between flex-wrap gap-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center">
                          <span className="material-symbols-outlined text-xl text-primary-container">person</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-title-md text-title-md text-on-surface font-bold">Mme Jeanne Wandji</span>
                            <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs leading-none">verified</span>
                              KYC Tier 2 Certifié
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Avocate d&apos;affaires • Barreau du Cameroun (ID #BC-8842-YDE)</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-medium">Quote-part scellée</span>
                        <div className="font-currency-md text-currency-md text-primary font-bold">14.28%</div>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">1 000 000 FCFA</span>
                      </div>
                    </div>
                    {/* Crypto Proof */}
                    <div className="mt-space-sm pt-space-sm bg-surface-container-lowest/80 rounded-lg p-space-sm flex flex-col gap-1">
                      <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                        <span className="flex items-center gap-1 font-semibold">
                          <span className="material-symbols-outlined text-xs text-primary leading-none">fingerprint</span>
                          Scellement Cryptographique SHA-256
                        </span>
                        <span className="font-mono text-[10px] text-primary">STATUS: TIMESTAMP_LOCKED</span>
                      </div>
                      <div className="font-mono text-[11px] text-on-surface-variant bg-surface-container-high px-2 py-1 rounded truncate select-all">
                        e9a710bf4c9d34e28701e6a9f4c39832d2df9012489c7cba043e74c43ba780d6
                      </div>
                      <p className="font-body-sm text-[11px] text-on-surface-variant/80 pt-0.5 leading-tight">
                        Acte opposable aux tiers selon l&apos;Acte Uniforme OHADA portant droit des sûretés et conservation fiduciaire CEMAC.
                      </p>
                    </div>
                  </div>

                  {/* Land summary */}
                  <div className="p-space-sm rounded-xl bg-surface-container flex items-center justify-between gap-space-md">
                    <div className="flex items-center gap-space-sm">
                      <span className="material-symbols-outlined text-primary text-2xl">landscape</span>
                      <div>
                        <span className="font-label-md text-label-md text-on-surface font-bold block">Parcelle Obala Titre Foncier #4421/LEKIE</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Superficie : 12,5 Hectares • Vocation Maraîchère &amp; Cacaoyère</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">Signature promesse</span>
                      <span className="font-title-md text-title-md text-on-surface font-bold block">15 Décembre 2024</span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="pt-space-md mt-space-sm flex flex-wrap items-center gap-space-sm">
                  <button className="flex-1 min-w-[220px] flex items-center justify-center gap-2 py-2.5 px-space-md rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-semibold hover:bg-primary-container hover:text-on-primary-container transition-all shadow-sm" type="button">
                    <span className="material-symbols-outlined text-base">download</span>
                    <span>Télécharger la Convention (PDF Certifié)</span>
                  </button>
                  <button className="flex items-center justify-center gap-1.5 py-2.5 px-space-md rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg font-semibold transition-colors" type="button">
                    <span className="material-symbols-outlined text-base">security</span>
                    <span>Attestation FOGADAC</span>
                  </button>
                </div>
              </div>

              {/* Activity Feed */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                <div className="flex items-center justify-between pb-space-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                    <h3 className="font-title-md text-title-md text-on-surface font-bold">Fil d&apos;Activité Instantané &amp; Audit Trail</h3>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Télémétrie en temps réel</span>
                </div>
                <div className="mt-space-sm flex flex-col gap-space-sm">
                  {[
                    { icon: "sms", bg: "bg-secondary-fixed text-on-secondary-fixed-variant", title: "Alerte SMS Flash envoyée aux 5 membres fondateurs", time: "10:29:44",
                      desc: "« Mme Jeanne Wandji a validé son adhésion et versé 1 000 000 FCFA via Orange Money CM. Le quorum collectif est désormais scellé à 4/6 voix requises. »" },
                    { icon: "notifications_active", bg: "bg-primary-container text-on-primary-container", title: "Notification Push reçue par Laurent Nguema (Administrateur)", time: "10:29:41",
                      desc: "Quorum opérationnel validé. La motion de déblocage notarié #MOT-2024-03 est prête pour transmission à l'Étude notariale." },
                    { icon: "enhanced_encryption", bg: "bg-surface-container-high text-on-surface-variant", title: "Agrément Passerelle Orange Money - Kotis Trust API", time: "10:29:38",
                      desc: "Signature USSD autorisée par terminal +237 699 ••• 142. Clé HMAC validée par Afriland First Bank Séquestre." },
                  ].map((ev, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
                      className={`flex items-start gap-space-sm p-space-sm rounded-lg ${i === 0 ? "bg-surface-container-low" : "bg-surface-container-lowest"}`}>
                      <div className={`w-8 h-8 rounded-full ${ev.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <span className="material-symbols-outlined text-sm font-bold">{ev.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label-md text-label-md text-on-surface font-bold truncate">{ev.title}</span>
                          <span className="font-mono text-[11px] text-on-surface-variant flex-shrink-0">{ev.time}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 font-mono text-xs">{ev.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Co-Signataires Register */}
            <div className="lg:col-span-5 flex flex-col gap-space-md">
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col h-full">
                <div className="flex items-center justify-between pb-space-xs">
                  <div>
                    <h2 className="font-title-lg text-title-lg text-on-surface font-bold leading-tight">Registre des 6 Co-Signataires</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Quotes-parts recalculées en temps réel</p>
                  </div>
                  <span className="px-2 py-1 rounded bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">Prorata Garanti</span>
                </div>

                <div className="my-space-sm p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-lg mt-0.5">trending_up</span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                    <strong className="text-on-surface">Zéro dilution négative :</strong> L&apos;intégration de Mme Wandji s&apos;accompagne d&apos;une extension proportionnelle du capital foncier cible (de 4.85M à 7M FCFA), valorisant chaque quote-part.
                  </p>
                </div>

                <div className="flex flex-col divide-y divide-surface-container-high/60">
                  {members.map((m, i) => (
                    <motion.div key={m.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 * i }}
                      className={`py-space-sm flex items-center justify-between gap-space-sm ${m.isNew ? "px-2 -mx-2 rounded-lg bg-secondary-fixed/20" : ""}`}>
                      <div className="flex items-center gap-space-sm min-w-0">
                        <div className="relative">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${m.isNew ? "bg-secondary-container text-primary-container" : "bg-surface-container text-on-surface"}`}>
                            {m.name.split(" ").map(n => n[0]).join("").slice(0,2)}
                          </div>
                          <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ring-1 ring-surface ${m.voted ? (m.isNew ? "bg-secondary text-on-secondary" : "bg-primary text-on-primary") : "bg-surface-dim text-on-surface"}`}>
                            {m.isNew ? "★" : m.voted ? "✓" : "⏱"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-title-md text-title-md text-on-surface font-semibold truncate">{m.name}</span>
                            {m.role && (
                              <span className={`px-1.5 py-0.5 rounded font-label-sm text-[10px] font-bold ${m.isNew ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface-variant"}`}>{m.role}</span>
                            )}
                          </div>
                          <span className={`font-body-sm text-body-sm flex items-center gap-1 ${m.voted ? (m.isNew ? "text-secondary font-semibold" : "text-primary font-medium") : "text-on-surface-variant"}`}>
                            <span className="material-symbols-outlined text-xs leading-none">{m.voted ? (m.isNew ? "pin" : "how_to_vote") : "schedule"}</span>
                            {m.status}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className={`font-title-md text-title-md font-bold block ${m.isNew ? "text-primary" : "text-on-surface"}`}>{m.amount}</span>
                        <span className={`font-label-sm text-label-sm ${m.isNew ? "text-secondary font-bold" : "text-on-surface-variant font-medium"}`}>{m.share} des parts</span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Cap Table Footer */}
                <div className="mt-space-md pt-space-sm bg-surface-container rounded-xl p-space-sm flex items-center justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold">Total Actuel Co-Séquestré</span>
                    <span className="font-title-md text-title-md text-primary font-extrabold block">5 850 000 FCFA</span>
                  </div>
                  <div className="text-right">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold">Solde restant à libérer</span>
                    <span className="font-title-md text-title-md text-on-surface font-bold block">1 150 000 FCFA</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="px-space-xl pt-space-md">
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-md flex flex-col md:flex-row items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-sm">
              <div className="w-11 h-11 rounded-xl bg-tertiary-fixed/30 text-on-tertiary-fixed-variant flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-2xl font-bold">gavel</span>
              </div>
              <div>
                <span className="font-title-md text-title-md text-on-surface font-bold block leading-tight">Quorum de Décision Débloqué (4/6)</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Le seuil statutaire étant franchi, vous pouvez soumettre formellement la motion au notaire.</span>
              </div>
            </div>
            <div className="flex items-center flex-wrap gap-space-sm w-full md:w-auto">
              <button className="flex-1 md:flex-none flex items-center justify-center gap-1.5 py-2.5 px-space-md rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg font-semibold transition-colors" type="button">
                <span className="material-symbols-outlined text-base">share</span>
                <span>Diffuser le compte-rendu</span>
              </button>
              <Link href="/epargne-groupe" className="flex-1 md:flex-none flex items-center justify-center gap-1.5 py-2.5 px-space-md rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-label-lg text-label-lg font-semibold transition-colors">
                <span className="material-symbols-outlined text-base">groups</span>
                <span>Espace Tontine</span>
              </Link>
              <Link href="/epargne-groupe/vote" className="flex-1 md:flex-none flex items-center justify-center gap-2 py-2.5 px-space-lg rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold hover:bg-primary-container hover:text-on-primary-container transition-all shadow-sm">
                <span className="material-symbols-outlined text-base">assignment_turned_in</span>
                <span>Consulter la Motion Notariée (#MOT-2024-03)</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
