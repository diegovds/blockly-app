import Navbar from '@/components/Navbar'
import { getSession } from '@/lib/auth'
import type { Metadata } from 'next'
import { Inter, JetBrains_Mono, Outfit } from 'next/font/google'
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
  title: 'My BLOCKLY Maze',
  description: 'Crie e compartilhe jogos de labirinto com programação visual em blocos.',
  icons: { icon: '/favicon.ico' },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()

  return (
    <html lang="pt-BR" className={`${outfit.variable} ${inter.variable} ${jetBrainsMono.variable}`}>
      <body className="font-sans">
        
        <Navbar session={session} />
        <main className="min-h-[calc(100vh-72px)]">
          {children}
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'hsl(var(--card))',
              color: 'hsl(var(--foreground))',
              border: '1px solid hsl(var(--border))',
              fontFamily: 'var(--font-ui)',
            },
          }}
        />
        
      </body>
    </html>
  )
}
