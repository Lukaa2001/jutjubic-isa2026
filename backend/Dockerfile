FROM node:20-alpine

RUN apk add --no-cache openssl python3 make g++

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci && npm rebuild bcrypt --build-from-source

COPY prisma ./prisma
RUN npx prisma generate

COPY . .
RUN npm run build

RUN mkdir -p uploads/videos uploads/thumbnails uploads/tmp

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
