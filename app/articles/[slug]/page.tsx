'use client'

import { useState, use, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { ArrowLeft, Calendar, Clock, Edit, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { CategoryBadge } from '@/components/category-badge'
import { UserAvatar } from '@/components/user-avatar'
import { CommentItem } from '@/components/comment-item'
import { EmptyState } from '@/components/empty-state'
import { CodeBlock } from '@/components/code-block'
import { getArticle, deleteArticle, createComment, deleteComment } from '@/lib/api'
import type { Article, Comment } from '@/types'

interface PageProps {
  params: Promise<{ slug: string }>
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getReadTime(content: string) {
  const words = content.split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`[^`]+`|\[.*?\]\(.*?\))/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={idx} className="font-semibold">{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*'))
      return <em key={idx}>{part.slice(1, -1)}</em>
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={idx} className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-rose-400">{part.slice(1, -1)}</code>
    const link = part.match(/^\[(.*?)\]\((.*?)\)$/)
    if (link)
      return <a key={idx} href={link[2]} className="text-primary underline underline-offset-2 hover:opacity-80" target="_blank" rel="noreferrer">{link[1]}</a>
    return part
  })
}

function renderMarkdown(content: string): React.ReactNode[] {
  const elements: React.ReactNode[] = []
  const lines = content.split('\n')
  let i = 0
  let listItems: React.ReactNode[] = []
  let olItems: React.ReactNode[] = []

  const flushUl = () => {
    if (listItems.length > 0) {
      elements.push(<ul key={`ul-${i}`} className="list-disc ml-6 mb-4 space-y-1">{listItems}</ul>)
      listItems = []
    }
  }
  const flushOl = () => {
    if (olItems.length > 0) {
      elements.push(<ol key={`ol-${i}`} className="list-decimal ml-6 mb-4 space-y-1">{olItems}</ol>)
      olItems = []
    }
  }
  const flush = () => { flushUl(); flushOl() }

  while (i < lines.length) {
    const line = lines[i]

    // Fenced code block — detect ``` at start (with optional leading spaces)
    if (line.trimStart().startsWith('```')) {
      flush()
      const lang = line.trimStart().slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      elements.push(
        <CodeBlock key={`code-${i}`} code={codeLines.join('\n')} language={lang || undefined} />
      )
      i++
      continue
    }

    // Blockquote
    if (line.startsWith('> ')) {
      flush()
      elements.push(
        <blockquote key={i} className="border-l-4 border-primary/40 pl-4 italic text-muted-foreground my-3">
          {renderInline(line.slice(2))}
        </blockquote>
      )
    }
    // HR
    else if (line.match(/^---+$/)) {
      flush()
      elements.push(<hr key={i} className="my-6 border-border" />)
    }
    // H1
    else if (line.startsWith('# ')) {
      flush()
      elements.push(<h1 key={i} className="text-3xl font-bold mt-8 mb-4 leading-tight">{renderInline(line.slice(2))}</h1>)
    }
    // H2
    else if (line.startsWith('## ')) {
      flush()
      elements.push(<h2 key={i} className="text-2xl font-semibold mt-6 mb-3 leading-tight">{renderInline(line.slice(3))}</h2>)
    }
    // H3
    else if (line.startsWith('### ')) {
      flush()
      elements.push(<h3 key={i} className="text-xl font-semibold mt-5 mb-2">{renderInline(line.slice(4))}</h3>)
    }
    // H4
    else if (line.startsWith('#### ')) {
      flush()
      elements.push(<h4 key={i} className="text-lg font-semibold mt-4 mb-2">{renderInline(line.slice(5))}</h4>)
    }
    // UL
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      flushOl()
      listItems.push(<li key={i}>{renderInline(line.slice(2))}</li>)
    }
    // OL
    else if (/^\d+\.\s/.test(line)) {
      flushUl()
      olItems.push(<li key={i}>{renderInline(line.replace(/^\d+\.\s/, ''))}</li>)
    }
    // Empty
    else if (!line.trim()) {
      flush()
      elements.push(<div key={i} className="mb-2" />)
    }
    // Paragraph
    else {
      flush()
      elements.push(<p key={i} className="mb-4 leading-relaxed">{renderInline(line)}</p>)
    }
    i++
  }

  flush()
  return elements
}

