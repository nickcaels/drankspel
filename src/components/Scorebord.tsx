import { naarSpelers, useSpel } from '../state/game'
import { Knop, Modal } from './ui'

export function Scorebord({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSpel()
  const rijen = s.spelers
    .map((p) => ({ ...p, ...(s.stats[p.id] ?? { gespeeld: 0, gewonnen: 0, juistGegokt: 0 }) }))
    .sort((a, b) => b.gewonnen - a.gewonnen || b.juistGegokt - a.juistGegokt || a.gespeeld - b.gespeeld)

  return (
    <Modal open={open} onClose={onClose}>
      <h3 className="font-display text-3xl">Scorebord</h3>
      <table className="mt-4 w-full text-left">
        <thead className="text-sm text-white/50">
          <tr>
            <th className="pb-2 font-normal">Speler</th>
            <th className="pb-2 text-center font-normal">Duels</th>
            <th className="pb-2 text-center font-normal">Gewonnen</th>
            <th className="pb-2 text-center font-normal">Juist gegokt</th>
          </tr>
        </thead>
        <tbody>
          {rijen.map((r, i) => (
            <tr key={r.id} className="border-t border-rand text-xl">
              <td className="max-w-32 truncate py-3 font-bold">
                {i === 0 && r.gewonnen > 0 ? '👑 ' : ''}
                {r.naam}
              </td>
              <td className="text-center">{r.gespeeld}</td>
              <td className="text-center font-bold text-goud">{r.gewonnen}</td>
              <td className="text-center">{r.juistGegokt}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-5 flex flex-col gap-3">
        {s.scherm !== 'spelers' && (
          <Knop
            variant="secundair"
            onClick={() => {
              naarSpelers()
              onClose()
            }}
          >
            Spelers toevoegen / verwijderen
          </Knop>
        )}
        <Knop onClick={onClose}>Sluiten</Knop>
      </div>
    </Modal>
  )
}
