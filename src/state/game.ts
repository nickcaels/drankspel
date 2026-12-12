import { trekKaart } from '../logic/deck'
import { duoKey, kiesDuo } from '../logic/duelPicker'
import { AANTAL_BEURTEN, beurtInfo, isJuist, nieuwDeck } from '../logic/prebus'
import { steekproef } from '../logic/random'
import type { GameState, PrebusAntwoord, PrebusModus, PrebusState, Ronde, Scherm, Stats } from '../types'
import { actieveIds, CONTENT, instellingen, opdracht } from './opdrachten'
import { createPersistentStore } from './persist'

const MAX_GESCHIEDENIS = 30
export const CONTENT_AANTAL = 5

type Opslag = { state: GameState; geschiedenis: GameState[] }

function leegSpel(): GameState {
  return {
    spelers: [],
    stats: {},
    scherm: 'spelers',
    ronde: null,
    rondeNr: 0,
    stapel: [],
    vorigDuo: null,
    duoTeller: {},
  }
}

export const spel = createPersistentStore<Opslag>('drankspel:spel', () => ({ state: leegSpel(), geschiedenis: [] }))

export const useSpel = () => spel.use().state
export const useKanOngedaan = () => spel.use().geschiedenis.length > 0

const nul: Stats = { gespeeld: 0, gewonnen: 0, juistGegokt: 0 }

function huidig(): GameState {
  return spel.get().state
}

/**
 * Bewaar een nieuwe toestand. `stap` = komt op de undo-stapel; `ijkpunt` wist de stapel
 * (na een spelerswijziging mag ongedaan maken die wijziging niet stilletjes terugdraaien).
 */
function commit(next: GameState, stap: boolean | 'ijkpunt' = true) {
  const { state, geschiedenis } = spel.get()
  spel.set({
    state: next,
    geschiedenis:
      stap === 'ijkpunt' ? [] : stap ? [...geschiedenis, state].slice(-MAX_GESCHIEDENIS) : geschiedenis,
  })
}

function wijzigRonde(fn: (r: Ronde) => Partial<Ronde>, extra: Partial<GameState> = {}, stap = true) {
  const s = huidig()
  if (!s.ronde) return
  commit({ ...s, ...extra, ronde: { ...s.ronde, ...fn(s.ronde) } }, stap)
}

export function ongedaanMaken() {
  const { geschiedenis } = spel.get()
  if (geschiedenis.length === 0) return
  spel.set({ state: geschiedenis[geschiedenis.length - 1], geschiedenis: geschiedenis.slice(0, -1) })
}

// ---------- spelers ----------

export function voegSpelerToe(naam: string): string | null {
  const s = huidig()
  const n = naam.trim().replace(/\s+/g, ' ')
  if (!n) return 'Typ eerst een naam'
  if (n.length > 20) return 'Max. 20 tekens'
  if (s.spelers.some((p) => p.naam.toLowerCase() === n.toLowerCase())) return `${n} speelt al mee`
  const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  commit({ ...s, spelers: [...s.spelers, { id, naam: n }], stats: { ...s.stats, [id]: nul } }, 'ijkpunt')
  return null
}

export function verwijderSpeler(id: string) {
  const s = huidig()
  const stats = { ...s.stats }
  delete stats[id]
  let ronde = s.ronde
  if (ronde) {
    if (ronde.duo.includes(id)) ronde = null
    else {
      const gokken = { ...ronde.gokken }
      delete gokken[id]
      ronde = { ...ronde, gokken }
    }
  }
  commit({ ...s, spelers: s.spelers.filter((p) => p.id !== id), stats, ronde }, 'ijkpunt')
}

export function naarSpelers() {
  commit({ ...huidig(), scherm: 'spelers' }, false)
}

/** Start het spel of speelt verder na het aanpassen van spelers. */
export function startOfVerder() {
  const s = huidig()
  if (s.spelers.length < 3) return
  if (s.ronde && !s.ronde.winnaar && !s.ronde.verliezer) {
    const scherm: Scherm = s.ronde.prebus ? 'prebus' : 'duel'
    commit({ ...s, scherm }, false)
  } else {
    nieuweRonde()
  }
}

// ---------- ronde ----------

