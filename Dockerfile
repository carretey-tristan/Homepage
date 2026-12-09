# Image légère Node.js (avec dist déjà compilé pour un démarrage instantané)
FROM node:20-alpine
WORKDIR /app

# Copie du bundle de production optimisé et du serveur d'APIs en direct
COPY dist ./dist
COPY server.mjs live-api.mjs docker-health.mjs admin-auth.mjs service-incidents.mjs ./
COPY telemetry_history.json* ./

EXPOSE 80
ENV PORT=80
ENV NODE_ENV=production

CMD ["node", "server.mjs"]
