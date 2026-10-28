import { AnimatePresence, motion } from 'framer-motion'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primair' | 'secundair' | 'gevaar' | 'goud' | 'groen' | 'stil'

const VARIANTEN: Record<Variant, string> = {
  groen: 'bg-emerald-500 text-nacht shadow-[0_6px_0_#047857] active:shadow-[0_2px_0_#047857]',
  primair: 'bg-neon text-white shadow-[0_6px_0_#6b21a8] active:shadow-[0_2px_0_#6b21a8]',
  goud: 'bg-goud text-nacht shadow-[0_6px_0_#a16207] active:shadow-[0_2px_0_#a16207]',
  gevaar: 'bg-roos text-white shadow-[0_6px_0_#9f1239] active:shadow-[0_2px_0_#9f1239]',
  secundair: 'bg-paneel text-white border-2 border-rand',
  stil: 'bg-transparent text-white/70',
}

export function Knop({
  variant = 'primair',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`min-h-14 rounded-2xl px-5 py-3 text-xl font-extrabold transition active:translate-y-1 disabled:opacity-35 disabled:active:translate-y-0 ${VARIANTEN[variant]} ${className}`}
    />
  )
}

export function Modal({ open, onClose, children }: { open: boolean; onClose?: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="safe-pb max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-rand bg-paneel p-5"
            initial={{ y: 60, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 60, scale: 0.96 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function VsTitel({ a, b }: { a: string; b: string }) {
  return (
    <div className="flex items-center justify-center gap-3 text-center">
      <span className="min-w-0 flex-1 truncate text-right font-display text-3xl text-white">{a}</span>
      <span className="shrink-0 rotate-[-6deg] rounded-xl bg-roos px-2.5 py-1 font-display text-xl text-white shadow-lg">
        VS
      </span>
      <span className="min-w-0 flex-1 truncate text-left font-display text-3xl text-white">{b}</span>
    </div>
  )
}
