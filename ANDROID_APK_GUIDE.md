# Guide de génération de l'APK Android — Kotis Épargne

Votre application est déjà configurée en PWA complète (`public/manifest.json`, `public/sw.js`) et prête pour l'empaquetage Android (`cm.kotis.epargne`).

## Option 1 : APK rapide via Bubblewrap / PWABuilder (Recommandé)
Cette méthode encapsule votre application déployée (Vercel) en APK Android natif (Trusted Web Activity) sans barre d'adresse Chrome :

1. Déployez votre projet sur Vercel (`https://votre-domaine.vercel.app`).
2. Installez Bubblewrap :
   ```bash
   npm install -g @bubblewrap/cli
   ```
3. Initialisez et générez l'APK signé :
   ```bash
   bubblewrap init --manifest https://votre-domaine.vercel.app/manifest.json
   bubblewrap build
   ```
4. Copiez l'empreinte **SHA-256** de votre keystore dans `public/.well-known/assetlinks.json` puis redéployez sur Vercel pour activer le mode plein écran natif sans barre Chrome.
5. Vous obtenez directement `app-release-signed.apk` prêt à être installé sur Android ou publié sur Google Play.

*(Alternative sans ligne de commande : allez sur **https://www.pwabuilder.com**, entrez votre URL Vercel et cliquez sur **Package for Stores → Android**).*

## Option 2 : Capacitor (Projet Android Studio natif)
Un fichier `capacitor.config.ts` (`appId: cm.kotis.epargne`) est déjà prêt à la racine :
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap open android
```
Dans Android Studio : **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
