import { motion } from 'framer-motion'
import type { Opdracht } from '../types'

/** Opdrachtkaart die van de stapel schuift en omflipt. `trekNr` herstart de animatie. */
export function OpdrachtKaart({ opdracht, trekNr }: { opdracht: Opdracht; trekNr: number }) {
  return (
    <div className="relative mx-auto aspect-[5/7] w-full max-w-[19rem] [perspective:1200px]">
      {/* de stapel */}
      {[3, 2, 1].map((n) => (
        <div
          key={n}
          className="kaart-rug absolute inset-0 rounded-3xl border-4 border-white/85 shadow-xl"
          style={{ transform: `translate(${n * 5}px, ${n * 5}px) rotate(${n * 1.2}deg)` }}
        />
      ))}

      <motion.div
        key={trekNr}
        className="absolute inset-0 [transform-style:preserve-3d]"
        initial={{ rotateY: 180, x: 20, y: 20, scale: 1, rotate: 4 }}
        animate={{
          rotateY: [180, 180, 0],
          x: [20, -14, 0],
          y: [20, -36, 0],
          scale: [1, 1.07, 1],
          rotate: [4, -3, 0],
        }}
        transition={{ duration: 0.95, times: [0, 0.4, 1], ease: 'easeInOut' }}
      >
        {/* voorkant */}
        <div className="face absolute inset-0 flex flex-col rounded-3xl border-4 border-white bg-papier p-5 text-nacht shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-3xl text-roos">♦</span>
            {opdracht.jury && (
              <span className="rounded-full bg-neon px-3 py-1 text-sm font-black tracking-wide text-white">JURY</span>
            )}
          </div>
          <h2 className="mt-1 font-display text-[1.9rem] leading-[1.05] break-words">{opdracht.naam}</h2>
          <p className="mt-3 text-lg leading-snug text-nacht/80">{opdracht.uitleg}</p>
          {opdracht.jury && <p className="mt-2 text-base font-bold text-neon">De groep beslist wie wint.</p>}
          <div className="mt-auto rounded-2xl bg-nacht px-4 py-3 text-papier">
            <div className="text-xs font-black tracking-widest text-goud uppercase">Straf voor de verliezer</div>
            <div className="text-xl leading-tight font-extrabold">{opdracht.strafTekst}</div>
          </div>
        </div>
        {/* achterkant */}
        <div className="face kaart-rug absolute inset-0 grid place-items-center rounded-3xl border-4 border-white/85 shadow-xl [transform:rotateY(180deg)]">
          <span className="rounded-2xl bg-nacht/70 px-4 py-2 font-display text-3xl text-goud">DUEL</span>
        </div>
      </motion.div>
    </div>
  )
}
