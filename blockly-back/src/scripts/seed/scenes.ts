// Cenas de fundo dos jogos do seed, desenhadas em SVG no tamanho do
// labirinto (700 x 600, 14 x 12 casas de 50 px). Os sorteios usam uma
// semente fixa por cena, então cada execução gera a mesma imagem.
//
// Estilo de pôster de viagem antigo: céu em faixas, poucas cores chapadas
// por cena, um lado de sombra nas formas, laranja como cor de destaque e
// textura de impressão por cima. O caminho amarelo do jogo é desenhado no
// meio da imagem, então as cenas evitam áreas grandes de amarelo vivo.

const W = 700
const H = 600

// Cores comuns a todas as cenas
const CREAM = '#f4ead2'
const ORANGE = '#e7774f'
const ORANGE_SHADE = '#b85a3d'

type Point = [x: number, y: number]
type Wave = [amp: number, length: number, phase: number]
type Point3 = [number, number, number]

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
const pts = (points: Point[]) =>
  points.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')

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

  add(markup: string) {
    this.body.push(markup)
    return this
  }

  rect(fill: string, y = 0, h = H) {
    return this.add(
      `<rect x="0" y="${f(y)}" width="${W}" height="${f(h)}" fill="${fill}"/>`,
    )
  }

  poly(points: Point[], fill: string) {
    return this.add(`<polygon points="${pts(points)}" fill="${fill}"/>`)
  }

  /** Faixas horizontais chapadas entre top e bottom; a última segue até o fim */
  bands(colors: string[], top = 0, bottom = H) {
    const h = (bottom - top) / colors.length
    colors.forEach((c, i) =>
      this.rect(
        c,
        top + i * h,
        i === colors.length - 1 ? H - top - i * h : h + 1,
      ),
    )
    return this
  }

  /** Sol ou lua: disco com um halo de outra cor ao redor */
  sun(cx: number, cy: number, r: number, core: string, halo?: string) {
    if (halo)
      this.add(
        `<circle cx="${cx}" cy="${cy}" r="${f(r * 1.4)}" fill="${halo}"/>`,
      )
    return this.add(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${core}"/>`)
  }

  /** Silhueta de serra por deslocamento do ponto médio, com poucos vértices */
  ridge(
    base: number,
    amp: number,
    fill: string,
    { rough = 0.5, steps = 5 } = {},
  ) {
    const n = 2 ** steps
    const ys = new Array<number>(n + 1).fill(base)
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
    const line = ys.map((y, i): Point => [-20 + i * step, y])
    return this.poly([[-20, H + 20], ...line, [W + 20, H + 20]], fill)
  }

  /** Colinas suaves: soma de senos */
  hills(base: number, waves: Wave[], fill: string) {
    const line: Point[] = []
    for (let x = -20; x <= W + 20; x += 10) {
      line.push([
        x,
        waves.reduce(
          (y, [a, l, p]) => y + a * Math.sin((x / l) * Math.PI * 2 + p),
          base,
        ),
      ])
    }
    return this.poly([[-20, H + 20], ...line, [W + 20, H + 20]], fill)
  }

  /** Montanha triangular com o lado direito na sombra e neve opcional no topo */
  mountain(
    x: number,
    base: number,
    w: number,
    h: number,
    light: string,
    shade: string,
    snow?: string,
  ) {
    const peak: Point = [x, base - h]
    this.poly([[x - w / 2, base], peak, [x + w / 2, base]], light)
    this.poly([peak, [x + w / 2, base], [x + w * 0.08, base]], shade)
    if (snow) {
      const k = 0.28
      const l: Point = [x - (w / 2) * k, base - h * (1 - k)]
      const rr: Point = [x + (w / 2) * k, base - h * (1 - k)]
      this.poly(
        [
          peak,
          rr,
          [x + w * 0.06, rr[1] - h * 0.04],
          [x - w * 0.04, l[1] + h * 0.05],
          l,
        ],
        snow,
      )
    }
    return this
  }

  /** Árvore em forma de gota, com metade direita mais escura */
  drop(x: number, y: number, r: number, fill: string, shade: string) {
    const top = y - r * 2.4
    return this.add(
      `<path d="M ${f(x)} ${f(top)} C ${f(x + r)} ${f(y - r * 1.2)}, ${f(x + r)} ${f(y)}, ${f(x)} ${f(y)} C ${f(x - r)} ${f(y)}, ${f(x - r)} ${f(y - r * 1.2)}, ${f(x)} ${f(top)} Z" fill="${fill}"/>` +
        `<path d="M ${f(x)} ${f(top)} C ${f(x + r)} ${f(y - r * 1.2)}, ${f(x + r)} ${f(y)}, ${f(x)} ${f(y)} Z" fill="${shade}"/>`,
    )
  }

  /** Pinheiro em triângulos empilhados, com metade direita mais escura */
  pine(x: number, base: number, h: number, fill: string, shade = fill) {
    const w = h * 0.42
    for (let i = 0; i < 3; i++) {
      const top = base - h + i * h * 0.28
      const bottom = top + h * 0.46
      const half = (w / 2) * (0.6 + i * 0.25)
      this.poly(
        [
          [x, top],
          [x + half, bottom],
          [x - half, bottom],
        ],
        fill,
      )
      this.poly(
        [
          [x, top],
          [x + half, bottom],
          [x, bottom],
        ],
        shade,
      )
    }
    return this
  }

  stars(count: number, maxY: number, color = CREAM, maxSize = 1.8) {
    const dots: string[] = []
    for (let i = 0; i < count; i++) {
      dots.push(
        `<circle cx="${f(this.between(0, W))}" cy="${f(this.between(0, maxY))}" r="${f(this.between(0.6, maxSize))}"/>`,
      )
    }
    return this.add(`<g fill="${color}">${dots.join('')}</g>`)
  }

  /** Nuvem chapada: base reta e três bolhas por cima */
  cloud(cx: number, cy: number, w: number, fill: string) {
    const h = w * 0.22
    return this.add(
      `<g fill="${fill}"><rect x="${f(cx - w / 2)}" y="${f(cy - h)}" width="${f(w)}" height="${f(h)}" rx="${f(h / 2)}"/>` +
        `<circle cx="${f(cx - w * 0.14)}" cy="${f(cy - h)}" r="${f(w * 0.17)}"/>` +
        `<circle cx="${f(cx + w * 0.12)}" cy="${f(cy - h * 1.1)}" r="${f(w * 0.22)}"/></g>`,
    )
  }

  /** Traços horizontais de brilho na água */
  dashes(
    top: number,
    bottom: number,
    color: string,
    count = 30,
    x0 = 0,
    x1 = W,
  ) {
    const lines: string[] = []
    for (let i = 0; i < count; i++) {
      const y = this.between(top, bottom)
      const w = this.between(14, 46) * (0.5 + (y - top) / (bottom - top))
      lines.push(
        `<rect x="${f(this.between(x0, x1 - w))}" y="${f(y)}" width="${f(w)}" height="3" rx="1.5"/>`,
      )
    }
    return this.add(`<g fill="${color}">${lines.join('')}</g>`)
  }

  /** Textura de impressão: retícula fina de pontos e papel irregular */
  private print() {
    const dot = this.id('p')
    const noise = this.id('n')
    this.defs.push(
      `<pattern id="${dot}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="0.9" fill="#000"/></pattern>`,
      `<filter id="${noise}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 -1.2 0.75"/></filter>`,
    )
    this.add(
      `<rect width="${W}" height="${H}" fill="url(#${dot})" opacity="0.07"/>`,
    )
    this.add(
      `<rect width="${W}" height="${H}" filter="url(#${noise})" opacity="0.18"/>`,
    )
  }

  toString() {
    this.print()
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${this.defs.join('')}</defs>${this.body.join('')}</svg>`
  }
}

// ── Cenas ────────────────────────────────────────────────────────────────────

function meadow() {
  const s = new Scene(11)
  s.bands(['#e9dcc0', '#dfcfae', '#d3c09c', '#c7b28c'], 0, 330)
  s.sun(180, 190, 38, ORANGE, CREAM)
  s.hills(
    300,
    [
      [10, 500, 1],
      [6, 170, 2],
    ],
    '#9fae8a',
  )
  s.hills(
    360,
    [
      [18, 600, 2.4],
      [6, 200, 0.5],
    ],
    '#6f8d63',
  )
  s.hills(
    430,
    [
      [22, 560, 4],
      [8, 210, 1.5],
    ],
    '#4f6d4a',
  )
  s.hills(
    530,
    [
      [14, 420, 1],
      [5, 130, 2],
    ],
    '#2f4a35',
  )
  // Trilha de terra que estreita até a colina do meio
  s.add(
    `<path d="M 476 404 L 492 404 C 520 470, 610 520, 640 600 L 540 600 C 530 530, 480 460, 476 404 Z" fill="#e2cfa6"/>`,
  )
  for (const [x, y, r] of [
    [90, 476, 26],
    [140, 490, 18],
    [640, 456, 22],
  ] as Point3[]) {
    s.drop(x, y, r, '#2f4a35', '#253c2b')
  }
  return s.toString()
}

function river() {
  const s = new Scene(23)
  s.bands(['#c9d6d2', '#d6ddd0', '#e2e2cc', '#ece4c8'], 0, 300)
  s.sun(520, 230, 34, ORANGE, '#f1e6c6')
  s.ridge(250, 50, '#8fa6a4')
  s.ridge(300, 36, '#6d8a83')
  s.hills(
    360,
    [
      [10, 400, 1],
      [4, 140, 0.5],
    ],
    '#58776a',
  )
  // Rio que desce até a frente
  s.add(
    `<path d="M 340 360 C 310 400, 420 420, 380 460 S 220 520, 270 620 L 520 620 C 480 540, 560 480, 480 450 S 380 400, 370 360 Z" fill="#b9d0cc"/>`,
  )
  s.dashes(400, 600, '#e3ece6', 26, 280, 500)
  s.add(
    `<path d="M -20 620 L -20 430 C 120 440, 210 480, 255 620 Z" fill="#3f5e4a"/>` +
      `<path d="M 720 620 L 720 410 C 600 430, 540 500, 535 620 Z" fill="#3f5e4a"/>`,
  )
  // Ponte de pedra em arco, com o lado de baixo na sombra
  s.add(
    `<path d="M 200 455 L 560 455 L 560 482 L 520 482 Q 380 386 240 482 L 200 482 Z" fill="${ORANGE}"/>` +
      `<path d="M 240 482 Q 380 386 520 482 L 506 482 Q 380 404 254 482 Z" fill="${ORANGE_SHADE}"/>` +
      `<rect x="196" y="446" width="368" height="10" fill="${ORANGE_SHADE}"/>`,
  )
  for (const x of [60, 110, 640])
    s.drop(x, 470 + (x % 3) * 8, 20, '#2c4535', '#22382a')
  return s.toString()
}

function desert() {
  const s = new Scene(37)
  s.bands(['#5b3f5e', '#8a4f62', '#c06a62', '#e3916a', '#efb98a'], 0, 340)
  s.sun(470, 270, 56, '#f6d7a8', '#f2c38f')
  // Mesas ao longe
  s.poly(
    [
      [30, 340],
      [64, 296],
      [176, 296],
      [206, 340],
    ],
    '#7a4a5a',
  )
  s.poly(
    [
      [550, 340],
      [580, 290],
      [650, 290],
      [684, 340],
    ],
    '#7a4a5a',
  )
  s.poly(
    [
      [620, 290],
      [650, 290],
      [684, 340],
      [640, 340],
    ],
    '#633c4b',
  )
  s.hills(
    350,
    [
      [16, 500, 0.5],
      [6, 170, 2],
    ],
    '#d49a68',
  )
  s.hills(
    420,
    [
      [24, 620, 2.2],
      [8, 210, 0.7],
    ],
    '#bb7a50',
  )
  s.hills(
    510,
    [
      [28, 540, 4],
      [10, 200, 1.5],
    ],
    '#94573a',
  )
  for (const [x, base, h] of [
    [110, 470, 70],
    [600, 520, 90],
  ] as Point3[]) {
    s.add(
      `<g fill="#3f3330"><rect x="${x - 7}" y="${base - h}" width="14" height="${h}" rx="7"/>` +
        `<path d="M ${x - 7} ${base - h * 0.5} h -16 a 6 6 0 0 1 -6 -6 v -18 a 6 6 0 0 1 12 0 v 12 h 10 Z"/>` +
        `<path d="M ${x + 7} ${base - h * 0.65} h 14 a 6 6 0 0 0 6 -6 v -14 a 6 6 0 0 0 -12 0 v 8 h -8 Z"/></g>`,
    )
  }
  return s.toString()
}

function temple() {
  const s = new Scene(41)
  s.bands(['#232548', '#3b3158', '#5f3e62', '#8e4f62', '#c46a5e'], 0, 420)
  s.stars(60, 180)
  s.sun(560, 110, 30, CREAM)
  // Pirâmide em degraus, com o lado direito na sombra
  for (let i = 0; i < 9; i++) {
    const w = 460 - i * 44
    const y = 480 - i * 30
    s.add(
      `<rect x="${350 - w / 2}" y="${y}" width="${w}" height="30" fill="#8a6452"/>` +
        `<rect x="350" y="${y}" width="${w / 2}" height="30" fill="#6a4a3e"/>` +
        `<rect x="${350 - w / 2}" y="${y}" width="${w}" height="4" fill="#a87c64"/>`,
    )
  }
  s.add(
    `<rect x="326" y="186" width="48" height="54" fill="#6a4a3e"/><polygon points="318,186 350,160 382,186" fill="${ORANGE}"/><polygon points="350,160 382,186 350,186" fill="${ORANGE_SHADE}"/>`,
  )
  s.hills(
    560,
    [
      [10, 400, 1],
      [4, 120, 2],
    ],
    '#2a3a2e',
  )
  // Selva nas laterais
  for (const [x, y, r] of [
    [30, 560, 40],
    [96, 590, 30],
    [660, 560, 42],
    [600, 600, 30],
  ] as Point3[]) {
    s.drop(x, y, r, '#2e4a36', '#22382a')
  }
  return s.toString()
}

function lake() {
  const s = new Scene(43)
  s.bands(['#bfd3d6', '#cddbd6', '#dbe2d4', '#e7e7d2'], 0, 330)
  s.sun(170, 120, 30, ORANGE, CREAM)
  s.cloud(620, 70, 100, '#f1eee0')
  s.mountain(240, 330, 380, 210, '#8aa0a8', '#6c8590', CREAM)
  s.mountain(500, 330, 420, 250, '#7a929c', '#5d7682', CREAM)
  // Água com o reflexo das montanhas, mais claro e invertido
  s.rect('#a9c3c6', 330, 270)
  s.poly(
    [
      [50, 330],
      [240, 470],
      [430, 330],
    ],
    '#98b4b8',
  )
  s.poly(
    [
      [290, 330],
      [500, 520],
      [710, 330],
    ],
    '#90adb2',
  )
  s.dashes(350, 520, '#d7e5e3', 30)
  s.hills(
    530,
    [
      [10, 380, 1],
      [4, 120, 0.4],
    ],
    '#3b5546',
  )
  // Pinheiros na margem
  for (const [x, h] of [
    [40, 120],
    [80, 90],
    [610, 110],
    [660, 140],
  ])
    s.pine(x, 560, h, '#2c4537', '#22382b')
  return s.toString()
}

function jungle() {
  const s = new Scene(53)
  s.bands(['#d9e3c6', '#cbd9b4', '#bccfa2'], 0, 300)
  s.sun(530, 150, 34, ORANGE, '#ecead0')
  s.hills(
    260,
    [
      [20, 300, 0.4],
      [10, 120, 1.2],
    ],
    '#97b07c',
  )
  s.hills(
    320,
    [
      [22, 260, 2],
      [8, 100, 0.2],
    ],
    '#6f9160',
  )
  // Rio em S
  s.hills(
    380,
    [
      [14, 220, 1],
      [8, 90, 2],
    ],
    '#4c7048',
  )
  s.add(
    `<path d="M 344 366 C 320 410, 450 440, 390 490 S 250 550, 300 620 L 460 620 C 420 560, 560 490, 470 450 S 370 400, 362 366 Z" fill="#cfd9b8"/>`,
  )
  s.dashes(440, 600, '#e6ecd6', 14, 330, 450)
  // Folhas grandes na frente
  const leaf = (
    x: number,
    y: number,
    a: number,
    len: number,
    fill: string,
    shade: string,
  ) =>
    s.add(
      `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M 0 0 C ${len * 0.3} ${-len * 0.22}, ${len * 0.75} ${-len * 0.2}, ${len} 0 C ${len * 0.75} ${len * 0.2}, ${len * 0.3} ${len * 0.22}, 0 0 Z" fill="${fill}"/><path d="M 0 0 C ${len * 0.3} ${len * 0.22}, ${len * 0.75} ${len * 0.2}, ${len} 0 Z" fill="${shade}"/></g>`,
    )
  for (const [x, y, a, l] of [
    [-20, 600, -40, 200],
    [-10, 520, -10, 160],
    [0, 420, 20, 130],
    [720, 600, -140, 210],
    [720, 500, -170, 160],
    [720, 400, 160, 130],
  ] as Array<[number, number, number, number]>) {
    leaf(x, y, a, l, '#2f5136', '#244229')
  }
  return s.toString()
}

