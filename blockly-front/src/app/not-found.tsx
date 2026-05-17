import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 text-center animate-fade-up">
      <p className="tag-mono">// erro 404</p>
      <h1 className="font-display font-bold text-7xl text-primary text-glow">404</h1>
      <p className="text-muted-foreground font-mono text-sm">página não encontrada</p>
      <Link
        href="/"
        className="glow-btn mt-4 inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-6 py-2.5 font-semibold text-primary hover:bg-primary/20 transition-all"
      >
        ← voltar ao início
      </Link>
    </div>
  )
}
