export type Role = 'USER' | 'ADMIN'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  avatar?: string
  createdAt: string
}

export interface Category {
  id: string
  name: string
  slug: string
}

export interface Article {
  id: string
  title: string
  slug: string
  content: string
  imageUrl?: string
  published: boolean
  author: User
  category: Category
  comments: Comment[]
  createdAt: string
}

export interface Comment {
  id: string
  content: string
  author: User
  articleId: string
  createdAt: string
}

export interface ArticleFormData {
  title: string
  slug: string
  content: string
  imageUrl?: string
  categoryId: string
  published: boolean
}

export interface LoginFormData {
  email: string
  password: string
}

export interface RegisterFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
