#!/usr/bin/env node
/**
 * Portfolio Screenshot Script — Blockly Maze App
 *
 * Requer o backend E o Next.js dev server já rodando:
 *   - Backend:  http://localhost:3333  (com seed aplicado)
 *   - Frontend: http://localhost:3000
 *
 * Uso:
 *   cd scripts
 *   npm install
 *   npx playwright install chromium
 *   node take-screenshots.js
 *
 * Saída:
 *   portfolio-screenshots/desktop/{public,user}/*.png
 *   portfolio-screenshots/mobile/{public,user}/*.png  (composições de 3 telas)
 */

'use strict'

const http = require('http')
const { chromium } = require('playwright')
const path = require('path')
const fs = require('fs')

// ─── Config ───────────────────────────────────────────────────────────────
const BACKEND_URL  = 'http://localhost:3333'
const FRONTEND_URL = 'http://localhost:3000'
const OUTPUT_DIR   = path.join(__dirname, 'portfolio-screenshots')
const TEMP_DIR     = path.join(OUTPUT_DIR, '_temp_mobile')

// Um dos autores do seed (blockly-back/src/scripts/seed/games.ts). A senha é a
// padrão do seed, ou a mesma SEED_USER_PASSWORD usada ao rodá-lo.
const SEED_EMAIL    = 'lucas@email.com'
const SEED_PASSWORD = process.env.SEED_USER_PASSWORD || 'blockly123'

// ─── Helpers HTTP ─────────────────────────────────────────────────────────
function request(method, url, body, token) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null
    const opts = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
    const req = http.request(url, opts, res => {
      let data = ''
      res.on('data', chunk => (data += chunk))
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }) }
        catch { resolve({ status: res.statusCode, body: data }) }
      })
    })
    req.on('error', reject)
    if (payload) req.write(payload)
    req.end()
  })
}

async function login(email, password) {
  const res = await request('POST', `${BACKEND_URL}/users/login`, { email, password })
  if (res.status !== 200) throw new Error(`Login falhou para ${email}: ${JSON.stringify(res.body)}`)
  return res.body.token
}

async function getMazes() {
  const res = await request('GET', `${BACKEND_URL}/mazes?limit=100`)
  if (res.status !== 200) throw new Error(`GET /mazes falhou: ${JSON.stringify(res.body)}`)
  return res.body.data
}

