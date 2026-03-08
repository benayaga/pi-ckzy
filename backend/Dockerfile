FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY backend/package*.json ./backend/
RUN npm install
COPY . .
WORKDIR /app/backend
RUN npx prisma generate && npm run build
EXPOSE 3000
CMD ["node", "dist/server.js"]
