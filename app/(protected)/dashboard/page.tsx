"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { toast } from "sonner";
import {
  Plus,
  Edit,
  Trash2,
  Loader2,
  ExternalLink,
  Camera,
  Save,
  X,
  Upload,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/user-avatar";
import { CategoryBadge } from "@/components/category-badge";
import { EmptyState } from "@/components/empty-state";
import { deleteArticle, uploadImage } from "@/lib/api";
import type { Article } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const { data: session, update } = useSession();
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);

  const [deleteArticleOpen, setDeleteArticleOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const fetchMyArticles = useCallback(async () => {
    if (!session?.user?.accessToken) return;
    setIsLoadingArticles(true);
    try {
      const res = await fetch(`${API_URL}/articles/my/list`, {
        headers: { Authorization: `Bearer ${session.user.accessToken}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setArticles(data || []);
    } catch {
      toast.error("Ошибка загрузки статей");
    } finally {
      setIsLoadingArticles(false);
    }
  }, [session?.user?.accessToken, session?.user?.id]);

  useEffect(() => {
    fetchMyArticles();
  }, [fetchMyArticles]);

  const handleDeleteClick = (id: string) => {
    setArticleToDelete(id);
    setDeleteArticleOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!articleToDelete || !session?.user?.accessToken) return;
    setIsDeleting(true);
    try {
      await deleteArticle(articleToDelete, session.user.accessToken);
      setArticles((prev) => prev.filter((a) => a.id !== articleToDelete));
      toast.success("Статья успешно удалена");
      setDeleteArticleOpen(false);
    } catch {
      toast.error("Ошибка при удалении статьи");
    } finally {
      setIsDeleting(false);
    }
  };

  const startEditProfile = () => {
    setEditName(session?.user?.name || "");
    setEditAvatar(session?.user?.avatar || "");
    setAvatarPreview(session?.user?.avatar || "");
    setIsEditingProfile(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Максимум 5 МБ");
      return;
    }
    if (!session?.user?.accessToken) {
      toast.error("Необходима авторизация");
      return;
    }
    setIsUploadingAvatar(true);
    try {
      const { url } = await uploadImage(file, session.user.accessToken);
      setEditAvatar(url);
      setAvatarPreview(url);
      toast.success("Фото загружено");
    } catch {
      toast.error("Не удалось загрузить фото");
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = () => {
    setEditAvatar("");
    setAvatarPreview("");
  };

  const handleSaveProfile = async () => {
    if (!session?.user?.accessToken) return;
    setIsSavingProfile(true);
    try {
      const body: Record<string, string | null> = {};
      if (editName.trim()) body.name = editName.trim();
      // Явно передаём null чтобы очистить аватар
      body.avatar = editAvatar.trim() || null;

      const res = await fetch(`${API_URL}/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.user.accessToken}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();

      await update({
        name: updated.name,
        avatar: updated.avatar ?? null,
      });

      toast.success("Профиль обновлён");
      setIsEditingProfile(false);
    } catch {
      toast.error("Ошибка при сохранении профиля");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!session?.user?.accessToken) return;
    setIsDeletingAccount(true);
    try {
      const res = await fetch(`${API_URL}/users/me`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.user.accessToken}` },
      });
      if (!res.ok && res.status !== 204) throw new Error();
      toast.success("Аккаунт удалён");
      await signOut({ callbackUrl: "/" });
    } catch {
      toast.error("Ошибка при удалении аккаунта");
      setIsDeletingAccount(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Панель управления</h1>
        <p className="text-muted-foreground">
          Управляйте своими статьями и профилем
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Профиль</CardTitle>
            <CardDescription>Информация о вашем аккаунте</CardDescription>
          </CardHeader>
          <CardContent>
            {!isEditingProfile ? (
              <div className="flex flex-col items-center text-center">
                <UserAvatar
                  name={session?.user?.name || "User"}
                  avatar={session?.user?.avatar}
                  className="h-20 w-20 mb-4"
                />
                <h3 className="text-lg font-semibold">{session?.user?.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {session?.user?.email}
                </p>
                <Badge
                  variant={
                    session?.user?.role === "ADMIN" ? "default" : "secondary"
                  }
                >
                  {session?.user?.role === "ADMIN"
                    ? "Администратор"
                    : "Пользователь"}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={startEditProfile}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Редактировать профиль
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2 w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => setDeleteAccountOpen(true)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Удалить аккаунт
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Avatar preview */}
                <div className="flex flex-col items-center gap-3">
                  <div className="relative inline-block">
                    <UserAvatar
                      name={editName || session?.user?.name || "User"}
                      avatar={avatarPreview}
                      className="h-20 w-20"
                    />
                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center hover:bg-destructive/80 transition-colors shadow-md"
                        title="Удалить аватар"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2 w-full">
                    <label className="cursor-pointer flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                        disabled={isUploadingAvatar}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full"
                        disabled={isUploadingAvatar}
                        asChild
                      >
                        <span>
                          {isUploadingAvatar ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Загрузка...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Загрузить фото
                            </>
                          )}
                        </span>
                      </Button>
                    </label>

                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Имя</Label>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Ваше имя"
                  />
                </div>

                <div className="space-y-2">
                  <Label>URL аватара</Label>
                  <div className="flex gap-2">
                    <Input
                      value={editAvatar}
                      onChange={(e) => {
                        setEditAvatar(e.target.value);
                        setAvatarPreview(e.target.value);
                      }}
                      placeholder="https://example.com/avatar.jpg"
                      className="flex-1"
                    />

                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={handleSaveProfile}
                    disabled={isSavingProfile}
                  >
                    {isSavingProfile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-1" />
                    )}
                    Сохранить
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditingProfile(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Articles Card */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Мои статьи</CardTitle>
              <CardDescription>Управление вашими публикациями</CardDescription>
            </div>
            <Button asChild>
              <Link href="/articles/new">
                <Plus className="h-4 w-4 mr-2" />
                Новая статья
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoadingArticles ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : articles.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Заголовок</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Категория
                      </TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Статус
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Дата
                      </TableHead>
                      <TableHead className="text-right">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {articles.map((article) => (
                      <TableRow key={article.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-medium line-clamp-1 max-w-[200px]">
                              {article.title}
                            </span>
                            <Link
                              href={`/articles/${article.slug}`}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <CategoryBadge
                            name={article.category.name}
                            slug={article.category.slug}
                          />
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge
                            variant={
                              article.published ? "default" : "secondary"
                            }
                          >
                            {article.published ? "Опубликовано" : "Черновик"}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-muted-foreground">
                          {formatDate(article.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button asChild variant="ghost" size="sm">
                              <Link href={`/articles/${article.slug}/edit`}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteClick(article.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <EmptyState
                icon="articles"
                title="У вас пока нет статей"
                description="Создайте свою первую статью и поделитесь знаниями с сообществом"
              >
                <Button asChild>
                  <Link href="/articles/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Создать статью
                  </Link>
                </Button>
              </EmptyState>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Article Dialog */}
      <Dialog open={deleteArticleOpen} onOpenChange={setDeleteArticleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить статью?</DialogTitle>
            <DialogDescription>
              Это действие нельзя отменить. Статья будет удалена навсегда.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteArticleOpen(false)}
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={deleteAccountOpen} onOpenChange={setDeleteAccountOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Удалить аккаунт?
            </DialogTitle>
            <DialogDescription>
              Это действие <strong>необратимо</strong>. Все ваши статьи и
              комментарии будут удалены. Вы уверены?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteAccountOpen(false)}
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={isDeletingAccount}
            >
              {isDeletingAccount && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Да, удалить аккаунт
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
