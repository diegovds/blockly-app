import type {
  GetMazes200Item,
  GetMazesSearch200Item,
  GetMazesId200,
  GetUsers200,
  GetUsers200MazesItem,
} from '@/http/api'

export type Maze = (GetMazes200Item | GetMazesSearch200Item | GetUsers200MazesItem) & {
  user?: GetMazesId200['user']
}

export type FullMaze = GetMazesId200

export type User = GetUsers200

export type Session = {
  user: User
  token: string
}
