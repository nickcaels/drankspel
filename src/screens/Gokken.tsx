import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Knop } from '../components/ui'
import { gaNaar, gokkenVastzetten, gokkersVan, useSpel, zetGok } from '../state/game'
import type { Speler } from '../types'
import { naamVan } from './util'

const POOL = 'pool'

export function Gokken() {
  const s = useSpel()
  const [geselecteerd, setGeselecteerd] = useState<string | null>(null)
  const [sleept, setSleept] = useState<string | null>(null)
  // na een sleepbeweging mag de "klik" die de browser soms nog stuurt niets doen
  const netGesleept = useRef(0)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 6 } }),
  )

  const r = s.ronde
  if (!r) return null
  const gokkers = gokkersVan(s)
  const vrij = gokkers.filter((p) => !r.gokken[p.id])
  const iedereenGegokt = vrij.length === 0

  function tikChip(id: string) {
    if (Date.now() - netGesleept.current < 250) return
    if (r!.gokken[id]) {
      zetGok(id, null)
      setGeselecteerd(null)
    } else {
      setGeselecteerd(id)
    }
  }

  function tikZone(duellist: string) {
    if (!geselecteerd) return
    zetGok(geselecteerd, duellist)
    // meteen de volgende vrije naam klaarzetten: één persoon kan zo snel iedereen ingeven
    const volgende = vrij.find((p) => p.id !== geselecteerd)
    setGeselecteerd(volgende?.id ?? null)
  }

  function onDragEnd(e: DragEndEvent) {
    netGesleept.current = Date.now()
    setSleept(null)
    const id = String(e.active.id)
    const doel = e.over?.id
    if (!doel) return
    zetGok(id, doel === POOL ? null : String(doel))
    setGeselecteerd(null)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setSleept(String(e.active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setSleept(null)}
      autoScroll={false}
    >
      <div className="flex flex-1 flex-col gap-4 px-4">
        <div className="text-center">
          <h1 className="font-display text-3xl">Wie wint er?</h1>
          <p className="text-white/60">Tik een naam en dan een kant – of sleep.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {r.duo.map((d) => (
            <Zone
              key={d}
              id={d}
              naam={naamVan(s, d)}
              actief={!!geselecteerd}
              spelers={gokkers.filter((p) => r.gokken[p.id] === d)}
              geselecteerd={geselecteerd}
              onTik={() => tikZone(d)}
              onTikChip={tikChip}
            />
          ))}
        </div>

        <Pool spelers={vrij} geselecteerd={geselecteerd} onTikChip={tikChip} />

        <div className="safe-pb mt-auto flex flex-col gap-3">
          <Knop variant="goud" className="text-2xl" disabled={!iedereenGegokt} onClick={gokkenVastzetten}>
            Gokken vastzetten
          </Knop>
          {!iedereenGegokt && <p className="text-center text-white/50">Nog {vrij.length} te gokken</p>}
          <Knop variant="secundair" onClick={() => gaNaar('duel')}>
            ← Terug naar de kaart
          </Knop>
        </div>
      </div>

      <DragOverlay dropAnimation={null}>{sleept && <ChipVorm naam={naamVan(s, sleept)} zwevend />}</DragOverlay>
    </DndContext>
  )
}

function Zone(props: {
  id: string
  naam: string
  actief: boolean
  spelers: Speler[]
  geselecteerd: string | null
  onTik: () => void
  onTikChip: (id: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: props.id })
  return (
    <div
      ref={setNodeRef}
      onClick={props.onTik}
      data-zone={props.id}
      className={`flex min-h-56 flex-col gap-2 rounded-3xl border-4 border-dashed p-3 transition ${
        isOver
          ? 'scale-[1.03] border-goud bg-goud/15'
          : props.actief
            ? 'border-neon bg-neon/15 shadow-[0_0_24px_rgba(168,85,247,0.45)]'
            : 'border-rand bg-paneel'
      }`}
    >
      <div className="truncate text-center font-display text-2xl text-goud">{props.naam}</div>
      {props.actief && props.spelers.length === 0 && (
        <div className="mt-6 text-center text-white/50">tik hier</div>
      )}
      {props.spelers.map((p) => (
        <Chip key={p.id} speler={p} geselecteerd={false} onTik={() => props.onTikChip(p.id)} />
      ))}
    </div>
  )
}

function Pool(props: { spelers: Speler[]; geselecteerd: string | null; onTikChip: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: POOL })
  return (
    <div
      ref={setNodeRef}
      data-zone={POOL}
      className={`flex min-h-20 flex-wrap content-start gap-2 rounded-3xl p-3 ${isOver ? 'bg-white/10' : 'bg-white/[0.03]'}`}
    >
      {props.spelers.length === 0 ? (
        <p className="w-full self-center text-center text-white/50">Iedereen heeft gegokt 🎉</p>
      ) : (
        props.spelers.map((p) => (
          <Chip key={p.id} speler={p} geselecteerd={props.geselecteerd === p.id} onTik={() => props.onTikChip(p.id)} />
        ))
      )}
    </div>
  )
}

function Chip({ speler, geselecteerd, onTik }: { speler: Speler; geselecteerd: boolean; onTik: () => void }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: speler.id })
  return (
    <motion.button
      layout
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      data-chip={speler.naam}
      onClick={(e) => {
        e.stopPropagation()
        onTik()
      }}
      style={{ touchAction: 'none', opacity: isDragging ? 0.3 : 1 }}
      className={`max-w-full truncate rounded-2xl px-4 py-3 text-xl font-extrabold ${
        geselecteerd
          ? 'bg-goud text-nacht ring-4 ring-goud/40'
          : 'bg-white text-nacht shadow-[0_4px_0_rgba(0,0,0,0.35)]'
      }`}
    >
      {speler.naam}
    </motion.button>
  )
}

function ChipVorm({ naam, zwevend }: { naam: string; zwevend?: boolean }) {
  return (
    <div
      className={`inline-block rounded-2xl bg-goud px-4 py-3 text-xl font-extrabold text-nacht ${zwevend ? 'scale-110 rotate-3 shadow-2xl' : ''}`}
    >
      {naam}
    </div>
  )
}
