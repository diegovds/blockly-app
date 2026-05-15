import { createWriteStream, mkdirSync } from 'fs'
import { unlink } from 'fs/promises'
import { randomUUID } from 'crypto'
import { pipeline } from 'stream/promises'
import path from 'path'
import type { MultipartFile } from '@fastify/multipart'

export function getUploadsDir(): string {
  return path.join(process.cwd(), 'uploads')
}

export function ensureUploadsDir(): void {
  mkdirSync(getUploadsDir(), { recursive: true })
}

export async function saveFile(part: MultipartFile): Promise<string> {
  const ext = path.extname(part.filename) || '.png'
  const filename = `${randomUUID()}${ext}`
  const filepath = path.join(getUploadsDir(), filename)
  await pipeline(part.file, createWriteStream(filepath))
  return filename
}

export async function deleteFile(filename: string): Promise<void> {
  const filepath = path.join(getUploadsDir(), filename)
  await unlink(filepath).catch(() => {})
}
