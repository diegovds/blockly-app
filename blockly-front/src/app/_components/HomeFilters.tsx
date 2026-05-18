const tags = [
  'Todos',
  'Iniciante',
  'Loops',
  'Condicionais',
  'Funcoes',
  'Variaveis',
  'Eventos',
]

export function HomeFilters() {
  return (
    <section className="flex flex-col gap-4 px-6 pb-2 pt-6 lg:flex-row lg:items-center lg:justify-between lg:px-9">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tags.map((tag, index) => (
          <button
            key={tag}
            className={`h-8 shrink-0 rounded-md border px-3 text-[13px] font-medium ${
              index === 0
                ? 'border-ink bg-ink text-white'
                : 'border-border bg-surface text-ink-2 hover:border-ink'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-3 text-[13px] text-ink-3">
        Ordenar:
        <select className="font-ui h-8 rounded-md border border-border bg-surface px-3 text-[13px] text-ink outline-none">
          <option>Recentes</option>
          <option>Mais jogados</option>
          <option>Mais niveis</option>
        </select>
      </label>
    </section>
  )
}