export function nieuweRonde() {
  const s = huidig()
  const ids = s.spelers.map((p) => p.id)
  if (ids.length < 3) return
  const kaart = trekKaart(s.stapel, actieveIds(), s.ronde?.opdrachtId ?? null)
  if (!kaart) return
  const gespeeld = Object.fromEntries(ids.map((id) => [id, s.stats[id]?.gespeeld ?? 0]))
  const duo = kiesDuo(ids, gespeeld, s.duoTeller, s.vorigDuo)
  const key = duoKey(...duo)
  commit({
    ...s,
    scherm: 'duel',
    rondeNr: s.rondeNr + 1,
    stapel: kaart.stapel,
    vorigDuo: key,
    duoTeller: { ...s.duoTeller, [key]: (s.duoTeller[key] ?? 0) + 1 },
    ronde: {
      duo,
      duoGetoond: false,
      opdrachtId: kaart.id,
      trekNr: (s.ronde?.trekNr ?? 0) + 1,
      gokken: {},
      winnaar: null,
      contentIdx: null,
      prebus: null,
    },
  })
}

export function duoOnthuld() {
  // de kaart krijgt een nieuw trekNr zodat ze pas nu van de stapel schuift
  wijzigRonde((r) => ({ duoGetoond: true, trekNr: r.trekNr + 1 }), {}, false)
}

export function andereOpdracht() {
  const s = huidig()
  if (!s.ronde) return
  const kaart = trekKaart(s.stapel, actieveIds(), s.ronde.opdrachtId)
  if (!kaart) return
  wijzigRonde(
    (r) => ({ opdrachtId: kaart.id, trekNr: r.trekNr + 1, contentIdx: null, prebus: null }),
    { stapel: kaart.stapel },
  )
}

export function toonContent() {
  const s = huidig()
  const bron = s.ronde && opdracht(s.ronde.opdrachtId)?.contentBron
  if (!bron) return
  const lijst = CONTENT[bron]
  wijzigRonde(() => ({ contentIdx: steekproef(lijst.length, CONTENT_AANTAL) }), {}, false)
}

/** Niemand kent dit item: vervang het op plek `pos` door een nog niet getoond item. */
export function vervangContent(pos: number) {
  const s = huidig()
  const r = s.ronde
  const bron = r && opdracht(r.opdrachtId)?.contentBron
  if (!r || !bron || !r.contentIdx) return
  const n = CONTENT[bron].length
  const gebruikt = new Set(r.contentIdx)
  const vrij = Array.from({ length: n }, (_, i) => i).filter((i) => !gebruikt.has(i))
  if (vrij.length === 0) return
  const nieuw = vrij[Math.floor(Math.random() * vrij.length)]
  const contentIdx = r.contentIdx.map((v, i) => (i === pos ? nieuw : v))
  wijzigRonde(() => ({ contentIdx }), {}, false)
}

export function gaNaar(scherm: Scherm) {
  commit({ ...huidig(), scherm }, false)
}

export function naarGokken() {
  commit({ ...huidig(), scherm: 'gokken' })
}

/** duellistId null = gok terugzetten */
export function zetGok(gokkerId: string, duellistId: string | null) {
  wijzigRonde(
    (r) => {
      const gokken = { ...r.gokken }
      if (duellistId) gokken[gokkerId] = duellistId
      else delete gokken[gokkerId]
      return { gokken }
    },
    {},
    false,
  )
}

export function gokkersVan(s: GameState) {
  if (!s.ronde) return []
  const duo = s.ronde.duo
  return s.spelers.filter((p) => !duo.includes(p.id))
}

export function gokkenVastzetten() {
  const s = huidig()
  if (!s.ronde) return
  if (gokkersVan(s).some((p) => !s.ronde!.gokken[p.id])) return
  commit({ ...s, scherm: 'resultaat' })
}

export function kiesWinnaar(winnaarId: string) {
  const s = huidig()
  const r = s.ronde
  if (!r || !r.duo.includes(winnaarId)) return
  const stats = { ...s.stats }
  for (const id of r.duo) {
    const st = stats[id] ?? nul
    stats[id] = { ...st, gespeeld: st.gespeeld + 1, gewonnen: st.gewonnen + (id === winnaarId ? 1 : 0) }
  }
  for (const [gokker, op] of Object.entries(r.gokken)) {
    if (op === winnaarId && stats[gokker]) stats[gokker] = { ...stats[gokker], juistGegokt: stats[gokker].juistGegokt + 1 }
  }
  commit({ ...s, stats, scherm: 'drinken', ronde: { ...r, winnaar: winnaarId } })
}

