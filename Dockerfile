FROM node:24 AS build
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build with custom mode
COPY . .
RUN npm run build

FROM nginx:1.31.10-alpine AS runtime

# Copy custom nginx configuration
COPY ./nginx/nginx.conf /etc/nginx/nginx.conf

# Copy built files to Nginx's web root
COPY --from=build /app/dist /usr/share/nginx/html
