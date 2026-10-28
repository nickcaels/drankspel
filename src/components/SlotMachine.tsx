import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { shuffle } from '../logic/random'
import { Knop } from './ui'

const RIJ = 76 // hoogte van één naam op de rol (px)
const OPVULLING = 26 // aantal namen dat voorbijflitst vóór de echte

/**
 * Bouwt een rol: vraagteken bovenaan, dan willekeurige namen, dan het doel met één naam erna.
 * De buren van het doel zijn nooit een duellist, zodat het resultaat ondubbelzinnig is.
 */
function maakRol(namen: string[], duo: [string, string], doel: string, extra: number): string[] {
  const vulling: string[] = []
  while (vulling.length < OPVULLING + extra) vulling.push(...shuffle(namen))
  const buren = shuffle(namen.filter((n) => !duo.includes(n)))
  const n = OPVULLING + extra
  return ['', '?', '', ...vulling.slice(0, n - 1), buren[0], doel, buren[1 % buren.length]]
}

function naamMaat(naam: string) {
  // een rol is ±105px breed op een gsm; nog langere namen worden afgekapt (ze staan voluit eronder)
  const n = naam.length
  return n > 12 ? 'text-xs' : n > 10 ? 'text-sm' : n > 8 ? 'text-base' : n > 7 ? 'text-xl' : 'text-2xl'
}

function trilling(ms: number) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* niet ondersteund */
  }
}

export function SlotMachine({ namen, duo, onKlaar }: { namen: string[]; duo: [string, string]; onKlaar: () => void }) {
  const [fase, setFase] = useState<'wacht' | 'draait' | 'klaar'>('wacht')
  const [gestopt, setGestopt] = useState(0)
  // rol 2 krijgt meer namen zodat hij later stopt
  // eenmalig per duel: een nieuwe render mag de rollen niet herschikken terwijl ze draaien
  const [rollen] = useState(() => [maakRol(namen, duo, duo[0], 0), maakRol(namen, duo, duo[1], 8)])

  function draai() {
    if (fase !== 'wacht') return
    trilling(30)
    setFase('draait')
  }

  function rolGestopt() {
    trilling(60)
    setGestopt((n) => {
      if (n + 1 === 2) setFase('klaar')
      return n + 1
    })
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-6 px-4">
      <h1 className="text-center font-display text-3xl">Wie tegen wie?</h1>

      <div className="flex w-full items-center gap-2">
        {/* kast */}
        <div className="relative flex-1 rounded-[2rem] bg-gradient-to-b from-goud via-amber-500 to-amber-700 p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.6)]">
          <Lampjes actief={fase !== 'wacht'} />
          <div className="relative mt-2 grid grid-cols-[1fr_auto_1fr] items-stretch gap-1.5 rounded-3xl bg-nacht p-2">
            <Rol items={rollen[0]} draait={fase !== 'wacht'} klaar={fase === 'klaar'} duur={2.1} onStop={rolGestopt} />
            <div className="grid place-items-center px-0.5">
              <motion.span
                className="rounded-lg bg-roos px-1.5 py-1 font-display text-base text-white"
                animate={fase === 'klaar' ? { scale: [1, 1.6, 1], rotate: [0, -10, 0] } : {}}
                transition={{ duration: 0.5 }}
              >
                VS
              </motion.span>
            </div>
            <Rol items={rollen[1]} draait={fase !== 'wacht'} klaar={fase === 'klaar'} duur={2.9} onStop={rolGestopt} />
            {/* winlijn */}
            <motion.div
              className="pointer-events-none absolute inset-x-1 top-1/2 h-[76px] -translate-y-1/2 rounded-2xl border-y-4 border-goud/80"
              animate={fase === 'klaar' ? { boxShadow: ['0 0 0px #facc15', '0 0 28px #facc15', '0 0 10px #facc15'] } : {}}
              transition={{ duration: 0.8 }}
            />
          </div>
        </div>

        {/* hendel */}
        <button aria-label="Trek aan de hendel" onClick={draai} disabled={fase !== 'wacht'} className="relative h-56 w-10 shrink-0">
          <span className="absolute bottom-6 left-1/2 h-8 w-5 -translate-x-1/2 rounded-md bg-zinc-500" />
          <motion.span
            className="absolute bottom-12 left-1/2 w-2 origin-bottom -translate-x-1/2 rounded-full bg-zinc-300"
            initial={{ height: 150 }}
            animate={{ height: fase === 'draait' ? [150, 40, 150] : 150 }}
            transition={{ duration: 0.6 }}
          />
          <motion.span
            className="absolute left-1/2 size-10 -translate-x-1/2 rounded-full bg-roos shadow-[inset_-4px_-4px_0_rgba(0,0,0,0.25)]"
            initial={{ bottom: 186 }}
            animate={{ bottom: fase === 'draait' ? [186, 76, 186] : 186 }}
            transition={{ duration: 0.6 }}
          />
        </button>
      </div>

      <AnimatePresence>
        {fase === 'klaar' && (
          <motion.div
            className="text-center"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 12 }}
          >
            <div className="font-display text-3xl leading-tight text-goud">{duo[0]}</div>
            <div className="font-display text-xl text-roos">tegen</div>
            <div className="font-display text-3xl leading-tight text-goud">{duo[1]}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="safe-pb mt-auto w-full">
        {fase === 'klaar' ? (
          <Knop className="w-full text-2xl" onClick={onKlaar}>
            Trek de kaart 🃏
          </Knop>
        ) : (
          <Knop variant="goud" className="w-full text-2xl" onClick={draai} disabled={fase !== 'wacht'}>
            {fase === 'wacht' ? 'Draai!' : `Draaien${'.'.repeat(gestopt + 1)}`}
          </Knop>
        )}
      </div>
    </div>
  )
}

