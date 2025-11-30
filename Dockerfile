# # Build stage
# FROM node:20 AS build-stage

# WORKDIR /app

# COPY package*.json ./

# ARG VITE_API_URL
# ENV VITE_API_URL=$VITE_API_URL
# ENV NODE_ENV=development

# # Install semua deps termasuk devDependencies
# RUN npm ci --include=dev

# COPY . .

# # Generate .env.production
# RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production

# # TYPE CHECK pakai local binary (tidak lewat internet)
# RUN ./node_modules/.bin/vue-tsc --build

# # Vite build
# RUN npm run build

# # Production stage
# FROM nginx:alpine AS production-stage

# RUN rm -rf /usr/share/nginx/html/*
# COPY --from=build-stage /app/dist /usr/share/nginx/html
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# EXPOSE 80
# HEALTHCHECK CMD wget -qO- http://localhost:80 || exit 1

# CMD ["nginx", "-g", "daemon off;"]

FROM node:20 AS build-stage

WORKDIR /app

COPY package*.json ./

ARG VITE_API_URL
ARG VITE_BE2_API_URL

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_BE2_API_URL=$VITE_BE2_API_URL

RUN npm ci

COPY . .

RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production && \
    echo "VITE_BE2_API_URL=$VITE_BE2_API_URL" >> .env.production

RUN npm run build

FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
