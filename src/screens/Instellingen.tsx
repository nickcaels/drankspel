import { useState } from 'react'
import fotoBronnenJson from '../data/content/fotoBronnen.json'

const fotoBronnen = fotoBronnenJson as { naam: string; maker: string; licentie: string; bron: string }[]
import { Knop, Modal } from '../components/ui'
import { resetSpel } from '../state/game'
import { allesAan, instellingen, isActief, OPDRACHTEN, zetActief } from '../state/opdrachten'

export function Instellingen({ onSluit }: { onSluit: () => void }) {
  const inst = instellingen.use()
  const [reset, setReset] = useState(false)
  const aantalAan = OPDRACHTEN.filter((o) => isActief(o, inst)).length

  return (
    <div className="flex flex-1 flex-col gap-4 px-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Instellingen</h1>
        <Knop variant="secundair" onClick={onSluit}>
          Klaar
        </Knop>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white/70">
          Opdrachten <span className="text-white/40">({aantalAan}/{OPDRACHTEN.length} aan)</span>
        </h2>
        <button className="rounded-xl px-3 py-2 text-goud active:bg-white/10" onClick={allesAan}>
          Alles aan
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {OPDRACHTEN.map((o) => {
          const aan = isActief(o, inst)
          return (
            <li key={o.id}>
              <button
                role="switch"
                aria-checked={aan}
                onClick={() => zetActief(o.id, !aan)}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${aan ? 'border-neon/60 bg-paneel' : 'border-transparent bg-paneel/50 opacity-55'}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xl font-bold">{o.naam}</div>
                  <div className="truncate text-sm text-white/60">{o.strafTekst}</div>
                </div>
                <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${aan ? 'bg-neon' : 'bg-white/20'}`}>
                  <span className={`absolute top-1 size-6 rounded-full bg-white transition-all ${aan ? 'left-7' : 'left-1'}`} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <details className="rounded-2xl bg-paneel/60 p-3 text-sm text-white/60">
        <summary className="cursor-pointer text-base font-bold text-white/70">Fotobronnen</summary>
        <p className="mt-2">Foto's via Wikimedia Commons / Wikipedia.</p>
        <ul className="mt-2 flex flex-col gap-1">
          {fotoBronnen.map((f) => (
            <li key={f.naam}>
              <a href={f.bron} target="_blank" rel="noreferrer" className="underline">
                {f.naam}
              </a>
              : {f.maker} – {f.licentie}
            </li>
          ))}
        </ul>
      </details>

      <div className="safe-pb flex flex-col gap-3 pt-4">
        <Knop variant="gevaar" onClick={() => setReset(true)}>
          Spel resetten
        </Knop>
      </div>

      <Modal open={reset} onClose={() => setReset(false)}>
        <h3 className="font-display text-2xl">Spel resetten?</h3>
        <p className="mt-2 text-white/70">Het lopende spel en alle scores worden gewist. Je opdracht-instellingen blijven.</p>
        <div className="mt-5 flex flex-col gap-3">
          <Knop
            variant="gevaar"
            onClick={() => {
              resetSpel(true)
              setReset(false)
              onSluit()
            }}
          >
            Reset, spelers houden
          </Knop>
          <Knop
            variant="secundair"
            onClick={() => {
              resetSpel(false)
              setReset(false)
              onSluit()
            }}
          >
            Alles wissen (ook spelers)
          </Knop>
          <Knop variant="stil" onClick={() => setReset(false)}>
            Annuleren
          </Knop>
        </div>
      </Modal>
    </div>
  )
}
