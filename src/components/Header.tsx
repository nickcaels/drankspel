import { ongedaanMaken, useKanOngedaan, useSpel } from '../state/game'

export function Header({ onScorebord, onInstellingen }: { onScorebord: () => void; onInstellingen: () => void }) {
  const s = useSpel()
  const kanOngedaan = useKanOngedaan()
  return (
    <header className="safe-pt flex items-center gap-2 px-4 pb-2">
      <div className="min-w-0 flex-1">
        <div className="font-display text-2xl tracking-tight text-goud">DUEL</div>
        {s.rondeNr > 0 && <div className="text-sm text-white/60">Ronde {s.rondeNr}</div>}
      </div>
      <IconKnop label="Ongedaan maken" onClick={ongedaanMaken} disabled={!kanOngedaan}>
        ↶
      </IconKnop>
      <IconKnop label="Scorebord" onClick={onScorebord} disabled={s.spelers.length === 0}>
        🏆
      </IconKnop>
      <IconKnop label="Instellingen" onClick={onInstellingen}>
        ⚙
      </IconKnop>
    </header>
  )
}

function IconKnop(props: { label: string; onClick: () => void; disabled?: boolean; children: string }) {
  return (
    <button
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
      disabled={props.disabled}
      className="grid size-12 place-items-center rounded-xl border-2 border-rand bg-paneel text-2xl active:scale-95 disabled:opacity-30"
    >
      {props.children}
    </button>
  )
}
