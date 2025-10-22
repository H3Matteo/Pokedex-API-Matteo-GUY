FROM node:20-bullseye

WORKDIR /usr/src/app

RUN apt-get update && apt-get install -y build-essential python3 libsqlite3-dev

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

CMD ["node", "src/index.js"]
