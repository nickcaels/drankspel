import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { SpeelKaart } from '../components/SpeelKaart'
import { Knop } from '../components/ui'
import { AANTAL_BEURTEN, antwoordenVoorRonde, beurtInfo, RONDE_VRAAG } from '../logic/prebus'
import { kiesWinnaar, prebusAntwoord, prebusBeoordeel, prebusVolgende, startPrebus, useSpel } from '../state/game'
import { instellingen } from '../state/opdrachten'
import type { GameState, PrebusModus, PrebusState } from '../types'
import { WinnaarKiezen } from './Resultaat'
import { naamVan } from './util'

export function Prebus() {
  const s = useSpel()
  const p = s.ronde?.prebus
  if (!s.ronde) return null
  if (!p) return <Keuze />
  if (p.beurt >= AANTAL_BEURTEN) return <Einde s={s} p={p} />
  return <Beurt s={s} p={p} />
}

function Keuze() {
  const vorige = instellingen.use().prebusModus
  const [modus, setModus] = useState<PrebusModus>(vorige ?? 'virtueel')
  const opties: { m: PrebusModus; titel: string; uitleg: string; icoon: string }[] = [
    { m: 'virtueel', titel: 'Virtueel deck', uitleg: 'De app deelt de kaarten en controleert.', icoon: '📱' },
    { m: 'eigen', titel: 'Eigen kaartspel', uitleg: 'Jullie draaien echte kaarten om, de app houdt de score bij.', icoon: '🃏' },
  ]
  return (
    <div className="flex flex-1 flex-col gap-4 px-4">
      <h1 className="text-center font-display text-4xl">Prebus</h1>
      <p className="-mt-2 text-center text-white/60">Met welke kaarten spelen jullie?</p>
      {opties.map((o) => (
        <button
          key={o.m}
          onClick={() => setModus(o.m)}
          aria-pressed={modus === o.m}
          className={`flex min-h-36 flex-col items-center justify-center gap-1 rounded-3xl border-4 p-4 text-center transition ${
            modus === o.m ? 'border-goud bg-goud/15' : 'border-rand bg-paneel'
          }`}
        >
          <span className="text-5xl">{o.icoon}</span>
          <span className="font-display text-3xl">{o.titel}</span>
          <span className="text-white/70">{o.uitleg}</span>
        </button>
      ))}
      <div className="safe-pb mt-auto">
        <Knop variant="goud" className="w-full text-2xl" onClick={() => startPrebus(modus)}>
          Start
        </Knop>
      </div>
    </div>
  )
}

function Beurt({ s, p }: { s: GameState; p: PrebusState }) {
  const duo = s.ronde!.duo
  // in virtuele modus blijft de net gespeelde beurt zichtbaar tot "Volgende"
  const { spelerId, ronde } = beurtInfo(p.beurt, duo)
  const naam = naamVan(s, spelerId)
  const huidigeKaart = p.wacht ? p.kaarten[spelerId][p.kaarten[spelerId].length - 1] : null

  return (
    <div className="flex flex-1 flex-col gap-4 px-4">
      <div className="rounded-3xl bg-paneel p-4 text-center">
        <div className="flex justify-between text-sm font-bold tracking-wide text-white/50 uppercase">
          <span>Ronde {ronde}/4</span>
          <span>{p.modus === 'virtueel' ? 'Virtueel deck' : 'Eigen kaartspel'}</span>
        </div>
        <div className="mt-1 truncate font-display text-4xl text-goud">{naam}</div>
        <div className="text-2xl font-bold">{RONDE_VRAAG[ronde - 1]}</div>
      </div>

      {p.modus === 'virtueel' ? (
        <Virtueel s={s} p={p} spelerId={spelerId} ronde={ronde} huidigeKaart={huidigeKaart} />
      ) : (
        <Eigen s={s} p={p} />
      )}
    </div>
  )
}