// ─── Composição mobile ────────────────────────────────────────────────────
async function composeMobile(browser, group) {
  const screenW = 360
  const screenH = Math.round((screenW * 844) / 390) // ≈ 778px
  const gap     = 36
  const padV    = 44
  const totalW  = group.screens.length * screenW + (group.screens.length - 1) * gap
  const padH    = Math.max(0, (1440 - totalW) / 2)
  const canvasH = Math.max(900, padV * 2 + screenH + 42)

  const imgTags = group.screens
    .map((s, i) => {
      const buf = fs.readFileSync(s.file)
      const src = `data:image/png;base64,${buf.toString('base64')}`
      const x   = padH + i * (screenW + gap)
      return `<div style="position:absolute;left:${x}px;top:${padV}px;width:${screenW}px;">
      <img src="${src}" style="width:${screenW}px;height:${screenH}px;object-fit:cover;object-position:top;border-radius:14px;display:block;box-shadow:0 24px 64px rgba(0,0,0,0.6);">
      <div style="margin-top:14px;text-align:center;font-size:12px;color:rgba(255,255,255,0.4);font-family:system-ui,sans-serif;letter-spacing:0.06em;text-transform:uppercase;">${s.label}</div>
    </div>`
    })
    .join('')

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;width:1440px;height:${canvasH}px;background:#0c0c0d;position:relative;overflow:hidden;">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0%,rgba(255,255,255,0.025) 0%,transparent 65%);"></div>
  ${imgTags}
</body></html>`

  const outDir = path.join(OUTPUT_DIR, 'mobile', group.role)
  fs.mkdirSync(outDir, { recursive: true })
  const out  = path.join(outDir, `${group.name}.png`)
  // 2x como as capturas: em 1x cada tela de 780px era reduzida para 360px
  const ctx  = await browser.newContext({ viewport: { width: 1440, height: canvasH }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  await page.setContent(html, { waitUntil: 'load' })
  await page.waitForTimeout(300)
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1440, height: canvasH } })
  await ctx.close()
  return out
}

// ─── Main ─────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n📸  Captura de screenshots — portfólio Blockly Maze\n')

  for (const role of ['public', 'user']) {
    fs.mkdirSync(path.join(OUTPUT_DIR, 'desktop', role), { recursive: true })
    fs.mkdirSync(path.join(OUTPUT_DIR, 'mobile',  role), { recursive: true })
  }
  fs.mkdirSync(TEMP_DIR, { recursive: true })

  // 1. Login e descoberta de um maze ID
  console.log('🔐  Fazendo login e buscando labirintos...')
  let userToken, mazeId

  try {
    userToken = await login(SEED_EMAIL, SEED_PASSWORD)
    console.log('  ✓  token obtido')

    const mazes = await getMazes()
    if (!mazes || mazes.length === 0) throw new Error('Nenhum labirinto encontrado — rode o seed primeiro')
    mazeId = mazes[0].id
    console.log(`  ✓  labirinto: "${mazes[0].name}" (${mazeId})\n`)
  } catch (err) {
    console.error(`\n✗  ${err.message}`)
    console.error('   Verifique se o backend está rodando e o seed foi aplicado.')
    process.exit(1)
  }

  // 2. Definição de rotas
  const ROUTES = [
    // Públicas
    { name: '01-home',      label: 'Home',      role: 'public', path: '/',                      auth: false },
    { name: '02-about',     label: 'Sobre',     role: 'public', path: '/about',                 auth: false },
    { name: '03-login',     label: 'Login',     role: 'public', path: '/login',                 auth: false },
    { name: '04-register',  label: 'Cadastro',  role: 'public', path: '/register',              auth: false },
    { name: '05-search',    label: 'Busca',     role: 'public', path: '/search?q=Escada',     auth: false },
    { name: '06-maze',      label: 'Labirinto', role: 'public', path: `/mazes/${mazeId}`,       auth: false },
    { name: '07-play',      label: 'Jogar',     role: 'public', path: `/play/${mazeId}`,        auth: false },
    // Usuário autenticado
    { name: '08-dashboard', label: 'Dashboard', role: 'user',   path: '/dashboard',             auth: true  },
    // Mesma página rolada até a lista: as estatísticas ocupam a primeira tela
    { name: '08b-dashboard-jogos', label: 'Seus jogos', role: 'user', path: '/dashboard', auth: true, scrollTo: 'section[aria-label="Seus jogos"]' },
    { name: '09-create',    label: 'Criar',     role: 'user',   path: '/mazes/create',          auth: true },
  ]

  // Grupos mobile: máx 3 telas por composição
  const MOBILE_GROUPS = [
    { name: '01-onboarding', role: 'public', screens: ['01-home', '03-login', '04-register'] },
    { name: '02-explorar',   role: 'public', screens: ['02-about', '05-search', '06-maze'] },
    { name: '01-usuario',    role: 'user',   screens: ['08-dashboard', '08b-dashboard-jogos', '09-create'] },
    { name: '03-jogar',      role: 'public', screens: ['07-play'] },
  ]

  // 3. Playwright
  const browser = await chromium.launch({ headless: true })
  let ok = 0, fail = 0

  console.log('── Fase 1: telas individuais ────────────────────────────────')
  for (const route of ROUTES) {
    const url = `${FRONTEND_URL}${route.path}`

    for (const [mode, vp] of [
      ['desktop', { w: 1440, h: 900,  mobile: false }],
      ['mobile',  { w: 390,  h: 844,  mobile: true  }],
    ]) {
      if (mode === 'mobile' && route.skipMobile) continue
      const ctx = await browser.newContext({
        viewport:          { width: vp.w, height: vp.h },
        isMobile:          vp.mobile,
        deviceScaleFactor: 2,
        locale:            'pt-BR',
      })
      if (route.auth) {
        await ctx.addCookies([{ name: 'auth-token', value: userToken, domain: 'localhost', path: '/', httpOnly: true, secure: false }])
      }
      const page   = await ctx.newPage()
      const outDir = mode === 'desktop'
        ? path.join(OUTPUT_DIR, 'desktop', route.role)
        : TEMP_DIR
      const out = path.join(outDir, `${route.name}.png`)

      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 })
        // Esconde o indicador do Next (o "N" no canto) do modo dev
        await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
        if (route.scrollTo) {
          // Rola até o elemento, descontando a navbar fixa (72px) e uma margem
          await page.evaluate((selector) => {
            const el = document.querySelector(selector)
            if (!el) throw new Error(`scrollTo: ${selector} não encontrado`)
            const top = el.getBoundingClientRect().top + window.scrollY - 72 - 24
            window.scrollTo({ top, behavior: 'instant' })
          }, route.scrollTo)
        }
        await page.waitForTimeout(1500)
        await page.screenshot({ path: out, fullPage: false })
        console.log(`  ✓  [${mode.padEnd(7)}] ${route.role.padEnd(7)} ${route.name}`)
        if (mode === 'desktop') ok++
      } catch (err) {
        console.error(`  ✗  [${mode.padEnd(7)}] ${route.name}  →  ${err.message}`)
        try { await page.screenshot({ path: out.replace('.png', '_error.png') }) } catch {}
        if (mode === 'desktop') fail++
      }
      await ctx.close()
    }
  }

  console.log('\n── Fase 2: composições mobile ───────────────────────────────')
  for (const group of MOBILE_GROUPS) {
    const screens = group.screens
      .map(name => {
        const route = ROUTES.find(r => r.name === name)
        return { label: route?.label ?? name, file: path.join(TEMP_DIR, `${name}.png`) }
      })
      .filter(s => fs.existsSync(s.file))

    if (screens.length === 0) {
      console.log(`  ⚠️  [${group.role}] ${group.name} — nenhuma tela disponível`)
      continue
    }
    try {
      await composeMobile(browser, { ...group, screens })
      console.log(`  ✓  [${group.role.padEnd(7)}] ${group.name}  (${screens.length} tela${screens.length > 1 ? 's' : ''})`)
    } catch (err) {
      console.error(`  ✗  [${group.role}] ${group.name}  →  ${err.message}`)
    }
  }

  await browser.close()
  fs.rmSync(TEMP_DIR, { recursive: true, force: true })

  console.log(`\n${fail === 0 ? '✅' : '⚠️ '}  Concluído — ${ok} desktop ok, ${fail} erro(s)`)
  console.log(`📁  ${OUTPUT_DIR}\n`)
  process.exit(fail > 0 ? 1 : 0)
}

main().catch(err => { console.error('\n❌  Erro fatal:', err); process.exit(1) })
