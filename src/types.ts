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

export type ContentBron = 'trivia' | 'hitster' | 'bekendePersonen' | 'wieBenIk'

export type TriviaItem = { vraag: string; antwoord: string }
/** `preview` = 30 seconden mp3 van Spotify, `link` = het volledige nummer in Spotify */
export type HitsterItem = { titel: string; artiest: string; jaar: number; link?: string; preview?: string }
/**
 * `foto` = pad in public/ (bv. "fotos/einstein.webp").
 * `onthul` = hoogte (0..1 van boven) tot waar de foto zichtbaar is in stap 1, 2 en 3:
 * haar, tot de wenkbrauwen, tot de mond. Stap 4 toont alles.
 */
export type BekendPersoonItem = {
  naam: string
  geboortedatum: string
  info?: string
  foto?: string
  onthul?: [number, number, number]
}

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
  /** groepsspel: wie als laatste overbleef (kan ook iemand buiten het duel zijn) */
  verliezer?: string | null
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
