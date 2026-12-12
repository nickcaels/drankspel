import opdrachtenJson from '../data/opdrachten.json'
import trivia from '../data/content/trivia.json'
import hitster from '../data/content/hitster.json'
import bekendePersonen from '../data/content/bekendePersonen.json'
import type { BekendPersoonItem, ContentBron, HitsterItem, Instellingen, Opdracht, TriviaItem } from '../types'
import { createPersistentStore } from './persist'

export const OPDRACHTEN = opdrachtenJson as Opdracht[]

const PER_ID = new Map(OPDRACHTEN.map((o) => [o.id, o]))

export function opdracht(id: string): Opdracht | undefined {
  return PER_ID.get(id)
}

export const CONTENT = {
  trivia: trivia as TriviaItem[],
  hitster: hitster as HitsterItem[],
  bekendePersonen: bekendePersonen as BekendPersoonItem[],
  // Wie ben ik? gebruikt dezelfde lijst, maar enkel de naam
  wieBenIk: bekendePersonen as BekendPersoonItem[],
} satisfies Record<ContentBron, unknown[]>

export const instellingen = createPersistentStore<Instellingen>('drankspel:instellingen', () => ({
  actief: {},
  prebusModus: null,
}))

export function isActief(o: Opdracht, inst: Instellingen = instellingen.get()): boolean {
  return inst.actief[o.id] ?? o.actief
}

export function actieveIds(): string[] {
  const inst = instellingen.get()
  return OPDRACHTEN.filter((o) => isActief(o, inst)).map((o) => o.id)
}

export function zetActief(id: string, aan: boolean) {
  const inst = instellingen.get()
  instellingen.set({ ...inst, actief: { ...inst.actief, [id]: aan } })
}

export function allesAan() {
  instellingen.set({ ...instellingen.get(), actief: Object.fromEntries(OPDRACHTEN.map((o) => [o.id, true])) })
}
