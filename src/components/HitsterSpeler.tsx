import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { HitsterItem } from '../types'

/**
 * Speelt de 30-secondenpreview af zonder titel of artiest te tonen.
 * Het antwoord (titel, artiest, jaar) verschijnt pas na "Toon antwoord".
 */
export function HitsterSpeler({ item }: { item: HitsterItem }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [speelt, setSpeelt] = useState(false)
  const [voortgang, setVoortgang] = useState(0)
  const [fout, setFout] = useState(false)
  const [antwoord, setAntwoord] = useState(false)

  // stoppen bij wisselen van nummer of sluiten
  useEffect(() => () => audio.current?.pause(), [])

  async function speel() {
    const a = audio.current
    if (!a) return
    if (!a.paused) {
      a.pause()
      return
    }
    setFout(false)
    try {
      await a.play()
    } catch {
      setFout(true)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-nacht p-5">
      {item.preview && (
        <audio
          ref={audio}
          src={item.preview}
          preload="none"
          onPlay={() => setSpeelt(true)}
          onPause={() => setSpeelt(false)}
          onEnded={() => {
            setSpeelt(false)
            setVoortgang(0)
          }}
          onError={() => {
            setSpeelt(false)
            setFout(true)
          }}
          onTimeUpdate={(e) => setVoortgang(e.currentTarget.currentTime / (e.currentTarget.duration || 30))}
        />
      )}

      <button
        onClick={speel}
        disabled={!item.preview}
        aria-label={speelt ? 'Pauzeer' : 'Speel af'}
        className="relative grid size-40 place-items-center rounded-full active:scale-95"
      >
        {/* voortgangsring */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#facc15"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 46}
            strokeDashoffset={2 * Math.PI * 46 * (1 - voortgang)}
          />
        </svg>
        <motion.span
          className="grid size-28 place-items-center rounded-full bg-neon text-5xl shadow-[0_8px_30px_rgba(168,85,247,0.5)]"
          animate={speelt ? { scale: [1, 1.07, 1] } : { scale: 1 }}
          transition={speelt ? { duration: 0.9, repeat: Infinity } : {}}
        >
          {speelt ? '❚❚' : '▶'}
        </motion.span>
      </button>

      {fout && (
        <p className="text-center text-roos">
          Afspelen lukt niet (geen internet?).
          {item.link && (
            <>
              {' '}
              <a href={item.link} target="_blank" rel="noreferrer" className="underline">
                Open in Spotify
              </a>
            </>
          )}
        </p>
      )}

      {antwoord ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center">
          <div className="font-display text-5xl text-goud">{item.jaar}</div>
          <div className="mt-1 text-xl font-bold">{item.titel}</div>
          <div className="text-white/70">{item.artiest}</div>
          {item.link && (
            <a href={item.link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-white/50 underline">
              volledig nummer in Spotify
            </a>
          )}
        </motion.div>
      ) : (
        <button
          onClick={() => setAntwoord(true)}
          className="w-full rounded-xl bg-white/5 px-3 py-3 text-lg font-bold text-white/60 active:bg-white/10"
        >
          Toon antwoord (jaar, titel, artiest)
        </button>
      )}
    </div>
  )
}
