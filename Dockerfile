#Image associated with the development environment
FROM node:20-alpine AS dev
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install
COPY . .
EXPOSE 3000
ENV NODE_OPTIONS="--max-old-space-size=2048"
CMD ["yarn", "start:dev"]
