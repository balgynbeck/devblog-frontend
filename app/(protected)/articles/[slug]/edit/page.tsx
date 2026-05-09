"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArticleForm } from "@/components/article-form";
import { EmptyState } from "@/components/empty-state";
import { getArticle, getCategories, updateArticle } from "@/lib/api";
import type { Article, Category } from "@/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function EditArticlePage({ params }: PageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [article, setArticle] = useState<Article | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  useEffect(() => {
    setIsLoadingCategories(true);
    Promise.all([getArticle(slug), getCategories()])
      .then(([art, cats]) => {
        setArticle(art);
        setCategories(cats);
      })
      .catch(() => toast.error("Ошибка загрузки данных"))
      .finally(() => {
        setIsLoading(false);
        setIsLoadingCategories(false);
      });
  }, [slug]);

  const handleSubmit = async (data: {
  title: string;
  slug: string;
  content: string;
  imageUrl?: string;
  categoryId: string;
  published: boolean;
}) => {
  if (!session?.user?.accessToken || !article)
    throw new Error("Не авторизован");

  const payload = {
    ...data,
    // Send null explicitly so the backend clears the cover image
    imageUrl: data.imageUrl?.trim() || null,
  };

  const updated = await updateArticle(
    article.id,
    payload,
    session.user.accessToken,
  );
  toast.success("Статья успешно обновлена!");
  router.push(`/articles/${updated.slug}`);
};

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!article) {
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
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Button asChild variant="ghost" className="mb-6 -ml-2">
        <Link href={`/articles/${article.slug}`}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад к статье
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Редактирование статьи</CardTitle>
          <CardDescription>
            Внесите изменения в статью &quot;{article.title}&quot;
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ArticleForm
            categories={categories}
            isLoadingCategories={isLoadingCategories}
            article={article}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
