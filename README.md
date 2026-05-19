# YAFI Task Tracker

Локальный task tracker для внутренней сети. Администратор создаёт пользователей, назначает задачи и контролирует сроки, сотрудник работает со своими задачами и статусами.

---

## 🐳 Запуск через Docker
Проект работает в Docker и теперь поддерживает только контейнерный запуск. Это основной и рекомендуемый способ работы.

### Сборка и запуск
```powershell
docker compose up --build
```

### Фоновый режим
```powershell
docker compose up -d --build
```

### Перезапуск контейнера
```powershell
docker compose restart
```

### Остановка
```powershell
docker compose down
```

### Удаление контейнера и данных SQLite
```powershell
docker compose down -v
```

### Доступ
- Приложение: `http://localhost:8000`
- Swagger API: `http://localhost:8000/docs`
- Пароль от админки: 'admin123'

---

## ✨ Основные изменения
- Docker-only запуск через `docker compose`
- Удалены устаревшие локальные Windows-скрипты в пользу контейнерной среды
- Новый React/Vite фронтенд с современным календарным интерфейсом
- Два режима календаря:
  - `Week` — горизонтальная недельная лента задач
  - `Month` — полный месячный вид с датами, задачами и drag/drop на день
- Backend на FastAPI + JWT аутентификация + SQLite

---

## 📦 Структура проекта
- `app/` — backend, API, модели, схемы и безопасность
- `frontend/` — React + Vite frontend
- `alembic/` — миграции базы данных
- `tests/` — backend-тесты
- `.env.example` — пример конфигурации
- `Dockerfile` — контейнерная сборка
- `docker-compose.yml` — локальный запуск
- `.dockerignore` — исключения для Docker build context

---

## 🧪 Тесты
```powershell
pytest -q
```

---

## 🌐 Доступ из локальной сети
Чтобы открыть доступ из сети:
1. Узнайте IP машины: `ipconfig`
2. Откройте порт `8000` в фаерволе:
```powershell
netsh advfirewall firewall add rule name="TaskTracker8000" dir=in action=allow protocol=TCP localport=8000
```
3. Используйте адрес:
`http://<IP_машины>:8000`

Контейнер должен пробрасывать порт `8000` наружу, чтобы приложение было доступно извне.

---

## 📝 Быстрый старт на новом ПК
1. Установите Docker Desktop
2. Клонируйте репозиторий
3. Перейдите в папку проекта
4. Запустите:
```powershell
docker compose up --build
```
5. Откройте `http://localhost:8000`
