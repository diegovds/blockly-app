/* eslint-disable */
/* My Blockly Maze — Variação A "Stackable"
   Identidade forte de blocos coloridos, header escuro,
   chips no estilo Blockly, cards com sombra chapada.
*/

// ─────────────────────────────────────────────────────────────
// 01 · LOGIN  (Variação A)
// ─────────────────────────────────────────────────────────────
function LoginA() {
  return (
    <Screen variant="A">
      <TopNav variant="A" authed={false} active="login" />
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.1fr 1fr', overflow: 'hidden' }}>
        {/* Left — illustrative blocks */}
        <div style={{ background: 'var(--ink)', position: 'relative', overflow: 'hidden', padding: 48 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 0.08,
            backgroundImage: `linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)`,
            backgroundSize: '32px 32px' }} />
          <div style={{ position: 'relative', color: '#fff', maxWidth: 380 }}>
            <BlockChip color="var(--cat-events)" style={{ color: 'var(--ink)' }}>quando começar ▾</BlockChip>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 42, lineHeight: 1.05, fontWeight: 600, margin: '20px 0 14px' }}>
              Programe a saída do labirinto.
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 15, lineHeight: 1.5, marginTop: 0 }}>
              Crie, jogue e compartilhe desafios de lógica com blocos. Sem instalação.
            </p>
          </div>
          {/* stack of decorative Blockly blocks */}
          <div style={{ position: 'absolute', bottom: 36, left: 48, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <BlockChip color="var(--cat-motion)" size="lg">avançar</BlockChip>
            <div style={{ paddingLeft: 18 }}>
              <BlockChip color="var(--cat-loops)" size="lg">repetir 4 vezes</BlockChip>
            </div>
            <div style={{ paddingLeft: 36 }}>
              <BlockChip color="var(--cat-funcs)" size="lg">virar à direita</BlockChip>
            </div>
            <div style={{ paddingLeft: 18 }}>
              <BlockChip color="var(--cat-motion)" size="lg">avançar</BlockChip>
            </div>
          </div>
        </div>
        {/* Right — form */}
        <div style={{ display: 'grid', placeItems: 'center', padding: 48 }}>
          <div style={{ width: '100%', maxWidth: 380 }}>
            <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>BEM-VINDO DE VOLTA</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, margin: '0 0 6px', fontWeight: 600 }}>Entrar na sua conta</h2>
            <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 28px' }}>Não tem conta? <a style={{ color: 'var(--cat-motion)', fontWeight: 600 }}>Cadastre-se grátis</a>.</p>
            <Field label="E-mail" placeholder="voce@email.com" />
            <Field label="Senha" placeholder="••••••••" type="password" hint="Esqueci minha senha" />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 24, fontSize: 13, color: 'var(--ink-2)' }}>
              <input type="checkbox" defaultChecked /> Manter-me conectado
            </div>
            <Button size="lg" color="var(--cat-motion)" style={{ width: '100%', justifyContent: 'center' }}>Entrar</Button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0', color: 'var(--muted)', fontSize: 12 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span>ou</span>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            </div>
            <Button size="md" variant="outline" color="var(--ink-2)" style={{ width: '100%', justifyContent: 'center' }}>Entrar com Google</Button>
          </div>
        </div>
      </div>
    </Screen>
  );
}

