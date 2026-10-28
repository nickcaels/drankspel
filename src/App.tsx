import { motion } from 'framer-motion'
import { useState } from 'react'
import { Header } from './components/Header'
import { Scorebord } from './components/Scorebord'
import { useSpel } from './state/game'
import { Drinken } from './screens/Drinken'
import { Duel } from './screens/Duel'
import { Gokken } from './screens/Gokken'
import { Instellingen } from './screens/Instellingen'
import { Prebus } from './screens/Prebus'
import { Resultaat } from './screens/Resultaat'
import { Spelers } from './screens/Spelers'

export default function App() {
  const s = useSpel()
  const [instellingenOpen, setInstellingenOpen] = useState(false)
  const [scorebordOpen, setScorebordOpen] = useState(false)

  const scherm = instellingenOpen ? 'instellingen' : s.scherm
  // zelfde scherm met een nieuwe ronde krijgt ook een overgang
  const sleutel = `${scherm}-${s.rondeNr}`

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <Header onScorebord={() => setScorebordOpen(true)} onInstellingen={() => setInstellingenOpen((o) => !o)} />
      {/* enkel een inkomende overgang: snel na elkaar tikken (bv. 2x ongedaan) kan zo nooit blijven hangen */}
      <motion.main
        key={sleutel}
        className="flex flex-1 flex-col"
        initial={{ opacity: 0, x: 36 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        {scherm === 'instellingen' && <Instellingen onSluit={() => setInstellingenOpen(false)} />}
        {scherm === 'spelers' && <Spelers onInstellingen={() => setInstellingenOpen(true)} />}
        {scherm === 'duel' && <Duel />}
        {scherm === 'gokken' && <Gokken />}
        {scherm === 'resultaat' && <Resultaat />}
        {scherm === 'prebus' && <Prebus />}
        {scherm === 'drinken' && <Drinken />}
      </motion.main>
      <Scorebord open={scorebordOpen} onClose={() => setScorebordOpen(false)} />
    </div>
  )
}
