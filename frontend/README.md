# Fronend для проекта Shortener

### Запуск

1. Создать в корне проекта файл `.env`:
```
VITE_API_URL={адрес бекенда, например, http://localhost:8080}
```

2. Собрать и запустить контейнер:
```
docker-compose build --no-cache
docker-compose up
```

3. Остановка контейнера:
```
docker-compose down
```

4. Для запуска в режиме `prod` вместо `dev` в файле `Dockerfile` заменить

```
CMD ["npm", "run", "dev"]
```

на

```
CMD ["npm", "run", "build"]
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
