'use client'

import { useLevelPreview } from '@/hooks/use-level-preview'
import { cn } from '@/lib/utils'
import { useCallback, useState } from 'react'

type Props = {
  levels: unknown
  index: number
  /** Imagem salva pelo editor: fundo com o 1º nível desenhado */
  previewUrl?: string
  /** Só a imagem de fundo, sem o labirinto */
  imageUrl?: string
  alt: string
  spinner?: boolean
  className?: string
}

/**
 * Um nível do jogo. O 1º usa a imagem que o editor salvou; os outros (ou o
 * 1º, se ela faltar) são desenhados por cima da imagem de fundo, ou sobre o
 * fundo escuro do jogo quando não há imagem.
 */
export function LevelView({
  levels,
  index,
  previewUrl,
  imageUrl,
  alt,
  spinner = false,
  className,
}: Props) {
  const [previewError, setPreviewError] = useState(false)
  const [bgError, setBgError] = useState(false)
  const [imgLoaded, setImgLoaded] = useState(false)

  const usePreviewImage = index === 0 && !!previewUrl && !previewError
  const useBackground = !usePreviewImage && !!imageUrl && !bgError
  const drawn = useLevelPreview(levels, !usePreviewImage, 'full', {
    index,
    transparent: useBackground,
  })

  const handleImageError = useCallback(() => {
    if (usePreviewImage) setPreviewError(true)
    else setBgError(true)
  }, [usePreviewImage])

  // A imagem pode carregar ou falhar antes da hidratação, e aí o onLoad e o
  // onError do React não disparam: confere o estado ao montar
  const imgRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img?.complete) return
      if (img.naturalWidth > 0) setImgLoaded(true)
      else handleImageError()
    },
    [handleImageError],
  )

  const imageSrc = usePreviewImage ? previewUrl : useBackground ? imageUrl : ''
  const loading =
    (imageSrc !== '' && !imgLoaded) ||
    (!usePreviewImage &&
      (drawn.status === 'idle' || drawn.status === 'loading'))

  return (
    <div
      className={cn('relative aspect-[7/6] overflow-hidden bg-ink', className)}
    >
      {imageSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={imageSrc}
          ref={imgRef}
          src={imageSrc}
          alt={usePreviewImage ? alt : ''}
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-200',
            imgLoaded ? 'opacity-100' : 'opacity-0',
          )}
          onLoad={() => setImgLoaded(true)}
          onError={handleImageError}
        />
      )}
      {!usePreviewImage && drawn.status === 'ready' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={drawn.src}
          alt={alt}
          className="absolute inset-0 h-full w-full"
        />
      )}
      {spinner && loading && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-white/50" />
        </div>
      )}
    </div>
  )
}
