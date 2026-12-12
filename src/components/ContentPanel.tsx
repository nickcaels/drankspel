import { useState, type ReactNode } from 'react'
import { CONTENT_AANTAL, toonContent, vervangContent } from '../state/game'
import { CONTENT } from '../state/opdrachten'
import type { ContentBron } from '../types'
import { HitsterSpeler } from './HitsterSpeler'
import { PersoonRaden } from './PersoonRaden'
import { Knop, Modal } from './ui'

const KNOP_TEKST: Record<ContentBron, string> = {
  trivia: `Toon ${CONTENT_AANTAL} triviavragen`,
  hitster: 'Speel de nummers af 🎵',
  bekendePersonen: 'Wie is dit? 📸',
}

const TITEL: Record<ContentBron, string> = {
  trivia: `${CONTENT_AANTAL} triviavragen`,
  hitster: 'Hitster',
  bekendePersonen: 'Wie is dit?',
}

export function ContentKnop({ bron, idx }: { bron: ContentBron; idx: number[] | null }) {
  const [open, setOpen] = useState(false)
  const leeg = CONTENT[bron].length === 0

  return (
    <>
      <Knop
        variant="goud"
        onClick={() => {
          if (!leeg && !idx) toonContent()
          setOpen(true)
        }}
      >
        {KNOP_TEKST[bron]}
      </Knop>
      <Modal open={open} onClose={() => setOpen(false)}>
        {leeg ? (
          <p className="py-4 text-center text-2xl font-bold">Nog geen content toegevoegd – trek een andere opdracht</p>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">{TITEL[bron]}</h3>
              {bron === 'trivia' && (
                <button className="rounded-xl px-3 py-2 text-white/60 active:bg-white/10" onClick={toonContent}>
                  ↻ Nieuwe
                </button>
              )}
            </div>
            {bron === 'trivia' && <TriviaLijst idx={idx ?? []} />}
            {bron === 'hitster' && open && <Reeks idx={idx ?? []} soort="nummer" render={(i) => <HitsterSpeler key={i} item={CONTENT.hitster[i]} />} />}
            {bron === 'bekendePersonen' && <Reeks idx={idx ?? []} soort="persoon" render={(i) => <PersoonRaden key={i} item={CONTENT.bekendePersonen[i]} />} />}
          </div>
        )}
        <Knop variant="secundair" className="mt-4 w-full" onClick={() => setOpen(false)}>
          Sluiten
        </Knop>
      </Modal>
    </>
  )
}

/** Trivia: vraag met het antwoord er meteen onder. */
function TriviaLijst({ idx }: { idx: number[] }) {
  return (
    <>
      {idx.map((i, n) => {
        const t = CONTENT.trivia[i]
        return (
          <div key={`${i}-${n}`} className="rounded-2xl bg-nacht p-4">
            <div className="text-lg leading-snug">
              <span className="mr-2 font-black text-goud">{n + 1}.</span>
              {t.vraag}
            </div>
            <div className="mt-2 rounded-xl bg-neon/20 px-3 py-2 text-lg font-bold">{t.antwoord}</div>
            <NiemandWeetHet className="mt-2" onClick={() => vervangContent(n)}>andere vraag</NiemandWeetHet>
          </div>
        )
      })}
    </>
  )
}

/** Eén item tegelijk, met bladeren naar het volgende/vorige. */
function Reeks({ idx, soort, render }: { idx: number[]; soort: string; render: (i: number) => ReactNode }) {
  const [pos, setPos] = useState(0)
  if (idx.length === 0) return null
  const p = Math.min(pos, idx.length - 1)
  return (
    <>
      {render(idx[p])}
      <NiemandWeetHet onClick={() => vervangContent(p)}>{soort === 'nummer' ? 'ander nummer' : 'andere persoon'}</NiemandWeetHet>
      <div className="flex items-center gap-2">
        <Knop variant="secundair" className="px-4" disabled={p === 0} onClick={() => setPos(p - 1)} aria-label="Vorige">
          ←
        </Knop>
        <div className="flex-1 text-center text-white/60">
          {soort} {p + 1}/{idx.length}
        </div>
        <Knop variant="secundair" className="px-4" disabled={p === idx.length - 1} onClick={() => setPos(p + 1)} aria-label="Volgende">
          →
        </Knop>
      </div>
    </>
  )
}

/** Niemand van de twee kent het: zelfde plek, nieuw item. */
function NiemandWeetHet({ onClick, children, className = '' }: { onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-xl border-2 border-dashed border-white/20 px-3 py-3 text-lg font-bold text-white/75 active:bg-white/10 ${className}`}
    >
      🤷 Niemand weet het → {children}
    </button>
  )
}
