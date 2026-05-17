import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import { getSession } from '@/lib/auth'

const outfit = Outfit({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'My BLOCKLY Maze',
  description: 'Plataforma de criação e compartilhamento de jogos de labirinto com blocos visuais.',
  icons: { icon: '/favicon.ico' },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()

  return (
    <html lang="pt-BR">
      <body className={outfit.className}>
        <Navbar session={session} />
        <main className="max-w-[1440px] mx-auto px-4 py-8 min-h-[calc(100vh-4rem)]">
          {children}
        </main>
        <Toaster position="top-right" />
      </body>
    </html>
  )
}
