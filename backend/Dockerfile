# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Instalar dependências do sistema
RUN apk add --no-cache openssl

# Copiar package files
COPY package*.json ./
RUN npm ci --only=production

# Copiar prisma e gerar client
COPY prisma ./prisma
RUN npx prisma generate

# Copiar código fonte
COPY src ./src

# Criar diretório de logs
RUN mkdir -p logs

# Usuário não-root
RUN addgroup -g 1001 -S nodejs && adduser -S nodeuser -u 1001
RUN chown -R nodeuser:nodejs /app
USER nodeuser

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:3001/health || exit 1

CMD ["node", "src/server.js"]
