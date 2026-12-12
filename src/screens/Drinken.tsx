import { motion } from 'framer-motion'
import { Knop } from '../components/ui'
import { gokkersVan, nieuweRonde, useSpel } from '../state/game'
import { opdracht } from '../state/opdrachten'
import { naamVan } from './util'

export function Drinken() {
  const s = useSpel()
  const r = s.ronde
  const o = r && opdracht(r.opdrachtId)
  if (!r || !o || (!r.winnaar && !r.verliezer)) return null
  const verliezer = r.verliezer ?? r.duo.find((id) => id !== r.winnaar)!
  // verliest iemand buiten het duel, dan drinkt enkel die persoon
  const gokkers = r.winnaar ? gokkersVan(s) : []
  const fout = gokkers.filter((p) => r.gokken[p.id] === verliezer)
  const juist = gokkers.filter((p) => r.gokken[p.id] === r.winnaar)
  const drinkers = [
    { id: verliezer, naam: naamVan(s, verliezer), rol: 'verloor' },
    ...fout.map((p) => ({ id: p.id, naam: p.naam, rol: 'gokte fout' })),
  ]

  return (
    <div className="flex flex-1 flex-col gap-5 px-4">
      <div className="text-center">
        <div className="text-lg text-white/60">
          {r.winnaar ? (
            <>
              🏆 <span className="font-bold text-goud">{naamVan(s, r.winnaar)}</span> wint {o.naam}
            </>
          ) : (
            <>{naamVan(s, verliezer)} zat niet in het duel en verloor: enkel die persoon drinkt</>
          )}
        </div>
        <h1 className="mt-1 font-display text-5xl text-roos">Drinken!</h1>
      </div>

      <div className="rounded-3xl bg-papier p-4 text-center text-nacht">
        <div className="text-xs font-black tracking-widest text-nacht/60 uppercase">Straf</div>
        <div className="text-2xl leading-tight font-extrabold">{o.strafTekst}</div>
      </div>

      {r.prebus && (
        <div className="flex justify-center gap-6 text-lg text-white/70">
          {r.duo.map((id) => (
            <span key={id}>
              {naamVan(s, id)}: <b className="text-white">{r.prebus!.fouten[id]}</b> fout
            </span>
          ))}
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {drinkers.map((d, i) => (
          <motion.li
            key={d.id}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.12, type: 'spring', damping: 14 }}
            className={`flex items-center gap-3 rounded-3xl px-5 py-4 ${i === 0 ? 'bg-roos' : 'bg-paneel border-2 border-roos/60'}`}
          >
            <span className="text-4xl">🍺</span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-3xl">{d.naam}</div>
              <div className={`text-base ${i === 0 ? 'text-white/85' : 'text-white/60'}`}>{d.rol}</div>
            </div>
          </motion.li>
        ))}
      </ul>

      {juist.length > 0 && (
        <p className="text-center text-lg text-white/60">
          Juist gegokt: <span className="text-white">{juist.map((p) => p.naam).join(', ')}</span> 👌
        </p>
      )}

      <div className="safe-pb mt-auto">
        <Knop className="w-full text-2xl" onClick={nieuweRonde}>
          Volgende ronde →
        </Knop>
      </div>
    </div>
  )
}
