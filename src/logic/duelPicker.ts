import { gewogenKeuze, type Rnd } from './random'

export function duoKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

/**
 * Kiest 2 duellisten met een gewogen random keuze:
 * - wie minder gespeeld heeft, krijgt meer kans
 * - duo's die al vaak speelden, krijgen minder kans
 * - het vorige duo is nooit mogelijk (als er een alternatief is)
 */
export function kiesDuo(
  spelerIds: readonly string[],
  gespeeld: Record<string, number>,
  duoTeller: Record<string, number>,
  vorigDuo: string | null,
  rnd: Rnd = Math.random,
): [string, string] {
  const min = Math.min(...spelerIds.map((id) => gespeeld[id] ?? 0))
  const w = (id: string) => 1 / (1 + (gespeeld[id] ?? 0) - min) ** 2

  let duos: [string, string][] = []
  for (let i = 0; i < spelerIds.length; i++) {
    for (let j = i + 1; j < spelerIds.length; j++) {
      duos.push([spelerIds[i], spelerIds[j]])
    }
  }
  const zonderVorig = duos.filter(([a, b]) => duoKey(a, b) !== vorigDuo)
  if (zonderVorig.length > 0) duos = zonderVorig

  const gewichten = duos.map(([a, b]) => (w(a) * w(b)) / (1 + (duoTeller[duoKey(a, b)] ?? 0)) ** 2)
  const duo = gewogenKeuze(duos, gewichten, rnd)
  // willekeurige volgorde links/rechts
  return rnd() < 0.5 ? duo : [duo[1], duo[0]]
}
