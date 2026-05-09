'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { ArrowRight, BookOpen, PenSquare, TrendingUp, Users, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ArticleCard } from '@/components/article-card'
import { CategoryBadge } from '@/components/category-badge'
import { getArticles, getCategories } from '@/lib/api'
import type { Article, Category } from '@/types'

export default function HomePage() {
  const { data: session } = useSession()
  const [articles, setArticles] = useState<Article[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    getArticles(1).then((data) => setArticles(data.data.slice(0, 6))).catch(() => {})
    getCategories().then(setCategories).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-24 md:py-36 overflow-hidden">
        {/* Animated grid background */}
        <div className="absolute inset-0 hero-grid-bg opacity-40" />
        {/* Gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-2xl" />

        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm font-medium mb-6 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Платформа для разработчиков
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-balance leading-none">
              Блог для{' '}
              <span className="relative">
                <span className="text-primary">разработчиков</span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                  <path d="M2 8C50 3 100 10 150 6C200 2 250 9 298 5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-primary/40"/>
                </svg>
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto text-pretty leading-relaxed">
              Делитесь знаниями, учитесь у других и развивайтесь вместе с сообществом.
              Статьи о frontend, backend, DevOps и многом другом.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gap-2 shadow-lg shadow-primary/20">
                <Link href="/articles">
                  <BookOpen className="h-5 w-5" />
                  Читать статьи
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="gap-2 backdrop-blur-sm">
                <Link href="/articles/new">
                  <PenSquare className="h-5 w-5" />
                  Начать писать
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center gap-8 mt-12 pt-8 border-t border-border/50">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">∞</div>
                <div className="text-xs text-muted-foreground mt-0.5">Статей</div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <div className="flex items-center gap-1.5 justify-center">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="text-2xl font-bold">Open</span>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">Открытая платформа</div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <div className="flex items-center gap-1.5 justify-center">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="text-2xl font-bold">Dev</span>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">Сообщество</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-10 border-y border-border bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-muted-foreground uppercase tracking-wider text-sm">Категории</h2>
              <Link
                href="/articles"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                Все статьи
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide flex-wrap">
              {categories.map((category) => (
                <Link key={category.id} href={`/articles?category=${category.slug}`}>
                  <CategoryBadge
                    name={category.name}
                    slug={category.slug}
                    className="text-sm px-4 py-2 whitespace-nowrap cursor-pointer hover:scale-105 transition-transform"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Articles */}
      {articles.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl font-bold">Последние статьи</h2>
                <p className="text-muted-foreground text-sm mt-1">Свежие публикации от сообщества</p>
              </div>
              <Button asChild variant="ghost">
                <Link href="/articles" className="flex items-center gap-2">
                  Смотреть все
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Feature highlights */}
      <section className="py-16 border-t border-border bg-muted/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold mb-3">Всё что нужно разработчику</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Удобный инструмент для публикации технических статей с поддержкой Markdown и подсветкой кода
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="group rounded-xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Markdown редактор</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Пишите статьи в Markdown с живым превью. Поддержка заголовков, кода, списков и многого другого.
              </p>
            </div>
            <div className="group rounded-xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
                <svg className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Подсветка кода</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Код отображается красиво с подсветкой синтаксиса и кнопкой копирования для всех популярных языков.
              </p>
            </div>
            <div className="group rounded-xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all">
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                <Users className="h-5 w-5 text-green-500" />
              </div>
              <h3 className="font-semibold mb-2">Сообщество</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Комментируйте статьи, делитесь знаниями и учитесь у других разработчиков.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA — только если не залогинен */}
      {!session && (
        <section className="py-16 border-t border-border">
          <div className="container mx-auto px-4">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 p-8 md:p-12 text-center">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <h2 className="text-2xl md:text-3xl font-bold mb-4">
                  Готовы поделиться своими знаниями?
                </h2>
                <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                  Присоединяйтесь к сообществу авторов DevBlog. Пишите статьи, получайте обратную связь
                  и помогайте другим разработчикам расти.
                </p>
                <Button asChild size="lg" className="shadow-lg shadow-primary/20">
                  <Link href="/auth/register">
                    Создать аккаунт
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">DB</span>
              </div>
              <span className="font-semibold">DevBlog</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2024 DevBlog. Создано с любовью к разработке.
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        .hero-grid-bg {
          background-image:
            linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px);
          background-size: 4rem 4rem;
          mask-image: radial-gradient(ellipse 80% 60% at 50% 50%, black 40%, transparent 100%);
        }
      `}</style>
    </div>
  )
}
