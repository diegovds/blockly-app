'use client'

import { useLevelPreview } from '@/hooks/use-level-preview'
import type {
  GetMazes200,
  GetMazesId200,
  GetMazesSearch200CodeDataItem,
  GetMazesSearch200NameDataItem,
  GetUsers200MazesItem,
} from '@/http/api'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import Image from 'next/image'
import Link from 'next/link'
import { parseLevels } from '@/utils/level-preview'
import { useState } from 'react'

dayjs.locale('pt-br')

type Maze = (
  | GetMazes200['data'][number]
  | GetMazesSearch200CodeDataItem
  | GetMazesSearch200NameDataItem
  | GetUsers200MazesItem
) & {
  user?: GetMazesId200['user']
}

/** Cards do começo da grade com imagem carregada sem lazy */
const EAGER_CARDS = 6

type Props = {
  maze: Maze
  onDelete?: () => void
  index?: number
  authorName?: string
  /** No painel do próprio autor: sem a linha "por fulano" */
  hideAuthor?: boolean
  /** Abaixo de sm, vira uma linha de lista: miniatura à esquerda */
  compactOnMobile?: boolean
  /** Na busca: marca o termo encontrado no nome e no código */
  highlight?: string
}

export default function MazeCard({
  maze,
  onDelete,
  index = 0,
  authorName: authorNameProp,
  hideAuthor = false,
  compactOnMobile = false,
  highlight,
}: Props) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const authorName = authorNameProp ?? maze.user?.name ?? 'desconhecido'
  const levels = 'levels' in maze ? maze.levels : undefined
  const levelCount = parseLevels(levels).length
  const imageSrc = maze.previewUrl || maze.imageUrl
  // Sem imagem (como nos labirintos do seed) ou com erro: desenha o 1º nível
  const needsLevelPreview = !imageSrc || imgError
  const levelPreview = useLevelPreview(levels, needsLevelPreview)
  const loading = needsLevelPreview
    ? levelPreview.status === 'idle' || levelPreview.status === 'loading'
    : !imgLoaded

  return (
    <article
      className={`card-in group maze-card relative flex ${
        compactOnMobile ? 'flex-row sm:flex-col' : 'flex-col'
      }`}
    >
      {/* Delete icon — aparece no hover, canto superior direito */}
      {onDelete && (
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onDelete()
          }}
          aria-label="Excluir jogo"
          className={`absolute top-2 right-2 z-20 grid h-8 w-8 place-items-center rounded-md transition-[background-color,color,opacity] duration-200 hover:bg-blockly-danger hover:text-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-danger focus-visible:outline-solid md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100 ${
            compactOnMobile
              ? 'text-ink-3 sm:bg-ink/60 sm:text-white/80'
              : 'bg-ink/60 text-white/80'
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </button>
      )}

      {/* Imagem */}
      <Link
        href={`/mazes/${maze.id}`}
        className={`relative block shrink-0 overflow-hidden bg-ink ${
          compactOnMobile
            ? // Celular: miniatura a 16px da borda (o respiro dos outros cards
              // da tela), com cantos próprios para o arredondado do card não
              // recortar os cantos da imagem
              'my-4 ml-4 w-28 self-start rounded sm:m-0 sm:w-auto sm:self-stretch sm:rounded-none'
            : ''
        }`}
        // 7:6, a proporção do nível: a imagem entra inteira, sem recorte
        style={{ aspectRatio: '7 / 6' }}
      >
        {loading && (
          <div className="absolute inset-0 grid place-items-center">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-white/50" />
          </div>
        )}

        {needsLevelPreview ? (
          levelPreview.status === 'ready' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={levelPreview.src}
              alt={maze.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : levelPreview.status === 'unavailable' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/maze-default.svg"
              alt="sem imagem"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null
        ) : (
          <Image
            src={imageSrc}
            alt={maze.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 16vw"
            className={`object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgLoaded(true)
              setImgError(true)
            }}
            // A 1ª linha da grade (até 5 colunas em 1600px) aparece sem rolar:
            // carrega já, e a 1ª imagem com prioridade (candidata a LCP)
            loading={index < EAGER_CARDS ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            unoptimized
          />
        )}

        {/* Overlay play no hover */}
        <div className="absolute inset-0 flex items-center justify-center bg-ink/0 transition-colors duration-200 group-hover:bg-ink/45">
          <div className="flex h-11 w-11 scale-95 items-center justify-center rounded-full bg-white/95 text-ink opacity-0 shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-[transform,opacity] duration-200 group-hover:scale-100 group-hover:opacity-100">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        </div>
      </Link>

      {/* Info */}
      <Link
        href={`/mazes/${maze.id}`}
        className={`flex min-w-0 flex-1 flex-col gap-2 p-3.5 transition-colors hover:bg-surface-2/60 ${
          compactOnMobile
            ? 'justify-center py-4 pr-4 pl-3 sm:justify-start sm:p-3.5'
            : ''
        }`}
      >
        <h3
          className={`font-display text-[15px] leading-snug font-semibold text-ink ${
            compactOnMobile
              ? // Só o título abre espaço para a lixeira; as linhas de
                // baixo vão até o respiro da borda
                `line-clamp-1 sm:line-clamp-2 sm:min-h-10 ${onDelete ? 'pr-8 sm:pr-0' : ''}`
              : 'line-clamp-2 min-h-10'
          }`}
        >
          <Marked text={maze.name} term={highlight} />
        </h3>

        <div className="flex items-center gap-3 text-xs text-ink-3 tabular-nums">
          <span className="truncate">
            {levelCount} {levelCount === 1 ? 'nível' : 'níveis'} ·{' '}
            {maze.executions} {maze.executions === 1 ? 'jogada' : 'jogadas'}
          </span>
          <span
            className={`ml-auto shrink-0 font-mono ${
              compactOnMobile ? 'hidden sm:inline' : ''
            }`}
            title="Código do jogo, para buscar"
          >
            cód. <Marked text={maze.code} term={highlight} />
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs text-ink-3">
          {!hideAuthor && (
            <span className="truncate">
              por <span className="font-medium text-ink-2">{authorName}</span>
            </span>
          )}
          {/* Na lista compacta com autor, a data sai no celular para caber o código */}
          <span
            className={`shrink-0 tabular-nums ${
              compactOnMobile && !hideAuthor ? 'hidden sm:inline' : ''
            }`}
          >
            {/* Na lista compacta, o prefixo sai no celular para caber o código */}
            {hideAuthor && (
              <span className={compactOnMobile ? 'hidden sm:inline' : ''}>
                criado em{' '}
              </span>
            )}
            {dayjs(maze.createdAt).format('DD/MM/YY')}
          </span>
          {compactOnMobile && (
            <span
              className="shrink-0 font-mono sm:hidden"
              title="Código do jogo, para buscar"
            >
              cód. <Marked text={maze.code} term={highlight} />
            </span>
          )}
        </div>
      </Link>
    </article>
  )
}

/** Envolve a primeira ocorrência do termo (sem diferenciar maiúsculas) em <mark> */
function Marked({ text, term }: { text: string; term?: string }) {
  const q = term?.trim().toLowerCase()
  const at = q ? text.toLowerCase().indexOf(q) : -1
  if (!q || at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-sm bg-blockly-events/25 text-inherit">
        {text.slice(at, at + q.length)}
      </mark>
      {text.slice(at + q.length)}
    </>
  )
}