// ─────────────────────────────────────────────────────────────
// 02 · CADASTRO  (Variação A)
// ─────────────────────────────────────────────────────────────
function CadastroA() {
  return (
    <Screen variant="A">
      <TopNav variant="A" authed={false} active="signup" />
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1.1fr', overflow: 'hidden' }}>
        <div style={{ display: 'grid', placeItems: 'center', padding: 48 }}>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>NOVA CONTA · GRÁTIS</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, margin: '0 0 6px', fontWeight: 600 }}>Comece a criar labirintos</h2>
            <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 28px' }}>Já tem conta? <a style={{ color: 'var(--cat-motion)', fontWeight: 600 }}>Entrar</a>.</p>
            <Field label="Nome de usuário" placeholder="diego_v" />
            <Field label="E-mail" placeholder="voce@email.com" />
            <Field label="Senha" placeholder="mínimo 8 caracteres" type="password" />
            <PasswordStrength />
            <Field label="Confirmar senha" placeholder="repita a senha" type="password" />
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '14px 0 20px', fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
              <input type="checkbox" defaultChecked style={{ marginTop: 3 }} />
              <span>Concordo com os <a style={{ color: 'var(--cat-motion)' }}>termos de uso</a> e a <a style={{ color: 'var(--cat-motion)' }}>política de privacidade</a>.</span>
            </div>
            <Button size="lg" color="var(--cat-loops)" style={{ width: '100%', justifyContent: 'center' }}>Criar minha conta</Button>
          </div>
        </div>
        <div style={{ background: 'var(--cat-events)', position: 'relative', overflow: 'hidden', padding: 48, display: 'grid', placeItems: 'center' }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 0.18,
            backgroundImage: `linear-gradient(to right, var(--ink) 1px, transparent 1px), linear-gradient(to bottom, var(--ink) 1px, transparent 1px)`,
            backgroundSize: '24px 24px' }} />
          <div style={{ position: 'relative', textAlign: 'center', color: 'var(--ink)', maxWidth: 340 }}>
            <div style={{ display: 'inline-block', marginBottom: 20 }}>
              <MazeSample size={200} cells={10} seed={3} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: '0 0 10px', fontWeight: 600 }}>Criar é tão fácil quanto encaixar.</h3>
            <p style={{ fontSize: 13, lineHeight: 1.55, opacity: 0.85, margin: 0 }}>
              Suba uma imagem, desenhe o caminho na grade e compartilhe um link.
              Seus jogos ficam na sua conta para sempre.
            </p>
          </div>
        </div>
      </div>
    </Screen>
  );
}

function Field({ label, placeholder, type = 'text', hint }) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-2)' }}>{label}</span>
        {hint && <a style={{ fontSize: 12, color: 'var(--cat-motion)' }}>{hint}</a>}
      </div>
      <input type={type} placeholder={placeholder} style={{
        width: '100%', height: 42, padding: '0 14px',
        background: 'var(--surface)', border: '1.5px solid var(--line)',
        borderRadius: 8, fontSize: 14, color: 'var(--ink)',
        fontFamily: 'var(--font-ui)', outline: 'none',
      }} />
    </label>
  );
}

