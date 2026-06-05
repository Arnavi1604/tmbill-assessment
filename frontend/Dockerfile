# frontend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Set dynamic environment variable for docker environment
ENV NEXT_PUBLIC_BACKEND_URL=http://localhost:5000

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
