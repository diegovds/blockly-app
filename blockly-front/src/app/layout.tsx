import Navbar from '@/components/Navbar'
import { getSession } from '@/lib/auth'
import type { Metadata } from 'next'
import { Exo_2, Fira_Code } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const exo2 = Exo_2({
  subsets: ['latin'],
  variable: '--font-exo2',
  weight: ['300', '400', '500', '600', '700', '800'],
})

const firaCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-fira',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'My BLOCKLY Maze',
  description: 'Crie e compartilhe jogos de labirinto com programação visual em blocos.',
  icons: { icon: '/favicon.ico' },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()

  return (
    <html lang="pt-BR" className={`${exo2.variable} ${firaCode.variable}`}>
      <body className="font-sans">
        <Navbar session={session} />
        <main className="max-w-[1440px] mx-auto px-6 py-8 min-h-[calc(100vh-4rem)]">
          {children}
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'hsl(120 28% 7%)',
              color: 'hsl(120 12% 88%)',
              border: '1px solid hsl(120 18% 14%)',
              fontFamily: 'var(--font-exo2)',
            },
          }}
        />
      </body>
    </html>
  )
}
