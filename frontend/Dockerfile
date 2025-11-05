# frontend/Dockerfile

# Etapa 1: Construcción
FROM node:18-alpine AS build

WORKDIR /app

# Copiar package files
COPY package*.json ./
COPY pnpm-lock.yaml ./

# Instalar pnpm y dependencias
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Copiar código fuente
COPY src ./src
COPY public ./public
COPY index.html ./
COPY vite.config.js ./
COPY tsconfig*.json ./
COPY *.config.js ./

# Variables de entorno para build
ARG VITE_API_URL=http://localhost:8080
ARG VITE_APP_ENV=production
ARG VITE_QR_REDIRECT_URL=https://arendel.es/
ARG VITE_ARENDEL_API_URL=https://app.arendel.es/api/arendel/v1
ARG VITE_ENTREGALIA_API_URL=https://app.arendel.es/api/entregalia/v1
ARG VITE_ARENDEL_WS_URL=wss://app.arendel.es/ws/arendel
ARG VITE_ENTREGALIA_WS_URL=wss://app.arendel.es/ws/entregalia
ARG MAPBOX_TOKEN=pk.eyJ1IjoiZW5yaXF1ZXVyaWJlODkyIiwiYSI6ImNtZXR4MjYyaTAxMjEyb3MzOWQybXN6eXYifQ.uzc0oQYmmBi7CJhwF-4XCA

ENV MAPBOX_TOKEN=$MAPBOX_TOKEN
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_APP_ENV=$VITE_APP_ENV
ENV VITE_QR_REDIRECT_URL=$VITE_QR_REDIRECT_URL
ENV VITE_ARENDEL_API_URL=$VITE_ARENDEL_API_URL
ENV VITE_ENTREGALIA_API_URL=$VITE_ENTREGALIA_API_URL
ENV VITE_ARENDEL_WS_URL=$VITE_ARENDEL_WS_URL
ENV VITE_ENTREGALIA_WS_URL=$VITE_ENTREGALIA_WS_URL
# Construir aplicación para producción
RUN pnpm run build

# Etapa 2: Servidor Nginx
FROM nginx:alpine

# Instalar gettext para envsubst
RUN apk add --no-cache gettext curl

# Remover configuración por defecto de nginx
RUN rm /etc/nginx/conf.d/default.conf

# Copiar configuración de nginx como template
COPY nginx.conf.template /etc/nginx/templates/nginx.conf.template

# Copiar archivos build desde etapa anterior
COPY --from=build /app/dist /usr/share/nginx/html

# Script de entrypoint para variables dinámicas
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Exponer puerto
EXPOSE 80

# Variables de entorno por defecto
ENV API_URL=http://backend:8080

# Usar entrypoint personalizado
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
