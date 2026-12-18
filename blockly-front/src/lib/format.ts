const integer = new Intl.NumberFormat('pt-BR')
const percent = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 0,
})

const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

/** 1234 → "1.234" */
export const formatInteger = (value: number) => integer.format(value)

/** 0.613 → "61%" */
export const formatPercent = (value: number) => percent.format(value)

/** "2026-12-18" → "18 dez" (a data já vem no fuso certo da API) */
export function formatDay(date: string) {
  const [, month, day] = date.split('-').map(Number)
  return `${day} ${MONTHS[month - 1]}`
}
