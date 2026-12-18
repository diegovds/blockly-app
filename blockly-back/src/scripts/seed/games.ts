import type { MapName } from './maps.js'
import type { SceneName } from './scenes.js'

/** Autores dos jogos do seed. A senha vem de SEED_USER_PASSWORD. */
export const seedUsers = {
  lucas: {
    name: 'Lucas Martins',
    email: 'lucas@email.com',
    joinedDaysAgo: 260,
  },
  ana: { name: 'Ana Souza', email: 'ana@email.com', joinedDaysAgo: 245 },
  marcos: {
    name: 'Marcos Lima',
    email: 'marcos@email.com',
    joinedDaysAgo: 228,
  },
  beatriz: {
    name: 'Beatriz Rocha',
    email: 'beatriz@email.com',
    joinedDaysAgo: 210,
  },
  rafael: {
    name: 'Rafael Costa',
    email: 'rafael@email.com',
    joinedDaysAgo: 200,
  },
} as const

export type SeedUserKey = keyof typeof seedUsers

export type SeedGame = {
  name: string
  /** Cena da imagem de fundo (scenes.ts) */
  scene: SceneName
  author: SeedUserKey
  /** Dias antes da execução do seed em que o jogo foi criado */
  createdDaysAgo: number
  /** Jogadas concluídas */
  executions: number
  levels: MapName[]
}

