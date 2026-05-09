# DevBlog Frontend

Фронтенд для платформы **DevBlog** — блога для разработчиков, где можно публиковать и читать статьи о программировании, DevOps, базах данных и многом другом.

> 🔗 **Live Demo:** [https://devblog.vercel.app](https://devblog.vercel.app)  
> 🔗 **Backend API:** [https://devblog-api.onrender.com/api/docs](https://devblog-api.onrender.com/api/docs)

---

## 🖼 Скриншоты

| Главная | Статьи | Редактор |
|---------|--------|----------|
| ![home](public/screenshots/home.png) | ![articles](public/screenshots/articles.png) | ![editor](public/screenshots/editor.png) |

---

## 🛠 Технологии

| Технология | Назначение |
|-----------|------------|
| Next.js 15 (App Router) | Фреймворк, страницы, роутинг |
| NextAuth.js v5 | Аутентификация, JWT-сессии |
| Tailwind CSS | Стилизация |
| shadcn/ui | UI-компоненты |
| React Hook Form + Zod | Валидация форм |
| Cloudinary | Загрузка изображений |
| next-themes | Светлая / тёмная тема |

---

## 🚀 Локальный запуск

### 1. Клонировать репозиторий
```bash
git clone https://github.com/your-username/devblog-frontend.git
cd devblog-frontend
```

### 2. Установить зависимости
```bash
npm install
# или
pnpm install
```

### 3. Настроить переменные окружения
```bash
cp .env.example .env.local
```

Отредактировать `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXTAUTH_URL=http://localhost:3000
AUTH_SECRET=your-secret-minimum-32-characters
NEXTAUTH_SECRET=your-secret-minimum-32-characters
```

### 4. Запустить dev-сервер
```bash
npm run dev
```

Приложение будет доступно по адресу: [http://localhost:3000](http://localhost:3000)

> ⚠️ Убедитесь, что Backend API также запущен (по умолчанию на порту 3001).  
> Инструкция: [devblog-backend/README.md](../devblog-backend/README.md)

---

## 📁 Структура проекта

```
/app
  /(auth)          — страницы входа и регистрации
  /(protected)     — защищённые страницы (dashboard, редактор)
  /articles        — список и детальные страницы статей
  /api/auth        — NextAuth route handler
/components        — переиспользуемые компоненты
/lib               — API-клиент, утилиты
/types             — TypeScript-интерфейсы
```

---

## 🌐 Деплой на Vercel

1. Импортировать репозиторий на [vercel.com](https://vercel.com)
2. Добавить переменные окружения в Vercel Dashboard:
   - `NEXT_PUBLIC_API_URL` — URL задеплоенного NestJS бэкенда
   - `NEXTAUTH_URL` — URL вашего Vercel-приложения
   - `AUTH_SECRET` — секретный ключ (минимум 32 символа)
3. Нажать **Deploy**

---

## 🤖 AI-инструменты

В процессе разработки использовались:
- **Claude (Anthropic)** — генерация компонентов, отладка ошибок, архитектурные решения
- **v0.dev** — прототипирование UI-компонентов
- **GitHub Copilot** — автодополнение кода

Весь сгенерированный код проверялся, адаптировался под нужды проекта и полностью понятен автору.
