import { AuthSessionCleanup } from '@/components/AuthSessionCleanup'
import { Footer } from '@/components/Footer'
import Navbar from '@/components/Navbar'
import { NavHistoryTracker } from '@/components/NavHistoryTracker'
import { ScrollToTop } from '@/components/ScrollToTop'
import { getSessionState } from '@/lib/auth'
import { env } from '@/lib/env'
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/page-metadata'
import { QueryClientContext } from '@/providers/query-client'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono, Outfit } from 'next/font/google'
import { Suspense } from 'react'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['400', '500', '600', '700'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
})

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  // Base das URLs relativas (como /opengraph-image.png): as redes sociais
  // precisam do endereço completo para mostrar a imagem do link
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  // As páginas passam só o próprio nome (title: 'Sobre'); o template
  // completa. Sem title, como na home, fica o default
  title: {
    default: SITE_NAME,
    template: `${SITE_NAME} | %s`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
  },
  // Reserva para páginas sem metadados próprios (404, erro). As demais
  // trocam o card inteiro por pageMetadata ou mazeMetadata
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'pt_BR',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
}

// Zoom liberado (quem precisa ampliar o texto consegue). O iPhone só dá zoom
// sozinho ao focar um campo com texto abaixo de 16 px: por isso os campos
// usam text-base no celular e text-sm a partir do sm
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const state = await getSessionState()
  // Com o back fora, quem tem token continua logado na navbar, com o nome
  // gravado no token (null em tokens antigos)
  const navUser =
    state.status === 'authenticated'
      ? { name: state.session.user.name }
      : state.status === 'unavailable'
        ? { name: state.name }
        : null

  return (
    // suppressHydrationWarning: navegadores e extensões põem atributos no
    // <html> antes de o React hidratar (o Chrome do iPhone põe
    // __gcrremoteframetoken). Vale só para os atributos desta tag
    <html
      suppressHydrationWarning
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${inter.variable} ${jetBrainsMono.variable}`}
    >
      {/* Coluna: navbar, conteúdo (flex-1) e rodapé. Em página curta, o rodapé
          fica no fim da tela; o dvh acompanha a barra do navegador no celular */}
      <body className="flex min-h-dvh flex-col font-sans">
        <QueryClientContext>
          <AuthSessionCleanup
            hasRejectedAuthToken={state.status === 'rejected'}
          />
          {/* Suspense: o useSearchParams dele não tira o resto do HTML estático */}
          <Suspense fallback={null}>
            <NavHistoryTracker />
          </Suspense>
          <ScrollToTop />
          <Navbar user={navUser} />
          {/* As páginas usam flex-1 para preencher o main. O conteúdo para em
              1600px; navbar e rodapé ocupam a tela toda, com o miolo nessa
              mesma largura */}
          <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col">
            {children}
          </main>
          <Footer />
          <Toaster
            position="bottom-right"
            gutter={8}
            toastOptions={{
              duration: 3500,
              style: {
                background: 'hsl(var(--ink))',
                color: 'rgba(255,255,255,0.88)',
                border: '1px solid rgba(255,255,255,0.09)',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '12px',
                fontFamily: 'var(--font-mono, monospace)',
                fontWeight: 500,
                letterSpacing: '0.01em',
                boxShadow:
                  '0 2px 0 rgba(0,0,0,0.25), 0 16px 40px -8px rgba(0,0,0,0.45)',
                maxWidth: '340px',
              },
              success: {
                iconTheme: {
                  primary: 'hsl(var(--cat-loops))',
                  secondary: 'hsl(var(--ink))',
                },
                style: {
                  borderLeft: '3px solid hsl(var(--cat-loops))',
                },
              },
              error: {
                iconTheme: {
                  primary: 'hsl(var(--cat-danger))',
                  secondary: 'hsl(var(--ink))',
                },
                style: {
                  borderLeft: '3px solid hsl(var(--cat-danger))',
                },
              },
            }}
          />
        </QueryClientContext>
      </body>
    </html>
  )
}
