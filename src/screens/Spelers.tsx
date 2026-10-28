import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Knop } from '../components/ui'
import { startOfVerder, useSpel, verwijderSpeler, voegSpelerToe } from '../state/game'
import { actieveIds, instellingen } from '../state/opdrachten'

export function Spelers({ onInstellingen }: { onInstellingen: () => void }) {
  const s = useSpel()
  instellingen.use()
  const [naam, setNaam] = useState('')
  const [fout, setFout] = useState<string | null>(null)
  const bezig = s.rondeNr > 0
  const geenOpdrachten = actieveIds().length === 0

  function toevoegen() {
    const f = voegSpelerToe(naam)
    setFout(f)
    if (!f) setNaam('')
  }

  return (
    <div className="flex flex-1 flex-col gap-5 px-4">
      <div>
        <h1 className="font-display text-4xl leading-none">Wie speelt er mee?</h1>
        <p className="mt-2 text-white/60">Minstens 3 spelers: 2 duelleren, de rest gokt.</p>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          toevoegen()
        }}
      >
        <input
          value={naam}
          onChange={(e) => setNaam(e.target.value)}
          placeholder="Naam"
          enterKeyHint="done"
          autoCapitalize="words"
          autoComplete="off"
          className="min-h-14 min-w-0 flex-1 rounded-2xl border-2 border-rand bg-paneel px-4 text-xl text-white outline-none placeholder:text-white/35 focus:border-neon"
        />
        <Knop type="submit" variant="goud">
          +
        </Knop>
      </form>
      {fout && <p className="-mt-3 text-roos">{fout}</p>}

      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {s.spelers.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="flex items-center gap-3 rounded-2xl bg-paneel py-2 pr-2 pl-4"
            >
              <span className="w-6 text-white/40">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-2xl font-bold">{p.naam}</span>
              <button
                aria-label={`${p.naam} verwijderen`}
                onClick={() => verwijderSpeler(p.id)}
                className="grid size-12 place-items-center rounded-xl text-2xl text-white/50 active:bg-roos/30"
              >
                ✕
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <div className="safe-pb mt-auto flex flex-col gap-3 pt-2">
        {geenOpdrachten && <p className="text-center text-roos">Alle opdrachten staan uit – zet er een aan in Instellingen.</p>}
        <Knop onClick={startOfVerder} disabled={s.spelers.length < 3 || geenOpdrachten} className="text-2xl">
          {bezig ? 'Verder spelen' : 'Start spel'}
        </Knop>
        {s.spelers.length < 3 && <p className="text-center text-white/50">Nog {3 - s.spelers.length} speler(s) nodig</p>}
        <Knop variant="secundair" onClick={onInstellingen}>
          Instellingen
        </Knop>
      </div>
    </div>
  )
}
