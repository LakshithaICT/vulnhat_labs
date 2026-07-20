FROM node:22-slim AS build
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY resolve-host-gateway.sh /docker-entrypoint.d/50-resolve-host-gateway.sh
RUN chmod +x /docker-entrypoint.d/50-resolve-host-gateway.sh
EXPOSE 80