function beach() {
  const s = new Scene(59)
  s.bands(['#cfe0dc', '#dbe6d8', '#e7ebd4', '#f1edd0'], 0, 280)
  s.sun(480, 170, 40, ORANGE, CREAM)
  s.cloud(170, 120, 130, '#f6f2e2')
  s.bands(['#5f9aa0', '#76aaab', '#8fbab6'], 280, 400)
  s.dashes(290, 395, '#cfe3de', 24)
  // Espuma e areia
  s.hills(
    410,
    [
      [8, 300, 0.4],
      [4, 110, 1],
    ],
    '#eef0e2',
  )
  s.hills(
    424,
    [
      [8, 300, 0.4],
      [4, 110, 1],
    ],
    '#e6d4a8',
  )
  s.hills(
    520,
    [
      [10, 500, 2],
      [4, 160, 0.4],
    ],
    '#d9c294',
  )
  // Concha
  s.add(
    `<path d="M 520 540 a 22 22 0 0 1 44 0 Z" fill="${ORANGE}"/><path d="M 542 518 L 532 540 M 542 518 L 542 540 M 542 518 L 552 540" stroke="${ORANGE_SHADE}" stroke-width="3"/>`,
  )
  // Coqueiro
  s.add(
    `<path d="M 120 560 C 130 480, 150 400, 190 330 L 202 336 C 166 404, 146 482, 140 560 Z" fill="#7a5a44"/>`,
  )
  for (const a of [-160, -120, -60, -20, 20]) {
    s.add(
      `<g transform="translate(196 332) rotate(${a})"><path d="M 0 0 C 30 -22, 70 -18, 100 10 C 70 0, 30 4, 0 0 Z" fill="#3e6a48"/><path d="M 0 0 C 30 4, 70 0, 100 10 C 66 14, 30 10, 0 0 Z" fill="#2f5638"/></g>`,
    )
  }
  return s.toString()
}