/** Groepsspel: de verliezer kan iedereen zijn. Zat hij in het duel, dan wint de ander en tellen de gokken. */
export function kiesVerliezer(verliezerId: string) {
  const s = huidig()
  const r = s.ronde
  if (!r || !s.spelers.some((p) => p.id === verliezerId)) return
  const winnaar = r.duo.includes(verliezerId) ? r.duo.find((id) => id !== verliezerId)! : null
  const stats = { ...s.stats }
  for (const id of r.duo) {
    const st = stats[id] ?? nul
    stats[id] = { ...st, gespeeld: st.gespeeld + 1, gewonnen: st.gewonnen + (id === winnaar ? 1 : 0) }
  }
  if (winnaar) {
    for (const [gokker, op] of Object.entries(r.gokken)) {
      if (op === winnaar && stats[gokker]) stats[gokker] = { ...stats[gokker], juistGegokt: stats[gokker].juistGegokt + 1 }
    }
  }
  commit({ ...s, stats, scherm: 'drinken', ronde: { ...r, winnaar, verliezer: verliezerId } })
}

// ---------- prebus ----------

export function startPrebus(modus: PrebusModus) {
  instellingen.set({ ...instellingen.get(), prebusModus: modus })
  wijzigRonde(
    (r): Partial<Ronde> => ({
      prebus: {
        modus,
        deck: modus === 'virtueel' ? nieuwDeck() : [],
        beurt: 0,
        kaarten: { [r.duo[0]]: [], [r.duo[1]]: [] },
        fouten: { [r.duo[0]]: 0, [r.duo[1]]: 0 },
        laatste: null,
        wacht: false,
      },
    }),
    { scherm: 'prebus' },
  )
}

export function naarPrebusKeuze() {
  commit({ ...huidig(), scherm: 'prebus' })
}

/** Virtueel deck: de speler kiest, de app draait een kaart om en controleert. */
export function prebusAntwoord(antwoord: PrebusAntwoord) {
  const s = huidig()
  const p = s.ronde?.prebus
  if (!s.ronde || !p || p.wacht || p.beurt >= AANTAL_BEURTEN) return
  const { spelerId, ronde } = beurtInfo(p.beurt, s.ronde.duo)
  const deck = p.deck.length > 0 ? p.deck : nieuwDeck()
  const kaart = deck[deck.length - 1]
  const juist = isJuist(ronde, antwoord, kaart, p.kaarten[spelerId])
  const next: PrebusState = {
    ...p,
    deck: deck.slice(0, -1),
    kaarten: { ...p.kaarten, [spelerId]: [...p.kaarten[spelerId], kaart] },
    fouten: { ...p.fouten, [spelerId]: p.fouten[spelerId] + (juist ? 0 : 1) },
    laatste: { spelerId, juist, antwoord },
    wacht: true,
  }
  wijzigRonde(() => ({ prebus: next }))
}

export function prebusVolgende() {
  wijzigRonde((r) => (r.prebus ? { prebus: { ...r.prebus, beurt: r.prebus.beurt + 1, wacht: false } } : {}), {}, false)
}

/** Eigen kaartspel: de groep beoordeelt het antwoord. */
export function prebusBeoordeel(juist: boolean) {
  const s = huidig()
  const p = s.ronde?.prebus
  if (!s.ronde || !p || p.beurt >= AANTAL_BEURTEN) return
  const { spelerId } = beurtInfo(p.beurt, s.ronde.duo)
  wijzigRonde(() => ({
    prebus: {
      ...p,
      beurt: p.beurt + 1,
      fouten: { ...p.fouten, [spelerId]: p.fouten[spelerId] + (juist ? 0 : 1) },
      laatste: { spelerId, juist },
    },
  }))
}

// ---------- reset ----------

export function resetSpel(spelersHouden: boolean) {
  const s = huidig()
  const leeg = leegSpel()
  if (spelersHouden) {
    leeg.spelers = s.spelers
    leeg.stats = Object.fromEntries(s.spelers.map((p) => [p.id, nul]))
  }
  spel.set({ state: leeg, geschiedenis: [] })
}
