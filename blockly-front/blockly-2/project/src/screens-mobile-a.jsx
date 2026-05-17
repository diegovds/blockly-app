/* eslint-disable */
/* My Blockly Maze — telas mobile complementares (V. A)
   Estética A · Stackable: header escuro, chips Blockly, sombras chapadas.
*/

// ── Shared mobile chrome ─────────────────────────────────────
function MShell({ children, dark = false }) {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: dark ? 'var(--ink)' : 'var(--bg)',
      display: 'flex', flexDirection: 'column',
      fontFamily: 'var(--font-ui)', overflow: 'hidden', position: 'relative',
    }}>
      {children}
    </div>
  );
}

function MStatusBar({ dark = false }) {
  const c = dark ? '#fff' : 'var(--ink)';
  return (
    <div style={{
      height: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 20px', fontSize: 13, fontWeight: 600, color: c, flexShrink: 0,
    }}>
      <span>9:41</span>
      <span style={{ fontSize: 10, color: dark ? 'rgba(255,255,255,0.7)' : 'var(--muted)' }}>● ● ● ●</span>
    </div>
  );
}

function MBackBar({ title, subtitle, action = null, dark = false }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '6px 16px 12px',
      background: dark ? 'var(--ink)' : 'transparent',
      color: dark ? '#fff' : 'var(--ink)',
      flexShrink: 0,
    }}>
      <button style={{
        background: dark ? 'rgba(255,255,255,0.08)' : 'var(--surface)',
        border: dark ? '1px solid rgba(255,255,255,0.15)' : '1.5px solid var(--line)',
        borderRadius: 8, width: 36, height: 36, fontSize: 16, cursor: 'pointer',
        color: dark ? '#fff' : 'var(--ink)',
      }}>←</button>
      <div style={{ flex: 1, minWidth: 0 }}>
        {subtitle && (
          <div style={{
            fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: 1.2,
            color: dark ? 'rgba(255,255,255,0.6)' : 'var(--muted)', textTransform: 'uppercase',
          }}>{subtitle}</div>
        )}
        <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--font-display)' }}>{title}</div>
      </div>
      {action}
    </div>
  );
}

function MTabBar({ active = 'home' }) {
  const items = [
    ['home', 'Início', '◉'],
    ['create', 'Criar', '+'],
    ['dash', 'Meus', '▤'],
    ['profile', 'Perfil', '☺'],
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0, height: 70,
      background: 'var(--surface)', borderTop: '1px solid var(--line)',
      display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', alignItems: 'center',
      padding: '0 4px 14px', flexShrink: 0,
    }}>
      {items.map(([k, label, icon]) => {
        const isActive = k === active;
        return (
          <div key={k} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            color: isActive ? 'var(--cat-motion)' : 'var(--muted)',
            fontSize: 10, fontWeight: 600,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              display: 'grid', placeItems: 'center', fontSize: 16,
              background: isActive ? 'rgba(76,151,255,0.12)' : 'transparent',
            }}>{icon}</div>
            {label}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE · LOGIN
// ─────────────────────────────────────────────────────────────
function MobileLogin() {
  return (
    <MShell>
      <MStatusBar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Hero brand block */}
        <div style={{
          background: 'var(--ink)', color: '#fff',
          padding: '18px 22px 32px', position: 'relative', overflow: 'hidden',
          borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
        }}>
          <div style={{
            position: 'absolute', inset: 0, opacity: 0.08,
            backgroundImage: `linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)`,
            backgroundSize: '22px 22px',
          }} />
          <div style={{ position: 'relative' }}>
            <MBMLogo size={15} dark />
            <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
              <BlockChip color="var(--cat-motion)" size="sm">avançar</BlockChip>
              <div style={{ paddingLeft: 12 }}>
                <BlockChip color="var(--cat-loops)" size="sm">repetir 4×</BlockChip>
              </div>
              <div style={{ paddingLeft: 24 }}>
                <BlockChip color="var(--cat-funcs)" size="sm">virar →</BlockChip>
              </div>
            </div>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600,
              letterSpacing: -0.4, lineHeight: 1.1, margin: '18px 0 6px',
            }}>
              Programe a saída do labirinto.
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', margin: 0 }}>
              Entre para criar e compartilhar desafios.
            </p>
          </div>
        </div>

        {/* Form */}
        <div style={{ flex: 1, padding: '22px 22px 100px', overflow: 'auto' }}>
          <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.3, textTransform: 'uppercase', marginBottom: 6 }}>// ENTRAR</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: '0 0 18px', fontWeight: 600 }}>Bem-vindo de volta</h2>

          <MField label="E-mail" placeholder="voce@email.com" />
          <MField label="Senha" type="password" placeholder="••••••••" hint="esqueci a senha" />

          <button style={mBtnSolid('var(--cat-motion)')}>Entrar</button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '18px 0', color: 'var(--muted)', fontSize: 12 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            <span>ou</span>
            <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          </div>

          <button style={mBtnOutline('var(--ink-2)')}>Continuar com Google</button>

          <div style={{ textAlign: 'center', marginTop: 22, fontSize: 13, color: 'var(--muted)' }}>
            Não tem conta? <a style={{ color: 'var(--cat-motion)', fontWeight: 600 }}>Cadastre-se grátis</a>
          </div>
        </div>
      </div>
    </MShell>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE · CADASTRO
