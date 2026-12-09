# Configuration des API

Les identifiants sont lus uniquement côté serveur dans les variables d’environnement.
Copier `.env.example` vers `.env` puis renseigner les clés et identifiants des services.
Les anciens identifiants du projet sont conservés dans la sauvegarde des fichiers d’origine.

- Local : `npm run dev` (Vite charge `.env`).
- Docker : `docker compose up -d --build` (Compose injecte les variables de `.env`).
- Node direct : `node --env-file=.env server.mjs` (Node 20.6 ou supérieur).
- Reconstruction du frontend : `npm run build`.

Une URL peut être remplacée par SERVICE_URL : JELLYFIN_URL, RADARR_URL, SONARR_URL,
JELLYSEERR_URL, QBITTORRENT_URL, TDARR_URL, PORTFOLIO_URL.
La clé Tdarr se configure via TDARR_API_KEY.
Le portfolio attend PORTFOLIO_AUTHORIZATION, valeur complète de son en-tête Authorization.
Ne jamais préfixer un secret avec VITE_ ni publier le fichier .env.

Les tests réseau réalisés avant modification ont confirmé Radarr, Sonarr, Jellyseerr et
le portfolio. Les adresses publiques de Jellyfin et Tdarr renvoient HTTP 401 ; les
identifiants qBittorrent sont refusés. Ces accès restent à configurer. La structure de
la réponse Tdarr devra être vérifiée après rétablissement de son authentification.

Les deux modes utilisent live-api.mjs : délais limités, cache de 20 secondes,
requêtes concurrentes regroupées, erreurs visibles, aucune valeur de démonstration
pour les services collectés. Le temps affiché mesure la durée de collecte complète.
La disponibilité VPN n’est pas vérifiée. Les métriques système concernent la machine
qui exécute le serveur ; les autres widgets statiques de la page n’ont pas été refaits.

## Gluetun
Le VPS execute write-docker-health.py chaque minute via cron. Le fichier host-status/gluetun.json contient uniquement son etat Docker et est monte en lecture seule. Les observations de plus de 150 secondes sont refusees.
Jellyfin utilise la cle configuree dans .env et un en-tete Authorization MediaBrowser complet.
