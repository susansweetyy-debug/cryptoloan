import { useState } from 'react'
import { faqs } from '../data/content'

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <h2 className="text-balance text-center text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[40px]">
          FAQ
        </h2>
        <p className="mx-auto mt-3 max-w-[560px] text-center text-[15px] leading-[22px] text-secondary">
          Les questions les plus fréquentes sur le prêt crypto et la garde de vos actifs.
        </p>

        <div className="mx-auto mt-10 max-w-[860px]">
          {faqs.map((faq, i) => {
            const isOpen = open === i
            return (
              <div key={faq.question} className="border-b border-white/8">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-start justify-between gap-6 py-5 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-[16px] leading-[22px] font-medium text-primary sm:text-[18px]">
                    {faq.question}
                  </span>
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 text-secondary transition-transform duration-300 ${
                      isOpen ? 'rotate-45' : ''
                    }`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
                      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-3 pb-6 pr-10">
                      {faq.answer.map((paragraph) => (
                        <p key={paragraph} className="text-[14px] leading-[22px] text-secondary sm:text-[15px]">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <p className="mt-10 text-center text-[15px] text-secondary">
          Vous avez d&apos;autres questions ?{' '}
          <a href="#contact" className="font-semibold text-brand-light hover:text-primary">
            Contactez-nous
          </a>
        </p>
      </div>
    </section>
  )
}
