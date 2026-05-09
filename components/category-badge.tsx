import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface CategoryBadgeProps {
  name: string
  slug?: string
  className?: string
}

const categoryColors: Record<string, string> = {
  frontend: 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30',
  backend: 'bg-green-500/20 text-green-400 hover:bg-green-500/30',
  devops: 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30',
  database: 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30',
  mobile: 'bg-pink-500/20 text-pink-400 hover:bg-pink-500/30',
  'ai-ml': 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30',
}

export function CategoryBadge({ name, slug, className }: CategoryBadgeProps) {
  const colorClass = slug ? categoryColors[slug] || 'bg-muted text-muted-foreground' : 'bg-muted text-muted-foreground'

  return (
    <Badge variant="secondary" className={cn('font-medium', colorClass, className)}>
      {name}
    </Badge>
  )
}
