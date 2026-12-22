import type { GetMazesId200 } from '@/http/api'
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

/**
 * Metadados de um jogo para o link compartilhado: nome no título, autor e
 * níveis na descrição, prévia (com o 1º nível desenhado) como imagem. O
 * openGraph e o twitter vão completos: o Next troca esses objetos inteiros,
 * não mescla com os do layout.
 */
export function mazeMetadata(
  maze: GetMazesId200,
  { title, path }: { title: string; path: string },
): Metadata {
  const levelCount = parseLevels(maze.levels).length
  const levels = `${levelCount} ${levelCount === 1 ? 'nível' : 'níveis'}`
  const author = maze.user?.name
  const description = `Labirinto de ${levels}${
    author ? ` criado por ${author}` : ''
  }. Monte os blocos e leve o personagem até o fim.`

  const source = maze.previewUrl || maze.imageUrl
  const images = source
    ? [cardImage(source, `Prévia do labirinto ${maze.name}`)]
    : undefined

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'pt_BR',
      url: path,
      title: maze.name,
      description,
      // Sem imagem própria, fica a do site
      images: images ?? [{ url: '/opengraph-image.png', ...CARD }],
    },
    twitter: {
      card: 'summary_large_image',
      title: maze.name,
      description,
      images: images ?? ['/opengraph-image.png'],
    },
  }
}
