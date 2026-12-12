import { useT } from '../i18n'

export function Footer() {
  const t = useT()

  return (
    <footer className="bg-ink-900 pt-8 sm:pt-10">
      <div className="container-content">
        <div className="border-t border-white/8 py-6">
          <p className="text-[13px] leading-5 text-muted">{t('footer.copyright')}</p>
          <p className="mt-2 max-w-3xl text-[12px] leading-5 text-muted">{t('footer.disclaimer')}</p>
        </div>
      </div>
    </footer>
  )
}
