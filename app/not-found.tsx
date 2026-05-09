import Link from 'next/link'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-8xl font-bold text-muted-foreground/30 mb-4">404</div>
        <h1 className="text-3xl font-bold mb-2">Страница не найдена</h1>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          К сожалению, страница, которую вы ищете, не существует или была перемещена.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild>
            <Link href="/">
              <Home className="h-4 w-4 mr-2" />
              На главную
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/articles">
              <ArrowLeft className="h-4 w-4 mr-2" />
              К статьям
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
