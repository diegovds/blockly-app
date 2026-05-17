/* eslint-disable */
/* My Blockly Maze — app shell
   Wires DesignCanvas + TweaksPanel.
*/

const TWEAKS = /*EDITMODE-BEGIN*/{
  "palette": "classic",
  "fonts": "default",
  "density": "comfy"
}/*EDITMODE-END*/;

function App() {
  const t = useTweaks(TWEAKS);

  // Apply palette + fonts on root
  React.useEffect(() => {
    const el = document.documentElement;
    el.setAttribute('data-palette', t.values.palette === 'classic' ? '' : t.values.palette);
    el.setAttribute('data-fonts',   t.values.fonts   === 'default' ? '' : t.values.fonts);
  }, [t.values.palette, t.values.fonts]);

  // Density adjusts artboard scale via CSS variable
  const compact = t.values.density === 'compact';
  const wDesktop = compact ? 1180 : 1280;
  const hDesktop = compact ? 740  : 800;

  return (
    <>
      <DesignCanvas title="My Blockly Maze · Wireframes" subtitle="Análise + propostas para as 8 telas marcadas como “Protótipo” no TCC — direção Stackable">
        <DCSection id="brief" title="00 · Briefing" subtitle="Sistema declarado e mapa do que está sendo proposto">
          <DCArtboard id="brief-1" label="Sistema visual" width={1280} height={800}>
            <BriefArtboard />
          </DCArtboard>
        </DCSection>

        <DCSection id="auth" title="01 · Entrar & Cadastrar" subtitle="Fig. 7 e Fig. 8 do TCC — antes eram cards isolados no centro da tela">
          <DCArtboard id="login-a"    label="Login"    width={wDesktop} height={hDesktop}><LoginA /></DCArtboard>
          <DCArtboard id="signup-a"   label="Cadastro" width={wDesktop} height={hDesktop}><CadastroA /></DCArtboard>
        </DCSection>

        <DCSection id="home" title="02 · Home da comunidade" subtitle="Fig. 10 do TCC — antes: grade simples de cards genéricos">
          <DCArtboard id="home-a" label="Home" width={wDesktop} height={hDesktop}><HomeA /></DCArtboard>
        </DCSection>

        <DCSection id="details" title="03 · Detalhes do jogo" subtitle="Fig. 11 do TCC — antes: card centralizado com imagem pequena">
          <DCArtboard id="det-a" label="Detalhes" width={wDesktop} height={hDesktop}><DetalhesA /></DCArtboard>
        </DCSection>

        <DCSection id="search" title="04 · Resultado da pesquisa" subtitle="Fig. 12 do TCC — antes: 1 card isolado, sem filtros nem estado vazio">
          <DCArtboard id="srch-a" label="Pesquisa" width={wDesktop} height={hDesktop}><PesquisaA /></DCArtboard>
        </DCSection>

        <DCSection id="create" title="05 · Criar novo jogo" subtitle="Fig. 13 do TCC — antes: tela-ponte com 1 botão; aqui vira o setup do jogo">
          <DCArtboard id="crt-a" label="Setup do jogo" width={wDesktop} height={hDesktop}><CriarA /></DCArtboard>
        </DCSection>

        <DCSection id="dash" title="06 · Dashboard / Meus jogos" subtitle="Fig. 14 do TCC — antes: grade de cards com 2 botões (Detalhes / Excluir)">
          <DCArtboard id="dsh-a" label="Dashboard" width={wDesktop} height={hDesktop}><DashboardA /></DCArtboard>
        </DCSection>

        <DCSection id="builder" title="07 · Maze Builder" subtitle="Fig. 17 do TCC — antes: canvas + painel lateral pequeno, sem feedback de validação">
          <DCArtboard id="mb-a" label="Maze Builder" width={1366} height={820}><MazeBuilderA /></DCArtboard>
        </DCSection>

        <DCSection id="mobile" title="08 · Mobile · todas as telas" subtitle="Versão mobile completa seguindo a estética Stackable: header escuro, chips Blockly, sombras chapadas">
          <DCArtboard id="m-login"     label="Login"                 width={390} height={780}><MobileLogin /></DCArtboard>
          <DCArtboard id="m-signup"    label="Cadastro"              width={390} height={780}><MobileCadastro /></DCArtboard>
          <DCArtboard id="m-home"      label="Home / Comunidade"     width={390} height={780}><MobileHome /></DCArtboard>
          <DCArtboard id="m-details"   label="Detalhes do jogo"      width={390} height={780}><MobileDetalhes /></DCArtboard>
          <DCArtboard id="m-search"    label="Pesquisa"              width={390} height={780}><MobilePesquisa /></DCArtboard>
          <DCArtboard id="m-create"    label="Criar novo jogo"       width={390} height={780}><MobileCriar /></DCArtboard>
          <DCArtboard id="m-dashboard" label="Dashboard / Meus jogos" width={390} height={780}><MobileDashboard /></DCArtboard>
          <DCArtboard id="m-builder"   label="Maze Builder"          width={390} height={780}><MobileBuilder /></DCArtboard>
        </DCSection>

        <DCSection id="notes" title="Resumo das mudanças" subtitle="Diferenças-chave entre os protótipos do TCC e a proposta">
          <DCArtboard id="notes-1" label="Comparativo" width={1280} height={760}>
            <NotesArtboard />
          </DCArtboard>
        </DCSection>
      </DesignCanvas>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Paleta">
          <TweakColor
            label="Cores"
            value={t.values.palette}
            options={[
              { value: 'classic', label: 'Blockly', palette: ['#4c97ff','#59c059','#8c63ad','#ee7d16'] },
              { value: 'vibrant', label: 'Vibrante', palette: ['#2671ff','#2db84a','#a046d6','#ff7a00'] },
              { value: 'pastel',  label: 'Pastel',   palette: ['#87b6f3','#93d59a','#c4a3dc','#f0b073'] },
              { value: 'ink',     label: 'Ink',      palette: ['#1a1d24','#4a8a4a','#6b4a8a','#c46a14'] },
            ]}
            onChange={(v) => t.setTweak('palette', v)}
          />
        </TweakSection>
        <TweakSection label="Tipografia">
          <TweakRadio
            label="Família"
            value={t.values.fonts}
            options={[
              { value: 'default',   label: 'Space + Inter' },
              { value: 'outfit',    label: 'Outfit + Inter' },
              { value: 'bricolage', label: 'Bricolage + Plex' },
            ]}
            onChange={(v) => t.setTweak('fonts', v)}
          />
        </TweakSection>
        <TweakSection label="Densidade">
          <TweakRadio
            label="Espaçamento"
            value={t.values.density}
            options={[
              { value: 'compact', label: 'Compacto' },
              { value: 'comfy',   label: 'Confortável' },
            ]}
            onChange={(v) => t.setTweak('density', v)}
          />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

// ─── Briefing artboard (system overview) ─────────────────────
function BriefArtboard() {
  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg)', padding: 56, overflow: 'auto', fontFamily: 'var(--font-ui)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 56 }}>
        <div>
          <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--cat-motion)', letterSpacing: 1.4, textTransform: 'uppercase' }}>// TCC DIEGO V. — MY BLOCKLY MAZE</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 44, margin: '10px 0 14px', fontWeight: 600, letterSpacing: -0.8, lineHeight: 1.05 }}>
            Identidade de blocos, encaixada na plataforma.
          </h1>
          <p style={{ fontSize: 15, color: 'var(--ink-2)', maxWidth: 540, lineHeight: 1.55, margin: 0 }}>
            Os protótipos atuais funcionam, mas são visualmente genéricos: barra azul-clara, cards brancos com sombra,
            cores semáforo, telas-ponte. A proposta a seguir mantém o nome <strong>My Blockly Maze</strong> e o logo,
            mas traz para a plataforma a linguagem de <strong>blocos coloridos do Blockly</strong> — em chips,
            em estados, em cards. Uma direção, aplicada de ponta a ponta.
          </p>

          <div style={{ marginTop: 32 }}>
            <DirectionCard
              tag="Stackable"
              title="Blocos por toda parte"
              desc="Header escuro, chips Blockly como filtros e badges, sombras chapadas, hero com peças encaixadas. Mais lúdico, mas mantém a densidade de informação necessária para uso real."
              accent="var(--cat-motion)"
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ background: 'var(--surface)', border: '1.5px solid var(--line)', borderRadius: 14, padding: 24 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 12 }}>Paleta · categorias Blockly</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                ['Movimento', 'var(--cat-motion)', 'primário · botões, links'],
                ['Loops',     'var(--cat-loops)',  'sucesso · salvar, validar'],
                ['Lógica',    'var(--cat-logic)',  'neutro · estados'],
                ['Funções',   'var(--cat-funcs)',  'destaque · avatar, badges'],
                ['Variáveis', 'var(--cat-vars)',   'alerta · rascunho, atenção'],
                ['Eventos',   'var(--cat-events)', 'highlight · caminho do labirinto'],
                ['Excluir',   'var(--cat-danger)', 'destrutivo · excluir, erro'],
              ].map(([n, c, role]) => (
                <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
                  <div style={{ width: 36, height: 24, borderRadius: 5, background: c, boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.18)' }} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontWeight: 600 }}>{n}</strong>
                    <span style={{ color: 'var(--muted)', marginLeft: 6 }}>· {role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--surface)', border: '1.5px solid var(--line)', borderRadius: 14, padding: 24 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 12 }}>Tipografia</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600, lineHeight: 1, marginBottom: 4 }}>Space Grotesk</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 14 }}>display · títulos, hero</div>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Inter</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 14 }}>ui · corpo, formulários, navegação</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, marginBottom: 4 }}>JetBrains Mono</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>mono · códigos de jogo, atalhos, metadados</div>
          </div>

          <div style={{ background: 'var(--ink)', color: '#fff', borderRadius: 14, padding: 24 }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 14 }}>Chips Blockly</div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <BlockChip color="var(--cat-motion)">avançar</BlockChip>
              <BlockChip color="var(--cat-loops)">repetir 4 vezes</BlockChip>
              <BlockChip color="var(--cat-funcs)">se obstáculo</BlockChip>
              <BlockChip color="var(--cat-vars)">x = 0</BlockChip>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DirectionCard({ tag, title, desc, accent }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1.5px solid var(--line)', borderRadius: 14, padding: 18, borderTop: `4px solid ${accent}` }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: accent, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 }}>{tag}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{desc}</div>
    </div>
  );
}

// ─── Notes artboard (before/after summary) ───────────────────
function NotesArtboard() {
  const rows = [
    ['Entrar / Cadastrar', 'Cards centralizados, formulários verticais, mesma página vazia ao redor.', 'Split-screen com motivo Blockly à esquerda, formulário focado à direita, login social opcional.'],
    ['Home (comunidade)',  'Grade plana de cards, sem hierarquia nem filtros.', 'Hero com contagem viva, filtros por categoria, ordenação, ordem por destaque + recentes.'],
    ['Detalhes do jogo',   'Card central com imagem pequena e metadados em texto. Compartilhar = ícone.', 'Hero do labirinto em tamanho real, stats em blocos coloridos, link copiável visível, lista de níveis.'],
    ['Pesquisa',           'Resultado isolado, sem filtros nem estado vazio.', 'Filtros por tipo de busca, contagem clara, fallback “criar você mesmo” quando não há resultado.'],
    ['Criar novo jogo',    'Tela-ponte com 1 botão “Ir para o Maze Builder”.', 'Setup útil em 3 etapas (Configurar → Desenhar → Publicar), com nome, descrição, categoria e cenário antes do builder.'],
    ['Dashboard',          'Grade de cards com 2 botões cada. Sem stats nem estado dos jogos.', 'Stats no topo, tabs (Publicado / Rascunho), cards com ações inline e código copiável.'],
    ['Maze Builder',       'Canvas grande, painel lateral pequeno, sem feedback de validação, sem desfazer.', 'Toolbar superior com salvar/publicar, navegação de níveis lateral, validação contínua em rodapé, atalhos.'],
    ['Mobile',             'Inexistente nos protótipos do TCC.', 'Home navegável com lista densa + tab bar; Builder mobile com canvas + tray de ferramentas no fundo.'],
  ];
  return (
    <div style={{ width: '100%', height: '100%', padding: 48, background: 'var(--surface)', overflow: 'auto', fontFamily: 'var(--font-ui)' }}>
      <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--cat-motion)', letterSpacing: 1.4, textTransform: 'uppercase' }}>// ANTES vs. DEPOIS</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '8px 0 28px', fontWeight: 600, letterSpacing: -0.5 }}>O que muda em cada tela</h2>
      <div style={{
        display: 'grid', gridTemplateColumns: '180px 1fr 1fr',
        background: 'var(--surface-2)', border: '1.5px solid var(--line)', borderRadius: 12, overflow: 'hidden',
      }}>
        <div style={{ padding: '12px 18px', fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.2, borderBottom: '1.5px solid var(--line)' }}>Tela</div>
        <div style={{ padding: '12px 18px', fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.2, borderBottom: '1.5px solid var(--line)' }}>Antes (TCC)</div>
        <div style={{ padding: '12px 18px', fontSize: 11, color: 'var(--cat-loops)', textTransform: 'uppercase', letterSpacing: 1.2, borderBottom: '1.5px solid var(--line)' }}>Depois (proposta)</div>
        {rows.map(([t, a, d], i) => (
          <React.Fragment key={t}>
            <div style={{ padding: '14px 18px', fontWeight: 600, fontSize: 14, background: 'var(--surface)', borderBottom: i < rows.length - 1 ? '1px solid var(--line)' : 'none' }}>{t}</div>
            <div style={{ padding: '14px 18px', fontSize: 13, color: 'var(--muted)', background: 'var(--surface)', borderBottom: i < rows.length - 1 ? '1px solid var(--line)' : 'none', borderLeft: '1px solid var(--line)' }}>{a}</div>
            <div style={{ padding: '14px 18px', fontSize: 13, color: 'var(--ink-2)', background: 'var(--surface)', borderBottom: i < rows.length - 1 ? '1px solid var(--line)' : 'none', borderLeft: '1px solid var(--line)' }}>{d}</div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
