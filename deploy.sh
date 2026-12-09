#!/bin/bash
set -e

echo "🚀 Déploiement du tableau de bord personnalisé sur le VPS..."

# 1. Vérification de Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Erreur: Docker n'est pas installé sur ce serveur."
    exit 1
fi

COMPOSE_CMD="docker compose"
if ! docker compose version &> /dev/null; then
    if command -v docker-compose &> /dev/null; then
        COMPOSE_CMD="docker-compose"
    else
        echo "❌ Erreur: Docker Compose n'est pas disponible."
        exit 1
    fi
fi

# 2. Arrêt et reconstruction
echo "📦 Compilation du conteneur custom-homepage..."
$COMPOSE_CMD down --remove-orphans 2>/dev/null || true
$COMPOSE_CMD up -d --build

# 3. Vérification du statut
sleep 3
if docker ps | grep -q custom-homepage; then
    echo "✅ Conteneur custom-homepage actif et opérationnel !"
    echo "🌐 Accessible en local sur le VPS : http://127.0.0.1:3080"
    echo "🔗 Accessible via Nginx Proxy Manager en pointant vers le port 3080"
else
    echo "⚠️ Le conteneur a démarré mais semble instable. Vérification des logs :"
    $COMPOSE_CMD logs --tail=20
fi
