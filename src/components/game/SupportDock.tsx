import { useCallback, useEffect, useState } from 'react'
import {
  fetchSupportMessages,
  sendSupportMessage,
  type SupportChannel,
  type SupportMessage,
} from '../../lib/game-api'
import { useT } from '../../i18n'

/**
 * Dock de support : bouton flottant, canaux de contact (WhatsApp, Telegram,
 * e-mail, Signal) et messagerie en direct avec le service client.
 */
export function SupportDock({ channels }: { channels: SupportChannel[] }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<SupportMessage[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const { messages: list } = await fetchSupportMessages()
      setMessages(list)
    } catch {
      /* la messagerie reste utilisable même si l'historique ne se charge pas */
    }
  }, [])

  useEffect(() => {
    if (!open) return
    void load()
    const timer = window.setInterval(() => void load(), 15_000)
    return () => window.clearInterval(timer)
  }, [open, load])

  const send = async () => {
    const clean = text.trim()
    if (!clean) return
    setBusy(true)
    setError(null)
    try {
      const { messages: list } = await sendSupportMessage(clean)
      setMessages(list)
      setText('')
    } catch (e) {
      setError(e instanceof Error ? e.message : t('game.support.dock.sendError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {/* Panneau */}
      {open && (
        <div className="fixed right-4 bottom-24 z-50 flex max-h-[70vh] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[16px] border border-white/10 bg-ink-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
            <div>
              <p className="text-[13px] font-semibold text-primary">{t('game.support.dock.title')}</p>
              <p className="text-[11px] text-muted">{t('game.support.dock.reply')}</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label={t('game.support.dock.close')}
              className="flex h-8 w-8 items-center justify-center rounded-full text-secondary transition-colors hover:bg-white/10 hover:text-primary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Canaux */}
          <div className="grid grid-cols-2 gap-2 border-b border-white/8 p-3">
            {channels.map((channel) => (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-[10px] border border-white/10 px-3 py-2 text-[11px] text-secondary transition-colors hover:border-brand/50 hover:text-primary"
              >
                <span className="block font-semibold text-primary">{channel.label}</span>
                <span className="mt-0.5 block truncate text-muted">{channel.value}</span>
              </a>
            ))}
          </div>

          {/* Fil de discussion */}
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {messages.length === 0 && (
              <p className="text-[12px] leading-4 text-muted">{t('game.support.dock.empty')}</p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-[12px] px-3 py-2 text-[12px] leading-[17px] ${
                  m.author === 'player'
                    ? 'ml-auto bg-brand/20 text-primary'
                    : 'bg-white/[0.05] text-secondary'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          {/* Saisie */}
          <div className="border-t border-white/8 p-3">
            {error && <p className="mb-2 text-[11px] text-negative">{error}</p>}
            <div className="flex items-center gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void send()
                }}
                placeholder={t('game.support.dock.placeholder')}
                className="h-10 flex-1 rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-primary placeholder:text-muted focus:border-brand/60 focus:outline-none"
              />
              <button
                onClick={() => void send()}
                disabled={busy || !text.trim()}
                className="h-10 shrink-0 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {t('game.support.dock.send')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bouton flottant */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t('game.support.dock.title')}
        className="fixed right-4 bottom-4 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-brand text-primary shadow-[0_12px_32px_-8px_rgba(17,153,250,0.85)] transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
          <path
            d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v9Z"
            strokeLinejoin="round"
          />
          <path d="M8 10h8M8 13h5" strokeLinecap="round" />
        </svg>
      </button>
    </>
  )
}
