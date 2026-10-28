import type { Kaart, Kleur, PrebusAntwoord } from '../types'
import { shuffle, type Rnd } from './random'

export const KLEUREN: Kleur[] = ['harten', 'ruiten', 'klaveren', 'schoppen']

export const SYMBOOL: Record<Kleur, string> = {
  harten: '♥',
  ruiten: '♦',
  klaveren: '♣',
  schoppen: '♠',
}

export const RONDE_VRAAG = [
  'Rood of zwart?',
  'Hoger of lager dan je vorige kaart?',
  'Tussen je 2 vorige kaarten of erbuiten?',
  'Welk symbool?',
] as const

export const AANTAL_BEURTEN = 8

export function isRood(k: Kaart): boolean {
  return k.kleur === 'harten' || k.kleur === 'ruiten'
}

export function waardeLabel(w: number): string {
  return { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[w] ?? String(w)
}

export function nieuwDeck(rnd: Rnd = Math.random): Kaart[] {
  const deck: Kaart[] = []
  for (const kleur of KLEUREN) for (let w = 2; w <= 14; w++) deck.push({ waarde: w, kleur })
  return shuffle(deck, rnd)
}

/** ronde 1..4; vorige = eerder getrokken kaarten van deze speler (oudste eerst) */
export function isJuist(ronde: number, antwoord: PrebusAntwoord, kaart: Kaart, vorige: readonly Kaart[]): boolean {
  switch (ronde) {
    case 1:
      return antwoord === (isRood(kaart) ? 'rood' : 'zwart')
    case 2: {
      const v = vorige[vorige.length - 1].waarde
      if (kaart.waarde === v) return false
      return antwoord === (kaart.waarde > v ? 'hoger' : 'lager')
    }
    case 3: {
      const a = vorige[vorige.length - 2].waarde
      const b = vorige[vorige.length - 1].waarde
      const lo = Math.min(a, b)
      const hi = Math.max(a, b)
      if (kaart.waarde === lo || kaart.waarde === hi) return false
      return antwoord === (kaart.waarde > lo && kaart.waarde < hi ? 'tussen' : 'buiten')
    }
    default:
      return antwoord === kaart.kleur
  }
}

export function beurtInfo(beurt: number, duo: readonly [string, string]) {
  return { spelerId: duo[beurt % 2], ronde: Math.floor(beurt / 2) + 1 }
}

export function antwoordenVoorRonde(ronde: number): { waarde: PrebusAntwoord; label: string }[] {
  switch (ronde) {
    case 1:
      return [
        { waarde: 'rood', label: 'Rood' },
        { waarde: 'zwart', label: 'Zwart' },
      ]
    case 2:
      return [
        { waarde: 'hoger', label: 'Hoger' },
        { waarde: 'lager', label: 'Lager' },
      ]
    case 3:
      return [
        { waarde: 'tussen', label: 'Tussen' },
        { waarde: 'buiten', label: 'Buiten' },
      ]
    default:
      return KLEUREN.map((k) => ({ waarde: k, label: `${SYMBOOL[k]} ${k[0].toUpperCase()}${k.slice(1)}` }))
  }
}
