import { markerSrc, pegmanSrc, tilesSrc } from '@/utils/mazeBuilderUtilities'

const items = [
  {
    label: 'vazio',
    swatch: (
      <span className="block h-4 w-4 rounded-sm border border-dashed border-white/30" />
    ),
  },
  {
    label: 'caminho',
    swatch: (
      <span
        className="block h-4 w-4 rounded-sm [image-rendering:pixelated]"
        style={{
          backgroundImage: `url(${tilesSrc})`,
          backgroundPosition: '-40px -40px',
          backgroundSize: '100px 80px',
        }}
      />
    ),
  },
  {
    label: 'início',
    swatch: (
      <span
        className="block h-[18px] w-4 bg-no-repeat [image-rendering:pixelated]"
        style={{
          backgroundImage: `url(${pegmanSrc})`,
          backgroundPosition: '0 center',
          backgroundSize: 'auto 18px',
        }}
      />
    ),
  },
  {
    label: 'fim',
    swatch: (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={markerSrc}
        alt=""
        width={9}
        height={16}
        className="block [image-rendering:pixelated]"
      />
    ),
  },
]

/** Legenda das casas na ordem do ciclo de cliques do editor; no jogo não há casa vazia */
export default function TileLegend({
  showEmpty = true,
}: {
  showEmpty?: boolean
}) {
  return (
    <ul
      aria-label="Legenda"
      className="mt-3 flex items-center gap-4 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5"
    >
      {(showEmpty ? items : items.slice(1)).map(({ label, swatch }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className="flex w-4 shrink-0 justify-center">{swatch}</span>
          <span className="text-xs text-white/60">{label}</span>
        </li>
      ))}
    </ul>
  )
}
