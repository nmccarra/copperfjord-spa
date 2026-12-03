# Build stage: install with the lockfile and build the static app with the Node version in .nvmrc.
FROM node:24-alpine AS build
WORKDIR /app
# Dependencies first, so a source change reuses the cached npm ci layer.
COPY package.json package-lock.json ./
RUN npm ci
# Then the source. Lint and tests run in CI, not here.
COPY . .
RUN npm run build

# Runtime stage: nginx serves the built files and proxies /api to the copperfjord API, as the Vite
# dev server does, so the browser sees one origin and the API needs no CORS setup.
FROM nginx:1.29-alpine
# nginx's entrypoint fills ${COPPERFJORD_API_URL} into the template at startup.
ENV COPPERFJORD_API_URL=http://app:8080
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
