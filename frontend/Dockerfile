FROM node:22-alpine

WORKDIR /app

ARG VITE_API_URL=http://localhost:4000/api
ENV VITE_API_URL=$VITE_API_URL

COPY package.json package-lock.json* ./
COPY frontend/package.json frontend/package.json
RUN npm install

COPY frontend ./frontend

WORKDIR /app/frontend

RUN npm run build

EXPOSE 4173

CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
