import type { Article, Category, User, Comment } from '@/types'

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Александр Иванов',
    email: 'alex@example.com',
    role: 'ADMIN',
    avatar: 'https://picsum.photos/seed/user1/100/100',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Мария Петрова',
    email: 'maria@example.com',
    role: 'USER',
    avatar: 'https://picsum.photos/seed/user2/100/100',
    createdAt: '2024-02-20T14:30:00Z',
  },
  {
    id: '3',
    name: 'Дмитрий Сидоров',
    email: 'dmitry@example.com',
    role: 'USER',
    avatar: 'https://picsum.photos/seed/user3/100/100',
    createdAt: '2024-03-10T09:15:00Z',
  },
]

export const mockCategories: Category[] = [
  { id: '1', name: 'Frontend', slug: 'frontend' },
  { id: '2', name: 'Backend', slug: 'backend' },
  { id: '3', name: 'DevOps', slug: 'devops' },
  { id: '4', name: 'Database', slug: 'database' },
  { id: '5', name: 'Mobile', slug: 'mobile' },
  { id: '6', name: 'AI/ML', slug: 'ai-ml' },
]

export const mockComments: Comment[] = [
  {
    id: '1',
    content: 'Отличная статья! Очень помогла разобраться в теме.',
    author: mockUsers[1],
    articleId: '1',
    createdAt: '2024-03-16T14:30:00Z',
  },
  {
    id: '2',
    content: 'Спасибо за подробное объяснение. Было бы здорово увидеть продолжение.',
    author: mockUsers[2],
    articleId: '1',
    createdAt: '2024-03-17T09:15:00Z',
  },
  {
    id: '3',
    content: 'Интересный подход, попробую применить в своем проекте.',
    author: mockUsers[0],
    articleId: '2',
    createdAt: '2024-03-18T16:45:00Z',
  },
]