export default function ArticleDetailPage({ params }: PageProps) {
  const { slug } = use(params)
  const router = useRouter()
  const { data: session } = useSession()

  const [article, setArticle] = useState<Article | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])

  useEffect(() => {
    setIsLoading(true)
    getArticle(slug)
      .then((art) => {
        setArticle(art)
        setComments(art.comments || [])
      })
      .catch(() => setNotFound(true))
      .finally(() => setIsLoading(false))
  }, [slug])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (notFound || !article) {
    return (
      <div className="container mx-auto px-4 py-16">
        <EmptyState
          icon="articles"
          title="Статья не найдена"
          description="Возможно, она была удалена или перемещена"
        >
          <Button asChild>
            <Link href="/articles">Вернуться к статьям</Link>
          </Button>
        </EmptyState>
      </div>
    )
  }

  const isAuthor = session?.user?.id === article.author.id
  const isAdmin = session?.user?.role === 'ADMIN'
  const canEdit = isAuthor || isAdmin

  const handleDelete = async () => {
    if (!session?.user?.accessToken) return
    setIsDeleting(true)
    try {
      await deleteArticle(article.id, session.user.accessToken)
      toast.success('Статья успешно удалена')
      router.push('/articles')
    } catch {
      toast.error('Ошибка при удалении статьи')
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
    }
  }

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !session?.user?.accessToken) return
    setIsSubmittingComment(true)
    try {
      const newComment = await createComment(article.id, commentText.trim(), session.user.accessToken)
      setComments((prev) => [...prev, newComment])
      setCommentText('')
      toast.success('Комментарий добавлен')
    } catch {
      toast.error('Ошибка при добавлении комментария')
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!session?.user?.accessToken) return
    try {
      await deleteComment(commentId, session.user.accessToken)
      setComments((prev) => prev.filter((c) => c.id !== commentId))
      toast.success('Комментарий удалён')
    } catch {
      toast.error('Ошибка при удалении комментария')
    }
  }

  const readTime = getReadTime(article.content)

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button asChild variant="ghost" className="mb-6 -ml-2">
        <Link href="/articles">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад к статьям
        </Link>
      </Button>

      <article>
        <header className="mb-8">
          <CategoryBadge name={article.category.name} slug={article.category.slug} className="mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-balance">{article.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
            <div className="flex items-center gap-2">
              <UserAvatar name={article.author.name} avatar={article.author.avatar} className="h-8 w-8" />
              <span className="font-medium text-foreground">{article.author.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(article.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{readTime} мин чтения</span>
            </div>
          </div>

          {canEdit && (
            <div className="flex gap-2 mb-6">
              <Button asChild variant="outline" size="sm">
                <Link href={`/articles/${article.slug}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Редактировать
                </Link>
              </Button>
              <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Удалить
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Удалить статью?</DialogTitle>
                    <DialogDescription>
                      Это действие нельзя отменить. Статья будет удалена навсегда.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Отмена</Button>
                    <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                      {isDeleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Удалить
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </header>

        {article.imageUrl && (
          <div className="relative aspect-video rounded-lg overflow-hidden mb-8">
            <Image src={article.imageUrl} alt={article.title} fill className="object-cover" priority />
          </div>
        )}

        <div className="prose prose-invert max-w-none mb-12">
          {renderMarkdown(article.content)}
        </div>
      </article>

      {article.published && <section className="border-t border-border pt-8">
        <h2 className="text-xl font-semibold mb-6">Комментарии ({comments.length})</h2>

        {session ? (
          <div className="mb-8">
            <div className="flex gap-3">
              <UserAvatar name={session.user.name} avatar={session.user.avatar} className="h-10 w-10 flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <Textarea
                  placeholder="Напишите комментарий..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                />
                <Button onClick={handleSubmitComment} disabled={!commentText.trim() || isSubmittingComment}>
                  {isSubmittingComment && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Отправить
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-muted/50 rounded-lg p-6 text-center mb-8">
            <p className="text-muted-foreground mb-4">Войдите, чтобы оставить комментарий</p>
            <Button asChild>
              <Link href="/auth/login">Войти</Link>
            </Button>
          </div>
        )}

        {comments.length > 0 ? (
          <div className="divide-y divide-border">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                canDelete={session?.user?.id === comment.author.id || session?.user?.role === 'ADMIN'}
                onDelete={handleDeleteComment}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon="comments" title="Комментариев пока нет" description="Будьте первым, кто оставит комментарий!" />
        )}
      </section>}
    </div>
  )
}