function Scorebalk({ s, p }: { s: GameState; p: PrebusState }) {
  return (
    <div className="flex flex-col gap-3">
      {s.ronde!.duo.map((id) => (
        <div key={id} className="flex items-center gap-3">
          <div className="w-24 shrink-0">
            <div className="truncate font-bold">{naamVan(s, id)}</div>
            <div className="text-sm text-white/60">{p.fouten[id]} fout</div>
          </div>
          {p.modus === 'virtueel' && (
            <div className="flex gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <SpeelKaart key={i} kaart={p.kaarten[id][i] ?? null} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function Virtueel(props: {
  s: GameState
  p: PrebusState
  spelerId: string
  ronde: number
  huidigeKaart: PrebusState['kaarten'][string][number] | null
}) {
  const { s, p, ronde, huidigeKaart } = props
  const laatste = p.laatste
  return (
    <>
      <Scorebalk s={s} p={p} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <SpeelKaart key={p.beurt} kaart={huidigeKaart} maat="groot" omdraaien />
        <AnimatePresence>
          {p.wacht && laatste && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className={`rounded-2xl px-5 py-2 text-center font-display text-2xl ${laatste.juist ? 'bg-emerald-500 text-nacht' : 'bg-roos text-white'}`}
            >
              {laatste.juist ? 'Juist!' : 'Fout – drink 1 slok'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="safe-pb">
        {p.wacht ? (
          <Knop className="w-full text-2xl" onClick={prebusVolgende}>
            {p.beurt + 1 >= AANTAL_BEURTEN ? 'Bekijk resultaat' : 'Volgende →'}
          </Knop>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {antwoordenVoorRonde(ronde).map((a) => (
              <Knop
                key={a.waarde}
                variant={kleurVariant(a.waarde)}
                className={`text-2xl ${ronde < 4 ? 'min-h-20' : ''}`}
                onClick={() => prebusAntwoord(a.waarde)}
              >
                {a.label}
              </Knop>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

function kleurVariant(w: string) {
  if (w === 'rood' || w === 'harten' || w === 'ruiten') return 'gevaar' as const
  if (w === 'zwart' || w === 'klaveren' || w === 'schoppen') return 'secundair' as const
  return 'primair' as const
}

function Eigen({ s, p }: { s: GameState; p: PrebusState }) {
  const laatste = p.laatste
  return (
    <>
      <Scorebalk s={s} p={p} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <p className="text-lg text-white/70">Zeg je antwoord luidop en draai een kaart van het deck om.</p>
        <AnimatePresence mode="wait">
          {laatste && (
            <motion.div
              key={p.beurt}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className={`rounded-2xl px-4 py-2 text-lg font-bold ${laatste.juist ? 'bg-emerald-500/20 text-emerald-300' : 'bg-roos/20 text-rose-300'}`}
            >
              {naamVan(s, laatste.spelerId)}: {laatste.juist ? 'juist' : 'fout – drink 1 slok'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="safe-pb grid grid-cols-2 gap-3">
        <Knop variant="groen" className="min-h-24 text-2xl" onClick={() => prebusBeoordeel(true)}>
          Juist
        </Knop>
        <Knop variant="gevaar" className="min-h-24 text-xl leading-tight" onClick={() => prebusBeoordeel(false)}>
          Fout – drink 1 slok
        </Knop>
      </div>
    </>
  )
}

function Einde({ s, p }: { s: GameState; p: PrebusState }) {
  const [a, b] = s.ronde!.duo
  const fa = p.fouten[a]
  const fb = p.fouten[b]
  if (fa === fb) {
    return <WinnaarKiezen titel={`Gelijk: allebei ${fa} fout`} startMetGelijkspel />
  }
  const verliezer = fa > fb ? a : b
  const winnaar = verliezer === a ? b : a
  return (
    <div className="flex flex-1 flex-col gap-5 px-4">
      <h1 className="text-center font-display text-4xl">Prebus voorbij</h1>
      <Scorebalk s={s} p={p} />
      <div className="rounded-3xl bg-roos p-5 text-center">
        <div className="text-lg">Meeste fouten</div>
        <div className="font-display text-4xl">{naamVan(s, verliezer)}</div>
      </div>
      <div className="safe-pb mt-auto">
        <Knop variant="goud" className="w-full text-2xl" onClick={() => kiesWinnaar(winnaar)}>
          Naar drinkoverzicht
        </Knop>
      </div>
    </div>
  )
}
