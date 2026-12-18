// Cenas de fundo dos jogos do seed, desenhadas em SVG no tamanho do
// labirinto (700 x 600, 14 x 12 casas de 50 px). Os sorteios usam uma
// semente fixa por cena, então cada execução gera a mesma imagem.
//
// O caminho amarelo do jogo é desenhado por cima, no meio da imagem: as
// cenas evitam áreas grandes de amarelo vivo e escurecem as bordas.

const W = 700
const H = 600

type Stop = [offset: number, color: string, opacity?: number]

function random(seed: number) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => Math.round(n * 10) / 10

class Scene {
  private defs: string[] = []
  private body: string[] = []
  private count = 0
  readonly r: () => number

  constructor(seed: number) {
    this.r = random(seed)
  }

  between(min: number, max: number) {
    return min + this.r() * (max - min)
  }

  private id(prefix: string) {
    return `${prefix}${this.count++}`
  }

  private stops(stops: Stop[]) {
    return stops
      .map(
        ([offset, color, opacity = 1]) =>
          `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`,
      )
      .join('')
  }

  /** Gradiente linear, por padrão de cima para baixo */
  linear(stops: Stop[], x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
    const id = this.id('l')
    this.defs.push(
      `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${this.stops(stops)}</linearGradient>`,
    )
    return `url(#${id})`
  }

  /** Gradiente radial em coordenadas da imagem */
  radial(stops: Stop[], cx: number, cy: number, r: number) {
    const id = this.id('r')
    this.defs.push(
      `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${this.stops(stops)}</radialGradient>`,
    )
    return `url(#${id})`
  }

  blur(sd: number) {
    const id = this.id('b')
    this.defs.push(
      `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`,
    )
    return `url(#${id})`
  }

  add(markup: string) {
    this.body.push(markup)
    return this
  }

  rect(fill: string, y = 0, h = H, extra = '') {
    return this.add(
      `<rect x="0" y="${f(y)}" width="${W}" height="${f(h)}" fill="${fill}" ${extra}/>`,
    )
  }

  sky(stops: Stop[]) {
    return this.rect(this.linear(stops))
  }

  /** Brilho redondo (sol, lua, lâmpada) que some nas bordas */
  glow(cx: number, cy: number, r: number, color: string, strength = 0.6) {
    return this.add(
      `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${this.radial(
        [
          [0, color, strength],
          [1, color, 0],
        ],
        cx,
        cy,
        r,
      )}"/>`,
    )
  }

  /** Silhueta de montanha por deslocamento do ponto médio */
  ridge(
    base: number,
    amp: number,
    fill: string,
    { rough = 0.55, steps = 7, extra = '' } = {},
  ) {
    const n = 2 ** steps
    const ys = new Array(n + 1).fill(base)
    ys[0] = base + this.between(-amp, amp) * 0.5
    ys[n] = base + this.between(-amp, amp) * 0.5
    let size = n
    let scale = amp
    while (size > 1) {
      const half = size / 2
      for (let i = half; i < n; i += size) {
        ys[i] = (ys[i - half] + ys[i + half]) / 2 + this.between(-scale, scale)
      }
      size = half
      scale *= rough
    }
    const step = (W + 40) / n
    const points = ys.map((y, i) => `${f(-20 + i * step)},${f(y)}`).join(' ')
    return this.add(
      `<polygon points="-20,${H + 20} ${points} ${W + 20},${H + 20}" fill="${fill}" ${extra}/>`,
    )
  }

  /** Colinas suaves: soma de senos */
  hills(
    base: number,
    waves: Array<[amp: number, length: number, phase: number]>,
    fill: string,
    extra = '',
  ) {
    const points: string[] = []
    for (let x = -20; x <= W + 20; x += 10) {
      const y = waves.reduce(
        (sum, [amp, length, phase]) =>
          sum + amp * Math.sin((x / length) * Math.PI * 2 + phase),
        base,
      )
      points.push(`${x},${f(y)}`)
    }
    return this.add(
      `<polygon points="-20,${H + 20} ${points.join(' ')} ${W + 20},${H + 20}" fill="${fill}" ${extra}/>`,
    )
  }

  stars(count: number, maxY: number, color = '#ffffff', maxSize = 1.6) {
    const dots: string[] = []
    for (let i = 0; i < count; i++) {
      const size = this.between(0.4, maxSize)
      dots.push(
        `<circle cx="${f(this.between(0, W))}" cy="${f(this.between(0, maxY))}" r="${f(size)}" opacity="${f(this.between(0.35, 1))}"/>`,
      )
    }
    return this.add(`<g fill="${color}">${dots.join('')}</g>`)
  }

  cloud(cx: number, cy: number, scale: number, fill: string, opacity = 0.8) {
    const puffs: string[] = []
    for (let i = 0; i < 6; i++) {
      const dx = this.between(-60, 60) * scale
      const dy = this.between(-12, 8) * scale
      const rx = this.between(26, 48) * scale
      puffs.push(
        `<ellipse cx="${f(cx + dx)}" cy="${f(cy + dy)}" rx="${f(rx)}" ry="${f(rx * 0.55)}"/>`,
      )
    }
    return this.add(
      `<g fill="${fill}" opacity="${opacity}" filter="${this.blur(3 * scale)}">${puffs.join('')}</g>`,
    )
  }

  pine(x: number, base: number, height: number, fill: string) {
    const w = height * 0.42
    const tiers = 4
    const parts: string[] = [
      `<rect x="${f(x - w * 0.06)}" y="${f(base - height * 0.12)}" width="${f(w * 0.12)}" height="${f(height * 0.12)}"/>`,
    ]
    for (let i = 0; i < tiers; i++) {
      const top = base - height + (i * height * 0.8) / tiers
      const bottom = top + height * 0.42
      const half = (w / 2) * (0.55 + (i / tiers) * 0.6)
      parts.push(
        `<polygon points="${f(x)},${f(top)} ${f(x + half)},${f(bottom)} ${f(x - half)},${f(bottom)}"/>`,
      )
    }
    return this.add(`<g fill="${fill}">${parts.join('')}</g>`)
  }

