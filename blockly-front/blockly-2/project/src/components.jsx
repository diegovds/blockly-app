/* eslint-disable */
/* My Blockly Maze — shared UI components
   Used by both variation A (Stackable) and B (Grid).
*/

// ─── Logo ─────────────────────────────────────────────────────
function MBMLogo({ size = 22, dark = false }) {
  const ink = dark ? '#fff' : 'var(--ink)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)', color: ink, fontSize: size, fontWeight: 600, letterSpacing: -0.2 }}>
      <LogoMark size={size + 6} />
      <span style={{ display: 'inline-flex', gap: 4 }}>
        <span style={{ fontWeight: 400 }}>My</span>
        <span style={{ fontWeight: 700 }}>BLOCKLY</span>
        <span style={{ fontWeight: 400 }}>Maze</span>
      </span>
    </div>
  );
}

function LogoMark({ size = 28 }) {
  // Three little blocks stacked, mimicking Blockly puzzle pieces
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="2"  y="3"  width="14" height="9" rx="2" fill="var(--cat-motion)" />
      <rect x="9"  y="12" width="14" height="9" rx="2" fill="var(--cat-loops)" />
      <rect x="16" y="21" width="14" height="9" rx="2" fill="var(--cat-funcs)" />
    </svg>
  );
}

// ─── Block chip (Blockly-style pill) ──────────────────────────
function BlockChip({ children, color = 'var(--cat-motion)', notch = true, size = 'md', style = {} }) {
  const h = size === 'sm' ? 26 : size === 'lg' ? 44 : 34;
  const fs = size === 'sm' ? 12 : size === 'lg' ? 16 : 13;
  return (
    <div style={{
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      height: h,
      padding: `0 ${h * 0.45}px`,
      background: color,
      color: '#fff',
      fontFamily: 'var(--font-ui)',
      fontWeight: 600,
      fontSize: fs,
      borderRadius: 6,
      boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.15), 0 1px 0 rgba(0,0,0,0.08)',
      ...style,
    }}>
      {notch && (
        <span style={{
          position: 'absolute', left: 14, bottom: -5,
          width: 14, height: 6,
          background: color,
          borderBottomLeftRadius: 3, borderBottomRightRadius: 3,
          boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.15)',
        }} />
      )}
      {children}
    </div>
  );
}

// ─── Button ──────────────────────────────────────────────────
function Button({ children, color = 'var(--cat-motion)', variant = 'solid', size = 'md', icon = null, style = {} }) {
  const h = size === 'sm' ? 32 : size === 'lg' ? 48 : 40;
  const pad = size === 'sm' ? '0 14px' : size === 'lg' ? '0 22px' : '0 18px';
  const fs = size === 'sm' ? 13 : size === 'lg' ? 15 : 14;

  if (variant === 'outline') {
    return (
      <button style={{
        height: h, padding: pad, fontSize: fs, fontWeight: 600,
        fontFamily: 'var(--font-ui)',
        background: 'transparent', color, border: `1.5px solid ${color}`,
        borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer',
        ...style,
      }}>{icon}{children}</button>
    );
  }
  if (variant === 'ghost') {
    return (
      <button style={{
        height: h, padding: pad, fontSize: fs, fontWeight: 600,
        fontFamily: 'var(--font-ui)',
        background: 'transparent', color: 'var(--ink)', border: 'none',
        borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer',
        ...style,
      }}>{icon}{children}</button>
    );
  }
  // solid (block-style)
  return (
    <button style={{
      height: h, padding: pad, fontSize: fs, fontWeight: 600,
      fontFamily: 'var(--font-ui)',
      background: color, color: '#fff', border: 'none',
      borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer',
      boxShadow: '0 2px 0 0 rgba(14,22,38,0.18), inset 0 -2px 0 rgba(0,0,0,0.15)',
      ...style,
    }}>{icon}{children}</button>
  );
}

