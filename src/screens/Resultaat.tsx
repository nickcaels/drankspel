import { useState } from 'react'
import { Knop, Modal, VsTitel } from '../components/ui'
import { gaNaar, kiesVerliezer, kiesWinnaar, naarPrebusKeuze, useSpel } from '../state/game'
import { opdracht } from '../state/opdrachten'
import { naamVan } from './util'

export function Resultaat() {
  const s = useSpel()
  const r = s.ronde
  const o = r && opdracht(r.opdrachtId)
  if (!r || !o) return null
  const [a, b] = r.duo

  if (o.speciaal === 'prebus') {
    return (
      <div className="flex flex-1 flex-col gap-6 px-4">
        <VsTitel a={naamVan(s, a)} b={naamVan(s, b)} />
        <div className="rounded-3xl bg-paneel p-5 text-center">
          <div className="font-display text-3xl text-goud">Prebus</div>
          <p className="mt-2 text-lg text-white/70">De gokken staan vast. Speel Prebus om de verliezer te bepalen.</p>
        </div>
        <div className="safe-pb mt-auto flex flex-col gap-3">
          <Knop variant="goud" className="text-2xl" onClick={naarPrebusKeuze}>
            Start Prebus
          </Knop>
        </div>
      </div>
    )
  }

  if (o.speciaal === 'groep') return <VerliezerKiezen />

  return <WinnaarKiezen titel={o.jury ? 'De groep beslist: wie wint?' : 'Wie heeft gewonnen?'} />
}

/** Groepsspel: iedereen speelde mee, dus de verliezer kan iedereen zijn. */
function VerliezerKiezen() {
  const s = useSpel()
  const r = s.ronde
  if (!r) return null
  return (
    <div className="flex flex-1 flex-col gap-4 px-4">
      <h1 className="text-center font-display text-3xl">Wie heeft verloren?</h1>
      <p className="-mt-2 text-center text-white/60">Tik op wie als eerste niets meer wist</p>
      <div className="grid grid-cols-2 gap-3">
        {s.spelers.map((p) => {
          const inDuel = r.duo.includes(p.id)
          return (
            <button
              key={p.id}
              onClick={() => kiesVerliezer(p.id)}
              className={`flex min-h-20 flex-col items-center justify-center rounded-2xl px-3 py-3 font-display text-2xl break-words text-white shadow-[0_6px_0_rgba(0,0,0,0.45)] active:translate-y-1 ${
                inDuel ? 'bg-gradient-to-br from-roos to-rose-900' : 'bg-paneel'
              }`}
            >
              {p.naam}
              {inDuel && <span className="font-sans text-xs font-bold tracking-widest text-white/75 uppercase">duel</span>}
            </button>
          )
        })}
      </div>
      <div className="safe-pb mt-auto">
        <Knop variant="stil" className="w-full" onClick={() => gaNaar('gokken')}>
          ← Gokken aanpassen
        </Knop>
      </div>
    </div>
  )
}

/** Ook gebruikt na een Prebus-gelijkspel. */
export function WinnaarKiezen({ titel, startMetGelijkspel = false }: { titel: string; startMetGelijkspel?: boolean }) {
  const s = useSpel()
  const [gelijkspel, setGelijkspel] = useState(startMetGelijkspel)
  const r = s.ronde
  if (!r) return null

  return (
    <div className="flex flex-1 flex-col gap-5 px-4">
      <h1 className="text-center font-display text-3xl">{titel}</h1>
      <p className="-mt-3 text-center text-white/60">Tik op de winnaar</p>
      <div className="flex flex-1 flex-col gap-4">
        {r.duo.map((id, i) => (
          <button
            key={id}
            onClick={() => kiesWinnaar(id)}
            className={`flex min-h-32 flex-1 items-center justify-center rounded-3xl px-4 font-display text-4xl break-words text-white shadow-[0_8px_0_rgba(0,0,0,0.45)] active:translate-y-1 ${
              i === 0 ? 'bg-gradient-to-br from-neon to-purple-900' : 'bg-gradient-to-br from-roos to-rose-900'
            }`}
          >
            {naamVan(s, id)}
          </button>
        ))}
      </div>
      <div className="safe-pb flex flex-col gap-3">
        <Knop variant="secundair" onClick={() => setGelijkspel(true)}>
          Gelijkspel
        </Knop>
        {!r.prebus && (
          <Knop variant="stil" onClick={() => gaNaar('gokken')}>
            ← Gokken aanpassen
          </Knop>
        )}
      </div>
      <Modal open={gelijkspel} onClose={() => setGelijkspel(false)}>
        <div className="py-3 text-center">
          <div className="text-6xl">✊ ✋ ✌️</div>
          <p className="mt-4 font-display text-3xl leading-tight">Gelijkspel!</p>
          <p className="mt-2 text-2xl font-bold">Beslis het met blad steen schaar</p>
        </div>
        <Knop className="mt-4 w-full" onClick={() => setGelijkspel(false)}>
          Kies de winnaar
        </Knop>
      </Modal>
    </div>
  )
}
