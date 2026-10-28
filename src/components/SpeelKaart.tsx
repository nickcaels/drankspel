import { motion } from 'framer-motion'
import { isRood, SYMBOOL, waardeLabel } from '../logic/prebus'
import type { Kaart } from '../types'

const MATEN = {
  klein: 'w-12 h-[4.2rem] text-base rounded-lg border-2',
  groot: 'w-36 h-[12.6rem] text-4xl rounded-2xl border-4',
}

/** Speelkaart; `omdraaien` speelt de flip-animatie af van rug naar voorkant. */
export function SpeelKaart({ kaart, maat = 'klein', omdraaien = false }: { kaart: Kaart | null; maat?: keyof typeof MATEN; omdraaien?: boolean }) {
  const m = MATEN[maat]
  return (
    <div className={`relative shrink-0 [perspective:800px] ${m.split(' ').slice(0, 2).join(' ')}`}>
      <motion.div
        className="absolute inset-0 [transform-style:preserve-3d]"
        initial={{ rotateY: kaart && !omdraaien ? 0 : 180 }}
        animate={{ rotateY: kaart ? 0 : 180 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className={`face absolute inset-0 flex flex-col justify-between bg-papier p-1.5 font-black shadow-lg ${m} border-white ${kaart && isRood(kaart) ? 'text-roos' : 'text-nacht'}`}>
          {kaart && (
            <>
              <span className="leading-none">
                {waardeLabel(kaart.waarde)}
                <br />
                {SYMBOOL[kaart.kleur]}
              </span>
              {maat === 'groot' && <span className="self-center text-7xl leading-none">{SYMBOOL[kaart.kleur]}</span>}
              <span className="rotate-180 leading-none">
                {waardeLabel(kaart.waarde)}
                <br />
                {SYMBOOL[kaart.kleur]}
              </span>
            </>
          )}
        </div>
        <div className={`face kaart-rug absolute inset-0 border-white/85 shadow-lg [transform:rotateY(180deg)] ${m}`} />
      </motion.div>
    </div>
  )
}