  roundTree(x: number, base: number, r: number, crown: string, trunk: string) {
    return this.add(
      `<rect x="${f(x - r * 0.12)}" y="${f(base - r * 1.2)}" width="${f(r * 0.24)}" height="${f(r * 1.2)}" fill="${trunk}"/>` +
        `<circle cx="${f(x)}" cy="${f(base - r * 1.5)}" r="${f(r)}" fill="${crown}"/>` +
        `<circle cx="${f(x - r * 0.55)}" cy="${f(base - r * 1.15)}" r="${f(r * 0.7)}" fill="${crown}"/>` +
        `<circle cx="${f(x + r * 0.55)}" cy="${f(base - r * 1.2)}" r="${f(r * 0.72)}" fill="${crown}"/>`,
    )
  }

  /** Linhas de brilho na água */
  shimmer(top: number, bottom: number, color: string, count = 40) {
    const lines: string[] = []
    for (let i = 0; i < count; i++) {
      const y = this.between(top, bottom)
      const w = this.between(10, 50) * (0.4 + (y - top) / (bottom - top))
      const x = this.between(0, W)
      lines.push(
        `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="1.5" rx="0.75" opacity="${f(this.between(0.15, 0.5))}"/>`,
      )
    }
    return this.add(`<g fill="${color}">${lines.join('')}</g>`)
  }

  /** Escurece as bordas, para o centro (onde fica o caminho) respirar */
  vignette(strength = 0.45) {
    return this.rect(
      this.radial(
        [
          [0.55, '#000', 0],
          [1, '#000', strength],
        ],
        W / 2,
        H / 2,
        Math.hypot(W, H) / 2,
      ),
    )
  }

  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${this.defs.join('')}</defs>${this.body.join('')}</svg>`
  }
}

// ── Cenas ────────────────────────────────────────────────────────────────────

function meadow() {
  const s = new Scene(11)
  s.sky([
    [0, '#7fb8dd'],
    [0.55, '#cfe6ea'],
  ])
  s.glow(560, 110, 160, '#fff6d8', 0.7)
  s.cloud(170, 90, 1, '#ffffff', 0.85).cloud(430, 140, 0.7, '#ffffff', 0.7)
  s.ridge(320, 34, '#9bbf9a', { rough: 0.5 })
  s.hills(
    380,
    [
      [16, 420, 0.4],
      [8, 180, 1.2],
    ],
    '#73a865',
  )
  s.hills(
    450,
    [
      [20, 520, 2],
      [6, 160, 0.3],
    ],
    '#5a944f',
  )
  // Trilha de terra que some no horizonte
  s.add(
    `<path d="M 250 600 C 330 520, 420 470, 380 420 S 330 380, 360 352 L 372 352 C 352 382, 410 410, 420 430 S 410 520, 470 600 Z" fill="#c8a678" opacity="0.9"/>`,
  )
  s.hills(
    540,
    [
      [14, 380, 1],
      [5, 120, 2],
    ],
    '#447f3e',
  )
  const flowers: string[] = []
  for (let i = 0; i < 90; i++) {
    const color = ['#f4f1ea', '#e9a6b8', '#c9b5e8'][i % 3]
    flowers.push(
      `<circle cx="${f(s.between(0, W))}" cy="${f(s.between(470, 600))}" r="${f(s.between(1.5, 3))}" fill="${color}"/>`,
    )
  }
  s.add(flowers.join(''))
  return s.vignette(0.35).toString()
}

function river() {
  const s = new Scene(23)
  s.sky([
    [0, '#5f8fb5'],
    [0.5, '#c4d8de'],
  ])
  s.cloud(520, 80, 0.9, '#f1f5f6', 0.7)
  s.ridge(250, 60, '#7d97a6', { rough: 0.6 })
  s.ridge(300, 46, '#5f7f74')
  // Rio que desce até a frente
  s.add(
    `<path d="M 330 300 C 300 360, 420 380, 360 440 S 200 520, 260 620 L 520 620 C 470 540, 560 470, 470 430 S 370 360, 360 300 Z" fill="${s.linear(
      [
        [0, '#a9c7d6'],
        [1, '#3f6f8c'],
      ],
    )}"/>`,
  )
  s.shimmer(330, 600, '#e8f3f7', 50)
  s.hills(
    470,
    [
      [24, 300, 0.2],
      [10, 120, 1],
    ],
    '#4f7a46',
    `clip-path="none"`,
  )
  // Margens escuras dos dois lados do rio
  s.add(
    `<path d="M -20 620 L -20 420 C 120 430, 200 470, 250 620 Z" fill="#3e6a3a"/>` +
      `<path d="M 720 620 L 720 400 C 600 420, 540 500, 540 620 Z" fill="#3e6a3a"/>`,
  )
  // Ponte de pedra em arco
  s.add(
    `<path d="M 200 455 L 560 455 L 560 478 L 520 478 Q 380 380 240 478 L 200 478 Z" fill="#8b8172"/>` +
      `<rect x="196" y="446" width="368" height="10" rx="3" fill="#6f665a"/>`,
  )
  return s.vignette(0.4).toString()
}

function desert() {
  const s = new Scene(37)
  s.sky([
    [0, '#3c2f63'],
    [0.45, '#c8607a'],
    [0.75, '#f0a36a'],
  ])
  s.glow(470, 300, 200, '#ffd29a', 0.55)
  s.add(`<circle cx="470" cy="300" r="46" fill="#ffd9a8" opacity="0.9"/>`)
  // Mesas ao longe
  s.add(
    `<path d="M 40 330 L 70 300 L 170 300 L 200 330 Z M 560 330 L 585 296 L 650 296 L 680 330 Z" fill="#7c4a5a"/>`,
  )
  s.hills(
    350,
    [
      [18, 500, 0.5],
      [6, 170, 2],
    ],
    '#c98a5e',
  )
  s.hills(
    420,
    [
      [26, 620, 2.2],
      [8, 210, 0.7],
    ],
    '#b0704a',
  )
  s.hills(
    510,
    [
      [30, 540, 4],
      [10, 200, 1.5],
    ],
    '#8e5638',
  )
  for (const [x, base, h] of [
    [110, 470, 70],
    [600, 520, 90],
  ]) {
    s.add(
      `<g fill="#4a3a33"><rect x="${x - 7}" y="${base - h}" width="14" height="${h}" rx="7"/>` +
        `<path d="M ${x - 7} ${base - h * 0.5} h -16 a 6 6 0 0 1 -6 -6 v -18 a 6 6 0 0 1 12 0 v 12 h 10 Z"/>` +
        `<path d="M ${x + 7} ${base - h * 0.65} h 14 a 6 6 0 0 0 6 -6 v -14 a 6 6 0 0 0 -12 0 v 8 h -8 Z"/></g>`,
    )
  }
  return s.vignette(0.45).toString()
}

