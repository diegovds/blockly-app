import MazePreview from '@/components/MazePreview'
import { cn } from '@/lib/utils'
import { SolutionBlocks } from './SolutionBlocks'

/**
 * O produto numa imagem: um nível e a pilha de blocos que o resolve.
 * `stacked` põe os blocos abaixo do labirinto sempre, para painéis estreitos.
 */
export function ExampleLevel({ stacked = false }: { stacked?: boolean }) {
  return (
    <figure className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <figcaption className="mb-4 font-mono text-xs text-white/60">
        // um nível e uma solução
      </figcaption>
      <div
        className={cn(
          'flex flex-col gap-6',
          !stacked && 'md:flex-row md:items-start',
        )}
      >
        <MazePreview className="h-auto w-full max-w-[368px] rounded-md" />
        <SolutionBlocks />
      </div>
    </figure>
  )
}
