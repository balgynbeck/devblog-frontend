import { FileText, Search, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: 'articles' | 'search' | 'comments'
  title: string
  description?: string
  className?: string
  children?: React.ReactNode
}

const icons = {
  articles: FileText,
  search: Search,
  comments: MessageSquare,
}

export function EmptyState({ icon = 'articles', title, description, className, children }: EmptyStateProps) {
  const Icon = icons[icon]

  return (
    <div className={cn('flex flex-col items-center justify-center py-12 text-center', className)}>
      <div className="rounded-full bg-muted p-4 mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>
      {description && <p className="text-sm text-muted-foreground max-w-sm">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