function temple() {
  const s = new Scene(41)
  s.sky([
    [0, '#1f2350'],
    [0.5, '#7a4a78'],
    [0.85, '#e08a62'],
  ])
  s.stars(70, 200, '#fff', 1.3)
  s.glow(350, 420, 260, '#ffb27a', 0.35)
  // Pirâmide em degraus
  const steps: string[] = []
  for (let i = 0; i < 9; i++) {
    const w = 460 - i * 44
    const y = 480 - i * 30
    steps.push(
      `<rect x="${350 - w / 2}" y="${y}" width="${w}" height="30" fill="${i % 2 ? '#7a5a4c' : '#6c4f43'}"/>` +
        `<rect x="${350 - w / 2}" y="${y}" width="${w}" height="4" fill="#9a7462" opacity="0.6"/>`,
    )
  }
  s.add(steps.join(''))
  s.add(
    `<rect x="328" y="210" width="44" height="300" fill="#5a4038" opacity="0.8"/>` +
      `<rect x="318" y="170" width="64" height="42" fill="#4d362f"/>` +
      `<rect x="340" y="184" width="20" height="28" fill="#2a1d1a"/>`,
  )
  // Selva nas laterais
  s.hills(
    500,
    [
      [22, 140, 0],
      [10, 60, 1],
    ],
    '#26402f',
  )
  for (let i = 0; i < 9; i++) {
    const left = i < 5
    s.roundTree(
      left ? s.between(-10, 140) : s.between(560, 720),
      s.between(560, 610),
      s.between(28, 44),
      '#1e3527',
      '#1a2a20',
    )
  }
  return s.vignette(0.5).toString()
}

function lake() {
  const s = new Scene(53)
  const horizon = 330
  s.sky([
    [0, '#6d9cc4'],
    [0.55, '#dbe8ee'],
  ])
  const mountains = new Scene(54)
  mountains.ridge(210, 90, '#8ea4b8', { rough: 0.58 })
  mountains.ridge(270, 60, '#6c8697', { rough: 0.6 })
  mountains.ridge(315, 24, '#3f5f52')
  const inner = mountains
    .toString()
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>$/, '')
  s.add(
    `<svg x="0" y="0" width="${W}" height="${horizon}" viewBox="0 0 ${W} ${horizon}" preserveAspectRatio="none" overflow="hidden">${inner}</svg>`,
  )
  // Água com o reflexo das montanhas
  s.rect(
    s.linear([
      [0, '#7da0b4'],
      [1, '#2f5a73'],
    ]),
    horizon,
    H - horizon,
  )
  s.add(
    `<g opacity="0.45" transform="translate(0 ${horizon * 2}) scale(1 -1)"><svg x="0" y="0" width="${W}" height="${horizon}" viewBox="0 0 ${W} ${horizon}" preserveAspectRatio="none">${inner}</svg></g>`,
  )
  s.shimmer(horizon + 6, H, '#eef6f9', 70)
  // Pinheiros na margem
  for (let i = 0; i < 14; i++) {
    const x = i < 7 ? s.between(-10, 180) : s.between(520, 720)
    s.pine(x, s.between(560, 600), s.between(110, 170), '#1f3b30')
  }
  return s.vignette(0.4).toString()
}

function jungle() {
  const s = new Scene(67)
  s.sky([
    [0, '#9cc7b0'],
    [0.6, '#e3eedc'],
  ])
  s.ridge(230, 50, '#86ad92', { rough: 0.5 })
  s.ridge(290, 40, '#5f8d6b')
  // Rio em S
  s.add(
    `<path d="M 300 290 C 200 340, 520 380, 380 430 S 120 500, 220 620 L 470 620 C 380 520, 640 470, 450 420 S 290 330, 340 290 Z" fill="${s.linear(
      [
        [0, '#a8c4a2'],
        [1, '#4f7a6a'],
      ],
    )}"/>`,
  )
  s.shimmer(310, 600, '#e7f2e2', 40)
  s.add(
    `<rect x="0" y="250" width="${W}" height="120" fill="#f2f7ee" opacity="0.35" filter="${s.blur(18)}"/>`,
  )
  // Folhas grandes na frente
  const leaves: string[] = []
  for (let i = 0; i < 16; i++) {
    const left = i % 2 === 0
    const x = left ? s.between(-40, 120) : s.between(580, 740)
    const y = s.between(380, 640)
    const rot = left ? s.between(-60, 10) : s.between(170, 240)
    leaves.push(
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s.between(70, 110))}" ry="${f(s.between(20, 30))}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" fill="${['#1f4a2e', '#28593a', '#173d26'][i % 3]}"/>`,
    )
  }
  s.add(leaves.join(''))
  return s.vignette(0.5).toString()
}