export const mockArticles: Article[] = [
  {
    id: '1',
    title: 'Введение в React Server Components',
    slug: 'vvedenie-v-react-server-components',
    content: `# Введение в React Server Components

React Server Components (RSC) — это новая архитектура для React-приложений, которая позволяет рендерить компоненты на сервере.

## Преимущества RSC

- **Уменьшение размера бандла**: Серверные компоненты не включаются в JavaScript-бандл клиента
- **Прямой доступ к данным**: Можно напрямую обращаться к базе данных и файловой системе
- **Автоматическое code-splitting**: React автоматически разделяет код

## Пример использования

\`\`\`tsx
// Это серверный компонент по умолчанию в Next.js 14
async function ArticleList() {
  const articles = await db.articles.findMany()
  return (
    <ul>
      {articles.map(article => (
        <li key={article.id}>{article.title}</li>
      ))}
    </ul>
  )
}
\`\`\`

## Когда использовать клиентские компоненты

Используйте директиву \`'use client'\` когда вам нужны:
- Обработчики событий (onClick, onChange)
- Хуки состояния (useState, useEffect)
- Браузерные API

Server Components — это будущее React-разработки!`,
    imageUrl: 'https://picsum.photos/seed/article1/800/400',
    published: true,
    author: mockUsers[0],
    category: mockCategories[0],
    comments: [mockComments[0], mockComments[1]],
    createdAt: '2024-03-15T10:00:00Z',
  },
  {
    id: '2',
    title: 'Микросервисы на Go: практическое руководство',
    slug: 'mikroservisy-na-go-prakticheskoe-rukovodstvo',
    content: `# Микросервисы на Go

Go отлично подходит для создания микросервисов благодаря своей производительности и простоте.

## Почему Go?

- Компилируется в один бинарник
- Отличная поддержка конкурентности
- Быстрый старт приложения
- Минимальное потребление памяти

## Базовая структура сервиса

\`\`\`go
package main

import (
    "log"
    "net/http"
)

func main() {
    http.HandleFunc("/health", healthHandler)
    log.Fatal(http.ListenAndServe(":8080", nil))
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(http.StatusOK)
    w.Write([]byte("OK"))
}
\`\`\`

Go — отличный выбор для бэкенда!`,
    imageUrl: 'https://picsum.photos/seed/article2/800/400',
    published: true,
    author: mockUsers[1],
    category: mockCategories[1],
    comments: [mockComments[2]],
    createdAt: '2024-03-14T15:30:00Z',
  },
  {
    id: '3',
    title: 'Docker и Kubernetes для начинающих',
    slug: 'docker-i-kubernetes-dlya-nachinayushchih',
    content: `# Docker и Kubernetes

Контейнеризация изменила подход к развертыванию приложений.

## Docker: основы

Docker позволяет упаковать приложение со всеми зависимостями в контейнер.

\`\`\`dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "start"]
\`\`\`

## Kubernetes: оркестрация

Kubernetes управляет контейнерами в продакшене:
- Автоматическое масштабирование
- Self-healing
- Rolling updates

Изучайте DevOps — это важно!`,
    imageUrl: 'https://picsum.photos/seed/article3/800/400',
    published: true,
    author: mockUsers[2],
    category: mockCategories[2],
    comments: [],
    createdAt: '2024-03-13T09:00:00Z',
  },
  {
    id: '4',
    title: 'PostgreSQL: оптимизация запросов',
    slug: 'postgresql-optimizaciya-zaprosov',
    content: `# Оптимизация PostgreSQL

Производительность базы данных критична для любого приложения.

## Индексы

Правильные индексы — ключ к быстрым запросам:

\`\`\`sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_articles_created ON articles(created_at DESC);
\`\`\`

## EXPLAIN ANALYZE

Всегда анализируйте план выполнения запроса:

\`\`\`sql
EXPLAIN ANALYZE SELECT * FROM articles WHERE category_id = 1;
\`\`\`

Оптимизируйте свои запросы!`,
    imageUrl: 'https://picsum.photos/seed/article4/800/400',
    published: true,
    author: mockUsers[0],
    category: mockCategories[3],
    comments: [],
    createdAt: '2024-03-12T11:30:00Z',
  },
  {
    id: '5',
    title: 'TypeScript 5: новые возможности',
    slug: 'typescript-5-novye-vozmozhnosti',
    content: `# TypeScript 5

TypeScript 5 принес много улучшений для разработчиков.

## Декораторы

Теперь декораторы работают без флагов:

\`\`\`typescript
function log(target: any, key: string) {
  console.log(\`Called \${key}\`)
}

class Service {
  @log
  getData() {
    return []
  }
}
\`\`\`

## const Type Parameters

\`\`\`typescript
function createTuple<const T extends readonly unknown[]>(items: T): T {
  return items
}
\`\`\`

TypeScript делает JavaScript лучше!`,
    imageUrl: 'https://picsum.photos/seed/article5/800/400',
    published: true,
    author: mockUsers[1],
    category: mockCategories[0],
    comments: [],
    createdAt: '2024-03-11T14:00:00Z',
  },
  {
    id: '6',
    title: 'Нейросети в продакшене: практика ML',
    slug: 'nejroseti-v-prodakshene-praktika-ml',
    content: `# ML в продакшене

Развертывание моделей машинного обучения требует особого подхода.

## MLOps

Основные практики MLOps:
- Версионирование моделей
- A/B тестирование
- Мониторинг качества

## Инструменты

- MLflow для управления экспериментами
- Kubeflow для оркестрации
- TensorFlow Serving для инференса

AI меняет мир разработки!`,
    imageUrl: 'https://picsum.photos/seed/article6/800/400',
    published: true,
    author: mockUsers[2],
    category: mockCategories[5],
    comments: [],
    createdAt: '2024-03-10T16:45:00Z',
  },
  {
    id: '7',
    title: 'React Native vs Flutter: сравнение в 2024',
    slug: 'react-native-vs-flutter-sravnenie-2024',
    content: `# React Native vs Flutter

Выбор фреймворка для мобильной разработки — важное решение.

## React Native

Плюсы:
- JavaScript/TypeScript
- Большое сообщество
- Интеграция с React

## Flutter

Плюсы:
- Высокая производительность
- Собственный рендеринг
- Красивые виджеты

Оба фреймворка отлично подходят для кроссплатформенной разработки!`,
    imageUrl: 'https://picsum.photos/seed/article7/800/400',
    published: true,
    author: mockUsers[0],
    category: mockCategories[4],
    comments: [],
    createdAt: '2024-03-09T10:30:00Z',
  },
  {
    id: '8',
    title: 'GraphQL vs REST: когда что использовать',
    slug: 'graphql-vs-rest-kogda-chto-ispolzovat',
    content: `# GraphQL vs REST

Оба подхода имеют свои применения.

## REST

Идеален для:
- Простых CRUD операций
- Кэширования на уровне HTTP
- Публичных API

## GraphQL

Идеален для:
- Сложных связанных данных
- Мобильных приложений
- Гибких запросов

Выбирайте инструмент под задачу!`,
    imageUrl: 'https://picsum.photos/seed/article8/800/400',
    published: true,
    author: mockUsers[1],
    category: mockCategories[1],
    comments: [],
    createdAt: '2024-03-08T12:00:00Z',
  },
  {
    id: '9',
    title: 'CI/CD с GitHub Actions',
    slug: 'ci-cd-s-github-actions',
    content: `# GitHub Actions

Автоматизация — ключ к эффективной разработке.

## Базовый workflow

\`\`\`yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm test
\`\`\`

Автоматизируйте все!`,
    imageUrl: 'https://picsum.photos/seed/article9/800/400',
    published: true,
    author: mockUsers[2],
    category: mockCategories[2],
    comments: [],
    createdAt: '2024-03-07T09:15:00Z',
  },
  {
    id: '10',
    title: 'Redis: кэширование и очереди',
    slug: 'redis-keshirovanie-i-ocheredi',
    content: `# Redis

Redis — универсальное хранилище данных в памяти.

## Кэширование

\`\`\`javascript
await redis.set('user:1', JSON.stringify(user), 'EX', 3600)
const cached = await redis.get('user:1')
\`\`\`

## Очереди

Redis отлично подходит для очередей задач с Bull или BullMQ.

Redis ускоряет приложения!`,
    imageUrl: 'https://picsum.photos/seed/article10/800/400',
    published: true,
    author: mockUsers[0],
    category: mockCategories[3],
    comments: [],
    createdAt: '2024-03-06T14:30:00Z',
  },
]

export function getReadTime(content: string): number {
  const wordsPerMinute = 200
  const words = content.split(/\s+/).length
  return Math.ceil(words / wordsPerMinute)
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