function pineForest() {
  const s = new Scene(61)
  s.bands(['#d7dccb', '#cfd6c0', '#c5cdb3', '#bac4a6'], 0, 360)
  s.sun(350, 170, 44, ORANGE, CREAM)
  s.ridge(280, 40, '#a5b29a')
  // Fileiras de pinheiros que escurecem para a frente
  const rows: Array<
    [base: number, h: number, light: string, shade: string, gap: number]
  > = [
    [340, 70, '#869a80', '#748a6f', 34],
    [420, 110, '#5c7a5c', '#4c6a4e', 52],
    [520, 160, '#3b5843', '#2f4a37', 78],
    [640, 230, '#24392c', '#1b2e23', 120],
  ]
  for (const [base, h, light, shade, gap] of rows) {
    s.hills(base - 6, [[6, 300, s.between(0, 6)]], light)
    for (
      let x = -10 + s.between(0, gap);
      x < W + 20;
      x += gap * s.between(0.8, 1.2)
    ) {
      // Deixa uma clareira no meio para o caminho do jogo respirar
      if (h > 120 && x > 230 && x < 470) continue
      s.pine(x, base + s.between(-6, 6), h * s.between(0.85, 1.1), light, shade)
    }
  }
  return s.toString()
}

function castle() {
  const s = new Scene(97)
  s.bands(['#1e2a44', '#26355a', '#2f4170', '#3a4f84'], 0, 420)
  s.stars(60, 300, CREAM, 1.5)
  s.sun(170, 140, 44, '#efe3c4')
  s.hills(
    420,
    [
      [30, 800, 1.6],
      [8, 200, 0.4],
    ],
    '#1a2238',
  )
  s.add(
    `<path d="M 330 600 C 400 470, 470 430, 560 424 S 690 450, 720 470 L 720 600 Z" fill="#121a2c"/>`,
  )
  // Castelo: muralha e três torres com telhado cônico laranja
  const c = '#0c1220'
  s.add(`<rect x="468" y="356" width="196" height="96" fill="${c}"/>`)
  for (let i = 0; i < 8; i++)
    s.add(
      `<rect x="${470 + i * 25}" y="344" width="13" height="14" fill="${c}"/>`,
    )
  for (const [x, w, top, roof] of [
    [446, 40, 300, 40],
    [532, 46, 256, 56],
    [636, 36, 318, 34],
  ]) {
    s.add(
      `<rect x="${x}" y="${top}" width="${w}" height="${452 - top}" fill="${c}"/>`,
    )
    s.poly(
      [
        [x - 4, top],
        [x + w / 2, top - roof],
        [x + w + 4, top],
      ],
      ORANGE,
    )
    s.poly(
      [
        [x + w / 2, top - roof],
        [x + w + 4, top],
        [x + w / 2, top],
      ],
      ORANGE_SHADE,
    )
  }
  s.add(
    `<rect x="551" y="292" width="8" height="12" fill="#efe3c4"/><rect x="462" y="330" width="7" height="10" fill="#efe3c4"/>`,
  )
  s.hills(
    560,
    [
      [14, 520, 0.4],
      [5, 150, 1],
    ],
    '#0a0f1a',
  )
  return s.toString()
}

