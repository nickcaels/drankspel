import { motion } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import type { BekendPersoonItem } from '../types'

const STAP_TEKST = ['Alleen het haar', 'Tot de wenkbrauwen', 'Tot de mond', 'Het hele gezicht']
const STANDAARD: [number, number, number] = [0.3, 0.42, 0.62]

/** Foto die stap per stap van boven naar onder zichtbaar wordt; naam en datum blijven verborgen tot je ze toont. */
export function PersoonRaden({ item }: { item: BekendPersoonItem }) {
  const [stap, setStap] = useState(0)
  const [naam, setNaam] = useState(false)
  const [datum, setDatum] = useState(false)
  const [hint, setHint] = useState(false)
  const grenzen = item.onthul ?? STANDAARD
  const zichtbaar = stap < 3 ? grenzen[stap] : 1

  return (
    <div className="flex flex-col gap-3">
      {item.foto ? (
        <button
          onClick={() => setStap((s) => Math.min(3, s + 1))}
          disabled={stap === 3}
          aria-label="Toon meer van de foto"
          className="relative mx-auto aspect-[3/4] w-full max-w-72 overflow-hidden rounded-2xl border-4 border-white bg-nacht shadow-xl"
        >
          <img src={import.meta.env.BASE_URL + item.foto} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
          {/* afdekking: alles onder de grens zit achter een kaartrug */}
          <motion.div
            className="kaart-rug absolute inset-x-0 bottom-0"
            initial={false}
            animate={{ top: `${zichtbaar * 100}%` }}
            transition={{ type: 'spring', damping: 22, stiffness: 160 }}
          >
            <div className="absolute inset-x-0 top-0 h-1.5 bg-goud" />
            {stap < 3 && (
              <div className="absolute inset-x-0 bottom-3 text-center text-sm font-bold text-white/85">tik voor meer</div>
            )}
          </motion.div>
        </button>
      ) : (
        <p className="rounded-2xl bg-nacht p-4 text-center text-white/60">Geen foto beschikbaar</p>
      )}

      <div className="flex justify-center gap-1.5" aria-label={`Stap ${stap + 1} van 4`}>
        {STAP_TEKST.map((t, i) => (
          <span key={t} className={`h-2 w-10 rounded-full ${i <= stap ? 'bg-goud' : 'bg-white/15'}`} />
        ))}
      </div>
      <div className="-mt-1 text-center text-sm text-white/60">{STAP_TEKST[stap]}</div>

      {item.info && !naam && (
        <Onthul open={hint} onOpen={() => setHint(true)} label="Hint (beroep)">
          <span className="text-lg">{item.info}</span>
        </Onthul>
      )}
      <Onthul open={naam} onOpen={() => {
        setNaam(true)
        setStap(3)
      }} label="Toon naam">
        <span className="font-display text-2xl">{item.naam}</span>
      </Onthul>
      <Onthul open={datum} onOpen={() => setDatum(true)} label="Toon geboortedatum">
        <span className="font-display text-2xl text-goud">{item.geboortedatum}</span>
      </Onthul>
    </div>
  )
}

function Onthul(props: { open: boolean; onOpen: () => void; label: string; children: ReactNode }) {
  return props.open ? (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-xl bg-neon/25 px-3 py-2 text-center">
      {props.children}
    </motion.div>
  ) : (
    <button onClick={props.onOpen} className="rounded-xl bg-white/5 px-3 py-3 text-lg font-bold text-white/60 active:bg-white/10">
      {props.label}
    </button>
  )
}
