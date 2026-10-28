import { useState, type ReactNode } from 'react'
import { CONTENT_AANTAL, toonContent } from '../state/game'
import { CONTENT } from '../state/opdrachten'
import type { ContentBron } from '../types'
import { Knop, Modal } from './ui'

const KNOP_TEKST: Record<ContentBron, string> = {
  trivia: `Toon ${CONTENT_AANTAL} triviavragen`,
  hitster: `Toon ${CONTENT_AANTAL} nummers`,
  bekendePersonen: `Toon ${CONTENT_AANTAL} bekende personen`,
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
              <h3 className="font-display text-2xl">{KNOP_TEKST[bron].replace('Toon ', '')}</h3>
              <button className="rounded-xl px-3 py-2 text-white/60 active:bg-white/10" onClick={toonContent}>
                ↻ Nieuwe
              </button>
            </div>
            {(idx ?? []).map((i, n) => (
              <Item key={`${i}-${n}`} bron={bron} index={i} nr={n + 1} />
            ))}
          </div>
        )}
        <Knop variant="secundair" className="mt-4 w-full" onClick={() => setOpen(false)}>
          Sluiten
        </Knop>
      </Modal>
    </>
  )
}

function Item({ bron, index, nr }: { bron: ContentBron; index: number; nr: number }) {
  const [zichtbaar, setZichtbaar] = useState(false)
  let vraag: ReactNode
  let antwoord: ReactNode
  if (bron === 'trivia') {
    const t = CONTENT.trivia[index]
    vraag = t.vraag
    antwoord = t.antwoord
  } else if (bron === 'hitster') {
    const h = CONTENT.hitster[index]
    vraag = (
      <>
        {h.titel} <span className="text-white/60">– {h.artiest}</span>
        {h.link && (
          <a href={h.link} target="_blank" rel="noreferrer" className="ml-2 text-goud underline">
            ▶ luister
          </a>
        )}
      </>
    )
    antwoord = h.jaar
  } else {
    const p = CONTENT.bekendePersonen[index]
    vraag = p.naam
    antwoord = p.geboortedatum
  }
  return (
    <div className="rounded-2xl bg-nacht p-4">
      <div className="text-lg leading-snug">
        <span className="mr-2 font-black text-goud">{nr}.</span>
        {vraag}
      </div>
      <button
        onClick={() => setZichtbaar((z) => !z)}
        className={`mt-2 w-full rounded-xl px-3 py-2 text-left text-lg font-bold ${zichtbaar ? 'bg-neon/25 text-white' : 'bg-white/5 text-white/50'}`}
      >
        {zichtbaar ? antwoord : 'Tik om het antwoord te tonen'}
      </button>
    </div>
  )
}