function beach() {
  const s = new Scene(79)
  s.sky([
    [0, '#5aa5cf'],
    [0.5, '#d6eef2'],
  ])
  s.cloud(140, 90, 0.9, '#ffffff', 0.85).cloud(540, 60, 0.7, '#ffffff', 0.7)
  s.rect(
    s.linear([
      [0, '#5fb8c4'],
      [1, '#2b8aa0'],
    ]),
    280,
    120,
  )
  s.shimmer(285, 395, '#e9fbfd', 40)
  // Espuma e areia
  s.hills(
    400,
    [
      [8, 260, 0.6],
      [4, 90, 2],
    ],
    '#e9f4f0',
  )
  s.hills(
    410,
    [
      [8, 260, 0.6],
      [4, 90, 2],
    ],
    s.linear([
      [0, '#e6cfa3'],
      [1, '#c9a874'],
    ]),
  )
  // Concha em espiral
  const spiral: string[] = []
  for (let t = 0; t <= Math.PI * 7; t += 0.15) {
    const r = 3 + t * 6.5
    spiral.push(`${f(560 + Math.cos(t) * r)},${f(500 + Math.sin(t) * r * 0.8)}`)
  }
  s.add(
    `<polyline points="${spiral.join(' ')}" fill="none" stroke="#a07a58" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`,
  )
  // Coqueiro
  s.add(
    `<path d="M 90 600 C 100 520, 120 440, 150 360" fill="none" stroke="#5b4636" stroke-width="12" stroke-linecap="round"/>`,
  )
  for (const angle of [-150, -110, -60, -20, 20, -175]) {
    const rad = (angle * Math.PI) / 180
    const x2 = 150 + Math.cos(rad) * 110
    const y2 = 360 + Math.sin(rad) * 60 + 40
    s.add(
      `<path d="M 150 360 Q ${f(150 + Math.cos(rad) * 60)} ${f(360 + Math.sin(rad) * 60 - 20)} ${f(x2)} ${f(y2)}" fill="none" stroke="#2f5a3a" stroke-width="14" stroke-linecap="round"/>`,
    )
  }
  return s.vignette(0.35).toString()
}

function pineForest() {
  const s = new Scene(83)
  s.sky([
    [0, '#c9d6d8'],
    [0.6, '#eef1ec'],
  ])
  s.glow(470, 150, 200, '#fff3dc', 0.6)
  const layers: Array<[number, string, number, number]> = [
    [300, '#a9bcbc', 70, 110],
    [380, '#7f9a94', 90, 140],
    [460, '#4f6f62', 110, 170],
    [560, '#26463a', 140, 220],
  ]
  for (const [base, color, minH, maxH] of layers) {
    s.rect(color, base - 6, H - base + 6)
    for (let x = -20; x < W + 20; x += s.between(18, 32)) {
      s.pine(x, base + s.between(0, 12), s.between(minH, maxH), color)
    }
    s.rect('#eef1ec', base - 90, 120, `opacity="0.28" filter="${s.blur(14)}"`)
  }
  return s.vignette(0.45).toString()
}

function castle() {
  const s = new Scene(97)
  s.sky([
    [0, '#0d1633'],
    [0.7, '#2c3d6b'],
  ])
  s.stars(140, 360)
  s.glow(540, 120, 150, '#dfe6ff', 0.45)
  s.add(`<circle cx="540" cy="120" r="42" fill="#eef1ff"/>`)
  s.cloud(470, 160, 0.8, '#3c4c7a', 0.8)
  s.hills(
    470,
    [
      [40, 900, 1.6],
      [8, 200, 0.4],
    ],
    '#1a2238',
  )
  // Castelo: muralha, torres com ameias e janelas acesas
  const c = '#141a2c'
  const parts: string[] = [
    `<rect x="210" y="330" width="280" height="140" fill="${c}"/>`,
  ]
  for (const [x, w, top] of [
    [190, 60, 250],
    [320, 60, 210],
    [450, 60, 260],
  ]) {
    parts.push(
      `<rect x="${x}" y="${top}" width="${w}" height="${470 - top}" fill="${c}"/>`,
    )
    for (let i = 0; i < 3; i++) {
      parts.push(
        `<rect x="${x + i * 22}" y="${top - 14}" width="14" height="14" fill="${c}"/>`,
      )
    }
    parts.push(
      `<rect x="${x + w / 2 - 6}" y="${top + 30}" width="12" height="18" rx="6" fill="#f0a35a" opacity="0.85"/>`,
    )
  }
  for (let i = 0; i < 12; i++) {
    parts.push(
      `<rect x="${210 + i * 24}" y="316" width="14" height="14" fill="${c}"/>`,
    )
  }
  parts.push(
    `<path d="M 330 470 v -50 a 20 20 0 0 1 40 0 v 50 Z" fill="#0a0e1a"/>`,
  )
  s.add(parts.join(''))
  s.hills(
    560,
    [
      [16, 500, 0.4],
      [6, 150, 1],
    ],
    '#0f1424',
  )
  return s.vignette(0.5).toString()
}

function ocean() {
  const s = new Scene(101)
  s.sky([
    [0, '#2b3f6b'],
    [0.45, '#c97a6a'],
    [0.62, '#f2b27c'],
  ])
  s.cloud(160, 140, 1.1, '#e99a86', 0.6).cloud(520, 100, 0.9, '#d98a80', 0.55)
  s.glow(350, 330, 220, '#ffcf9a', 0.55)
  s.add(`<circle cx="350" cy="336" r="40" fill="#ffd8a8"/>`)
  s.rect(
    s.linear([
      [0, '#6a6f8e'],
      [1, '#1f2c4a'],
    ]),
    340,
    H - 340,
  )
  // Reflexo do sol
  const lines: string[] = []
  for (let i = 0; i < 26; i++) {
    const y = 346 + i * 10
    const w = 30 + i * 4 + s.between(-10, 10)
    lines.push(
      `<rect x="${f(350 - w / 2 + s.between(-8, 8))}" y="${y}" width="${f(w)}" height="3" rx="1.5" opacity="${f(0.7 - i * 0.022)}"/>`,
    )
  }
  s.add(`<g fill="#ffd3a0" filter="${s.blur(1.2)}">${lines.join('')}</g>`)
  s.shimmer(350, H, '#9aa3c2', 60)
  // Veleiro
  s.add(
    `<g fill="#1b2135"><path d="M 520 420 L 600 420 L 588 436 L 530 436 Z"/><rect x="558" y="330" width="3" height="90"/><path d="M 563 336 L 600 414 L 563 414 Z"/><path d="M 556 348 L 528 414 L 556 414 Z"/></g>`,
  )
  return s.vignette(0.45).toString()
}