// O nome conversa com a imagem e com os níveis: "Escadaria do templo" tem
// os mapas em escada, "Caracol na praia" abre com a espiral. Os mais antigos
// e mais fáceis têm mais jogadas; os recentes e difíceis, poucas.
// Passos de cada mapa: reta 7, retaLonga 13, curvas 8, escada 14,
// escadaLonga e escadaSubindo 22, voltaEmU 15, zigueZague 26, serpentina 81,
// serpentinaVertical 71, espiral 52, bifurcacao 14, becosSemSaida 30,
// labirinto 44, escadaSemFim 141, labirintoCompleto 100,
// labirintoComCiclos 89.
export const seedGames: SeedGame[] = [
  // Iniciante
  {
    name: 'Trilha do campo',
    scene: 'meadow',
    author: 'lucas',
    createdDaysAgo: 238,
    executions: 412,
    levels: ['reta'],
  },
  {
    name: 'Ponte sobre o rio',
    scene: 'river',
    author: 'ana',
    createdDaysAgo: 231,
    executions: 305,
    levels: ['curvaDireita', 'retaLonga'],
  },
  {
    name: 'Curvas nas dunas',
    scene: 'desert',
    author: 'marcos',
    createdDaysAgo: 219,
    executions: 188,
    levels: ['escada', 'curvaEsquerda', 'curvaDireita'],
  },
  {
    name: 'Vila na neve',
    scene: 'snowVillage',
    author: 'marcos',
    createdDaysAgo: 19,
    executions: 6,
    levels: ['reta', 'curvaDireita', 'voltaEmU', 'zigueZague'],
  },

  // Intermediário
  {
    name: 'Escadaria do templo',
    scene: 'temple',
    author: 'beatriz',
    createdDaysAgo: 204,
    executions: 241,
    levels: ['escada', 'escadaLonga', 'escadaSubindo'],
  },
  {
    name: 'Volta no lago',
    scene: 'lake',
    author: 'rafael',
    createdDaysAgo: 197,
    executions: 133,
    levels: ['zigueZague', 'curvaEsquerda', 'escadaLonga', 'voltaEmU'],
  },
  {
    name: 'Serpente na selva',
    scene: 'jungle',
    author: 'lucas',
    createdDaysAgo: 183,
    executions: 97,
    levels: ['serpentina', 'zigueZague', 'serpentinaVertical'],
  },
  {
    name: 'Aurora no gelo',
    scene: 'aurora',
    author: 'lucas',
    createdDaysAgo: 79,
    executions: 45,
    levels: ['retaLonga', 'voltaEmU', 'praca'],
  },
  {
    name: 'Campos de lavanda',
    scene: 'lavender',
    author: 'marcos',
    createdDaysAgo: 63,
    executions: 58,
    levels: ['zigueZague', 'escada', 'serpentina'],
  },
  {
    name: 'Terraços de arroz',
    scene: 'terraces',
    author: 'ana',
    createdDaysAgo: 28,
    executions: 11,
    levels: ['escadaLonga', 'escadaSubindo', 'escadaSemFim'],
  },

  // Avançado
  {
    name: 'Caracol na praia',
    scene: 'beach',
    author: 'ana',
    createdDaysAgo: 176,
    executions: 154,
    levels: ['espiral', 'voltaEmU'],
  },
  {
    name: 'Bifurcações no bosque',
    scene: 'pineForest',
    author: 'marcos',
    createdDaysAgo: 160,
    executions: 76,
    levels: ['labirinto', 'bifurcacao', 'becosSemSaida'],
  },
  {
    name: 'Salas do castelo',
    scene: 'castle',
    author: 'beatriz',
    createdDaysAgo: 151,
    executions: 64,
    levels: ['circuito', 'salaAberta', 'praca', 'ilha'],
  },
  {
    name: 'Ilha do tesouro',
    scene: 'island',
    author: 'rafael',
    createdDaysAgo: 88,
    executions: 71,
    levels: ['ilha', 'bifurcacao', 'becosSemSaida'],
  },
  {
    name: 'Praças da cidade',
    scene: 'city',
    author: 'ana',
    createdDaysAgo: 71,
    executions: 33,
    levels: ['praca', 'salaAberta', 'labirinto'],
  },
  {
    name: 'Fundo do mar',
    scene: 'underwater',
    author: 'rafael',
    createdDaysAgo: 46,
    executions: 27,
    levels: ['becosSemSaida', 'espiral', 'ilha'],
  },
  {
    name: 'Bosque de outono',
    scene: 'autumn',
    author: 'beatriz',
    createdDaysAgo: 9,
    executions: 1,
    levels: ['bifurcacao', 'becosSemSaida', 'labirinto'],
  },

  // Desafio
  {
    name: 'Travessia do oceano',
    scene: 'ocean',
    author: 'rafael',
    createdDaysAgo: 139,
    executions: 38,
    levels: [
      'espiral',
      'retaLonga',
      'serpentina',
      'praca',
      'becosSemSaida',
      'escadaLonga',
    ],
  },
  {
    name: 'Rumo ao cume',
    scene: 'summit',
    author: 'lucas',
    createdDaysAgo: 128,
    executions: 52,
    levels: [
      'reta',
      'curvaEsquerda',
      'escada',
      'voltaEmU',
      'zigueZague',
      'becosSemSaida',
      'espiral',
      'labirinto',
    ],
  },
  {
    name: 'Cânion vermelho',
    scene: 'canyon',
    author: 'lucas',
    createdDaysAgo: 37,
    executions: 14,
    levels: ['curvaEsquerda', 'escadaSubindo', 'labirintoCompleto'],
  },
  {
    name: 'Estação orbital',
    scene: 'space',
    author: 'beatriz',
    createdDaysAgo: 54,
    executions: 9,
    levels: ['circuito', 'labirintoComCiclos'],
  },

  // Extremo
  {
    name: 'Escada para as estrelas',
    scene: 'starryStairs',
    author: 'ana',
    createdDaysAgo: 117,
    executions: 19,
    levels: ['escadaSemFim', 'labirintoCompleto', 'serpentina'],
  },
  {
    name: 'Coração do vulcão',
    scene: 'volcano',
    author: 'marcos',
    createdDaysAgo: 104,
    executions: 23,
    levels: ['labirintoComCiclos', 'circuito', 'labirintoCompleto'],
  },
  {
    name: 'Pesadelo na caverna',
    scene: 'cave',
    author: 'beatriz',
    createdDaysAgo: 96,
    executions: 4,
    levels: [
      'labirintoCompleto',
      'labirintoComCiclos',
      'escadaSemFim',
      'serpentinaVertical',
      'serpentina',
      'espiral',
    ],
  },
  {
    name: 'Lua cheia',
    scene: 'moonSea',
    author: 'lucas',
    createdDaysAgo: 2,
    executions: 0,
    levels: ['espiral', 'circuito', 'serpentinaVertical', 'labirintoComCiclos'],
  },
]
