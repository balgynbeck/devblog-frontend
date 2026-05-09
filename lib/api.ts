import type { Article, Category, Comment } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 204) return;

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Произошла ошибка" }));

    // NestJS может вернуть массив сообщений валидации
    const raw = error.message;
    const msg = Array.isArray(raw) ? raw[0] : (raw || "Произошла ошибка");

    // Slug — это slug заголовка, конвертируем в понятное сообщение
    if (
      response.status === 409 ||
      (typeof msg === "string" && msg.toLowerCase().includes("slug"))
    ) {
      throw new Error("Статья с таким названием уже существует");
    }

    throw new Error(msg);
  }

  return response.json();
}

// Articles
export async function getArticles(
  page = 1,
  search?: string,
  category?: string,
): Promise<PaginatedResponse<Article>> {
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (category && category !== "all") params.set("category", category);
  return fetchWithAuth(`/articles?${params}`);
}

export async function getArticle(slug: string): Promise<Article> {
  return fetchWithAuth(`/articles/${slug}`);
}

export async function createArticle(
  data: {
    title: string;
    slug: string;
    content: string;
    imageUrl?: string;
    categoryId: string;
    published: boolean;
  },
  token: string,
): Promise<Article> {
  return fetchWithAuth("/articles", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
}

export async function updateArticle(
  id: string,
  data: Partial<{
    title: string;
    slug: string;
    content: string;
    imageUrl?: string;
    categoryId: string;
    published: boolean;
  }>,
  token: string,
): Promise<Article> {
  return fetchWithAuth(`/articles/${id}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
}

export async function deleteArticle(id: string, token: string): Promise<void> {
  return fetchWithAuth(`/articles/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}

// Categories
export async function getCategories(): Promise<Category[]> {
  return fetchWithAuth("/categories");
}

// Comments
export async function createComment(
  articleId: string,
  content: string,
  token: string,
): Promise<Comment> {
  return fetchWithAuth("/comments", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ articleId, content }),
  });
}

export async function deleteComment(id: string, token: string): Promise<void> {
  return fetchWithAuth(`/comments/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}

// Auth
export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<{ id: string; name: string; email: string; role: string }> {
  return fetchWithAuth("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function loginUser(data: {
  email: string;
  password: string;
}): Promise<{ access_token: string }> {
  return fetchWithAuth("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Current user
export async function getMe(token: string) {
  return fetchWithAuth("/users/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

// Upload image — returns { url: string }
export async function uploadImage(
  file: File,
  token: string,
): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/upload/image`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Ошибка загрузки" }));
    throw new Error(error.message || "Ошибка загрузки");
  }
  return response.json();
}
