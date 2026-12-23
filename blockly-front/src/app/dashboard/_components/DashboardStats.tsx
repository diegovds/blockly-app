import { LoadError } from '@/components/LoadError'
import type { GetUsersStats200 } from '@/http/api'
import { PlaysChart } from './PlaysChart'
import { StatTiles } from './StatTiles'
import { TopMazes } from './TopMazes'

type Props = {
  stats?: GetUsersStats200
  /** A consulta falhou e não há dados antigos para mostrar */
  failed?: boolean
  onRetry?: () => void
  retrying?: boolean
}

/**
 * Números no topo, o gráfico largo e o ranking estreito ao lado. Sem stats,
 * cada parte mostra o próprio skeleton (o loading.tsx usa assim).
 */
export function DashboardStats({ stats, failed, onRetry, retrying }: Props) {
  // Sem isso o painel ficaria no skeleton para sempre
  if (failed && onRetry) {
    return (
      <section aria-label="Estatísticas" className="mb-10">
        <LoadError
          title="Não foi possível carregar as estatísticas."
          description="Seus jogos continuam abaixo."
          onRetry={onRetry}
          retrying={retrying}
        />
      </section>
    )
  }

  return (
    <section aria-label="Estatísticas" className="mb-10 flex flex-col gap-3">
      <StatTiles stats={stats} />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PlaysChart daily={stats?.daily} />
        </div>
        <TopMazes mazes={stats?.topMazes} />
      </div>
    </section>
  )
}
