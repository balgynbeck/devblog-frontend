import Link from 'next/link'
import Image from 'next/image'
import { Clock, FileText } from 'lucide-react'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { CategoryBadge } from '@/components/category-badge'
import { UserAvatar } from '@/components/user-avatar'
import { formatDate, getReadTime } from '@/lib/mock-data'
import type { Article } from '@/types'

interface ArticleCardProps {
  article: Article
}

export function ArticleCard({ article }: ArticleCardProps) {
  const readTime = getReadTime(article.content)

  return (
    <Link href={`/articles/${article.slug}`}>
      <Card className="overflow-hidden h-full hover:border-primary/50 transition-colors group">
        {/* Show image only if imageUrl exists */}
        {article.imageUrl ? (
          <div className="relative h-48 overflow-hidden">
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        ) : (
          <div className="h-48 bg-muted/40 flex items-center justify-center border-b border-border">
            <FileText className="h-10 w-10 text-muted-foreground/30" />
          </div>
        )}
        <CardHeader className="space-y-2">
          <CategoryBadge name={article.category.name} slug={article.category.slug} />
          <h3 className="font-semibold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {article.content.replace(/[#`*]/g, '').slice(0, 150)}...
          </p>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserAvatar name={article.author.name} avatar={article.author.avatar} className="h-8 w-8" />
            <div className="text-sm">
              <p className="font-medium">{article.author.name}</p>
              <p className="text-muted-foreground text-xs">{formatDate(article.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{readTime} мин</span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  )
}