function summit() {
  const s = new Scene(113)
  s.sky([
    [0, '#2f6ea8'],
    [0.7, '#bcd8ec'],
  ])
  s.cloud(130, 300, 1.2, '#ffffff', 0.55).cloud(580, 330, 1, '#ffffff', 0.5)
  // Picos com lado iluminado e lado em sombra
  const peaks: Array<[number, number, number]> = [
    [140, 260, 200],
    [560, 240, 220],
    [350, 120, 280],
  ]
  for (const [x, top, half] of peaks) {
    const base = 600
    s.add(
      `<polygon points="${x},${top} ${x + half},${base} ${x - half},${base}" fill="#5d6f86"/>` +
        `<polygon points="${x},${top} ${x + half},${base} ${x + half * 0.1},${base}" fill="#45556b"/>` +
        `<polygon points="${x},${top} ${f(x + half * 0.28)},${f(top + (base - top) * 0.3)} ${f(x + half * 0.08)},${f(top + (base - top) * 0.24)} ${f(x - half * 0.06)},${f(top + (base - top) * 0.33)} ${f(x - half * 0.3)},${f(top + (base - top) * 0.28)}" fill="#eef3f8"/>`,
    )
  }
  // Bandeira no cume mais alto
  s.add(
    `<rect x="349" y="84" width="2.5" height="38" fill="#2a2f3a"/><path d="M 351.5 86 L 376 93 L 351.5 100 Z" fill="#c4473a"/>`,
  )
  s.rect('#ffffff', 470, 140, `opacity="0.25" filter="${s.blur(20)}"`)
  return s.vignette(0.4).toString()
}

function starryStairs() {
  const s = new Scene(127)
  s.sky([
    [0, '#060b1f'],
    [0.7, '#1b2550'],
  ])
  // Via Láctea na diagonal
  s.add(
    `<ellipse cx="350" cy="230" rx="420" ry="70" transform="rotate(-24 350 230)" fill="#8a7fc4" opacity="0.28" filter="${s.blur(28)}"/>`,
  )
  s.stars(320, 520, '#ffffff', 1.4)
  s.stars(30, 420, '#cfd8ff', 2.2)
  // Rochas em degraus subindo para a direita
  const steps: string[] = []
  for (let i = 0; i < 11; i++) {
    const x = -20 + i * 70
    const y = 560 - i * 26
    steps.push(
      `<rect x="${x}" y="${y}" width="80" height="${H - y}" fill="${i % 2 ? '#141a33' : '#10152b'}"/>`,
    )
    steps.push(`<rect x="${x}" y="${y}" width="80" height="3" fill="#2d3866"/>`)
  }
  s.add(steps.join(''))
  return s.vignette(0.4).toString()
}

function volcano() {
  const s = new Scene(131)
  s.sky([
    [0, '#1a0d12'],
    [0.6, '#5a1e1a'],
    [1, '#2a0f0d'],
  ])
  s.glow(350, 230, 260, '#ff6a2a', 0.45)
  s.cloud(260, 120, 1.4, '#3a2626', 0.85).cloud(470, 90, 1.2, '#2e1f20', 0.85)
  s.add(
    `<polygon points="120,600 300,240 400,240 600,600" fill="#24161a"/>` +
      `<polygon points="350,240 400,240 600,600 420,600" fill="#1b1013"/>`,
  )
  s.add(`<ellipse cx="350" cy="242" rx="52" ry="10" fill="#ff8a3a"/>`)
  // Rios de lava
  s.add(
    `<g fill="none" stroke-linecap="round" filter="${s.blur(1.5)}">` +
      `<path d="M 330 248 C 310 320, 280 380, 250 470 S 200 560, 190 600" stroke="#ff7a2a" stroke-width="7"/>` +
      `<path d="M 372 248 C 390 330, 420 380, 430 460 S 470 540, 500 600" stroke="#ff9a3a" stroke-width="5"/></g>`,
  )
  const embers: string[] = []
  for (let i = 0; i < 60; i++) {
    embers.push(
      `<circle cx="${f(s.between(240, 460))}" cy="${f(s.between(60, 240))}" r="${f(s.between(0.8, 2.2))}" opacity="${f(s.between(0.4, 1))}"/>`,
    )
  }
  s.add(`<g fill="#ffb067">${embers.join('')}</g>`)
  s.hills(
    560,
    [
      [14, 300, 0.8],
      [6, 110, 2],
    ],
    '#120a0c',
  )
  return s.vignette(0.5).toString()
}

function cave() {
  const s = new Scene(139)
  s.rect(
    s.radial(
      [
        [0, '#1d2a44'],
        [1, '#05070d'],
      ],
      350,
      330,
      460,
    ),
  )
  // Estalactites e estalagmites
  const spikes = (fromTop: boolean, count: number) => {
    const shapes: string[] = []
    for (let i = 0; i < count; i++) {
      const x = s.between(-20, W + 20)
      const w = s.between(24, 60)
      const h = s.between(60, 190)
      shapes.push(
        fromTop
          ? `<polygon points="${f(x - w / 2)},0 ${f(x + w / 2)},0 ${f(x + s.between(-6, 6))},${f(h)}"/>`
          : `<polygon points="${f(x - w / 2)},${H} ${f(x + w / 2)},${H} ${f(x + s.between(-6, 6))},${f(H - h * 0.8)}"/>`,
      )
    }
    return shapes.join('')
  }
  s.add(`<g fill="#0b1019">${spikes(true, 22)}${spikes(false, 16)}</g>`)
  // Cristais que brilham
  for (const [x, y, color] of [
    [90, 520, '#58e1e6'],
    [610, 500, '#a77bf0'],
    [180, 80, '#7bd1f0'],
    [560, 60, '#58e1e6'],
  ] as Array<[number, number, string]>) {
    s.glow(x, y, 110, color, 0.35)
    const shards: string[] = []
    for (let i = 0; i < 5; i++) {
      const dx = (i - 2) * 12
      const h = s.between(30, 70)
      const up = y > 300 ? -1 : 1
      shards.push(
        `<polygon points="${x + dx - 7},${y} ${x + dx + 7},${y} ${x + dx},${f(y + up * h)}" fill="${color}" opacity="${f(s.between(0.6, 0.95))}"/>`,
      )
    }
    s.add(shards.join(''))
  }
  return s.vignette(0.55).toString()
}

