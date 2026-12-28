FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js game.js ./
COPY public ./public
ENV HOSTED=1 PORT=7860
USER node
EXPOSE 7860
CMD ["node", "server.js"]
