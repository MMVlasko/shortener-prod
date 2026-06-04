# Fronend для проекта Shortener

### Запуск

1. Для production-запуска через `docker compose` создать в корне проекта файл `.env`:
```
CADDY_DOMAIN={ваш домен}
SECRET_KEY={секрет Django}
```

2. Собрать и запустить контейнеры:
```
docker compose build build-spa django
docker compose up
```

3. `caddy` обслуживает:
- SPA по `https://{CADDY_DOMAIN}`
- API по `https://{CADDY_DOMAIN}/api/...`
- короткие ссылки по `https://{CADDY_DOMAIN}/{short}`

4. Остановка контейнеров:
```
docker compose down
```

### Локальная разработка

Фронтенд ходит в API по same-origin путям `/api/...`, поэтому в production отдельный `VITE_API_URL` не нужен.

Для локальной разработки без Docker:
```
npm install
npm run dev
```

### Страницы

1. Главная `/` (`components/LinkCreator.vue`). Создание короткой ссылки и вывод QR-кода. Кнопки 
Вход и Регистрация/Личный кабинет и Выйти.

![illustrations/LinkCreator.png](illustrations/LinkCreator.png)

2. Вход `/login` (`components/Login.vue`).

![illustrations/Login.png](illustrations/Login.png)

3. Регистрация `/register` (`components/Register.vue`).

![illustrations/Register.png](illustrations/Register.png)

4. Личный кабинет `/lk` (`components/Lk.vue`). Данные профиля, кнопки редактирования и удаления профиля,
Таблица с созданными ссылками, кнопки их удаления и получения информации.

![illustrations/Lk1.png](illustrations/Lk1.png)
![illustrations/Lk2.png](illustrations/Lk2.png)

5. Страница редактирования профиля `/edit-profile` (`components/EditProfile.vue`).

![illustrations/EditProfile.png](illustrations/EditProfile.png)

6. Подробные сведения о короткой ссылке `/link/{short-alias}` (`components/Link.vue`). Данные о ссылке,
строка редактирования оригинальной ссылки, таблица с данными о переходах по этой ссылке.

![illustrations/Link1.png](illustrations/Link1.png)
![illustrations/Link2.png](illustrations/Link2.png)