function PasswordStrength() {
  return (
    <div style={{ display: 'flex', gap: 4, marginTop: -6, marginBottom: 12 }}>
      <div style={{ flex: 1, height: 4, background: 'var(--cat-loops)', borderRadius: 2 }} />
      <div style={{ flex: 1, height: 4, background: 'var(--cat-loops)', borderRadius: 2 }} />
      <div style={{ flex: 1, height: 4, background: 'var(--cat-events)', borderRadius: 2 }} />
      <div style={{ flex: 1, height: 4, background: 'var(--line)', borderRadius: 2 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 03 · HOME (jogos da comunidade)  (Variação A)
// ─────────────────────────────────────────────────────────────
function HomeA() {
  const games = [
    { title: 'Cidade Submersa',  author: 'mari.coder', levels: 5, plays: 234, seed: 11 },
    { title: 'Castle Run',       author: 'pedro_88',   levels: 3, plays: 187, seed: 12 },
    { title: 'Robô na Lua',      author: 'aline.dev',  levels: 7, plays: 543, seed: 13 },
    { title: 'Aldeia Medieval',  author: 'lucas.q',    levels: 4, plays: 122, seed: 14 },
    { title: 'Ilha do Tesouro',  author: 'bia.b',      levels: 6, plays: 311, seed: 15 },
    { title: 'Floresta dos Loops', author: 'rafa_2k', levels: 5, plays: 98,  seed: 16 },
  ];
  const tags = ['Todos', 'Iniciante', 'Loops', 'Condicionais', 'Funções', 'Variáveis', 'Eventos'];
  return (
    <Screen variant="A">
      <TopNav variant="A" authed={true} active="home" />
      {/* Hero */}
      <section style={{
        background: 'var(--cat-motion)', color: '#fff',
        padding: '36px 36px 30px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.12,
          backgroundImage: `linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)`,
          backgroundSize: '28px 28px' }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 36 }}>
          <div style={{ maxWidth: 580 }}>
            <BlockChip color="var(--cat-events)" style={{ color: 'var(--ink)' }}>247 jogos da comunidade</BlockChip>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, margin: '14px 0 6px', fontWeight: 600, letterSpacing: -0.5 }}>
              Resolva. Crie. Compartilhe.
            </h1>
            <p style={{ fontSize: 14, opacity: 0.85, margin: 0, maxWidth: 480 }}>
              Encontre labirintos criados pela comunidade ou monte o seu para uma turma, oficina ou amigo.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button size="lg" color="var(--cat-loops)" icon={<PlusIcon />}>Criar meu jogo</Button>
            <Button size="lg" variant="outline" color="#fff" style={{ borderColor: 'rgba(255,255,255,0.5)' }}>Como funciona</Button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section style={{ padding: '24px 36px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', gap: 8, overflow: 'hidden' }}>
          {tags.map((t, i) => (
            <div key={t} style={{
              padding: '6px 12px', fontSize: 13, fontWeight: 500,
              borderRadius: 6,
              background: i === 0 ? 'var(--ink)' : 'var(--surface)',
              color: i === 0 ? '#fff' : 'var(--ink-2)',
              border: i === 0 ? '1.5px solid var(--ink)' : '1.5px solid var(--line)',
              cursor: 'pointer',
            }}>{t}</div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: 'var(--muted)' }}>
          Ordenar:
          <select style={{ height: 32, padding: '0 10px', border: '1.5px solid var(--line)', borderRadius: 6, background: 'var(--surface)', fontFamily: 'var(--font-ui)', fontSize: 13 }}>
            <option>Recentes</option><option>Mais jogados</option><option>Mais níveis</option>
          </select>
        </div>
      </section>

      <section style={{ padding: '14px 36px 30px', overflow: 'auto' }}>
        <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 14 }}>// CRIADOS RECENTEMENTE</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
          {games.map((g) => <GameCard key={g.seed} {...g} variant="A" />)}
        </div>
      </section>
    </Screen>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
// 04 · DETALHES do jogo  (Variação A)
// ─────────────────────────────────────────────────────────────
function DetalhesA() {
  return (
    <Screen variant="A">
      <TopNav variant="A" authed={true} active="home" />
      <div style={{ padding: '28px 36px', overflow: 'auto', flex: 1 }}>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
          <a style={{ color: 'var(--muted)' }}>Início</a> &nbsp;›&nbsp; <span style={{ color: 'var(--ink-2)' }}>Desafio Centro UFSM</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 28 }}>
          {/* Preview */}
          <div style={{
            background: 'var(--surface)', borderRadius: 14, padding: 18,
            border: '1.5px solid var(--line)', boxShadow: 'var(--shadow-card)',
          }}>
            <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', background: '#d8d2bf' }}>
              <MazeSample size={620} cells={14} seed={7} />
              <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
                <BlockChip color="var(--cat-vars)" size="sm" notch={false}>3 níveis</BlockChip>
                <BlockChip color="var(--cat-funcs)" size="sm" notch={false}>condicionais</BlockChip>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
              {[1,2,3].map((n,i) => (
                <div key={n} style={{
                  flex: 1, padding: '10px 12px',
                  border: i === 0 ? '2px solid var(--cat-motion)' : '1.5px solid var(--line)',
                  borderRadius: 8, fontSize: 12, color: 'var(--ink-2)',
                  background: i === 0 ? 'rgba(76,151,255,0.06)' : 'var(--surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span>Nível {n}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>{n === 1 ? '8×8' : n === 2 ? '10×10' : '12×12'}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <BlockChip color="var(--cat-funcs)" size="sm" notch={false} style={{ marginBottom: 10 }}>cód. JOI5NC</BlockChip>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 34, margin: '4px 0 6px', fontWeight: 600, letterSpacing: -0.5 }}>Desafio Centro UFSM</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--muted)', fontSize: 13 }}>
                <div style={{ width: 22, height: 22, borderRadius: 99, background: 'linear-gradient(135deg, var(--cat-funcs), var(--cat-motion))' }} />
                por <span style={{ color: 'var(--ink-2)', fontWeight: 500 }}>Diego Viana</span> · 01/06/2022
              </div>
            </div>
            {/* Stats blocks */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <Stat label="níveis" value="3" color="var(--cat-vars)" />
              <Stat label="jogadas" value="87" color="var(--cat-loops)" />
              <Stat label="dificuldade" value="Médio" color="var(--cat-funcs)" />
            </div>
            <div style={{
              background: 'var(--surface)', borderRadius: 12, padding: 16,
              border: '1.5px solid var(--line)',
            }}>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 6 }}>O criador escreveu:</div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--ink-2)' }}>
                Encontre o caminho pelo Centro de Tecnologia da UFSM. Tente resolver usando o mínimo de blocos!
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Button size="lg" color="var(--cat-motion)" icon={<PlayIcon />} style={{ flex: 1, justifyContent: 'center' }}>Jogar agora</Button>
              <Button size="lg" variant="outline" color="var(--ink-2)" icon={<ShareIcon />}>Copiar link</Button>
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: -6 }}>
              ou compartilhe: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-2)' }}>mblockly.app/j/JOI5NC</span>
            </div>
          </div>
        </div>
      </div>
    </Screen>
  );
}

