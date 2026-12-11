import { Button } from './ui/Button'
import { useT } from '../i18n'

/** Home hero: one clear loan promise and one direct application action. */
export function Hero() {
  const t = useT()

  return (
    <section className="relative isolate overflow-hidden bg-[#07142b]">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_18%,rgba(31,112,200,0.26),transparent_46%),linear-gradient(112deg,#07142b_0%,#0b1e3b_54%,#081329_100%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] [background-size:44px_44px]" />

      <div className="container-content flex min-h-[330px] items-center py-14 sm:min-h-[390px] sm:py-20">
        <div className="max-w-[920px]">
          <h1 className="text-balance text-[30px] leading-[1.17] font-normal tracking-[-0.025em] text-primary sm:text-[42px] lg:text-[48px]">
            {t('home.hero.prefix')}{' '}
            <strong className="font-bold text-white">{t('home.hero.amount')}</strong>{' '}
            {t('home.hero.suffix')}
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
