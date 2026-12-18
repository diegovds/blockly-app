/**
 * Número de página vindo da URL (?page=2). Qualquer coisa que não seja um
 * inteiro positivo vira 1. Serve no servidor (searchParams da page) e no
 * cliente (usePageParam).
 */
export function parsePage(value: string | string[] | null | undefined) {
  const page = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(page) && page > 1 ? page : 1
}
