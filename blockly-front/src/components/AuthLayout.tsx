import { ExampleLevel } from '@/components/ExampleLevel'
import type { ReactNode } from 'react'

/**
 * Login e cadastro: formulário de um lado e, no desktop, o mesmo painel da
 * página Sobre (um nível e os blocos que o resolvem). No celular, só o
 * formulário, perto do topo.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-72px)] bg-background lg:grid-cols-2">
      <div className="flex justify-center px-6 pb-12 pt-10 sm:pt-16 lg:items-center lg:px-12 lg:py-12">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
      <aside className="hidden items-center justify-center bg-ink p-12 lg:flex">
        <ExampleLevel stacked />
      </aside>
    </div>
  )
}
