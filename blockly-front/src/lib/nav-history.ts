/**
 * Histórico de navegação desta aba (sessionStorage), espelhando o do
 * navegador. Serve para um link de "voltar" saber se o destino é a página
 * anterior e, se for, voltar de fato (history.back) em vez de empilhar uma
 * entrada nova.
 *
 * Cada entrada do navegador leva um id no history.state. Assim uma entrada
 * conhecida (voltar, avançar, recarregar) é achada pelo id, e o histórico
 * salvo só vale se o id da entrada atual bate com ele: numa aba que copiou
 * a sessionStorage sem o histórico, o link navega normalmente.
 */

const KEY = 'nav-history'
const STATE_KEY = '__navId'
const MAX = 50

type Entry = { url: string; id: string }
type NavHistory = { stack: Entry[]; index: number }

let nextIsReplace = false

function read(): NavHistory {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(saved?.stack) && Number.isInteger(saved?.index)) {
      return saved
    }
  } catch {
    // Valor inválido: começa de novo
  }
  return { stack: [], index: -1 }
}

function write(history: NavHistory) {
  sessionStorage.setItem(KEY, JSON.stringify(history))
}

function currentId(): string | undefined {
  return window.history.state?.[STATE_KEY]
}

/** A próxima mudança de endereço troca a entrada atual (replaceState) */
export function markNextAsReplace() {
  nextIsReplace = true
}

/** Registra a entrada atual do navegador com o endereço `url` */
export function recordVisit(url: string) {
  const history = read()
  const replace = nextIsReplace
  nextIsReplace = false

  // Entrada conhecida: voltar, avançar ou recarregar
  const id = currentId()
  const known = id ? history.stack.findIndex((e) => e.id === id) : -1
  if (known >= 0) {
    history.stack[known].url = url
    return write({ stack: history.stack, index: known })
  }

  // Entrada nova: marca no history.state e empilha (ou troca a atual)
  // Só precisa ser único nesta aba. Sem crypto.randomUUID: o navegador só
  // o oferece em HTTPS ou localhost, e quebraria no celular pelo IP da rede
  const entry = {
    url,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
  }
  window.history.replaceState(
    { ...window.history.state, [STATE_KEY]: entry.id },
    '',
  )
  if (replace && history.index >= 0) {
    history.stack[history.index] = entry
    return write(history)
  }
  const stack = [...history.stack.slice(0, history.index + 1), entry].slice(
    -MAX,
  )
  write({ stack, index: stack.length - 1 })
}

/** O endereço da entrada anterior desta aba, se o histórico salvo vale aqui */
export function previousEntry(): string | null {
  const { stack, index } = read()
  if (!stack[index] || stack[index].id !== currentId()) return null
  return stack[index - 1]?.url ?? null
}
