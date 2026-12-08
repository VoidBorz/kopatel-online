FROM node:18-alpine
WORKDIR /app
COPY package.json server.js config.json ./
COPY lib ./lib
COPY public ./public
COPY data ./data
ENV PORT=3000
EXPOSE 3000
CMD ["node", "server.js"]