function ocean() {
  const s = new Scene(101)
  s.bands(['#3c3f66', '#6a4d6e', '#a65f6c', '#d9806a', '#efa877'], 0, 330)
  s.add(`<path d="M 290 330 a 60 60 0 0 1 120 0 Z" fill="#f6d7a8"/>`)
  s.bands(['#3d5f7a', '#35536c', '#2c465d', '#233a4e'], 330, 600)
  // Reflexo do sol em traços que alargam para a frente
  for (let i = 0; i < 12; i++) {
    const y = 344 + i * 20
    const w = 60 + i * 8 - s.between(0, 30)
    s.add(
      `<rect x="${f(350 - w / 2 + s.between(-10, 10))}" y="${y}" width="${f(w)}" height="5" rx="2.5" fill="#efa877"/>`,
    )
  }
  s.dashes(350, 590, '#5b7f97', 30)
  // Veleiro
  s.add(
    `<path d="M 130 360 L 210 360 L 196 378 L 144 378 Z" fill="#1d2b3a"/>` +
      `<polygon points="168,356 168,270 120,356" fill="${CREAM}"/>` +
      `<polygon points="174,356 174,280 206,356" fill="${ORANGE}"/>`,
  )
  return s.toString()
}

function summit() {
  const s = new Scene(103)
  s.bands(['#9cb5c6', '#b3c6cf', '#c9d6d6', '#dde3da'], 0, 360)
  s.sun(560, 110, 30, ORANGE, CREAM)
  s.mountain(120, 420, 360, 200, '#8a9fb0', '#6e8597', CREAM)
  s.mountain(600, 430, 380, 230, '#8a9fb0', '#6e8597', CREAM)
  // Pico mais alto com bandeira no cume
  s.mountain(350, 470, 520, 390, '#6f879a', '#53697c', CREAM)
  s.add(
    `<rect x="348" y="44" width="4" height="40" fill="#2b3744"/><polygon points="352,46 384,56 352,66" fill="${ORANGE}"/>`,
  )
  s.hills(
    500,
    [
      [14, 420, 0.3],
      [6, 140, 1],
    ],
    '#43586a',
  )
  s.hills(
    560,
    [
      [10, 360, 2],
      [4, 120, 0.6],
    ],
    '#2e3e4c',
  )
  return s.toString()
}

