FROM node:18-alpine

WORKDIR /usr/src/app

COPY package.json ./
COPY .npmrc ./
RUN npm install --omit=dev --registry=https://registry.npmjs.org/

COPY . .

ENV NODE_ENV=production
EXPOSE 4000

CMD ["npm", "start"]
