import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'My BLOCKLY Maze'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

async function loadGoogleFont(family: string, weight: number) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&display=swap`,
    { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' } },
  ).then((r) => r.text())

  const match = css.match(/src:\s*url\(([^)]+)\)\s*format\('woff2'\)/)
  if (!match) return null
  return fetch(match[1]).then((r) => r.arrayBuffer())
}

export default async function OgImage() {
  const [outfitBold, outfitLight, monoData] = await Promise.all([
    loadGoogleFont('Outfit', 700),
    loadGoogleFont('Outfit', 300),
    loadGoogleFont('JetBrains Mono', 500),
  ])

  const fonts = [
    outfitBold && { name: 'Outfit', data: outfitBold, weight: 700 as const },
    outfitLight && { name: 'Outfit', data: outfitLight, weight: 300 as const },
    monoData && {
      name: 'JetBrains Mono',
      data: monoData,
      weight: 500 as const,
    },
  ].filter(Boolean) as {
    name: string
    data: ArrayBuffer
    weight: 300 | 700 | 500
  }[]

  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        background:
          'linear-gradient(135deg, hsl(219,46%,10%) 0%, hsl(219,46%,6%) 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Outfit, Georgia, serif',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Block chips — left */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            opacity: 0.55,
          }}
        >
          {[
            { label: 'repetir até chegar', color: '#3d8b4e', indent: 0 },
            { label: 'se caminho à frente', color: '#b8942a', indent: 24 },
            { label: 'mover para frente', color: '#7b52a0', indent: 48 },
            { label: 'senão', color: '#b8942a', indent: 24 },
            { label: 'virar direita →', color: '#7b52a0', indent: 48 },
          ].map(({ label, color, indent }) => (
            <div
              key={label}
              style={{
                marginLeft: indent,
                background: color + '22',
                border: `1px solid ${color}55`,
                borderRadius: 6,
                padding: '7px 16px',
                fontSize: 16,
                color: color + 'dd',
                fontFamily: 'JetBrains Mono, monospace',
                letterSpacing: 0.3,
                display: 'flex',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Logo mark */}
      <div
        style={{
          display: 'flex',
          position: 'relative',
          width: 100,
          height: 86,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 60,
            height: 24,
            borderRadius: 5,
            background: '#b8942a',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 20,
            left: 14,
            width: 10,
            height: 10,
            borderRadius: 2,
            background: '#b8942a',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 28,
            left: 18,
            width: 60,
            height: 24,
            borderRadius: 5,
            background: '#3d8b4e',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 32,
            width: 10,
            height: 10,
            borderRadius: 2,
            background: '#3d8b4e',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 56,
            left: 36,
            width: 60,
            height: 24,
            borderRadius: 5,
            background: '#7b52a0',
            display: 'flex',
          }}
        />
      </div>

      {/* Title */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <span
          style={{
            fontSize: 40,
            fontWeight: 300,
            color: 'rgba(255,255,255,0.45)',
            fontFamily: 'Outfit, serif',
            display: 'flex',
          }}
        >
          My
        </span>
        <span
          style={{
            fontSize: 72,
            fontWeight: 700,
            color: '#3d8b4e',
            fontFamily: 'Outfit, serif',
            display: 'flex',
            letterSpacing: -1,
          }}
        >
          BLOCKLY
        </span>
        <span
          style={{
            fontSize: 40,
            fontWeight: 300,
            color: 'rgba(255,255,255,0.45)',
            fontFamily: 'Outfit, serif',
            display: 'flex',
          }}
        >
          Maze
        </span>
      </div>

      {/* Tagline */}
      <div
        style={{
          fontSize: 14,
          color: 'rgba(255,255,255,0.25)',
          letterSpacing: 4,
          fontFamily: 'JetBrains Mono, monospace',
          display: 'flex',
        }}
      >
        CRIE · PROGRAME · COMPARTILHE
      </div>

      {/* Bottom accent bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background: 'linear-gradient(90deg, #3d8b4e, #b8942a, #7b52a0)',
          display: 'flex',
        }}
      />
    </div>,
    { ...size, fonts },
  )
}
