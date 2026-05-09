import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  name: string
  avatar?: string
  className?: string
}

export function UserAvatar({ name, avatar, className }: UserAvatarProps) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Передаём undefined если avatar пустой — иначе браузер грузит страницу заново
  const src = avatar?.trim() || undefined

  return (
    <Avatar className={cn('h-10 w-10', className)}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}