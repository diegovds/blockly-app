import { createWriteStream, mkdirSync } from 'fs'
import { unlink } from 'fs/promises'
import { randomUUID } from 'crypto'
import { pipeline } from 'stream/promises'
import path from 'path'
import type { MultipartFile } from '@fastify/multipart'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getStorage } from 'firebase-admin/storage'
import { env } from '../config/env.js'

type ServiceAccount = {
  projectId?: string
  clientEmail?: string
  privateKey?: string
  project_id?: string
  client_email?: string
  private_key?: string
}

export function isLocalStorage(): boolean {
  return env.STORAGE_DRIVER === 'local'
}

export function getUploadsDir(): string {
  return path.join(process.cwd(), 'uploads')
}

export function ensureUploadsDir(): void {
  if (!isLocalStorage()) return

  mkdirSync(getUploadsDir(), { recursive: true })
}

function parseServiceAccount(): ServiceAccount {
  const value = env.FIREBASE_SERVICE_ACCOUNT!
  let account: ServiceAccount

  try {
    account = JSON.parse(value) as ServiceAccount
  } catch {
    const json = Buffer.from(value, 'base64').toString('utf8')
    account = JSON.parse(json) as ServiceAccount
  }

  return {
    projectId: account.projectId ?? account.project_id,
    clientEmail: account.clientEmail ?? account.client_email,
    privateKey: (account.privateKey ?? account.private_key)?.replace(
      /\\n/g,
      '\n',
    ),
  }
}

function storageBucket() {
  if (getApps().length === 0) {
    initializeApp({
      credential: cert(parseServiceAccount()),
      storageBucket: env.FIREBASE_STORAGE_BUCKET,
    })
  }

  return getStorage().bucket()
}

function firebaseFileUrl(filename: string): string {
  const encodedPath = filename.split('/').map(encodeURIComponent).join('/')
  return `https://storage.googleapis.com/${env.FIREBASE_STORAGE_BUCKET}/${encodedPath}`
}

function firebaseDownloadUrl(filename: string, token: string): string {
  const encodedPath = encodeURIComponent(filename)
  return `https://firebasestorage.googleapis.com/v0/b/${env.FIREBASE_STORAGE_BUCKET}/o/${encodedPath}?alt=media&token=${token}`
}

function localFileUrl(filename: string): string {
  return `${env.BASE_URL}/uploads/${filename}`
}

export function fileUrl(filename: string): string {
  if (filename.startsWith('http://') || filename.startsWith('https://')) {
    return filename
  }

  return isLocalStorage() ? localFileUrl(filename) : firebaseFileUrl(filename)
}

export async function saveFile(part: MultipartFile): Promise<string> {
  const ext = path.extname(part.filename) || '.png'
  const filename = `mazes/${randomUUID()}${ext}`

  if (!isLocalStorage()) {
    const file = storageBucket().file(filename)
    const token = randomUUID()

    await pipeline(
      part.file,
      file.createWriteStream({
        metadata: {
          contentType: part.mimetype,
          cacheControl: 'public, max-age=31536000',
          metadata: {
            firebaseStorageDownloadTokens: token,
          },
        },
      }),
    )

    return firebaseDownloadUrl(filename, token)
  }

  const localFilename = path.basename(filename)
  const filepath = path.join(getUploadsDir(), localFilename)
  await pipeline(part.file, createWriteStream(filepath))
  return localFilename
}

export async function deleteFile(filename: string): Promise<void> {
  const storagePath = getStoragePath(filename)
  if (!storagePath) return

  if (!isLocalStorage()) {
    await storageBucket().file(storagePath).delete({ ignoreNotFound: true })
    return
  }

  const filepath = path.join(getUploadsDir(), storagePath)
  await unlink(filepath).catch(() => {})
}

function getStoragePath(filename: string): string | null {
  if (!filename.startsWith('http://') && !filename.startsWith('https://')) {
    return filename
  }

  const url = new URL(filename)

  if (url.hostname === 'firebasestorage.googleapis.com') {
    const match = url.pathname.match(/\/o\/([^/]+)/)
    return match ? decodeURIComponent(match[1]) : null
  }

  if (url.hostname === 'storage.googleapis.com') {
    const pathWithoutBucket = url.pathname
      .replace(/^\/+/, '')
      .split('/')
      .slice(1)
      .join('/')

    return pathWithoutBucket ? decodeURIComponent(pathWithoutBucket) : null
  }

  return null
}
