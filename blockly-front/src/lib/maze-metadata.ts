import type { GetMazesId200 } from '@/http/api'
import { env } from '@/lib/env'
import { parseLevels } from '@/utils/level-preview'
import type { Metadata } from 'next'

const SITE_NAME = 'My BLOCKLY Maze'

// Tamanho dos cards de link (WhatsApp, LinkedIn, X...)
const CARD = { width: 1200, height: 630 }

// Fundo das laterais do card: o tom --ink da navbar (219 46% 10%)
const CARD_BACKGROUND = '0e1625'

/**
 * A prévia do labirinto é 700 × 600; o card de link é 1200 × 630. No
 * Cloudinary, a própria URL pede a versão do card: a imagem inteira
 * centralizada (sem cortar o caminho), laterais no tom da navbar e JPG
 * (f_jpg, com ou sem extensão na URL), mais leve que o PNG: o WhatsApp
 * ignora imagens grandes. Fora do Cloudinary (storage local), vai a imagem
 * original, sem medidas fixas.
 */
function cardImage(url: string, alt: string) {
  const marker = '/image/upload/'
  if (!url.includes('res.cloudinary.com') || !url.includes(marker)) {
    return { url, alt }
  }
  const transform = `c_pad,w_${CARD.width},h_${CARD.height},b_rgb:${CARD_BACKGROUND},f_jpg,q_auto/`
  return { url: url.replace(marker, marker + transform), alt, ...CARD }
}

// Prévia com o 1º nível desenhado; sem ela, o fundo enviado pelo autor
function previewSource(maze: GetMazesId200) {
  return maze.previewUrl || maze.imageUrl || null
}

/** "Labirinto de 3 níveis criado por Ana. Monte os blocos e..." */
function mazeDescription(maze: GetMazesId200) {
  const levelCount = Math.max(parseLevels(maze.levels).length, 1)
  const levels = `${levelCount} ${levelCount === 1 ? 'nível' : 'níveis'}`
  const author = maze.user?.name
  return `Labirinto de ${levels}${
    author ? ` criado por ${author}` : ''
  }. Monte os blocos e leve o personagem até o fim.`
}

/**
 * Metadados de um jogo para o link compartilhado: nome no título, autor e
 * níveis na descrição, prévia como imagem. O openGraph e o twitter vão
 * completos: o Next troca esses objetos inteiros, não mescla com os do
 * layout.
 */
export function mazeMetadata(
  maze: GetMazesId200,
  { title, path }: { title: string; path: string },
): Metadata {
  const description = mazeDescription(maze)
  // O template do layout só completa o <title> da aba; o card do link
  // (openGraph, twitter) leva o título pronto, no mesmo formato
  const shareTitle = `${SITE_NAME} | ${title}`
  const author = maze.user?.name
  const source = previewSource(maze)
  const images = source
    ? [cardImage(source, `Prévia do labirinto ${maze.name}`)]
    : undefined

  return {
    title,
    description,
    authors: author ? [{ name: author }] : undefined,
    alternates: { canonical: path },
    openGraph: {
      // article: o jogo tem autor e data, como um post
      type: 'article',
      siteName: SITE_NAME,
      locale: 'pt_BR',
      url: path,
      title: shareTitle,
      description,
      publishedTime: maze.createdAt,
      modifiedTime: maze.updatedAt,
      authors: author ? [author] : undefined,
      // Sem imagem própria, fica a do site
      images: images ?? [{ url: '/opengraph-image.png', ...CARD }],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: images ?? ['/opengraph-image.png'],
    },
  }
}

/** Jogo que não existe ou que não carregou: fora dos buscadores */
export function mazeUnavailableMetadata(
  status: 'missing' | 'unavailable',
): Metadata {
  return {
    title:
      status === 'missing' ? 'Jogo não encontrado' : 'Servidor indisponível',
    robots: { index: false },
  }
}

/**
 * Dados estruturados (schema.org) da página de detalhes: dizem aos buscadores
 * que a página é um jogo, de quem e de quando. O '<' vira \u003c para um nome
 * de jogo não conseguir fechar a tag <script>.
 */
export function mazeJsonLd(maze: GetMazesId200) {
  const author = maze.user?.name
  const image = previewSource(maze)

  const data = {
    '@context': 'https://schema.org',
    '@type': 'Game',
    name: maze.name,
    description: mazeDescription(maze),
    url: new URL(`/mazes/${maze.id}`, env.NEXT_PUBLIC_SITE_URL).href,
    inLanguage: 'pt-BR',
    dateCreated: maze.createdAt,
    dateModified: maze.updatedAt,
    ...(image && { image }),
    ...(author && { author: { '@type': 'Person', name: author } }),
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: env.NEXT_PUBLIC_SITE_URL,
    },
  }

  return JSON.stringify(data).replace(/</g, '\\u003c')
}
