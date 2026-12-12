import { useState, type ReactNode } from 'react'
import { CONTENT_AANTAL, toonContent, useSpel, vervangContent } from '../state/game'
import { naamVan } from '../screens/util'
import { CONTENT } from '../state/opdrachten'
import type { ContentBron } from '../types'
import { HitsterSpeler } from './HitsterSpeler'
import { PersoonRaden } from './PersoonRaden'
import { Knop, Modal } from './ui'

const KNOP_TEKST: Record<ContentBron, string> = {
  trivia: `Toon ${CONTENT_AANTAL} triviavragen`,
  hitster: 'Speel de nummers af 🎵',
  bekendePersonen: 'Wie is dit? 📸',
  wieBenIk: 'Toon de persoon 🤫',
}

const TITEL: Record<ContentBron, string> = {
  trivia: `${CONTENT_AANTAL} triviavragen`,
  hitster: 'Hitster',
  bekendePersonen: 'Wie is dit?',
  wieBenIk: 'Wie ben ik?',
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
            {bron === 'wieBenIk' && idx && idx.length > 0 && <WieBenIk i={idx[0]} />}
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

/** Eén persoon voor allebei de duellisten; enkel de groep kijkt naar de naam. */
function WieBenIk({ i }: { i: number }) {
  const s = useSpel()
  const [zien, setZien] = useState(false)
  const [beurt, setBeurt] = useState(0)
  const p = CONTENT.wieBenIk[i]
  const duo = s.ronde?.duo
  if (!p || !duo) return null
  return (
    <>
      <p className="text-center text-white/70">Duellisten: niet kijken! Enkel de groep ziet de naam.</p>
      {zien ? (
        <button onClick={() => setZien(false)} className="rounded-2xl bg-neon/25 px-4 py-6 text-center">
          <div className="font-display text-4xl leading-tight">{p.naam}</div>
          {p.info && <div className="mt-1 text-lg text-white/70">{p.info}</div>}
          <div className="mt-2 text-sm text-white/50">tik om te verbergen</div>
        </button>
      ) : (
        <button onClick={() => setZien(true)} className="kaart-rug rounded-2xl px-4 py-10 text-center text-xl font-bold text-white/90">
          Tik om de persoon te tonen
        </button>
      )}
      <NiemandWeetHet onClick={() => {
        setZien(false)
        vervangContent(0)
      }}>andere persoon</NiemandWeetHet>
      <div className="rounded-2xl bg-nacht p-4 text-center">
        <div className="text-sm font-bold tracking-widest text-white/50 uppercase">Aan de beurt</div>
        <div className="font-display text-3xl text-goud">{naamVan(s, duo[beurt])}</div>
        <div className="text-white/60">1 ja/nee-vraag, of een gok</div>
        <Knop variant="secundair" className="mt-3 w-full" onClick={() => setBeurt(1 - beurt)}>
          Beurt voorbij → {naamVan(s, duo[1 - beurt])}
        </Knop>
      </div>
    </>
  )
}
