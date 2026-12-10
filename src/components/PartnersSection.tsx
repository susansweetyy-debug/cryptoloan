export function PartnersSection() {
  return (
    <section id="partenaires" className="bg-ink-900 py-16 sm:py-20 lg:py-24">
      <div className="container-content">
        <div className="rounded-[20px] bg-ink-850 p-8 sm:p-12 lg:p-16">
          <h2 className="text-balance max-w-[720px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[40px]">
            En partenariat avec des marques et institutions leaders pour rendre la crypto
            accessible à tous
          </h2>

          <a
            href="#partenaires"
            className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-light transition-colors hover:text-primary"
          >
            En savoir plus sur nos partenaires
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>

          {/* partner wall */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {['Northwind', 'Helios Pay', 'Vertex', 'Lumen', 'Orbit', 'Kestrel', 'Meridian', 'Solstice'].map(
              (name) => (
                <div
                  key={name}
                  className="flex h-[92px] items-center justify-center rounded-[12px] border border-white/6 bg-ink-800 text-[14px] font-semibold tracking-[0.2px] text-secondary transition-colors hover:border-white/15 hover:text-primary"
                >
                  {name}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
