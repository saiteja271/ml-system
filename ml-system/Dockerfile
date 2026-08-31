FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY . .
EXPOSE 4173
CMD ["npx", "--yes", "serve", "-l", "4173", "."]
