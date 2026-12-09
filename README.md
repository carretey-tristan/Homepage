# Homepage

Tableau de bord personnel auto-hébergé pour serveur Homelab / VPS (React 18, Vite 5, Tailwind CSS 3, serveur Node.js 20 ESM sans dépendances runtime).

## Fonctionnalités

- **Télémétrie temps réel** : CPU et RAM avec historique 24 h (fenêtres `1H / 6H / 24H`), double suivi de stockage (disque système + montage Rclone `/mnt/media`), uptime et charge système Linux.
- **Supervision des services** : collecte live côté serveur (cache 20 s, timeouts stricts) pour Jellyfin, Jellyseerr, qBittorrent, Radarr, Sonarr, Tdarr et Portfolio, plus sondes Docker locales (`write-docker-health.py`) pour Gluetun, Maintainerr, Prowlarr, Portainer, NPM et IT-Tools.
- **Espace administrateur** : authentification par mot de passe dérivé (`scrypt` + `timingSafeEqual`), cookie `__Host-dashboard_admin` (`HttpOnly`, `Secure`, `SameSite=Strict`), tickets SSO à usage unique pour les applications protégées via Nginx Proxy Manager, modération des demandes Jellyseerr et détails enrichis au survol.
- **Studio d'organisation** : grille 12 colonnes par Container Queries, glisser-déposer sur toute la carte, création/renommage/icônes de catégories personnalisées, redimensionnement fin (`¼`, `⅓`, `½`, `⅔`, `¾`, `Max` pour les catégories ; `XS`, `S`, `1×`, `2×`, `3×`, `Max` pour les cartes), masquage de services, historique `Annuler` (`Ctrl+Z`), export/import JSON et synchronisation serveur (`PUT /api/admin/layout`).
- **Productivité & apparence** : palette de commandes clavier (`Ctrl+K` ou `/`), dock horizontal des favoris, raccourcis Web éditables, 5 onglets latéraux (`Flux`, `Pannes`, `Services`, `Réseau`, `Notes`), 6 accents de couleur, curseurs Liquid Glass et fonds natifs CSS sans dépendance externe.

## Sécurité

- Aucun secret n'est exposé au navigateur (aucune variable `VITE_*` secrète, identifiants lus uniquement côté serveur dans `.env` et `admin-auth.json`).
- Les données sensibles (patrimoine, sessions Jellyfin en cours, files d'attente et historique Arr) sont filtrées côté serveur dans `server.mjs` lorsque la requête n'est pas authentifiée.
- En-têtes HTTP de sécurité (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`), validation d'origine + en-tête `X-Dashboard-Action` sur les mutations admin, limitation des tentatives de connexion et protection stricte contre la traversée de chemin.
- Conteneur Docker exécuté avec `no-new-privileges:true`, `cap_drop: ALL`, `cap_add: [NET_BIND_SERVICE, DAC_OVERRIDE]` et montages applicatifs en lecture seule.

## Configuration

1. Copier les fichiers modèles (jamais versionnés par Git) :
   ```bash
   cp .env.example .env
   cp admin-auth.example.json admin-auth.json
   ```
2. Renseigner les clés API dans `.env` (voir `API-SETUP.md`).
3. Générer le couple `salt` / `hash` (`scrypt`, 64 octets) pour `admin-auth.json` :
   ```bash
   node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const h=c.scryptSync(process.argv[1],s,64).toString('hex');console.log(JSON.stringify({origin:'https://votre-domaine.tld',salt:s,hash:h},null,2))" "VOTRE_MOT_DE_PASSE"
   ```
4. (Optionnel, sur VPS Linux) Planifier la sonde Docker dans `crontab` :
   ```cron
   * * * * * /usr/bin/python3 /chemin/vers/write-docker-health.py
   ```

## Commandes

```bash
# Installation des dépendances de build
npm ci

# Développement local (frontend + API live)
npm run dev

# Build de production (génère dist/)
npm run build

# Tests unitaires (backend, auth, incidents, layout et sécurité)
node --test live-api.test.mjs docker-health.test.mjs admin-auth.test.mjs service-incidents.test.mjs layout-security.test.mjs src/service-layout.test.mjs

# Déploiement Docker
docker compose up -d --build
```
