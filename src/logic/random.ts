export type Rnd = () => number

export function shuffle<T>(arr: readonly T[], rnd: Rnd = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function gewogenKeuze<T>(items: readonly T[], gewichten: readonly number[], rnd: Rnd = Math.random): T {
  const totaal = gewichten.reduce((s, g) => s + g, 0)
  let r = rnd() * totaal
  for (let i = 0; i < items.length; i++) {
    r -= gewichten[i]
    if (r < 0) return items[i]
  }
  return items[items.length - 1]
}

export function steekproef(n: number, aantal: number, rnd: Rnd = Math.random): number[] {
  return shuffle(
    Array.from({ length: n }, (_, i) => i),
    rnd,
  ).slice(0, aantal)
}
