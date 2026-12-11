import { useEffect, useState } from 'react'
import { SupportPanel } from './game/SupportPanel'
import { fetchGameConfig, type SupportChannel } from '../lib/game-api'
import { useT } from '../i18n'

/**
 * Contact : le panneau de support s'ouvre en surimpression, depuis le menu ou
 * le bouton de profil. Rien n'est posé en permanence sur les pages.
 */
export function SupportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT()
  const [channels, setChannels] = useState<SupportChannel[]>([])

  useEffect(() => {
    if (!open) return
    fetchGameConfig()
      .then(({ config }) => setChannels(config.support.channels))
      .catch(() => undefined)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('game.support.dock.title')}
    >
      <div
        className="w-full max-w-[420px] overflow-hidden rounded-t-[20px] border border-white/10 bg-ink-900 sm:rounded-[20px]"
        onClick={(event) => event.stopPropagation()}
      >
        <SupportPanel channels={channels} onClose={onClose} />
      </div>
    </div>
  )
}
