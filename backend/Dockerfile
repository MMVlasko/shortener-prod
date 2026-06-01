FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --upgrade pip && \
    pip install -r requirements.txt gunicorn

COPY . .

# Собираем статику
RUN python manage.py collectstatic --noinput

# Скрипт ожидания базы данных
RUN echo '#!/bin/sh\n\
while ! nc -z postgres 5432; do\n\
    echo "Waiting for PostgreSQL..."\n\
    sleep 1\n\
done\n\
echo "PostgreSQL started"\n\
python manage.py migrate --noinput\n\
exec gunicorn shortener.wsgi:application --bind 0.0.0.0:8000' > /entrypoint.sh && chmod +x /entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["/entrypoint.sh"]