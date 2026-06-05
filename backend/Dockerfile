# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Install dependencies first for caching
COPY package*.json ./
RUN npm install

# Copy source files
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript output
RUN npm run build

EXPOSE 5000

# Run migrations and start the server
CMD ["sh", "-c", "npx prisma db push && npm start"]
