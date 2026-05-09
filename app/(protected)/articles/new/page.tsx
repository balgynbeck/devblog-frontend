"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArticleForm } from "@/components/article-form";
import { createArticle, getCategories } from "@/lib/api";
import type { Category } from "@/types";

export default function NewArticlePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  useEffect(() => {
    setIsLoadingCategories(true);
    getCategories()
      .then(setCategories)
      .catch(() => toast.error("Не удалось загрузить категории"))
      .finally(() => setIsLoadingCategories(false));
  }, []);

  const handleSubmit = async (data: {
  title: string
  slug: string
  content: string
  imageUrl?: string
  categoryId: string
  published: boolean
}) => {
  if (!session?.user?.accessToken) {
    toast.error('Необходима авторизация')
    return
  }

  const payload = {
    ...data,
    imageUrl: data.imageUrl?.trim() || undefined,
  }

  try {
    const article = await createArticle(payload, session.user.accessToken)
    toast.success(data.published ? 'Статья успешно опубликована!' : 'Черновик успешно сохранён!')
    router.push(`/articles/${article.slug}`)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Не удалось сохранить статью'
    toast.error(msg)
  }
};

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Button asChild variant="ghost" className="mb-6 -ml-2">
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Новая статья</CardTitle>
          <CardDescription>
            Создайте новую статью для публикации на DevBlog
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ArticleForm
            categories={categories}
            isLoadingCategories={isLoadingCategories}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
