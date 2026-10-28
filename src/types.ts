export type Opdracht = {
  id: string
  naam: string
  uitleg: string
  strafTekst: string
  jury: boolean
  actief: boolean
  contentBron: ContentBron | null
  speciaal: string | null
}

export type ContentBron = 'trivia' | 'hitster' | 'bekendePersonen'

export type TriviaItem = { vraag: string; antwoord: string }
export type HitsterItem = { titel: string; artiest: string; jaar: number; link?: string }
export type BekendPersoonItem = { naam: string; geboortedatum: string }

export type Speler = { id: string; naam: string }

export type Stats = { gespeeld: number; gewonnen: number; juistGegokt: number }

export type Scherm = 'spelers' | 'duel' | 'gokken' | 'resultaat' | 'prebus' | 'drinken'

export type Kleur = 'harten' | 'ruiten' | 'klaveren' | 'schoppen'
/** waarde 2..14, aas = 14 */
export type Kaart = { waarde: number; kleur: Kleur }

export type PrebusModus = 'virtueel' | 'eigen'

export type PrebusAntwoord = 'rood' | 'zwart' | 'hoger' | 'lager' | 'tussen' | 'buiten' | Kleur

export type PrebusState = {
  modus: PrebusModus
  /** resterende kaarten (enkel virtueel) */
  deck: Kaart[]
  /** 0..7 — even = eerste duellist, oneven = tweede */
  beurt: number
  kaarten: Record<string, Kaart[]>
  fouten: Record<string, number>
  /** resultaat van de laatst gespeelde beurt */
  laatste: { spelerId: string; juist: boolean; antwoord?: PrebusAntwoord } | null
  /** virtueel: kaart ligt open, wacht op "Volgende" */
  wacht: boolean
}

export type Ronde = {
  duo: [string, string]
  opdrachtId: string
  /** false = de slotmachine moet het duo nog onthullen (ontbreekt in oudere opslag = al getoond) */
  duoGetoond?: boolean
  /** telt elke getrokken kaart, voor de kaartanimatie */
  trekNr: number
  /** gokker-id -> duellist-id */
  gokken: Record<string, string>
  winnaar: string | null
  contentIdx: number[] | null
  prebus: PrebusState | null
}

export type GameState = {
  spelers: Speler[]
  stats: Record<string, Stats>
  scherm: Scherm
  ronde: Ronde | null
  rondeNr: number
  stapel: string[]
  vorigDuo: string | null
  duoTeller: Record<string, number>
}

export type Instellingen = {
  actief: Record<string, boolean>
  prebusModus: PrebusModus | null
}