function starryStairs() {
  const s = new Scene(107)
  s.bands(['#14193a', '#1b2248', '#232c58', '#2c3768'], 0, 600)
  // Via Láctea: faixa diagonal mais clara, cheia de estrelas
  s.add(`<polygon points="0,420 0,300 700,40 700,160" fill="#36437a"/>`)
  s.add(`<polygon points="0,390 0,330 700,70 700,130" fill="#43528c"/>`)
  s.stars(220, 600, CREAM, 1.6)
  s.sun(560, 380, 26, '#efe3c4')
  // Rochas em degraus subindo para a direita
  for (let i = 0; i < 7; i++) {
    const x = -20 + i * 110
    const top = 560 - i * 46
    s.add(
      `<rect x="${x}" y="${top}" width="${110 + 20}" height="${H - top}" fill="#10142c"/><rect x="${x}" y="${top}" width="130" height="8" fill="#2a2f52"/>`,
    )
  }
  s.add(`<rect x="128" y="482" width="8" height="12" fill="${ORANGE}"/>`)
  return s.toString()
}

function volcano() {
  const s = new Scene(109)
  s.bands(['#2a1d2a', '#3f2430', '#5a2b33', '#7a3434', '#9c4636'], 0, 420)
  // Fumaça em nuvens chapadas
  s.cloud(380, 120, 160, '#4b3a40')
  s.cloud(470, 70, 120, '#5a4549')
  s.cloud(300, 170, 110, '#3e2f36')
  // Vulcão com o lado direito na sombra
  s.poly(
    [
      [60, 600],
      [300, 200],
      [400, 200],
      [660, 600],
    ],
    '#3a2a2c',
  )
  s.poly(
    [
      [350, 200],
      [400, 200],
      [660, 600],
      [420, 600],
    ],
    '#2a1e21',
  )
  s.add(`<ellipse cx="350" cy="200" rx="50" ry="8" fill="${ORANGE}"/>`)
  // Rios de lava
  s.add(
    `<path d="M 330 204 C 320 280, 270 340, 250 420 C 236 480, 210 540, 200 600 L 216 600 C 228 540, 254 480, 266 420 C 288 340, 334 284, 344 204 Z" fill="${ORANGE}"/>` +
      `<path d="M 370 204 C 380 260, 420 320, 430 380 C 438 430, 470 500, 480 600 L 466 600 C 454 500, 424 432, 416 382 C 406 322, 362 262, 360 204 Z" fill="${ORANGE_SHADE}"/>`,
  )
  s.hills(
    540,
    [
      [14, 420, 1],
      [6, 140, 2],
    ],
    '#1c1416',
  )
  return s.toString()
}

function cave() {
  const s = new Scene(113)
  s.rect('#1f1a1c')
  // Boca da caverna ao fundo, com a luz de fora
  s.add(
    `<path d="M 200 600 C 200 330, 260 200, 350 200 C 440 200, 500 330, 500 600 Z" fill="#5a4640"/>`,
  )
  s.add(
    `<path d="M 250 600 C 250 380, 290 270, 350 270 C 410 270, 450 380, 450 600 Z" fill="#8a6a58"/>`,
  )
  // Estalactites e estalagmites
  for (let x = -10; x < W; x += s.between(36, 60)) {
    const h = s.between(40, 140)
    s.poly(
      [
        [x, 0],
        [x + 30, 0],
        [x + 15, h],
      ],
      '#3a3032',
    )
    s.poly(
      [
        [x + 15, 0],
        [x + 30, 0],
        [x + 15, h],
      ],
      '#2e2628',
    )
  }
  for (let x = -10; x < W; x += s.between(60, 110)) {
    if (x > 230 && x < 450) continue
    const h = s.between(50, 130)
    s.poly(
      [
        [x, H],
        [x + 40, H],
        [x + 20, H - h],
      ],
      '#3a3032',
    )
    s.poly(
      [
        [x + 20, H],
        [x + 40, H],
        [x + 20, H - h],
      ],
      '#2e2628',
    )
  }
  // Cristais que brilham
  const crystal = (
    x: number,
    y: number,
    h: number,
    a: number,
    fill: string,
    shade: string,
  ) =>
    s.add(
      `<g transform="translate(${x} ${y}) rotate(${a})"><polygon points="-10,0 -10,${-h * 0.75} 0,${-h} 10,${-h * 0.75} 10,0" fill="${fill}"/><polygon points="0,0 0,${-h} 10,${-h * 0.75} 10,0" fill="${shade}"/></g>`,
    )
  for (const [x, y, h, a] of [
    [90, 560, 70, -14],
    [116, 566, 50, 12],
    [70, 570, 40, -30],
    [600, 556, 80, 10],
    [574, 566, 50, -18],
    [630, 570, 44, 28],
  ] as Array<[number, number, number, number]>) {
    crystal(x, y, h, a, '#7fb7b4', '#5d9592')
  }
  crystal(624, 570, 30, 40, ORANGE, ORANGE_SHADE)
  crystal(60, 572, 26, -50, ORANGE, ORANGE_SHADE)
  return s.toString()
}

