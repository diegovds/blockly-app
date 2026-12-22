'use client'

import { Icon } from '@/components/ui/icon'
import { BrandLogo } from '@/components/ui/logo-mark'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const PORTFOLIO_URL = 'https://portfoliodiegoviana.vercel.app'
const REPO_URL = 'https://github.com/diegovds/blockly-app'

// Jogar e criar ocupam a tela inteira (painéis fixos abaixo da navbar)
const FULLSCREEN = [/^\/play\//, /^\/mazes\/create/]

// Links que abrem outra aba: setinha ↗ depois do texto
const EXTERNAL = 'inline-flex items-center gap-0.5'

const LINK =
  'rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion'

/**
 * Rodapé no tom da navbar, fechando a página como ela abre. No celular tudo
 * fica centralizado: marca e autoria, os links numa linha, e embaixo de uma
 * linha fina o ano e o "Voltar ao topo". Do sm para cima, marca à esquerda e
 * links à direita. O "Voltar ao topo" rola suave (scroll-behavior do html).
 */
export function Footer() {
  const pathname = usePathname()
  if (FULLSCREEN.some((re) => re.test(pathname))) return null

  return (
    <footer className="bg-ink text-sm text-white/60 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.08)]">
      {/* Faixa na largura da tela; o miolo para em 1600px, como o conteúdo */}
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-9">
        <div className="flex flex-col items-center gap-5 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <BrandLogo dark small />
            <p>
              Feito por{' '}
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-medium text-white/85 ${LINK}`}
              >
                Diego Viana
                <span className="sr-only"> (portfólio, abre em nova aba)</span>
              </a>
            </p>
          </div>

          <nav aria-label="Rodapé">
            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
              <li>
                <Link href="/about" className={LINK}>
                  Sobre
                </Link>
              </li>
              <li>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${EXTERNAL} ${LINK}`}
                >
                  GitHub
                  <Icon name="arrowUpRight" size={12} />
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
              <li>
                <a
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${EXTERNAL} ${LINK}`}
                >
                  Portfólio
                  <Icon name="arrowUpRight" size={12} />
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="bleed-rule-top flex items-center justify-center gap-6 border-t border-white/10 py-4 text-xs text-white/55 sm:justify-between">
          <span className="tabular-nums">© {new Date().getFullYear()}</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0 })}
            className={`inline-flex items-center gap-1.5 ${LINK}`}
          >
            Voltar ao topo
            <Icon name="arrowUp" size={14} />
          </button>
        </div>
      </div>
    </footer>
  )
}
