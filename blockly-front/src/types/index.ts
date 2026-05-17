export type Maze = {
  id: string
  name: string
  image: string
  imageUrl: string
  code: string
  executions: number
  createdAt: string
  updatedAt?: string
}

export type FullMaze = Maze & {
  levels: unknown
  userId: string
  user?: { name: string }
}

export type User = {
  id: string
  name: string
  email: string
  createdAt: string
  updatedAt: string
  mazes: Maze[]
}

export type Session = {
  user: User
  token: string
}