// ─────────────────────────────────────────────────────────────
function MobileCadastro() {
  return (
    <MShell>
      <MStatusBar />
      <MBackBar title="Criar conta" subtitle="GRÁTIS · SEM CARTÃO" />
      <div style={{ flex: 1, padding: '4px 22px 100px', overflow: 'auto' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: '0 0 4px', fontWeight: 600, letterSpacing: -0.3 }}>
          Comece a criar labirintos
        </h2>
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 20px' }}>
          Em 30 segundos você está montando o primeiro desafio.
        </p>

        {/* Benefits row */}
        <div style={{
          display: 'flex', gap: 8, marginBottom: 22, flexWrap: 'wrap',
        }}>
          <BlockChip color="var(--cat-motion)" size="sm">ilimitado</BlockChip>
          <BlockChip color="var(--cat-loops)" size="sm">link único</BlockChip>
          <BlockChip color="var(--cat-funcs)" size="sm">stats</BlockChip>
        </div>

        <MField label="Nome de usuário" placeholder="diego_v" />
        <MField label="E-mail" placeholder="voce@email.com" />
        <MField label="Senha" type="password" placeholder="mínimo 8 caracteres" />
        <div style={{ display: 'flex', gap: 4, margin: '-6px 0 12px' }}>
          <div style={{ flex: 1, height: 4, background: 'var(--cat-loops)', borderRadius: 2 }} />
          <div style={{ flex: 1, height: 4, background: 'var(--cat-loops)', borderRadius: 2 }} />
          <div style={{ flex: 1, height: 4, background: 'var(--cat-events)', borderRadius: 2 }} />
          <div style={{ flex: 1, height: 4, background: 'var(--line)', borderRadius: 2 }} />
        </div>
        <MField label="Confirmar senha" type="password" placeholder="repita a senha" />

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '8px 0 18px', fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
          <input type="checkbox" defaultChecked style={{ marginTop: 3 }} />
          <span>Aceito os <a style={{ color: 'var(--cat-motion)' }}>termos</a> e a <a style={{ color: 'var(--cat-motion)' }}>política de privacidade</a>.</span>
        </div>

        <button style={mBtnSolid('var(--cat-loops)')}>Criar minha conta</button>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--muted)' }}>
          Já tem conta? <a style={{ color: 'var(--cat-motion)', fontWeight: 600 }}>Entrar</a>
        </div>
      </div>
    </MShell>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE · DETALHES DO JOGO
// ─────────────────────────────────────────────────────────────
function MobileDetalhes() {
  return (
    <MShell>
      <MStatusBar />
      <MBackBar
        title=""
        action={
          <button style={{
            background: 'var(--surface)', border: '1.5px solid var(--line)',
            borderRadius: 8, width: 36, height: 36, fontSize: 14, cursor: 'pointer',
          }}>⇪</button>
        }
      />
      <div style={{ flex: 1, overflow: 'auto', padding: '0 0 100px' }}>
        {/* Hero preview */}
        <div style={{ padding: '0 16px' }}>
          <div style={{
            borderRadius: 14, overflow: 'hidden',
            border: '1.5px solid var(--line)',
            boxShadow: 'var(--shadow-block)', background: '#d8d2bf',
            position: 'relative',
          }}>
            <MazeSample size={360} cells={12} seed={62} />
            <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
              <BlockChip color="var(--cat-funcs)" size="sm" notch={false}>cód. JOI5NC</BlockChip>
            </div>
          </div>
        </div>

        {/* Title */}
        <div style={{ padding: '18px 22px 0' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, margin: '0 0 6px', letterSpacing: -0.4, lineHeight: 1.15 }}>
            Desafio Centro UFSM
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--muted)' }}>
            <div style={{ width: 18, height: 18, borderRadius: 99, background: 'linear-gradient(135deg, var(--cat-funcs), var(--cat-motion))' }} />
            por <span style={{ color: 'var(--ink-2)', fontWeight: 500 }}>Diego Viana</span> · 01/06/2022
          </div>
        </div>

        {/* Stats blocks */}
        <div style={{ padding: '16px 22px 0', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          <MStat label="níveis" value="3" color="var(--cat-vars)" />
          <MStat label="jogadas" value="87" color="var(--cat-loops)" />
          <MStat label="dificuldade" value="Médio" color="var(--cat-funcs)" />
        </div>

        {/* Description */}
        <div style={{ padding: '16px 22px 0' }}>
          <div style={{
            background: 'var(--surface)', border: '1.5px solid var(--line)',
            borderRadius: 12, padding: 14,
          }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1.2 }}>// O criador escreveu</div>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--ink-2)' }}>
              Encontre o caminho pelo Centro de Tecnologia da UFSM. Tente resolver usando o mínimo de blocos!
            </p>
          </div>
        </div>

        {/* Levels list */}
        <div style={{ padding: '16px 22px 0' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 10 }}>// 3 NÍVEIS</div>
          {[
            ['Nível 1', '8 × 8 · sequência', 'var(--cat-loops)'],
            ['Nível 2', '10 × 10 · loops', 'var(--cat-motion)'],
            ['Nível 3', '12 × 12 · condicionais', 'var(--cat-funcs)'],
          ].map(([n, d, c], i) => (
            <div key={n} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 12px', marginBottom: 6,
              background: 'var(--surface)', border: '1.5px solid var(--line)',
              borderRadius: 10, boxShadow: 'var(--shadow-block)',
            }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: c, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13, boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.18)' }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{n}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{d}</div>
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>›</span>
            </div>
          ))}
        </div>

        {/* Share link */}
        <div style={{ padding: '16px 22px 0' }}>
          <div style={{
            background: 'var(--surface-2)', border: '1px dashed var(--line-2)',
            borderRadius: 10, padding: 12, display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              mblockly.app/j/JOI5NC
            </div>
            <button style={{
              height: 32, padding: '0 12px', background: 'var(--ink)', color: '#fff',
              border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 12, cursor: 'pointer',
            }}>Copiar</button>
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'linear-gradient(to top, var(--bg) 70%, transparent)',
        padding: '14px 22px 22px', flexShrink: 0,
      }}>
        <button style={{
          ...mBtnSolid('var(--cat-motion)'),
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <PlayIcon /> Jogar agora
        </button>
      </div>
    </MShell>
  );
}

function MStat({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1.5px solid var(--line)',
      borderRadius: 10, padding: '10px 12px',
      borderTop: `4px solid ${color}`,
      boxShadow: 'var(--shadow-block)',
    }}>
      <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{ fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--ink)', marginTop: 2 }}>{value}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE · PESQUISA
// ─────────────────────────────────────────────────────────────
function MobilePesquisa() {
  const games = [
    { title: 'Village Loop',      author: 'lucas.q', levels: 4, plays: 122, seed: 71, code: 'VLP3K2' },
    { title: 'Village Quest',     author: 'bia.b',   levels: 5, plays: 67,  seed: 72, code: 'V8QN1L' },
    { title: 'Vila do Algoritmo', author: 'rafa',    levels: 3, plays: 41,  seed: 73, code: 'V1G4MM' },
    { title: 'Villa Branca',      author: 'pri.dev', levels: 6, plays: 188, seed: 74, code: 'VBNZ77' },
  ];
  return (
    <MShell>
      <MStatusBar dark />
      {/* Search header */}
      <div style={{ background: 'var(--ink)', color: '#fff', padding: '6px 16px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button style={{
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 8, width: 36, height: 36, fontSize: 16, cursor: 'pointer', color: '#fff',
          }}>←</button>
          <div style={{ flex: 1, position: 'relative' }}>
            <input value="vill" readOnly style={{
              width: '100%', height: 40, padding: '0 14px 0 36px',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 10, fontSize: 13, color: '#fff', outline: 'none',
              fontFamily: 'var(--font-ui)',
            }} />
            <span style={{ position: 'absolute', left: 12, top: 12 }}><SearchIcon color="rgba(255,255,255,0.7)" /></span>
            <span style={{
              position: 'absolute', right: 10, top: 10,
              fontSize: 11, color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
            }}>limpar</span>
          </div>
        </div>
      </div>

      {/* Filters strip */}
      <div style={{ padding: '12px 16px 0', display: 'flex', gap: 6, overflow: 'hidden', flexShrink: 0 }}>
        {[['Tudo', true], ['Nome', false], ['Código', false], ['Criador', false]].map(([t, a]) => (
          <div key={t} style={{
            padding: '6px 12px', fontSize: 12, fontWeight: 600,
            borderRadius: 6,
            background: a ? 'var(--ink)' : 'var(--surface)',
            color: a ? '#fff' : 'var(--ink-2)',
            border: '1.5px solid ' + (a ? 'var(--ink)' : 'var(--line)'),
            whiteSpace: 'nowrap',
          }}>{t}</div>
        ))}
      </div>

      <div style={{ padding: '14px 16px 100px', overflow: 'auto', flex: 1 }}>
        <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 }}>// 4 RESULTADOS PARA "VILL"</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {games.map((g) => (
            <div key={g.seed} style={{
              display: 'flex', gap: 12, padding: 10,
              background: 'var(--surface)', border: '1.5px solid var(--line)',
              borderRadius: 12, boxShadow: 'var(--shadow-block)',
            }}>
              <div style={{ width: 64, height: 64, borderRadius: 8, overflow: 'hidden' }}>
                <MazeSample size={64} cells={8} seed={g.seed} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600 }}>{g.title}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)' }}>#{g.code}</div>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                    por {g.author} · {g.levels} níveis · {g.plays} jogadas
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: 11, color: 'var(--cat-motion)', fontWeight: 600 }}>Jogar →</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty state CTA */}
        <div style={{
          marginTop: 18, padding: 16, background: 'var(--surface)',
          border: '1.5px dashed var(--line-2)', borderRadius: 12,
          textAlign: 'center',
        }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Não achou o que queria?</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>Crie um labirinto "vill" você mesmo.</div>
          <button style={{
            ...mBtnSolid('var(--cat-loops)'),
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '0 18px', height: 38, width: 'auto',
          }}>
            <PlusIcon /> Criar jogo
          </button>
        </div>
      </div>
      <MTabBar active="home" />
    </MShell>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE · CRIAR NOVO JOGO (setup)
// ─────────────────────────────────────────────────────────────
function MobileCriar() {
  return (
    <MShell>
      <MStatusBar />
      <MBackBar
        title="Novo jogo"
        subtitle="ETAPA 1 / 3"
        action={<span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)', paddingRight: 4 }}>33%</span>}
      />
      {/* Progress bar */}
      <div style={{ padding: '0 16px 12px', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 4 }}>
          <div style={{ flex: 1, height: 4, background: 'var(--cat-motion)', borderRadius: 2 }} />
          <div style={{ flex: 1, height: 4, background: 'var(--line)', borderRadius: 2 }} />
          <div style={{ flex: 1, height: 4, background: 'var(--line)', borderRadius: 2 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: 1 }}>
          <span style={{ color: 'var(--cat-motion)', fontWeight: 700 }}>Configurar</span>
          <span>Desenhar</span>
          <span>Publicar</span>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '8px 16px 110px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: '0 0 6px', fontWeight: 600, letterSpacing: -0.3 }}>
          Conte sobre o jogo
        </h2>
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 18px' }}>
          O nome aparece para todos. Você poderá ajustar tudo depois.
        </p>

        <MField label="Nome do jogo" placeholder="Ex.: Cidade Submersa" />
        <MField label="Descrição (opcional)" placeholder="Conte do que se trata o desafio…" />

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 8 }}>Categoria principal</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              ['Iniciante', 'var(--line-2)', false],
              ['Loops', 'var(--cat-loops)', true],
              ['Condicionais', 'var(--line-2)', false],
              ['Funções', 'var(--line-2)', false],
              ['Variáveis', 'var(--line-2)', false],
            ].map(([t, c, a]) => (
              <BlockChip key={t} size="sm" notch={false} color={c}>{t}</BlockChip>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 8 }}>Imagem de fundo</div>
          <ImagePlaceholder h={120} label="toque para enviar uma imagem" />
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)' }}>
            Recomendado 1366×768. Imagens grandes serão redimensionadas.
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 8 }}>Ou escolha um cenário</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {[31,32,33,34].map((s, i) => (
              <div key={s} style={{
                border: i === 1 ? '2px solid var(--cat-motion)' : '1.5px solid var(--line)',
                borderRadius: 8, overflow: 'hidden', aspectRatio: '1',
                position: 'relative',
              }}>
                <MazeSample size={70} cells={6} seed={s} />
                {i === 1 && (
                  <span style={{
                    position: 'absolute', top: 2, right: 2,
                    width: 16, height: 16, borderRadius: 99,
                    background: 'var(--cat-motion)', color: '#fff',
                    display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 700,
                  }}>✓</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'var(--surface)', borderTop: '1px solid var(--line)',
        padding: '12px 16px 18px', display: 'flex', gap: 8,
      }}>
        <button style={{
          height: 44, padding: '0 16px',
          background: 'transparent', color: 'var(--muted)',
          border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer',
        }}>Cancelar</button>
        <button style={{ ...mBtnSolid('var(--cat-motion)'), flex: 1 }}>Próximo →</button>
      </div>
    </MShell>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE · DASHBOARD
// ─────────────────────────────────────────────────────────────
function MobileDashboard() {
  const games = [
    { title: 'Loops na praia',  date: '10/07', levels: 4, plays: 12, seed: 41, status: 'pub' },
    { title: 'Park Run',        date: '07/07', levels: 3, plays: 7,  seed: 42, status: 'pub' },
    { title: 'Sky Maze',        date: '04/07', levels: 5, plays: 0,  seed: 43, status: 'draft' },
    { title: 'Campo Aberto',    date: '29/06', levels: 2, plays: 28, seed: 44, status: 'pub' },
    { title: 'Praia da Lógica', date: '24/06', levels: 6, plays: 41, seed: 45, status: 'pub' },
    { title: 'Desafio UFSM',    date: '01/06', levels: 3, plays: 87, seed: 46, status: 'pub' },
  ];
  return (
    <MShell>
      <MStatusBar dark />
      {/* Header */}
      <div style={{
        background: 'var(--ink)', color: '#fff', padding: '6px 20px 18px', flexShrink: 0,
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.06,
          backgroundImage: `linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)`,
          backgroundSize: '22px 22px',
        }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <MBMLogo size={14} dark />
          <div style={{ width: 32, height: 32, borderRadius: 99, background: 'linear-gradient(135deg, var(--cat-funcs), var(--cat-motion))', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 11 }}>DV</div>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', letterSpacing: 1.4, textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>// DIEGO VIANA</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, margin: '6px 0 0', fontWeight: 600, letterSpacing: -0.4 }}>Meus jogos</h1>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>6 jogos · 175 jogadas no total</div>
        </div>

        {/* Stats row inside hero */}
        <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 14 }}>
          {[
            ['jogos', '6', 'var(--cat-motion)'],
            ['jogadas', '175', 'var(--cat-loops)'],
            ['níveis', '23', 'var(--cat-funcs)'],
          ].map(([l, v, c]) => (
            <div key={l} style={{
              background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 8, padding: '8px 10px',
              borderTop: `3px solid ${c}`,
            }}>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 1 }}>{l}</div>
              <div style={{ fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 600, marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ padding: '14px 16px 0', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <BlockChip color="var(--ink)" size="sm" notch={false}>Todos · 6</BlockChip>
        <div style={{ padding: '5px 10px', fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>Publicados · 5</div>
        <div style={{ padding: '5px 10px', fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>Rascunhos · 1</div>
      </div>

      <div style={{ padding: '12px 16px 100px', overflow: 'auto', flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {games.map((g) => (
            <div key={g.seed} style={{
              display: 'flex', gap: 12, padding: 10,
              background: 'var(--surface)', border: '1.5px solid var(--line)',
              borderRadius: 12, boxShadow: 'var(--shadow-block)',
              alignItems: 'center',
            }}>
              <div style={{ width: 56, height: 56, borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
                <MazeSample size={56} cells={6} seed={g.seed} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                  {g.levels} níveis · {g.plays} jogadas · {g.date}
                </div>
                <div style={{ fontSize: 10, marginTop: 4, color: g.status === 'pub' ? 'var(--cat-loops)' : 'var(--cat-vars)' }}>
                  ● {g.status === 'pub' ? 'Publicado' : 'Rascunho'}
                </div>
              </div>
              <button style={{
                background: 'var(--surface-2)', border: '1.5px solid var(--line)',
                borderRadius: 8, width: 32, height: 32, fontSize: 14, cursor: 'pointer',
                color: 'var(--ink-2)',
              }}>⋯</button>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Action Button */}
      <button style={{
        position: 'absolute', right: 18, bottom: 90,
        width: 56, height: 56, borderRadius: 16,
        background: 'var(--cat-loops)', color: '#fff', border: 'none',
        display: 'grid', placeItems: 'center', cursor: 'pointer',
        boxShadow: '0 4px 0 0 rgba(14,22,38,0.18), 0 12px 24px -8px rgba(89,192,89,0.5)',
        fontSize: 22, fontWeight: 700,
      }}>+</button>

      <MTabBar active="dash" />
    </MShell>
  );
}

// ── small helpers ────────────────────────────────────────────
function MField({ label, placeholder, type = 'text', hint = null }) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-2)' }}>{label}</span>
        {hint && <a style={{ fontSize: 11, color: 'var(--cat-motion)' }}>{hint}</a>}
      </div>
      <input type={type} placeholder={placeholder} style={{
        width: '100%', height: 44, padding: '0 14px',
        background: 'var(--surface)', border: '1.5px solid var(--line)',
        borderRadius: 10, fontSize: 14, color: 'var(--ink)',
        fontFamily: 'var(--font-ui)', outline: 'none',
        boxShadow: '0 1px 0 0 rgba(14,22,38,0.04)',
      }} />
    </label>
  );
}

function mBtnSolid(color) {
  return {
    width: '100%', height: 48, padding: '0 18px',
    background: color, color: '#fff', border: 'none',
    borderRadius: 10, fontWeight: 600, fontSize: 15, cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    boxShadow: '0 3px 0 0 rgba(14,22,38,0.18), inset 0 -2px 0 rgba(0,0,0,0.15)',
  };
}

function mBtnOutline(color) {
  return {
    width: '100%', height: 48, padding: '0 18px',
    background: 'transparent', color, border: `1.5px solid var(--line-2)`,
    borderRadius: 10, fontWeight: 600, fontSize: 14, cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
  };
}

Object.assign(window, {
  MobileLogin, MobileCadastro, MobileDetalhes,
  MobilePesquisa, MobileCriar, MobileDashboard,
});