function island() {
  const s = new Scene(149)
  s.bands(['#cfe2de', '#dbe8da', '#e7edd6'], 0, 200)
  s.sun(560, 100, 32, ORANGE, CREAM)
  s.cloud(170, 110, 120, '#f5f3e4')
  s.bands(['#5b9ea6', '#4e8f9a', '#43818e', '#38727f', '#2e6371'], 200, 600)
  s.dashes(210, 590, '#8fc1c2', 40)
  // Ilha com recife ao redor
  s.add(
    `<ellipse cx="350" cy="420" rx="250" ry="120" fill="#7fbcb6"/>` +
      `<ellipse cx="350" cy="420" rx="200" ry="92" fill="#e6d4a8"/>` +
      `<ellipse cx="330" cy="406" rx="122" ry="52" fill="#4f7d56"/>` +
      `<path d="M 330 354 A 122 52 0 0 1 452 406 L 330 406 Z" fill="#426b49"/>`,
  )
  for (const [x, y, r] of [
    [290, 408, 16],
    [370, 398, 18],
    [330, 426, 14],
  ] as Point3[]) {
    s.drop(x, y, r, '#2f5638', '#244229')
  }
  // X do tesouro
  s.add(
    `<g stroke="${ORANGE_SHADE}" stroke-width="6" stroke-linecap="round"><line x1="470" y1="430" x2="490" y2="450"/><line x1="490" y1="430" x2="470" y2="450"/></g>`,
  )
  return s.toString()
}

function aurora() {
  const s = new Scene(151)
  s.bands(['#0d1a26', '#11232f', '#152c38', '#1a3642'], 0, 420)
  s.stars(90, 380, CREAM, 1.4)
  // Cortinas: faixas verticais que sobem de uma linha ondulada
  const curtain = (
    base: number,
    amp: number,
    height: number,
    fill: string,
    phase: number,
  ) => {
    for (let x = 0; x < W; x += 14) {
      const y = base + amp * Math.sin(x / 90 + phase)
      const h = height * (0.6 + 0.4 * Math.sin(x / 50 + phase * 2))
      s.add(
        `<rect x="${x}" y="${f(y - h)}" width="10" height="${f(h)}" fill="${fill}"/>`,
      )
    }
  }
  curtain(260, 40, 130, '#2f6b5e', 0)
  curtain(240, 50, 90, '#4f9a7c', 1.4)
  curtain(250, 30, 40, '#8fcf9e', 2.4)
  s.hills(
    420,
    [
      [20, 600, 1],
      [8, 200, 2],
    ],
    '#c9d6d4',
  )
  s.hills(
    480,
    [
      [16, 500, 3],
      [6, 160, 0.4],
    ],
    '#a8bbbd',
  )
  for (const [x, h] of [
    [40, 130],
    [90, 100],
    [140, 80],
    [580, 90],
    [630, 120],
    [680, 150],
  ]) {
    s.pine(x, 560, h, '#14262a', '#0e1c20')
  }
  s.hills(
    560,
    [
      [8, 400, 1],
      [4, 120, 0.4],
    ],
    '#8ea3a8',
  )
  return s.toString()
}

function city() {
  const s = new Scene(157)
  s.bands(['#2b2c52', '#4a3a64', '#76486a', '#a85a6a', '#d0786a'], 0, 460)
  s.sun(160, 140, 34, CREAM)
  // Prédios em duas camadas, os da frente com janelas acesas
  function skyline(
    base: number,
    fill: string,
    minH: number,
    maxH: number,
    lit: boolean,
  ) {
    for (let x = -10; x < W; ) {
      const w = s.between(40, 90)
      const h = s.between(minH, maxH)
      s.add(
        `<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h + 200)}" fill="${fill}"/>`,
      )
      if (lit) {
        for (let wy = base - h + 16; wy < base - 10; wy += 22) {
          for (let wx = x + 10; wx < x + w - 14; wx += 18) {
            if (s.r() < 0.35)
              s.add(
                `<rect x="${f(wx)}" y="${f(wy)}" width="8" height="10" fill="${s.r() < 0.7 ? ORANGE : CREAM}"/>`,
              )
          }
        }
      }
      x += w + s.between(0, 8)
    }
  }
  skyline(440, '#3b3360', 120, 260, false)
  skyline(540, '#1c1a34', 100, 280, true)
  s.rect('#14122a', 540, 60)
  return s.toString()
}

function lavender() {
  const s = new Scene(163)
  s.bands(['#e8d6c4', '#e6c9b6', '#e2b9a4', '#dca592'], 0, 300)
  s.sun(470, 220, 40, ORANGE, '#f0dcc6')
  s.hills(
    300,
    [
      [8, 400, 1],
      [4, 140, 2],
    ],
    '#9a8aa0',
  )
  s.rect('#6e5f86', 310, 290)
  // Fileiras em perspectiva até o horizonte
  for (let i = -12; i <= 12; i++) {
    const xb = 350 + i * 70
    const xt = 350 + i * 12
    s.poly(
      [
        [xt - 4, 310],
        [xt + 4, 310],
        [xb + 22, 600],
        [xb - 22, 600],
      ],
      '#8a78a8',
    )
  }
  for (let i = -12; i <= 12; i++) {
    const xb = 350 + i * 70
    const xt = 350 + i * 12
    s.poly(
      [
        [xt, 310],
        [xt + 4, 310],
        [xb + 22, 600],
        [xb, 600],
      ],
      '#7a6898',
    )
  }
  s.drop(120, 330, 26, '#4f5a44', '#424c38')
  s.add(
    `<rect x="560" y="286" width="44" height="30" fill="${CREAM}"/><polygon points="554,286 582,268 610,286" fill="${ORANGE}"/><polygon points="582,268 610,286 582,286" fill="${ORANGE_SHADE}"/>`,
  )
  return s.toString()
}

