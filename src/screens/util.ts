import type { GameState } from '../types'

export function naamVan(s: GameState, id: string): string {
  return s.spelers.find((p) => p.id === id)?.naam ?? '?'
}
