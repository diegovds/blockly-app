import MazePreview from '@/components/MazePreview'

// Caminho que termina num beco sem saída: o personagem (2) chega ao fim do
// trilho e não há marcador de chegada.
const DEAD_END = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 0],
  [0, 0, 0, 1, 1, 2, 0],
  [0, 0, 0, 0, 0, 0, 0],
]

/** Ilustração das telas de 404 */
export function DeadEndMaze() {
  return (
    <MazePreview
      maze={DEAD_END}
      className="h-auto w-full max-w-[240px] rounded-lg"
    />
  )
}