function island() {
  const s = new Scene(149)
  s.sky([
    [0, '#4aa3d8'],
    [0.35, '#bfe6f2'],
  ])
  s.cloud(560, 70, 0.9, '#ffffff', 0.85).cloud(150, 110, 0.7, '#ffffff', 0.7)
  s.rect(
    s.radial(
      [
        [0, '#5fd0cf'],
        [0.45, '#2fa5b8'],
        [1, '#155a86'],
      ],
      350,
      420,
      460,
    ),
    200,
    H - 200,
  )
  s.shimmer(210, H, '#e9fbfd', 70)
  // Ilha com recife ao redor
  s.add(
    `<ellipse cx="350" cy="420" rx="250" ry="120" fill="#7fe0d8" opacity="0.45"/>` +
      `<ellipse cx="350" cy="420" rx="200" ry="92" fill="#e6d2a0"/>` +
      `<ellipse cx="330" cy="408" rx="120" ry="52" fill="#4f9a5a"/>`,
  )
  for (const [x, y] of [
    [290, 400],
    [370, 392],
    [335, 420],
  ]) {
    s.roundTree(x, y, 18, '#2f7a45', '#6b4f36')
  }
  // X do tesouro
  s.add(
    `<g stroke="#b2402f" stroke-width="5" stroke-linecap="round"><line x1="470" y1="430" x2="490" y2="450"/><line x1="490" y1="430" x2="470" y2="450"/></g>`,
  )
  return s.vignette(0.4).toString()
}

function aurora() {
  const s = new Scene(151)
  s.sky([
    [0, '#04101c'],
    [0.7, '#0f2f3d'],
  ])
  s.stars(180, 380)
  // Cortinas: faixas verticais que sobem de uma linha ondulada e somem
  const curtains: Array<[string, number, number, number]> = [
    ['#3df5a8', 210, 150, 0.7],
    ['#2fc7c9', 250, 110, 0.5],
    ['#9b6cf0', 170, 90, 0.4],
  ]
  for (const [color, base, height, opacity] of curtains) {
    const fill = s.linear([
      [0, color, 0],
      [0.7, color, 0.8],
      [1, color, 0.15],
    ])
    const phase = s.between(0, Math.PI * 2)
    const strips: string[] = []
    for (let x = -20; x < W + 20; x += 6) {
      const y = base + Math.sin(x / 120 + phase) * 40 + Math.sin(x / 47) * 10
      const h = height * (0.6 + 0.4 * Math.sin(x / 90 + phase * 2) ** 2)
      strips.push(
        `<rect x="${x}" y="${f(y - h)}" width="7" height="${f(h)}" fill="${fill}"/>`,
      )
    }
    s.add(
      `<g opacity="${opacity}" filter="${s.blur(5)}">${strips.join('')}</g>`,
    )
  }
  s.ridge(370, 90, '#c9dbe6', { rough: 0.6 })
  s.ridge(420, 50, '#8fb0c2', { rough: 0.55 })
  s.rect(
    s.linear([
      [0, '#6f93a8'],
      [1, '#1f3a4c'],
    ]),
    450,
    150,
  )
  s.rect('#3df5a8', 450, 80, `opacity="0.12" filter="${s.blur(12)}"`)
  s.shimmer(455, H, '#e6f6ff', 50)
  return s.vignette(0.45).toString()
}

function city() {
  const s = new Scene(163)
  s.sky([
    [0, '#0b1230'],
    [0.75, '#3b2f5c'],
  ])
  s.stars(60, 220)
  s.add(`<circle cx="120" cy="100" r="30" fill="#efe9d6" opacity="0.9"/>`)
  const skyline = (
    base: number,
    color: string,
    minH: number,
    maxH: number,
    windows: boolean,
  ) => {
    const parts: string[] = []
    for (let x = -10; x < W + 10; ) {
      const w = s.between(36, 78)
      const h = s.between(minH, maxH)
      parts.push(
        `<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h + 10)}" fill="${color}"/>`,
      )
      if (windows) {
        for (let wy = base - h + 12; wy < base - 10; wy += 16) {
          for (let wx = x + 7; wx < x + w - 10; wx += 13) {
            if (s.r() < 0.32) {
              parts.push(
                `<rect x="${f(wx)}" y="${f(wy)}" width="6" height="8" fill="#f2b766" opacity="${f(s.between(0.55, 0.95))}"/>`,
              )
            }
          }
        }
      }
      x += w + s.between(2, 8)
    }
    s.add(parts.join(''))
  }
  skyline(420, '#26254a', 120, 260, false)
  skyline(520, '#17182f', 100, 280, true)
  s.rect('#0d0e1d', 520, 80)
  return s.vignette(0.45).toString()
}

function lavender() {
  const s = new Scene(173)
  s.sky([
    [0, '#6a5aa0'],
    [0.45, '#e39aa6'],
    [0.62, '#f6c79a'],
  ])
  s.glow(470, 300, 180, '#ffe0b8', 0.6)
  s.add(`<circle cx="470" cy="300" r="34" fill="#ffe4c2" opacity="0.9"/>`)
  s.hills(
    318,
    [
      [8, 400, 1],
      [3, 140, 2],
    ],
    '#7d7a9a',
  )
  s.roundTree(160, 318, 16, '#4b4a68', '#3c3b55')
  // Fileiras em perspectiva até o horizonte
  const vx = 350
  const vy = 318
  const rows: string[] = []
  for (let i = -14; i <= 14; i++) {
    const x1 = vx + i * 60
    const x2 = vx + (i + 0.5) * 60
    rows.push(
      `<polygon points="${vx + i * 3},${vy} ${vx + (i + 0.5) * 3},${vy} ${x2 * 1 + (x2 - vx) * 1.6},${H} ${x1 + (x1 - vx) * 1.6},${H}" fill="#7a5aa8"/>`,
    )
  }
  s.rect('#4f6a45', vy, H - vy)
  s.add(rows.join(''))
  s.rect(
    s.linear([
      [0, '#e39aa6', 0.35],
      [1, '#e39aa6', 0],
    ]),
    vy,
    90,
  )
  return s.vignette(0.45).toString()
}

