# build stage
FROM node:20-alpine AS build
WORKDIR /app

ARG VITE_API_BASE_URL
ARG VITE_STATS_POLL_MS

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_STATS_POLL_MS=$VITE_STATS_POLL_MS

COPY package*.json ./
RUN npm install && \
    npm install @rollup/rollup-linux-x64-musl --save-optional --force || true
COPY . .
RUN npm run build

# runtime stage
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]