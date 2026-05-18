import { createWriteStream, mkdirSync } from 'fs'
import { unlink } from 'fs/promises'
import { randomUUID } from 'crypto'
import { pipeline } from 'stream/promises'
import path from 'path'
import type { MultipartFile } from '@fastify/multipart'
import {
  v2 as cloudinary,
  type UploadApiErrorResponse,
  type UploadApiResponse,
} from 'cloudinary'
import { env } from '../config/env.js'

const CLOUDINARY_PREFIX = 'cloudinary:'
const PLACEHOLDER_PREFIX = 'seed/artificial-'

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

function configureCloudinary(): void {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  })
}

function localFileUrl(filename: string): string {
  return `${env.BASE_URL}/uploads/${filename}`
}

function cloudinaryPublicId(filename: string): string {
  return filename.startsWith(CLOUDINARY_PREFIX)
    ? filename.slice(CLOUDINARY_PREFIX.length)
    : filename
}

function cloudinaryFileUrl(filename: string): string {
  configureCloudinary()
  return cloudinary.url(cloudinaryPublicId(filename), {
    resource_type: 'image',
    secure: true,
  })
}

export function fileUrl(filename: string): string {
  if (filename.startsWith('http://') || filename.startsWith('https://')) {
    return filename
  }

  if (filename.startsWith(PLACEHOLDER_PREFIX)) {
    return ''
  }

  return isLocalStorage() ? localFileUrl(filename) : cloudinaryFileUrl(filename)
}

function uploadToCloudinary(part: MultipartFile): Promise<string> {
  configureCloudinary()

  const publicId = `mazes/${randomUUID()}`

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: undefined,
        public_id: publicId,
        resource_type: 'image',
        overwrite: false,
      },
      (
        error: UploadApiErrorResponse | undefined,
        result: UploadApiResponse | undefined,
      ) => {
        if (error) {
          reject(error)
          return
        }

        if (!result) {
          reject(new Error('Cloudinary upload sem resposta'))
          return
        }

        resolve(`${CLOUDINARY_PREFIX}${result.public_id}`)
      },
    )

    part.file.pipe(uploadStream)
  })
}

export async function saveFile(part: MultipartFile): Promise<string> {
  if (!isLocalStorage()) {
    return uploadToCloudinary(part)
  }

  const ext = path.extname(part.filename) || '.png'
  const filename = `${randomUUID()}${ext}`
  const filepath = path.join(getUploadsDir(), filename)
  await pipeline(part.file, createWriteStream(filepath))
  return filename
}

export async function deleteFile(filename: string): Promise<void> {
  if (filename.startsWith('http://') || filename.startsWith('https://')) return

  if (!isLocalStorage()) {
    configureCloudinary()
    await cloudinary.uploader.destroy(cloudinaryPublicId(filename), {
      resource_type: 'image',
    })
    return
  }

  const filepath = path.join(getUploadsDir(), filename)
  await unlink(filepath).catch(() => {})
}
