import { Button } from './ui/Button'
import { useT } from '../i18n'
import { useEffect, useState } from 'react'
import { fetchPublicPlatformSettings } from '../lib/platform-settings'

/** Home hero: one clear loan promise and one direct application action. */
export function Hero() {
  const t = useT()
  const [copy, setCopy] = useState<{ title: string; description: string } | null>(null)
  useEffect(() => { fetchPublicPlatformSettings().then(settings => setCopy({ title: settings.details.heroTitle, description: settings.details.heroDescription })).catch(() => setCopy(null)) }, [])

  return (
    <section className="relative isolate overflow-hidden bg-[#07142b]">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-[center_48%]" style={{ backgroundImage: "url('/images/home-loan-hero.jpg')" }} />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(4,12,28,0.94)_0%,rgba(4,12,28,0.78)_38%,rgba(4,12,28,0.22)_76%,rgba(4,12,28,0.12)_100%)] max-sm:bg-[linear-gradient(90deg,rgba(4,12,28,0.92)_0%,rgba(4,12,28,0.72)_66%,rgba(4,12,28,0.44)_100%)]" />

      <div className="container-content flex min-h-[330px] items-center py-14 sm:min-h-[390px] sm:py-20">
        <div className="max-w-[760px]">
          <h1 className="text-balance text-[30px] leading-[1.17] font-normal tracking-[-0.025em] text-primary sm:text-[42px] lg:text-[48px]">
            {copy?.title ? <><strong className="font-bold text-white">{copy.title}</strong>{' '}{copy.description}</> : <>{t('home.hero.prefix')}{' '}<strong className="font-bold text-white">{t('home.hero.amount')}</strong>{' '}{t('home.hero.suffix')}</>}
          </h1>
          <div className="mt-7">
            <Button href="/pret/demande" size="lg" className="min-w-[180px] rounded-full bg-white !text-[#075bea] hover:bg-blue-50">
              {t('home.hero.cta')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
