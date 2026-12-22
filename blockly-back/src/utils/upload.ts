import { createWriteStream, mkdirSync } from 'fs'
import { unlink, writeFile } from 'fs/promises'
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

function cloudinaryPublicIdFromUrl(filename: string): string | null {
  const url = new URL(filename)
  if (url.hostname !== 'res.cloudinary.com') return null

  const marker = '/image/upload/'
  const markerIndex = url.pathname.indexOf(marker)
  if (markerIndex === -1) return null

  const parts = url.pathname
    .slice(markerIndex + marker.length)
    .split('/')
    .filter((part) => part && !part.match(/^v\d+$/))

  const publicId = parts.join('/').replace(/\.[^.]+$/, '')
  return publicId || null
}

function cloudinaryStorageId(filename: string): string | null {
  if (filename.startsWith(PLACEHOLDER_PREFIX)) return null

  if (filename.startsWith(CLOUDINARY_PREFIX)) {
    return cloudinaryPublicId(filename)
  }

  if (filename.startsWith('http://') || filename.startsWith('https://')) {
    return cloudinaryPublicIdFromUrl(filename)
  }

  return filename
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

/**
 * Imagem gerada pelo seed. O nome é fixo (seed/<nome>), então rodar o seed
 * de novo sobrescreve o arquivo em vez de criar outro.
 */
export async function saveSeedImage(
  buffer: Buffer,
  name: string,
): Promise<string> {
  if (isLocalStorage()) {
    ensureUploadsDir()
    const filename = `seed-${name}.png`
    await writeFile(path.join(getUploadsDir(), filename), buffer)
    return filename
  }

  configureCloudinary()
  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          public_id: `seed/${name}`,
          resource_type: 'image',
          overwrite: true,
          invalidate: true,
        },
        (
          error: UploadApiErrorResponse | undefined,
          response: UploadApiResponse | undefined,
        ) => {
          if (error) reject(error)
          else if (!response)
            reject(new Error('Cloudinary upload sem resposta'))
          else resolve(response)
        },
      )
      .end(buffer)
  })

  // URL com a versão (…/upload/v123/seed/…): o nome do arquivo se repete a
  // cada seed e o Cloudinary manda cache imutável de 30 dias, então sem a
  // versão o navegador continuaria mostrando a imagem anterior
  return result.secure_url
}

export async function deleteFile(filename: string): Promise<void> {
  if (!isLocalStorage()) {
    const publicId = cloudinaryStorageId(filename)
    if (!publicId) return

    configureCloudinary()
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    })
    return
  }

  if (filename.startsWith('http://') || filename.startsWith('https://')) return

  const filepath = path.join(getUploadsDir(), filename)
  await unlink(filepath).catch(() => {})
}
