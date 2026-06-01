# Стадия 1: Сборка Vue приложения
FROM node:20-alpine AS builder

WORKDIR /app

# Копируем package.json и устанавливаем зависимости
COPY package*.json ./
RUN npm ci --omit=dev || npm install

# Копируем исходный код
COPY . .

# Собираем приложение
RUN npm run build

# Стадия 2: Сервер Nginx для отдачи статики
FROM nginx:alpine

# Копируем собранные файлы из стадии builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Копируем конфиг nginx (опционально)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]