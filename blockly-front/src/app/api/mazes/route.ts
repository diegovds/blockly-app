import { NextRequest, NextResponse } from 'next/server'
import { getToken } from '@/lib/auth'
import { createMaze } from '@/lib/api'

export async function POST(request: NextRequest) {
  const token = await getToken()
  if (!token) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  try {
    const formData = await request.formData()
    const maze = await createMaze(formData, token)
    return NextResponse.json(maze, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 400 })
  }
}