function space() {
  const s = new Scene(167)
  s.bands(['#0f1024', '#14152e', '#1a1b38', '#202242'], 0, 600)
  s.stars(200, 600, CREAM, 1.6)
  // Planeta com anel laranja
  const ring = (sweep: number, color: string) =>
    s.add(
      `<path d="M 50 200 A 150 28 0 0 ${sweep} 350 200" fill="none" stroke="${color}" stroke-width="12" transform="rotate(-18 200 200)"/>`,
    )
  ring(1, ORANGE_SHADE)
  s.sun(200, 200, 80, '#7a8cb8')
  s.add(`<path d="M 200 120 A 80 80 0 0 1 200 280 Z" fill="#5f709c"/>`)
  ring(0, ORANGE)
  s.sun(560, 460, 24, '#c9a98a')
  s.add(`<path d="M 560 436 A 24 24 0 0 1 560 484 Z" fill="#a8876c"/>`)
  // Estação orbital ao longe
  s.add(
    `<g fill="#9aa3c0"><rect x="520" y="140" width="60" height="6"/><rect x="544" y="128" width="12" height="30"/><rect x="500" y="132" width="20" height="22"/><rect x="580" y="132" width="20" height="22"/></g>`,
  )
  return s.toString()
}

function underwater() {
  const s = new Scene(173)
  s.bands(
    ['#3f8a96', '#357c8b', '#2c6d7e', '#245e70', '#1d5062', '#174254'],
    0,
    600,
  )
  // Raios de luz em faixas chapadas mais claras
  for (const [x, w] of [
    [120, 40],
    [260, 60],
    [470, 50],
    [600, 30],
  ]) {
    s.poly(
      [
        [x, 0],
        [x + w, 0],
        [x + w * 3 - 60, 600],
        [x + w * 2 - 80, 600],
      ],
      '#ffffff22',
    )
  }
  s.hills(
    540,
    [
      [14, 300, 1],
      [6, 120, 2],
    ],
    '#c9b88c',
  )
  // Algas
  for (const [x, h] of [
    [50, 240],
    [90, 180],
    [610, 220],
    [660, 280],
    [570, 150],
  ]) {
    const d: string[] = [`M ${x} 600`]
    for (let y = 600; y > 600 - h; y -= 40)
      d.push(`q ${y % 80 ? 18 : -18} -20 0 -40`)
    s.add(
      `<path d="${d.join(' ')}" fill="none" stroke="#2f6a4a" stroke-width="14" stroke-linecap="round"/>`,
    )
  }
  // Bolhas e peixes
  for (let i = 0; i < 18; i++) {
    s.add(
      `<circle cx="${f(s.between(140, 560))}" cy="${f(s.between(40, 400))}" r="${f(s.between(3, 8))}" fill="none" stroke="#a9d2d2" stroke-width="2"/>`,
    )
  }
  for (const [x, y, sc] of [
    [180, 160, 1],
    [230, 190, 0.7],
    [520, 300, 1.2],
    [470, 330, 0.8],
  ] as Point3[]) {
    s.add(
      `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="0" rx="22" ry="11" fill="${ORANGE}"/><path d="M 0 -11 A 22 11 0 0 1 0 11 Z" fill="${ORANGE_SHADE}" transform="scale(-1 1)"/><polygon points="18,0 34,-10 34,10" fill="${ORANGE_SHADE}"/><circle cx="-12" cy="-2" r="2" fill="#174254"/></g>`,
    )
  }
  return s.toString()
}

function canyon() {
  const s = new Scene(179)
  s.bands(['#e6d6bf', '#ecd2b0', '#efc79c', '#eeb98a'], 0, 260)
  s.sun(350, 150, 36, ORANGE, CREAM)
  s.rect('#6a3a2a', 300, 300)
  // Paredes do cânion, cada camada mais escura e mais perto
  s.add(
    `<path d="M -20 260 L 200 260 L 220 300 L 280 300 L 290 600 L -20 600 Z" fill="#c9825a"/>`,
  )
  s.add(
    `<path d="M 720 260 L 480 260 L 470 300 L 420 300 L 410 600 L 720 600 Z" fill="#c9825a"/>`,
  )
  s.add(
    `<path d="M -20 320 L 140 320 L 160 380 L 230 384 L 250 600 L -20 600 Z" fill="#a9603e"/>`,
  )
  s.add(
    `<path d="M 720 310 L 560 310 L 540 370 L 470 380 L 450 600 L 720 600 Z" fill="#a9603e"/>`,
  )
  s.add(
    `<path d="M -20 420 L 90 420 L 110 480 L 200 490 L 200 600 L -20 600 Z" fill="#7f4430"/>`,
  )
  s.add(
    `<path d="M 720 420 L 600 410 L 580 470 L 500 486 L 500 600 L 720 600 Z" fill="#7f4430"/>`,
  )
  for (const y of [280, 344, 448])
    s.add(
      `<rect x="0" y="${y}" width="${W}" height="3" fill="#ffffff" opacity="0.12"/>`,
    )
  // Rio no fundo do cânion
  s.add(
    `<path d="M 330 300 C 320 400, 380 460, 340 600 L 420 600 C 450 470, 360 400, 360 300 Z" fill="#6fa0a0"/>`,
  )
  s.dashes(330, 590, '#a9cbc6', 10, 330, 420)
  return s.toString()
}