// ─── Header (top navigation) ─────────────────────────────────
function TopNav({ variant = 'A', authed = true, active = 'home' }) {
  const items = authed
    ? [['home','Início'], ['create','Criar jogo'], ['dash','Meus jogos'], ['about','Sobre']]
    : [['home','Início'], ['login','Entrar'], ['signup','Cadastrar'], ['about','Sobre']];

  const isA = variant === 'A';
  return (
    <header style={{
      height: 72,
      display: 'flex', alignItems: 'center', gap: 28,
      padding: '0 36px',
      background: isA ? 'var(--ink)' : 'var(--surface)',
      color: isA ? '#fff' : 'var(--ink)',
      borderBottom: isA ? 'none' : '1px solid var(--line)',
    }}>
      <MBMLogo size={20} dark={isA} />
      <div style={{
        flex: 1, maxWidth: 460, marginLeft: 24,
        display: 'flex', alignItems: 'center', gap: 0,
        background: isA ? 'rgba(255,255,255,0.08)' : 'var(--surface-2)',
        border: isA ? '1px solid rgba(255,255,255,0.12)' : '1px solid var(--line)',
        borderRadius: 10, padding: '0 14px', height: 40,
      }}>
        <SearchIcon color={isA ? 'rgba(255,255,255,0.65)' : 'var(--muted)'} />
        <input placeholder="Buscar por nome ou código…" style={{
          background: 'transparent', border: 'none', outline: 'none',
          color: isA ? '#fff' : 'var(--ink)', fontSize: 14, padding: '0 10px', flex: 1,
          fontFamily: 'var(--font-ui)',
        }} />
        <kbd style={{
          fontSize: 11, fontFamily: 'var(--font-mono)',
          background: isA ? 'rgba(255,255,255,0.12)' : 'var(--line)',
          color: isA ? 'rgba(255,255,255,0.7)' : 'var(--muted)',
          padding: '2px 6px', borderRadius: 4,
        }}>⌘K</kbd>
      </div>
      <nav style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {items.map(([k, label]) => (
          <a key={k} style={{
            padding: '8px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500,
            color: active === k ? (isA ? 'var(--cat-events)' : 'var(--cat-motion)') : (isA ? 'rgba(255,255,255,0.78)' : 'var(--ink-2)'),
            background: active === k ? (isA ? 'rgba(255,191,0,0.12)' : 'rgba(76,151,255,0.10)') : 'transparent',
            cursor: 'pointer', textDecoration: 'none',
          }}>{label}</a>
        ))}
      </nav>
      {authed && (
        <div style={{
          width: 36, height: 36, borderRadius: 999,
          background: 'linear-gradient(135deg, var(--cat-funcs), var(--cat-motion))',
          color: '#fff', display: 'grid', placeItems: 'center',
          fontWeight: 700, fontSize: 13, fontFamily: 'var(--font-display)',
        }}>DV</div>
      )}
    </header>
  );
}

function SearchIcon({ color = 'currentColor', size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="5" stroke={color} strokeWidth="1.5" />
      <path d="M11 11l3 3" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ─── Placeholder image area (stripes) ─────────────────────────
function ImagePlaceholder({ w = '100%', h = 160, label = 'imagem de fundo', radius = 8, style = {} }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: radius,
      background: `repeating-linear-gradient(135deg, var(--line) 0 8px, var(--line-2) 8px 16px)`,
      display: 'grid', placeItems: 'center',
      fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)',
      letterSpacing: 0.2,
      ...style,
    }}>{label}</div>
  );
}

// ─── Maze grid (small 8x8 sample, used as thumbnail / motif) ──
function MazeSample({ size = 120, cells = 8, palette = 'photo', seed = 0 }) {
  // deterministic pseudo-maze paths
  const grid = React.useMemo(() => makeMaze(cells, seed), [cells, seed]);
  const cs = size / cells;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
         style={{ display: 'block', borderRadius: 6 }}>
      {/* background */}
      <rect width={size} height={size} fill={palette === 'photo' ? '#dbd5c2' : 'var(--surface-2)'} />
      {grid.map((row, y) => row.map((v, x) => {
        if (v === 0) return null;
        const fill = v === 2 ? 'var(--cat-loops)' : v === 3 ? 'var(--cat-danger)' : 'var(--cat-events)';
        return <rect key={`${x}-${y}`} x={x * cs} y={y * cs} width={cs} height={cs} fill={fill} />;
      }))}
      {/* subtle grid lines */}
      {[...Array(cells + 1)].map((_, i) => (
        <g key={i}>
          <line x1={0} y1={i * cs} x2={size} y2={i * cs} stroke="rgba(14,22,38,0.08)" strokeWidth="0.5" />
          <line x1={i * cs} y1={0} x2={i * cs} y2={size} stroke="rgba(14,22,38,0.08)" strokeWidth="0.5" />
        </g>
      ))}
    </svg>
  );
}