function space() {
  const s = new Scene(181)
  s.rect('#04050d')
  s.add(
    `<ellipse cx="200" cy="180" rx="260" ry="120" fill="#5a3a9a" opacity="0.35" filter="${s.blur(40)}"/>` +
      `<ellipse cx="520" cy="420" rx="220" ry="110" fill="#1f5a9a" opacity="0.35" filter="${s.blur(40)}"/>`,
  )
  s.stars(260, H)
  // Planeta com anel
  const planet = s.radial(
    [
      [0, '#e0a77a'],
      [0.7, '#9a5a4a'],
      [1, '#4a2a2a'],
    ],
    430,
    190,
    130,
  )
  s.add(
    `<path d="M 290 230 A 170 34 0 0 1 630 230" fill="none" stroke="#d9c3a8" stroke-width="6" opacity="0.55" transform="rotate(-14 460 230)"/>` +
      `<circle cx="460" cy="230" r="96" fill="${planet}"/>` +
      `<path d="M 290 230 A 170 34 0 0 0 630 230" fill="none" stroke="#e8d6bd" stroke-width="6" opacity="0.8" transform="rotate(-14 460 230)"/>`,
  )
  // Estação orbital ao longe
  s.add(
    `<g fill="#8f9bb5" opacity="0.85"><rect x="130" y="440" width="70" height="10"/><rect x="160" y="420" width="10" height="50"/><rect x="92" y="430" width="34" height="30" fill="#4a6aa8"/><rect x="204" y="430" width="34" height="30" fill="#4a6aa8"/></g>`,
  )
  return s.vignette(0.35).toString()
}

function underwater() {
  const s = new Scene(191)
  s.sky([
    [0, '#2fa3b8'],
    [1, '#06263f'],
  ])
  // Raios de luz
  for (let i = 0; i < 6; i++) {
    const x = s.between(60, 640)
    s.add(
      `<polygon points="${f(x - 20)},0 ${f(x + 20)},0 ${f(x + 120)},${H} ${f(x - 40)},${H}" fill="#bff3ff" opacity="0.08" filter="${s.blur(8)}"/>`,
    )
  }
  // Algas
  const weeds: string[] = []
  for (let i = 0; i < 18; i++) {
    const x = i < 9 ? s.between(-10, 170) : s.between(530, 710)
    const h = s.between(120, 260)
    let d = `M ${f(x)} ${H}`
    for (let y = H; y > H - h; y -= 30) {
      d += ` Q ${f(x + s.between(-22, 22))} ${f(y - 15)} ${f(x + s.between(-6, 6))} ${f(y - 30)}`
    }
    weeds.push(
      `<path d="${d}" fill="none" stroke="${['#2f8a5a', '#1f6a4a', '#3a9a6a'][i % 3]}" stroke-width="${f(s.between(6, 11))}" stroke-linecap="round"/>`,
    )
  }
  s.add(weeds.join(''))
  s.hills(
    570,
    [
      [10, 260, 1],
      [4, 80, 2],
    ],
    '#0b2a3c',
  )
  // Bolhas e peixes
  const bubbles: string[] = []
  for (let i = 0; i < 30; i++) {
    bubbles.push(
      `<circle cx="${f(s.between(0, W))}" cy="${f(s.between(0, 560))}" r="${f(s.between(2, 6))}"/>`,
    )
  }
  s.add(
    `<g fill="none" stroke="#d8f7ff" stroke-width="1.2" opacity="0.5">${bubbles.join('')}</g>`,
  )
  const fish: string[] = []
  for (let i = 0; i < 7; i++) {
    const x = s.between(80, 620)
    const y = s.between(80, 300)
    fish.push(
      `<path d="M ${f(x)} ${f(y)} q 14 -9 28 0 q -14 9 -28 0 Z M ${f(x + 28)} ${f(y)} l 9 -6 v 12 Z"/>`,
    )
  }
  s.add(`<g fill="#0e3550" opacity="0.8">${fish.join('')}</g>`)
  return s.vignette(0.5).toString()
}

function canyon() {
  const s = new Scene(197)
  s.sky([
    [0, '#7fa9c9'],
    [0.5, '#f1d9bd'],
  ])
  s.glow(560, 120, 160, '#fff1d6', 0.5)
  const strata: Array<[number, number, string]> = [
    [200, 40, '#d99a6c'],
    [260, 36, '#c97c52'],
    [320, 34, '#b8653f'],
    [380, 30, '#a35233'],
    [440, 28, '#8c4329'],
  ]
  for (const [base, amp, color] of strata) {
    s.ridge(base, amp, color, { rough: 0.45, steps: 6 })
  }
  // Rio no fundo do cânion
  s.ridge(500, 26, '#6e3420', { rough: 0.5, steps: 6 })
  s.add(
    `<path d="M 352 520 C 330 545, 400 560, 370 585 S 330 610, 340 620" fill="none" stroke="#5a9ab2" stroke-width="16" stroke-linecap="round"/>` +
      `<path d="M 352 520 C 330 545, 400 560, 370 585 S 330 610, 340 620" fill="none" stroke="#a9d4e2" stroke-width="3" opacity="0.6"/>`,
  )
  return s.vignette(0.45).toString()
}

function terraces() {
  const s = new Scene(211)
  s.sky([
    [0, '#9cc0c9'],
    [0.6, '#eef2e6'],
  ])
  s.ridge(220, 60, '#a9c0b6', { rough: 0.55 })
  s.rect('#f4f6ee', 160, 120, `opacity="0.4" filter="${s.blur(16)}"`)
  // Terraços: faixas curvas alternando campo e lâmina d'água
  for (let i = 0; i < 12; i++) {
    const base = 250 + i * 32
    const color = i % 2 ? '#6aa25a' : '#5a9450'
    s.hills(
      base,
      [
        [18 + i, 520, 0.9],
        [5, 170, 1.7 + i * 0.1],
      ],
      color,
    )
    s.hills(
      base + 4,
      [
        [18 + i, 520, 0.9],
        [5, 170, 1.7 + i * 0.1],
      ],
      '#b9d8c8',
      'opacity="0.35"',
    )
  }
  return s.vignette(0.4).toString()
}

