/* eslint-disable */
/* My Blockly Maze — telas mobile (2 telas-chave) */

function MobileHome() {
  const games = [
    { title: 'Cidade Submersa', author: 'mari.coder', levels: 5, plays: 234, seed: 91 },
    { title: 'Castle Run',      author: 'pedro_88',   levels: 3, plays: 187, seed: 92 },
    { title: 'Robô na Lua',     author: 'aline.dev',  levels: 7, plays: 543, seed: 93 },
    { title: 'Aldeia Medieval', author: 'lucas.q',    levels: 4, plays: 122, seed: 94 },
  ];
  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg)', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-ui)', overflow: 'hidden' }}>
      {/* Status bar */}
      <div style={{ height: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', fontSize: 13, fontWeight: 600 }}>
        <span>9:41</span>
        <span style={{ fontSize: 11, color: 'var(--muted)' }}>● ● ● ●</span>
      </div>
      {/* Header */}
      <div style={{ padding: '6px 20px 14px', background: 'var(--ink)', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <MBMLogo size={15} dark />
          <div style={{ width: 32, height: 32, borderRadius: 99, background: 'linear-gradient(135deg, var(--cat-funcs), var(--cat-motion))', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 11 }}>DV</div>
        </div>
        <div style={{ position: 'relative' }}>
          <input placeholder="Buscar nome ou código…" style={{
            width: '100%', height: 40, padding: '0 14px 0 36px',
            background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 10, fontSize: 13, color: '#fff', outline: 'none',
            fontFamily: 'var(--font-ui)',
          }} />
          <span style={{ position: 'absolute', left: 12, top: 12 }}><SearchIcon color="rgba(255,255,255,0.65)" /></span>
        </div>
      </div>
      {/* Filter strip */}
      <div style={{ padding: '14px 20px 6px', display: 'flex', gap: 6, overflow: 'hidden' }}>
        {['Todos','Iniciante','Loops','Condicionais','Funções'].map((t, i) => (
          <div key={t} style={{
            padding: '5px 10px', fontSize: 11, fontWeight: 600,
            borderRadius: 6,
            background: i === 0 ? 'var(--ink)' : 'var(--surface)',
            color: i === 0 ? '#fff' : 'var(--ink-2)',
            border: '1px solid ' + (i === 0 ? 'var(--ink)' : 'var(--line)'),
            whiteSpace: 'nowrap',
          }}>{t}</div>
        ))}
      </div>
      <div style={{ flex: 1, padding: '12px 20px 80px', overflow: 'auto' }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 }}>// RECENTES</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {games.map((g) => (
            <div key={g.seed} style={{
              display: 'flex', gap: 12,
              padding: 10, background: 'var(--surface)',
              border: '1.5px solid var(--line)', borderRadius: 12,
              boxShadow: 'var(--shadow-block)',
            }}>
              <div style={{ width: 70, height: 70, borderRadius: 8, overflow: 'hidden' }}>
                <MazeSample size={70} cells={8} seed={g.seed} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600 }}>{g.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>por {g.author}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span style={{ fontSize: 10, padding: '2px 6px', background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 4, color: 'var(--ink-2)' }}>{g.levels} níveis</span>
                    <span style={{ fontSize: 10, padding: '2px 6px', background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 4, color: 'var(--ink-2)' }}>{g.plays} ▶</span>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--cat-motion)', fontWeight: 600 }}>Jogar →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Tab bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 70,
        background: 'var(--surface)', borderTop: '1px solid var(--line)',
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', alignItems: 'center',
        padding: '0 4px 14px',
      }}>
        {[
          ['◉', 'Início', true],
          ['+', 'Criar', false],
          ['▤', 'Meus', false],
          ['☺', 'Perfil', false],
        ].map(([icon, label, active], i) => (
          <div key={label} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            color: active ? 'var(--cat-motion)' : 'var(--muted)',
            fontSize: 10, fontWeight: 600,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              display: 'grid', placeItems: 'center', fontSize: 16,
              background: active ? 'rgba(76,151,255,0.10)' : 'transparent',
            }}>{icon}</div>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileBuilder() {
  const cells = 10;
  const grid = React.useMemo(() => makeMaze(cells, 4), []);
  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg)', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-ui)', overflow: 'hidden' }}>
      <div style={{ height: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', fontSize: 13, fontWeight: 600 }}>
        <span>9:41</span>
        <span style={{ fontSize: 11, color: 'var(--muted)' }}>● ● ● ●</span>
      </div>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px 12px' }}>
        <button style={{ background: 'var(--surface)', border: '1.5px solid var(--line)', borderRadius: 8, width: 36, height: 36, fontSize: 16, cursor: 'pointer' }}>←</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--font-mono)', letterSpacing: 1 }}>MAZE BUILDER</div>
          <div style={{ fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-display)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Cidade Submersa</div>
        </div>
        <button style={{
          height: 36, padding: '0 14px', background: 'var(--cat-loops)', color: '#fff',
          border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer',
          boxShadow: '0 2px 0 0 rgba(14,22,38,0.18)',
        }}>Salvar</button>
      </div>
      {/* Level tabs */}
      <div style={{ display: 'flex', gap: 6, padding: '0 16px 10px' }}>
        {[1,2,3].map((n, i) => (
          <div key={n} style={{
            padding: '6px 12px', fontSize: 12, fontWeight: 600,
            borderRadius: 6,
            background: i === 0 ? 'var(--ink)' : 'var(--surface)',
            color: i === 0 ? '#fff' : 'var(--ink-2)',
            border: '1px solid ' + (i === 0 ? 'var(--ink)' : 'var(--line)'),
          }}>Nível {n}</div>
        ))}
        <button style={{
          padding: '6px 10px', borderRadius: 6, border: '1px dashed var(--line-2)',
          background: 'transparent', color: 'var(--muted)', fontSize: 12, cursor: 'pointer',
        }}>+</button>
      </div>
      {/* Canvas */}
      <div style={{ flex: 1, padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{
          flex: 1, background: 'var(--surface)', borderRadius: 12,
          border: '1.5px solid var(--line)', overflow: 'hidden', position: 'relative',
          boxShadow: 'var(--shadow-block)',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `repeating-linear-gradient(45deg, #aea58a 0 8px, #b9b196 8px 16px)`,
            opacity: 0.55,
          }} />
          <svg viewBox={`0 0 ${cells * 30} ${cells * 30}`} preserveAspectRatio="xMidYMid meet"
               style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            {grid.map((row, y) => row.map((v, x) => {
              if (v === 0) return null;
              const fill = v === 2 ? 'var(--cat-loops)' : v === 3 ? 'var(--cat-danger)' : 'var(--cat-events)';
              return <rect key={`${x}-${y}`} x={x * 30 + 1} y={y * 30 + 1} width={28} height={28} fill={fill} fillOpacity={0.93} rx={3} />;
            }))}
            {[...Array(cells + 1)].map((_, i) => (
              <g key={i}>
                <line x1={i * 30} y1={0} x2={i * 30} y2={cells * 30} stroke="rgba(14,22,38,0.18)" strokeWidth="0.6" />
                <line x1={0} y1={i * 30} x2={cells * 30} y2={i * 30} stroke="rgba(14,22,38,0.18)" strokeWidth="0.6" />
              </g>
            ))}
          </svg>
        </div>
        {/* Tool tray */}
        <div style={{
          background: 'var(--surface)', border: '1.5px solid var(--line)',
          borderRadius: 12, padding: 12,
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8,
          boxShadow: 'var(--shadow-block)',
        }}>
          {[
            ['caminho', 'var(--cat-events)', '◼', true],
            ['início',  'var(--cat-loops)',  '▶', false],
            ['fim',     'var(--cat-danger)', '✕', false],
            ['apagar',  'var(--line-2)',     '○', false],
          ].map(([label, color, icon, active]) => (
            <button key={label} style={{
              padding: '10px 4px', borderRadius: 8, cursor: 'pointer',
              background: 'var(--surface)',
              border: active ? `2px solid var(--ink)` : '1.5px solid var(--line)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              fontSize: 10, fontWeight: 600, color: 'var(--ink-2)',
            }}>
              <div style={{ width: 24, height: 24, borderRadius: 5, background: color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>{icon}</div>
              {label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
          <ValidationPill ok label="início ✓" />
          <ValidationPill ok label="chegada ✓" />
          <div style={{ flex: 1 }} />
          <button style={{ padding: '6px 12px', fontSize: 12, fontWeight: 600, color: 'var(--cat-motion)', background: 'transparent', border: 'none' }}>Ajuda ?</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MobileHome, MobileBuilder });
