'use client'

import { Icon } from '@/components/ui/icon'
import type { GetMazesId200 } from '@/http/api'
import { parseLevels } from '@/utils/level-preview'
import copyToClipboard from 'copy-to-clipboard'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { BackToList } from './BackToList'
import { LevelView } from './LevelView'

dayjs.locale('pt-br')

type Props = { maze: GetMazesId200 }

export default function MazeDetailClient({ maze }: Props) {
  const levelCount = useMemo(
    () => Math.max(parseLevels(maze.levels).length, 1),
    [maze.levels],
  )
  const [selected, setSelected] = useState(0)

  const handleCopy = () => {
    const url = `${window.location.origin}/mazes/${maze.id}`
    // Retorna false quando o navegador bloqueia a cópia
    if (
      copyToClipboard(url, {
        format: 'text/plain',
        // Se a cópia falhar, a lib abre um prompt com o link: em português
        message: 'Para copiar: #{key}, Enter',
      })
    ) {
      toast.success('Link copiado.')
    } else {
      toast.error(
        'Não foi possível copiar. Copie o endereço da barra do navegador.',
      )
    }
  }

  const levelProps = {
    levels: maze.levels,
    previewUrl: maze.previewUrl,
    imageUrl: maze.imageUrl,
  }

  return (
    <div className="bleed-ink flex-1 bg-ink text-white">
      <div className="mx-auto max-w-[1140px] px-4 pt-6 pb-12 sm:px-6 lg:px-9">
        <BackToList />

        {/* Celular: nome, labirinto, ações, níveis. Desktop: labirinto à
            esquerda e o resto numa coluna à direita */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,700px)_320px] lg:grid-rows-[auto_auto_1fr] lg:gap-x-12">
          <header className="lg:col-start-2 lg:row-start-1">
            <p
              className="font-mono text-xs text-white/60"
              title="Código do jogo, para buscar"
            >
              cód. {maze.code}
            </p>
            <h1 className="mt-2 font-display text-3xl leading-tight font-semibold tracking-tight">
              {maze.name}
            </h1>
            <p className="mt-2 text-sm text-white/60 tabular-nums">
              por{' '}
              <span className="text-white/90">
                {maze.user?.name ?? 'Anônimo'}
              </span>{' '}
              · {dayjs(maze.createdAt).format('DD/MM/YYYY')} · {maze.executions}{' '}
              {maze.executions === 1 ? 'jogada' : 'jogadas'}
            </p>
          </header>

          {/* Moldura: o nível fica afastado da borda, com cantos próprios,
              para o arredondado não recortar o caminho que chega ao canto */}
          <div className="self-start rounded-xl bg-white/5 p-1.5 ring-1 ring-white/10 lg:col-start-1 lg:row-span-3 lg:row-start-1">
            <LevelView
              {...levelProps}
              key={selected}
              index={selected}
              alt={`${maze.name}, nível ${selected + 1}`}
              spinner
              className="rounded-[6px]"
            />
          </div>

          <div className="flex flex-col gap-2 lg:col-start-2 lg:row-start-3">
            <Link
              href={`/play/${maze.id}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blockly-loops-on-ink text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 focus-visible:outline-solid"
            >
              <Icon name="play" className="h-4 w-4" />
              Jogar
            </Link>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/15 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 focus-visible:outline-solid"
            >
              <Icon name="copy" className="h-4 w-4" />
              Copiar link
            </button>
          </div>

          <section
            aria-label="Níveis"
            className="lg:col-start-2 lg:row-start-2"
          >
            <div className="mb-3 flex items-baseline justify-between text-sm">
              <h2 className="text-white/60">
                {levelCount > 1 ? 'Níveis' : 'Nível único'}
              </h2>
              {levelCount > 1 && (
                <span className="font-mono text-xs text-white/60 tabular-nums">
                  {selected + 1} de {levelCount}
                </span>
              )}
            </div>
            {levelCount > 1 && (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-4">
                {Array.from({ length: levelCount }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-pressed={i === selected}
                    aria-label={`Ver nível ${i + 1}`}
                    className={`group rounded-md bg-white/5 p-1 ring-1 outline-hidden transition-shadow focus-visible:ring-2 focus-visible:ring-white/60 ${
                      i === selected
                        ? 'ring-2 ring-white'
                        : 'ring-white/10 hover:ring-white/30'
                    }`}
                  >
                    {/* Afastada da borda e com cantos próprios: o arredondado
                        do botão não recorta o caminho que chega à borda. O
                        número fica embaixo, sem cobrir o labirinto */}
                    <LevelView
                      {...levelProps}
                      index={i}
                      alt=""
                      className="rounded"
                    />
                    <span
                      className={`block pt-1 text-center font-mono text-[11px] leading-4 tabular-nums transition-colors ${
                        i === selected
                          ? 'text-white'
                          : 'text-white/60 group-hover:text-white/80'
                      }`}
                    >
                      {i + 1}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
