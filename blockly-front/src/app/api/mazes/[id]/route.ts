import { NextRequest, NextResponse } from 'next/server'
import { getToken } from '@/lib/auth'
import { deleteMaze, incrementExecutions } from '@/lib/api'

type RouteContext = { params: Promise<{ id: string }> }

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const token = await getToken()
  if (!token) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  try {
    await deleteMaze(id, token)
    return new NextResponse(null, { status: 204 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 400 })
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const token = await getToken()
  const { executions } = await request.json()

  try {
    await incrementExecutions(id, executions, token ?? undefined)
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false })
  }
}
