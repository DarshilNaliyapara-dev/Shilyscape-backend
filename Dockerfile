# Use the Stable LTS version (Debian Slim variant for better compatibility)
FROM node:22-slim

# Install OpenSSL (Required for Prisma 7)
RUN apt-get update -y && apt-get install -y openssl

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (Clean install)
RUN npm install

# Copy the rest of the app code
COPY . .

# Generate the Prisma Client for the Docker OS
RUN npx prisma generate

ENV PORT=5000
EXPOSE 5000

# Start the app
CMD ["npm", "start"]