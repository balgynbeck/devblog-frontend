'use client'

import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/user-avatar'
import { formatDate } from '@/lib/mock-data'
import type { Comment } from '@/types'

interface CommentItemProps {
  comment: Comment
  canDelete?: boolean
  onDelete?: (id: string) => void
}

export function CommentItem({ comment, canDelete, onDelete }: CommentItemProps) {
  return (
    <div className="flex gap-4 py-4 border-b border-border last:border-0">
      <UserAvatar name={comment.author.name} avatar={comment.author.avatar} className="h-10 w-10 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{comment.author.name}</span>
            <span className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</span>
          </div>
          {canDelete && onDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(comment.id)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Удалить комментарий</span>
            </Button>
          )}
        </div>
        <p className="text-sm text-foreground">{comment.content}</p>
      </div>
    </div>
  )
}
