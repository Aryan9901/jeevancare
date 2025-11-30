# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY turbo.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/user-service/package.json ./apps/user-service/

# Install dependencies
RUN npm install

# Copy source code
COPY packages/shared ./packages/shared
COPY apps/user-service ./apps/user-service

# Build
RUN npm run build --workspace=@aarogya/shared
RUN npm run build --workspace=@aarogya/user-service

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/user-service/package.json ./apps/user-service/

# Install production dependencies only
RUN npm install --production

# Copy built files
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/apps/user-service/dist ./apps/user-service/dist

# Set environment
ENV NODE_ENV=production

# Expose port
EXPOSE 3000

# Start service
CMD ["node", "apps/user-service/dist/main.js"]