function Stat({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--surface)', border: `1.5px solid var(--line)`,
      borderRadius: 10, padding: '12px 14px',
      borderTop: `4px solid ${color}`,
    }}>
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--ink)' }}>{value}</div>
    </div>
  );
}

function PlayIcon() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 2l9 5-9 5V2z" fill="currentColor" /></svg>;
}
function ShareIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <rect x="2" y="4.5" width="9" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 4.5V3a2 2 0 014 0v1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
// 05 · PESQUISA  (Variação A)
// ─────────────────────────────────────────────────────────────
function PesquisaA() {
  const games = [
    { title: 'Village Loop',     author: 'lucas.q',  levels: 4, plays: 122, seed: 21 },
    { title: 'Village Quest',    author: 'bia.b',    levels: 5, plays: 67,  seed: 22 },
    { title: 'Vila do Algoritmo',author: 'rafa',     levels: 3, plays: 41,  seed: 23 },
    { title: 'Villa Branca',     author: 'pri.dev',  levels: 6, plays: 188, seed: 24 },
  ];
  return (
    <Screen variant="A">
      <TopNav variant="A" authed={true} active="home" />
      <div style={{ padding: '28px 36px', flex: 1, overflow: 'auto' }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 4 }}>// RESULTADOS</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 4px', fontWeight: 600 }}>
            4 jogos para <span style={{ color: 'var(--cat-motion)' }}>"vill"</span>
          </h2>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>busca por nome ou código do jogo</div>
        </div>
        {/* Filter strip */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 22, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Filtros:</span>
          <BlockChip color="var(--cat-motion)" size="sm" notch={false}>tipo: nome ×</BlockChip>
          <BlockChip color="var(--cat-loops)" size="sm" notch={false}>nível: qualquer ×</BlockChip>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Não encontrou? <a style={{ color: 'var(--cat-motion)', fontWeight: 600 }}>Buscar pelo código →</a></span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
          {games.map((g) => <GameCard key={g.seed} {...g} variant="A" />)}
        </div>
        {/* No more results */}
        <div style={{
          marginTop: 28, padding: 24, background: 'var(--surface)',
          border: '1.5px dashed var(--line-2)', borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
        }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Não achou o que queria?</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Talvez seja hora de criar você mesmo.</div>
          </div>
          <Button color="var(--cat-loops)" icon={<PlusIcon />}>Criar jogo "vill"</Button>
        </div>
      </div>
    </Screen>
  );
}

// ─────────────────────────────────────────────────────────────
// 06 · CRIAR NOVO JOGO (página inicial de setup)  (Variação A)
// Substitui a tela-ponte original por uma tela útil de setup.
// ─────────────────────────────────────────────────────────────
function CriarA() {
  return (
    <Screen variant="A">
      <TopNav variant="A" authed={true} active="create" />
      <div style={{ padding: '28px 36px', flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 880, margin: '0 auto' }}>
          <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 4 }}>// ETAPA 1 de 3</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '0 0 6px', fontWeight: 600 }}>Novo jogo de labirinto</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 24px' }}>
            Comece nomeando o jogo e escolhendo a imagem de fundo. Depois você desenha o caminho no Maze Builder.
          </p>
          {/* Stepper */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 28 }}>
            {[
              ['1', 'Configurar', 'var(--cat-motion)'],
              ['2', 'Desenhar caminho', 'var(--cat-loops)'],
              ['3', 'Publicar', 'var(--cat-funcs)'],
            ].map(([n, l, c], i) => (
              <div key={n} style={{
                padding: 12, borderRadius: 10,
                background: i === 0 ? c : 'var(--surface)',
                color: i === 0 ? '#fff' : 'var(--ink-2)',
                border: i === 0 ? `1.5px solid ${c}` : '1.5px solid var(--line)',
                display: 'flex', alignItems: 'center', gap: 10, fontSize: 14,
              }}>
                <span style={{
                  width: 24, height: 24, borderRadius: 6,
                  background: i === 0 ? 'rgba(255,255,255,0.2)' : c, color: i === 0 ? '#fff' : '#fff',
                  display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 12,
                }}>{n}</span>
                <span style={{ fontWeight: 600 }}>{l}</span>
              </div>
            ))}
          </div>
          {/* Form */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 24 }}>
            <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 24, border: '1.5px solid var(--line)' }}>
              <Field label="Nome do jogo" placeholder="Ex.: Cidade Submersa" />
              <Field label="Descrição (opcional)" placeholder="Conte do que se trata o desafio…" />
              <label style={{ display: 'block', marginTop: 6 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-2)', marginBottom: 6 }}>Categoria principal</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['Iniciante', 'Loops', 'Condicionais', 'Funções', 'Variáveis'].map((t, i) => (
                    <BlockChip key={t} size="sm" notch={false} color={i === 1 ? 'var(--cat-loops)' : 'var(--line-2)'}>{t}</BlockChip>
                  ))}
                </div>
              </label>
            </div>
            <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 24, border: '1.5px solid var(--line)' }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-2)', marginBottom: 10 }}>Imagem de fundo</div>
              <ImagePlaceholder h={170} label="arraste uma imagem ou clique para enviar" />
              <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)' }}>
                Recomendado: ao menos 1200×800. Imagens serão redimensionadas para 1366×768.
              </div>
              <div style={{ marginTop: 16, fontSize: 13, color: 'var(--ink-2)', fontWeight: 500, marginBottom: 8 }}>Ou escolha um cenário:</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {[31,32,33,34].map((s) => (
                  <div key={s} style={{ border: '1.5px solid var(--line)', borderRadius: 8, overflow: 'hidden', cursor: 'pointer' }}>
                    <MazeSample size={88} cells={6} seed={s} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, alignItems: 'center' }}>
            <Button variant="ghost">Cancelar</Button>
            <Button size="lg" color="var(--cat-motion)">Abrir Maze Builder →</Button>
          </div>
        </div>
      </div>
    </Screen>
  );
}