function snowVillage() {
  const s = new Scene(223)
  s.sky([
    [0, '#0f1d3a'],
    [0.7, '#34507a'],
  ])
  s.stars(80, 260)
  s.hills(
    360,
    [
      [20, 500, 0.4],
      [6, 150, 1],
    ],
    '#b8c8dc',
  )
  for (let i = 0; i < 10; i++) {
    s.pine(
      s.between(-10, W + 10),
      s.between(360, 390),
      s.between(60, 100),
      '#1d2f45',
    )
  }
  s.hills(
    470,
    [
      [14, 420, 2],
      [5, 120, 0.4],
    ],
    '#e3ebf4',
  )
  // Casinhas com telhado de neve e janelas acesas
  for (const [x, y, w] of [
    [90, 470, 110],
    [250, 490, 90],
    [470, 480, 120],
    [600, 500, 80],
  ]) {
    const h = w * 0.7
    s.add(
      `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#5a4a5c"/>` +
        `<polygon points="${x - 10},${y - h} ${x + w / 2},${y - h - w * 0.45} ${x + w + 10},${y - h}" fill="#3e3446"/>` +
        `<polygon points="${x - 12},${y - h + 2} ${x + w / 2},${y - h - w * 0.45 - 4} ${x + w + 12},${y - h + 2} ${x + w + 4},${y - h + 8} ${x + w / 2},${y - h - w * 0.45 + 6} ${x - 4},${y - h + 8}" fill="#f2f6fb"/>` +
        `<rect x="${x + w * 0.2}" y="${y - h * 0.6}" width="${w * 0.2}" height="${h * 0.28}" fill="#f2a95a"/>` +
        `<rect x="${x + w * 0.6}" y="${y - h * 0.6}" width="${w * 0.2}" height="${h * 0.28}" fill="#f2a95a" opacity="0.8"/>`,
    )
  }
  s.rect('#eef3f9', 500, 100)
  const flakes: string[] = []
  for (let i = 0; i < 160; i++) {
    flakes.push(
      `<circle cx="${f(s.between(0, W))}" cy="${f(s.between(0, H))}" r="${f(s.between(0.8, 2.4))}" opacity="${f(s.between(0.4, 0.9))}"/>`,
    )
  }
  s.add(`<g fill="#ffffff">${flakes.join('')}</g>`)
  return s.vignette(0.45).toString()
}

function autumn() {
  const s = new Scene(229)
  s.sky([
    [0, '#c98a5a'],
    [0.6, '#f2d4a8'],
  ])
  s.glow(200, 160, 180, '#ffe8c4', 0.5)
  s.ridge(330, 30, '#b88a6a', { rough: 0.5 })
  s.hills(
    420,
    [
      [14, 500, 1],
      [5, 160, 2],
    ],
    '#8a5a3a',
  )
  const crowns = ['#c0502a', '#d97a2a', '#a8402a', '#c9862f', '#8f3a24']
  for (let i = 0; i < 16; i++) {
    const x = i < 8 ? s.between(-20, 210) : s.between(490, 720)
    s.roundTree(
      x,
      s.between(440, 600),
      s.between(30, 52),
      crowns[i % crowns.length],
      '#4a3224',
    )
  }
  // Trilha e folhas no chão
  s.add(
    `<path d="M 280 600 C 320 520, 380 480, 350 430 L 362 430 C 400 480, 400 540, 440 600 Z" fill="#d8b08a" opacity="0.85"/>`,
  )
  const leaves: string[] = []
  for (let i = 0; i < 120; i++) {
    leaves.push(
      `<ellipse cx="${f(s.between(0, W))}" cy="${f(s.between(440, 600))}" rx="3.5" ry="2" fill="${crowns[i % crowns.length]}" transform="rotate(${f(s.between(0, 180))})"/>`,
    )
  }
  s.add(leaves.join(''))
  return s.vignette(0.45).toString()
}

function moonSea() {
  const s = new Scene(233)
  s.sky([
    [0, '#050a1e'],
    [0.6, '#16244a'],
  ])
  s.stars(160, 320)
  s.glow(350, 170, 220, '#dfe6ff', 0.4)
  s.add(
    `<circle cx="350" cy="170" r="74" fill="#eef0f7"/>` +
      `<circle cx="326" cy="150" r="14" fill="#d5d9e6"/><circle cx="378" cy="196" r="10" fill="#d5d9e6"/><circle cx="372" cy="140" r="7" fill="#dadeea"/>`,
  )
  s.cloud(180, 230, 0.9, '#2a3a66', 0.8).cloud(540, 210, 0.8, '#2a3a66', 0.8)
  s.rect(
    s.linear([
      [0, '#1d2d55'],
      [1, '#070d22'],
    ]),
    340,
    H - 340,
  )
  const lines: string[] = []
  for (let i = 0; i < 26; i++) {
    const y = 346 + i * 10
    const w = 24 + i * 3 + s.between(-8, 8)
    lines.push(
      `<rect x="${f(350 - w / 2 + s.between(-10, 10))}" y="${y}" width="${f(w)}" height="2.5" rx="1.2" opacity="${f(0.7 - i * 0.022)}"/>`,
    )
  }
  s.add(`<g fill="#e6ebff" filter="${s.blur(1.2)}">${lines.join('')}</g>`)
  s.shimmer(350, H, '#5a6aa0', 50)
  return s.vignette(0.45).toString()
}

export const scenes = {
  meadow,
  river,
  desert,
  temple,
  lake,
  jungle,
  beach,
  pineForest,
  castle,
  ocean,
  summit,
  starryStairs,
  volcano,
  cave,
  island,
  aurora,
  city,
  lavender,
  space,
  underwater,
  canyon,
  terraces,
  snowVillage,
  autumn,
  moonSea,
} satisfies Record<string, () => string>

export type SceneName = keyof typeof scenes
