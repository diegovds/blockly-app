import type {
  GetMazes200,
  GetMazesSearch200,
  GetMazesId200,
  GetUsers200,
  GetUsers200MazesItem,
} from '@/http/api'

export type PaginationMeta = {
  page: number
  limit: number
  totalCategories: number
  totalPages: number
}

export type PaginatedMazes = {
  data: Maze[]
  meta: PaginationMeta
}

export type Maze = (GetMazes200['data'][number] | GetMazesSearch200['data'][number] | GetUsers200MazesItem) & {
  user?: GetMazesId200['user']
}

export type FullMaze = GetMazesId200

export type User = GetUsers200

export type Session = {
  user: User
  token: string
}