// ─────────────────────────────────────────────────────────────
// 07 · DASHBOARD  (Variação A)
// ─────────────────────────────────────────────────────────────
function DashboardA() {
  const games = [
    { title: 'Loops na praia',    date: '10/07/2022', levels: 4, plays: 12, seed: 41 },
    { title: 'Park Run',          date: '07/07/2022', levels: 3, plays: 7,  seed: 42 },
    { title: 'Sky Maze',          date: '04/07/2022', levels: 5, plays: 0,  seed: 43 },
    { title: 'Campo Aberto',      date: '29/06/2022', levels: 2, plays: 28, seed: 44 },
    { title: 'Praia da Lógica',   date: '24/06/2022', levels: 6, plays: 41, seed: 45 },
    { title: 'Desafio UFSM',      date: '01/06/2022', levels: 3, plays: 87, seed: 46 },
  ];
  return (
    <Screen variant="A">
      <TopNav variant="A" authed={true} active="dash" />
      <div style={{ padding: '28px 36px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 4 }}>// DIEGO VIANA</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, margin: '0 0 4px', fontWeight: 600 }}>Meus jogos</h1>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>6 jogos publicados · 175 jogadas no total</div>
          </div>
          <Button size="lg" color="var(--cat-loops)" icon={<PlusIcon />}>Novo jogo</Button>
        </div>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 22 }}>
          <Stat label="jogos" value="6" color="var(--cat-motion)" />
          <Stat label="jogadas totais" value="175" color="var(--cat-loops)" />
          <Stat label="níveis criados" value="23" color="var(--cat-funcs)" />
          <Stat label="último jogo" value="10/07" color="var(--cat-vars)" />
        </div>
      </div>
      <div style={{ padding: '16px 36px 28px', overflow: 'auto', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <BlockChip color="var(--ink)" size="sm" notch={false}>Todos · 6</BlockChip>
            <div style={{ padding: '6px 12px', fontSize: 12, color: 'var(--muted)', cursor: 'pointer' }}>Publicados · 4</div>
            <div style={{ padding: '6px 12px', fontSize: 12, color: 'var(--muted)', cursor: 'pointer' }}>Rascunhos · 2</div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>Visualização: <strong style={{ color: 'var(--ink-2)' }}>grade</strong> · lista</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
          {games.map((g) => <GameCard key={g.seed} {...g} action="manage" variant="A" />)}
        </div>
      </div>
    </Screen>
  );
}

// ─────────────────────────────────────────────────────────────
// 08 · MAZE BUILDER  (Variação A)
// ─────────────────────────────────────────────────────────────
function MazeBuilderA() {
  const cells = 14;
  const grid = React.useMemo(() => makeMaze(cells, 5), []);
  return (
    <Screen variant="A">
      {/* Top toolbar */}
      <div style={{
        height: 56, background: 'var(--ink)', color: '#fff',
        display: 'flex', alignItems: 'center', padding: '0 18px', gap: 14,
      }}>
        <MBMLogo size={16} dark />
        <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.15)' }} />
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>Maze Builder · </span>
        <span style={{ fontSize: 14, fontWeight: 600 }}>Cidade Submersa</span>
        <span style={{ fontSize: 11, color: 'var(--cat-events)', fontFamily: 'var(--font-mono)' }}>● não salvo</span>
        <div style={{ flex: 1 }} />
        <Button size="sm" variant="ghost" style={{ color: 'rgba(255,255,255,0.85)' }}>↺ Desfazer</Button>
        <Button size="sm" variant="ghost" style={{ color: 'rgba(255,255,255,0.85)' }}>↻ Refazer</Button>
        <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.15)' }} />
        <Button size="sm" variant="outline" color="#fff" style={{ borderColor: 'rgba(255,255,255,0.3)' }}>? Ajuda</Button>
        <Button size="sm" color="var(--cat-loops)">Salvar</Button>
        <Button size="sm" color="var(--cat-motion)">Publicar →</Button>
      </div>

      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '76px 1fr 280px', overflow: 'hidden' }}>
        {/* Left rail: tools */}
        <div style={{ background: 'var(--surface)', borderRight: '1.5px solid var(--line)', padding: '14px 8px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            ['caminho', 'var(--cat-events)', '◼'],
            ['início',  'var(--cat-loops)',  '▶'],
            ['fim',     'var(--cat-danger)', '✕'],
            ['apagar',  'var(--line-2)',     '○'],
          ].map(([label, color, icon], i) => (
            <button key={label} title={label} style={{
              height: 60, borderRadius: 10, cursor: 'pointer',
              background: i === 0 ? color : 'var(--surface)',
              border: i === 0 ? `2px solid var(--ink)` : `1.5px solid var(--line)`,
              color: i === 0 ? 'var(--ink)' : 'var(--ink-2)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
              fontFamily: 'var(--font-ui)', fontSize: 10, fontWeight: 600,
            }}>
              <div style={{
                width: 22, height: 22, borderRadius: 5,
                background: color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 700,
              }}>{icon}</div>
              {label}
            </button>
          ))}
          <div style={{ height: 1, background: 'var(--line)', margin: '6px 4px' }} />
          <button style={{
            height: 50, borderRadius: 10, cursor: 'pointer',
            background: 'var(--surface)', border: '1.5px solid var(--line)',
            color: 'var(--muted)', fontSize: 11, fontWeight: 500,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
          }}>
            <span style={{ fontSize: 18 }}>⊞</span>
            grade
          </button>
        </div>

        {/* Canvas */}
        <div style={{ background: 'var(--bg)', padding: 24, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Level tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {[1,2,3].map((n, i) => (
              <div key={n} style={{
                padding: '6px 14px', borderRadius: '8px 8px 0 0',
                fontSize: 13, fontWeight: 600,
                background: i === 0 ? 'var(--surface)' : 'transparent',
                border: i === 0 ? '1.5px solid var(--line)' : '1.5px solid transparent',
                borderBottom: 'none',
                color: i === 0 ? 'var(--ink)' : 'var(--muted)',
                cursor: 'pointer',
              }}>Nível {n}</div>
            ))}
            <button style={{
              padding: '6px 12px', borderRadius: 6, border: '1.5px dashed var(--line-2)',
              background: 'transparent', color: 'var(--muted)', fontSize: 12, cursor: 'pointer',
            }}>+ adicionar nível</button>
            <div style={{ flex: 1 }} />
            <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>14 × 10</div>
          </div>
          {/* Grid */}
          <div style={{
            flex: 1, background: 'var(--surface)', borderRadius: 12,
            border: '1.5px solid var(--line)', overflow: 'hidden', position: 'relative',
            padding: 12,
          }}>
            <div style={{ position: 'absolute', inset: 12, borderRadius: 8, overflow: 'hidden', background: '#c7c0a8' }}>
              {/* aerial bg placeholder */}
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `repeating-linear-gradient(45deg, #aea58a 0 10px, #b9b196 10px 20px)`,
                opacity: 0.55,
              }} />
              {/* grid + path */}
              <svg viewBox={`0 0 ${cells * 30} ${10 * 30}`} preserveAspectRatio="none"
                   style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                {grid.slice(0, 10).map((row, y) => row.map((v, x) => {
                  if (v === 0) return null;
                  const fill = v === 2 ? 'var(--cat-loops)' : v === 3 ? 'var(--cat-danger)' : 'var(--cat-events)';
                  return <rect key={`${x}-${y}`} x={x * 30} y={y * 30} width={30} height={30} fill={fill} fillOpacity={0.92} />;
                }))}
                {[...Array(cells + 1)].map((_, i) => (
                  <line key={`v${i}`} x1={i * 30} y1={0} x2={i * 30} y2={300} stroke="rgba(14,22,38,0.18)" strokeWidth="0.6" />
                ))}
                {[...Array(11)].map((_, i) => (
                  <line key={`h${i}`} x1={0} y1={i * 30} x2={cells * 30} y2={i * 30} stroke="rgba(14,22,38,0.18)" strokeWidth="0.6" />
                ))}
              </svg>
            </div>
          </div>
          {/* Bottom validation strip */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <ValidationPill ok label="1 ponto de partida" />
            <ValidationPill ok label="1 ponto de chegada" />
            <ValidationPill ok label="caminho contínuo" />
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>Atalhos: <kbd style={kbd}>1-4</kbd> ferramentas · <kbd style={kbd}>Z</kbd> desfazer</span>
          </div>
        </div>

        {/* Right rail: properties */}
        <div style={{ background: 'var(--surface)', borderLeft: '1.5px solid var(--line)', padding: 18, overflow: 'auto' }}>
          <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 12 }}>// PROPRIEDADES</div>
          <Field label="Nome do jogo" placeholder="Cidade Submersa" />
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-2)', marginBottom: 6 }}>Imagem de fundo</div>
          <ImagePlaceholder h={110} label="cidade_aerea.jpg" />
          <Button size="sm" variant="outline" color="var(--ink-2)" style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}>Trocar imagem</Button>
          <div style={{ height: 1, background: 'var(--line)', margin: '20px 0' }} />
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-2)', marginBottom: 10 }}>Blocos disponíveis</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
            <BlockChip color="var(--cat-motion)" size="sm">avançar</BlockChip>
            <BlockChip color="var(--cat-motion)" size="sm">virar à direita</BlockChip>
            <BlockChip color="var(--cat-loops)" size="sm">repetir … vezes</BlockChip>
            <BlockChip color="var(--cat-funcs)" size="sm">se … então</BlockChip>
          </div>
          <Button size="sm" variant="ghost" style={{ marginTop: 10, padding: '0 4px', color: 'var(--cat-motion)' }}>+ adicionar bloco</Button>
        </div>
      </div>
    </Screen>
  );
}

const kbd = {
  fontFamily: 'var(--font-mono)', fontSize: 10,
  padding: '1px 5px', borderRadius: 3,
  background: 'var(--line)', color: 'var(--ink-2)',
  border: '1px solid var(--line-2)',
};

function ValidationPill({ ok, label }) {
  const c = ok ? 'var(--cat-loops)' : 'var(--cat-danger)';
  return (
    <span style={{
      fontSize: 12, color: 'var(--ink-2)', display: 'inline-flex', alignItems: 'center', gap: 6,
      background: 'var(--surface)', border: '1.5px solid var(--line)',
      padding: '4px 10px', borderRadius: 99,
    }}>
      <span style={{ width: 8, height: 8, borderRadius: 99, background: c }} />
      {label}
    </span>
  );
}

Object.assign(window, { LoginA, CadastroA, HomeA, DetalhesA, PesquisaA, CriarA, DashboardA, MazeBuilderA });