// Generates a tiny pseudo-random maze: 0 empty, 1 path, 2 start, 3 end
function makeMaze(n, seed = 0) {
  const g = Array.from({ length: n }, () => Array(n).fill(0));
  let r = (seed * 9301 + 49297) % 233280;
  const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;

  // walk from a start cell along a few segments
  let x = Math.floor(rand() * (n - 2)) + 1;
  let y = Math.floor(rand() * (n - 2)) + 1;
  const sx = x, sy = y;
  for (let step = 0; step < n * 2; step++) {
    if (x >= 0 && y >= 0 && x < n && y < n) g[y][x] = 1;
    const dir = Math.floor(rand() * 4);
    if (dir === 0) x = Math.min(n - 1, x + 1);
    if (dir === 1) x = Math.max(0,    x - 1);
    if (dir === 2) y = Math.min(n - 1, y + 1);
    if (dir === 3) y = Math.max(0,    y - 1);
  }
  g[sy][sx] = 2;
  g[y][x]   = 3;
  return g;
}

// ─── Game card ───────────────────────────────────────────────
function GameCard({ title, author = 'Diego V.', date = '26/07/2022', levels = 3, plays = 87, variant = 'A', seed = 1, action = 'details' }) {
  const isA = variant === 'A';
  return (
    <div style={{
      width: 192,
      background: 'var(--surface)',
      border: `1.5px solid var(--line)`,
      borderRadius: isA ? 10 : 14,
      overflow: 'hidden',
      boxShadow: isA ? 'var(--shadow-block)' : 'var(--shadow-card)',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ position: 'relative', padding: isA ? 0 : 10 }}>
        <div style={{
          borderRadius: isA ? 0 : 8,
          overflow: 'hidden',
          aspectRatio: '4 / 3',
          background: '#d8d2bf',
          position: 'relative',
        }}>
          <MazeSample size={192} cells={8} seed={seed} />
        </div>
        {isA && (
          <span style={{
            position: 'absolute', top: 8, left: 8,
            background: 'var(--cat-funcs)', color: '#fff',
            fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 600,
            padding: '3px 7px', borderRadius: 4,
            boxShadow: '0 1px 0 rgba(0,0,0,0.18)',
          }}>#{(seed * 31337).toString(36).slice(0,4).toUpperCase()}</span>
        )}
      </div>
      <div style={{ padding: isA ? '12px 14px 14px' : '4px 14px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontWeight: 600, fontSize: 15, fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>{title}</div>
        <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'var(--muted)' }}>
          <span>{levels} níveis</span>
          <span style={{ width: 3, height: 3, borderRadius: 99, background: 'var(--line-2)', alignSelf: 'center' }} />
          <span>{plays} jogadas</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)' }}>por <span style={{ color: 'var(--ink-2)' }}>{author}</span></div>
        {action === 'details' && (
          <Button size="sm" color="var(--cat-motion)" style={{ marginTop: 4, alignSelf: 'flex-start' }}>Jogar</Button>
        )}
        {action === 'manage' && (
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            <Button size="sm" color="var(--cat-motion)" variant="outline">Detalhes</Button>
            <Button size="sm" color="var(--cat-danger)" variant="outline">Excluir</Button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Decorative grid background (Variation B motif) ───────────
function GridBg({ children, dotted = false, opacity = 0.5, style = {} }) {
  const bg = dotted
    ? `radial-gradient(circle, var(--line-2) 1px, transparent 1px)`
    : `linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)`;
  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%', background: 'var(--bg)', ...style,
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: bg, backgroundSize: '24px 24px',
        opacity, pointerEvents: 'none',
      }} />
      <div style={{ position: 'relative', height: '100%' }}>{children}</div>
    </div>
  );
}

// Frame each artboard with a consistent surface
function Screen({ children, variant = 'A', noHeader = false }) {
  const bg = variant === 'A' ? 'var(--bg)' : 'var(--surface)';
  return (
    <div style={{ width: '100%', height: '100%', background: bg, display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: 'var(--font-ui)' }}>
      {children}
    </div>
  );
}

Object.assign(window, {
  MBMLogo, LogoMark, BlockChip, Button, TopNav, ImagePlaceholder,
  MazeSample, GameCard, GridBg, Screen, SearchIcon, makeMaze,
});
