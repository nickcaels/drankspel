import { ContentKnop } from '../components/ContentPanel'
import { OpdrachtKaart } from '../components/OpdrachtKaart'
import { Knop, VsTitel } from '../components/ui'
import { andereOpdracht, naarGokken, useSpel } from '../state/game'
import { actieveIds, instellingen, opdracht } from '../state/opdrachten'
import { naamVan } from './util'

export function Duel() {
  const s = useSpel()
  instellingen.use()
  const r = s.ronde
  const o = r && opdracht(r.opdrachtId)
  if (!r || !o) return null
  const [a, b] = r.duo

  return (
    <div className="flex flex-1 flex-col gap-5 px-4">
      <VsTitel a={naamVan(s, a)} b={naamVan(s, b)} />
      <OpdrachtKaart opdracht={o} trekNr={r.trekNr} />
      <div className="safe-pb mt-auto flex flex-col gap-3">
        {o.contentBron && <ContentKnop bron={o.contentBron} idx={r.contentIdx} />}
        <Knop className="text-2xl" onClick={naarGokken}>
          Gokken
        </Knop>
        <Knop variant="secundair" onClick={andereOpdracht} disabled={!actieveIds().some((id) => id !== r.opdrachtId)}>
          Andere opdracht
        </Knop>
      </div>
    </div>
  )
}
