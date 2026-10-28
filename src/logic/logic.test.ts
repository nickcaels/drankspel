import { describe, expect, it } from 'vitest'
import { trekKaart } from './deck'
import { duoKey, kiesDuo } from './duelPicker'
import { isJuist, nieuwDeck } from './prebus'
import type { Kaart } from '../types'

describe('kiesDuo', () => {
  const ids = ['a', 'b', 'c', 'd']

  it('kiest nooit twee keer na elkaar hetzelfde duo', () => {
    let vorig: string | null = null
    for (let i = 0; i < 2000; i++) {
      const [x, y] = kiesDuo(ids, {}, {}, vorig)
      expect(x).not.toBe(y)
      const key = duoKey(x, y)
      expect(key).not.toBe(vorig)
      vorig = key
    }
  })

  it('werkt ook met precies 3 spelers', () => {
    let vorig: string | null = null
    for (let i = 0; i < 300; i++) {
      const duo = kiesDuo(['a', 'b', 'c'], {}, {}, vorig)
      expect(duoKey(...duo)).not.toBe(vorig)
      vorig = duoKey(...duo)
    }
  })

  it('geeft wie minder speelde meer kans, maar blijft random', () => {
    const tel: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 }
    for (let i = 0; i < 10000; i++) for (const id of kiesDuo(ids, { a: 3, b: 3, c: 3, d: 0 }, {}, null)) tel[id]++
    expect(tel.d).toBeGreaterThan(tel.a * 2)
    expect(tel.a).toBeGreaterThan(0)
  })

  it('geeft gespeelde duo’s minder kans', () => {
    let ab = 0
    for (let i = 0; i < 10000; i++) if (duoKey(...kiesDuo(ids, {}, { 'a|b': 3 }, null)) === 'a|b') ab++
    // zonder voorgeschiedenis 1/6 (~1667); met 3x gespeeld veel minder
    expect(ab).toBeLessThan(500)
    expect(ab).toBeGreaterThan(0)
  })
})

describe('trekKaart', () => {
  const ids = ['1', '2', '3', '4', '5']

  it('herhaalt geen kaart tot de stapel op is', () => {
    let stapel: string[] = []
    let vorige: string | null = null
    for (let ronde = 0; ronde < 50; ronde++) {
      const gezien = new Set<string>()
      for (let i = 0; i < ids.length; i++) {
        const r: { id: string; stapel: string[] } = trekKaart(stapel, ids, vorige)!
        expect(gezien.has(r.id)).toBe(false)
        if (i === 0) expect(r.id).not.toBe(vorige)
        gezien.add(r.id)
        stapel = r.stapel
        vorige = r.id
      }
    }
  })

  it('slaat uitgezette kaarten over en geeft null als niets actief is', () => {
    const r = trekKaart(['1', '2', '3'], ['1'], null)!
    expect(r.id).toBe('1')
    expect(trekKaart(['1'], [], null)).toBeNull()
  })
})

describe('prebus', () => {
  const k = (waarde: number, kleur: Kaart['kleur'] = 'harten'): Kaart => ({ waarde, kleur })

  it('deck heeft 52 unieke kaarten', () => {
    const d = nieuwDeck()
    expect(new Set(d.map((c) => `${c.waarde}${c.kleur}`)).size).toBe(52)
  })

  it('ronde 1: rood of zwart', () => {
    expect(isJuist(1, 'rood', k(5, 'ruiten'), [])).toBe(true)
    expect(isJuist(1, 'rood', k(5, 'schoppen'), [])).toBe(false)
  })

  it('ronde 2: aas is hoogst en gelijk is fout', () => {
    expect(isJuist(2, 'hoger', k(14), [k(13)])).toBe(true)
    expect(isJuist(2, 'lager', k(13), [k(14)])).toBe(true)
    expect(isJuist(2, 'hoger', k(7), [k(7)])).toBe(false)
    expect(isJuist(2, 'lager', k(7), [k(7)])).toBe(false)
  })

  it('ronde 3: tussen/buiten, grens is fout', () => {
    expect(isJuist(3, 'tussen', k(8), [k(5), k(10)])).toBe(true)
    expect(isJuist(3, 'tussen', k(8), [k(10), k(5)])).toBe(true)
    expect(isJuist(3, 'buiten', k(14), [k(5), k(10)])).toBe(true)
    expect(isJuist(3, 'tussen', k(10), [k(5), k(10)])).toBe(false)
    expect(isJuist(3, 'buiten', k(5), [k(5), k(10)])).toBe(false)
  })

  it('ronde 4: symbool', () => {
    expect(isJuist(4, 'klaveren', k(3, 'klaveren'), [])).toBe(true)
    expect(isJuist(4, 'harten', k(3, 'klaveren'), [])).toBe(false)
  })
})
