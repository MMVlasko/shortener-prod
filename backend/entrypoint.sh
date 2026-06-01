#!/bin/sh

# Ждем PostgreSQL
echo "Waiting for PostgreSQL..."
while ! nc -z postgres 5432; do
    sleep 0.1
done
echo "PostgreSQL started"

# Применяем миграции
python manage.py migrate --noinput

# Запускаем команду
exec "$@"