function terraces() {
  const s = new Scene(181)
  s.bands(['#d6dfcf', '#cbd6c2', '#bfcdb5'], 0, 220)
  s.sun(540, 110, 30, ORANGE, CREAM)
  s.ridge(200, 30, '#9fb39a')
  // Terraços: faixas curvas alternando campo e lâmina d'água
  for (let i = 0; i < 9; i++) {
    const y = 210 + i * 46
    const field = i % 2 === 0
    s.hills(
      y,
      [
        [18 + i * 2, 700, 0.6],
        [6, 200, i],
      ],
      field ? (i % 4 === 0 ? '#7fa06a' : '#6a9058') : '#a9c4bc',
    )
    s.hills(
      y + 6,
      [
        [18 + i * 2, 700, 0.6],
        [6, 200, i],
      ],
      field ? '#5d8050' : '#94b3ab',
    )
  }
  s.add(
    `<rect x="580" y="300" width="40" height="26" fill="${CREAM}"/><polygon points="572,300 600,280 628,300" fill="${ORANGE}"/><polygon points="600,280 628,300 600,300" fill="${ORANGE_SHADE}"/>`,
  )
  return s.toString()
}

function snowVillage() {
  const s = new Scene(191)
  s.bands(['#1f2a46', '#26345a', '#2e3f6a', '#384c7c'], 0, 380)
  s.stars(70, 300, CREAM, 1.4)
  s.sun(560, 100, 30, '#efe3c4')
  s.mountain(160, 380, 420, 200, '#5a6c94', '#475882', '#c9d2e0')
  s.mountain(520, 380, 480, 230, '#5a6c94', '#475882', '#c9d2e0')
  s.hills(
    390,
    [
      [14, 500, 1],
      [6, 160, 2],
    ],
    '#d8dfe8',
  )
  s.hills(
    470,
    [
      [18, 600, 3],
      [6, 200, 0.4],
    ],
    '#c4cede',
  )
  // Casinhas com telhado de neve e janelas acesas
  for (const [x, y, w] of [
    [70, 440, 70],
    [170, 460, 56],
    [520, 450, 66],
    [610, 430, 60],
  ] as Point3[]) {
    const h = w * 0.7
    s.add(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#6a4a40"/>` +
        `<rect x="${x + w / 2}" y="${y}" width="${w / 2}" height="${h}" fill="#563b33"/>` +
        `<polygon points="${x - 8},${y + 2} ${x + w / 2},${y - w * 0.45} ${x + w + 8},${y + 2}" fill="#eef1f5"/>` +
        `<rect x="${x + w * 0.2}" y="${y + h * 0.3}" width="12" height="14" fill="${ORANGE}"/>`,
    )
  }
  for (const [x, h] of [
    [30, 90],
    [260, 70],
    [460, 80],
    [680, 100],
  ])
    s.pine(x, 500, h, '#2c3e4e', '#22323f')
  s.hills(
    560,
    [
      [8, 400, 1],
      [4, 120, 0.4],
    ],
    '#b2bed0',
  )
  return s.toString()
}

function autumn() {
  const s = new Scene(197)
  s.bands(['#ecd9bc', '#e9ccaa', '#e4bd98', '#dcac86'], 0, 320)
  s.sun(530, 170, 38, ORANGE, CREAM)
  s.hills(
    310,
    [
      [10, 400, 1],
      [4, 140, 2],
    ],
    '#b59a6e',
  )
  s.hills(
    380,
    [
      [16, 500, 2.4],
      [6, 180, 0.6],
    ],
    '#8f7a4e',
  )
  s.hills(
    520,
    [
      [10, 420, 1],
      [4, 130, 2],
    ],
    '#6d5a3a',
  )
  // Trilha
  s.add(
    `<path d="M 340 380 L 360 380 C 380 450, 440 520, 450 600 L 300 600 C 320 520, 340 450, 340 380 Z" fill="#e2c9a0"/>`,
  )
  for (const [x, y, r, c] of [
    [80, 440, 34, 0],
    [170, 470, 26, 1],
    [250, 400, 20, 2],
    [470, 410, 22, 1],
    [560, 460, 30, 0],
    [650, 430, 36, 2],
  ] as Array<[number, number, number, number]>) {
    const [fill, shade] = [
      [ORANGE, ORANGE_SHADE],
      ['#c9563c', '#a3432f'],
      ['#d9a04e', '#b8823a'],
    ][c]
    s.add(
      `<rect x="${x - 3}" y="${y - 8}" width="6" height="${r * 0.6}" fill="#4a3a2c"/>`,
    )
    s.drop(x, y - 6, r, fill, shade)
  }
  // Folhas no chão
  for (let i = 0; i < 40; i++) {
    s.add(
      `<circle cx="${f(s.between(0, W))}" cy="${f(s.between(540, 600))}" r="${f(s.between(2, 4))}" fill="${[ORANGE, '#c9563c', '#d9a04e'][i % 3]}"/>`,
    )
  }
  return s.toString()
}

function moonSea() {
  const s = new Scene(199)
  s.bands(['#18203a', '#1e2848', '#253256', '#2d3d66'], 0, 340)
  s.stars(80, 300, CREAM, 1.5)
  s.sun(350, 180, 90, '#efe3c4', '#2f3f68')
  s.add(
    `<circle cx="318" cy="150" r="14" fill="#ded0ae"/><circle cx="380" cy="210" r="20" fill="#ded0ae"/><circle cx="390" cy="140" r="8" fill="#ded0ae"/>`,
  )
  s.bands(['#1c2a46', '#18243e', '#141f36', '#101a2e'], 340, 600)
  // Reflexo da lua: coluna de traços
  for (let i = 0; i < 12; i++) {
    const y = 352 + i * 20
    const w = 120 - i * 4 - s.between(0, 40)
    s.add(
      `<rect x="${f(350 - w / 2 + s.between(-12, 12))}" y="${y}" width="${f(w)}" height="5" rx="2.5" fill="#cfc4a6"/>`,
    )
  }
  s.dashes(350, 590, '#2a3a5c', 30)
  s.add(
    `<path d="M -20 600 L -20 380 C 60 380, 120 420, 160 600 Z" fill="#0a1020"/>`,
  )
  s.add(
    `<rect x="70" y="330" width="16" height="70" fill="#0a1020"/><rect x="66" y="320" width="24" height="12" fill="${ORANGE}"/>`,
  )
  return s.toString()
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
