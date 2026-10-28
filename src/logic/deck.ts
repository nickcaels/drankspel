import { shuffle, type Rnd } from './random'

/**
 * Trekt de volgende opdracht van de geschudde stapel (laatste element = bovenste kaart).
 * Uitgeschakelde opdrachten worden overgeslagen; is de stapel op, dan wordt opnieuw geschud
 * zonder dat de net getrokken kaart meteen terugkomt.
 */
export function trekKaart(
  stapel: readonly string[],
  actieveIds: readonly string[],
  vorige: string | null,
  rnd: Rnd = Math.random,
): { id: string; stapel: string[] } | null {
  if (actieveIds.length === 0) return null
  const actief = new Set(actieveIds)
  let rest = stapel.filter((id) => actief.has(id))
  if (rest.length === 0) {
    rest = shuffle(actieveIds, rnd)
    const top = rest.length - 1
    if (rest.length > 1 && rest[top] === vorige) {
      ;[rest[0], rest[top]] = [rest[top], rest[0]]
    }
  }
  const id = rest[rest.length - 1]
  return { id, stapel: rest.slice(0, -1) }
}
