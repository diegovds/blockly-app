/**
 * Rascunho do jogo em criação, guardado na aba (sessionStorage) a cada
 * tentativa de salvar. Se o salvamento falha (sessão expirada, rede, erro
 * do servidor), a pessoa não perde o labirinto: ao voltar para a criação,
 * inclusive depois de entrar de novo, o rascunho é restaurado.
 */
const KEY = 'maze-draft'

export type MazeDraft = {
  name: string
  levels: number[][][]
  /** A imagem de fundo já reduzida pelo editor, como data URL */
  image: { name: string; url: string }
}

function isDraft(value: unknown): value is MazeDraft {
  if (typeof value !== 'object' || value === null) return false
  const draft = value as Partial<MazeDraft>
  return (
    typeof draft.name === 'string' &&
    Array.isArray(draft.levels) &&
    typeof draft.image?.name === 'string' &&
    typeof draft.image?.url === 'string'
  )
}

function fileToDataURL(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export async function saveMazeDraft(
  name: string,
  levels: unknown[],
  image: File,
) {
  try {
    const draft: MazeDraft = {
      name,
      levels: levels as number[][][],
      image: { name: image.name, url: await fileToDataURL(image) },
    }
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    // Cota cheia ou storage bloqueado: segue sem rascunho
  }
}

/** Lê e apaga: o rascunho volta uma vez, e a próxima tentativa grava outro */
export function takeMazeDraft(): MazeDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    sessionStorage.removeItem(KEY)
    const draft: unknown = JSON.parse(raw)
    return isDraft(draft) ? draft : null
  } catch {
    return null
  }
}

export function clearMazeDraft() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // nada a limpar
  }
}