function Rol(props: { items: string[]; draait: boolean; klaar: boolean; duur: number; onStop: () => void }) {
  const { items, draait, klaar, duur, onStop } = props
  // het doel staat op de voorlaatste plek; de rol eindigt met dat item in het midden van het venster
  const eindY = -(items.length - 3) * RIJ
  return (
    <div className="relative h-[228px] overflow-hidden rounded-2xl bg-papier">
      <motion.div
        initial={{ y: 0 }}
        animate={draait ? { y: eindY, filter: ['blur(0px)', 'blur(2.5px)', 'blur(0px)'] } : { y: 0 }}
        transition={{
          y: { duration: duur, ease: [0.2, 0.75, 0.25, 1.05] },
          filter: { duration: duur, times: [0, 0.25, 0.9] },
        }}
        onAnimationComplete={() => draait && onStop()}
      >
        {items.map((naam, i) => (
          <div key={i} className="grid h-[76px] place-items-center px-1">
            <span className={`w-full truncate text-center font-display text-nacht ${naamMaat(naam)}`}>{naam}</span>
          </div>
        ))}
      </motion.div>
      {/* schaduw boven en onder voor een rond rol-effect; na het stoppen dimmen de buren */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 bg-[linear-gradient(to_bottom,rgba(11,7,18,0.85)_0,rgba(11,7,18,0.85)_33%,transparent_33%,transparent_67%,rgba(11,7,18,0.85)_67%)] ${klaar ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.55),transparent_32%,transparent_68%,rgba(0,0,0,0.55))]" />
    </div>
  )
}

function Lampjes({ actief }: { actief: boolean }) {
  return (
    <div className="flex justify-between px-3">
      {Array.from({ length: 9 }, (_, i) => (
        <motion.span
          key={i}
          className="size-2.5 rounded-full bg-white"
          animate={actief ? { opacity: [1, 0.25, 1] } : { opacity: i % 2 ? 0.4 : 1 }}
          transition={actief ? { duration: 0.5, repeat: Infinity, delay: (i % 3) * 0.15 } : {}}
        />
      ))}
    </div>
  )
}
