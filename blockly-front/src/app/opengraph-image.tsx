import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'My BLOCKLY Maze'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        background: 'hsl(219,46%,8%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Georgia, serif',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Grid pattern via repeating divs */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Block chips — left decoration */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 180,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          opacity: 0.5,
        }}
      >
        {[
          { label: 'repetir até chegar', color: '#3d8b4e', indent: 0 },
          { label: 'se caminho à frente', color: '#b8942a', indent: 28 },
          { label: 'mover para frente', color: '#7b52a0', indent: 56 },
          { label: 'senão', color: '#b8942a', indent: 28 },
          { label: 'virar direita →', color: '#7b52a0', indent: 56 },
        ].map(({ label, color, indent }) => (
          <div
            key={label}
            style={{
              marginLeft: indent,
              background: color + '28',
              border: `1px solid ${color}66`,
              borderRadius: 5,
              padding: '5px 14px',
              fontSize: 12,
              color: color + 'cc',
              fontFamily: 'monospace',
              letterSpacing: 0.5,
            }}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Accent line */}
      <div
        style={{
          position: 'absolute',
          left: 220,
          right: 220,
          top: 412,
          height: 1,
          background:
            'linear-gradient(90deg, transparent, #3d8b4e, #b8942a, transparent)',
        }}
      />

      {/* Title */}
      <div
        style={{
          fontSize: 52,
          fontWeight: 700,
          color: 'rgba(255,255,255,0.92)',
          letterSpacing: -1,
          marginBottom: 16,
          zIndex: 1,
        }}
      >
        My BLOCKLY Maze
      </div>

      {/* Tagline */}
      <div
        style={{
          fontSize: 13,
          color: 'rgba(255,255,255,0.28)',
          letterSpacing: 3.5,
          fontFamily: 'monospace',
          zIndex: 1,
        }}
      >
        CRIE · PROGRAME · COMPARTILHE
      </div>

      {/* Bottom badge */}
      <div
        style={{
          position: 'absolute',
          bottom: 80,
          background: '#3d8b4e22',
          border: '1px solid #3d8b4e55',
          borderRadius: 5,
          padding: '5px 18px',
          fontSize: 10,
          color: '#3d8b4e99',
          fontFamily: 'monospace',
          letterSpacing: 2.5,
          zIndex: 1,
        }}
      >
        blockly.maze
      </div>
    </div>,
    { ...size },
  )
}
