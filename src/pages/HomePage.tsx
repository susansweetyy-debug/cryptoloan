import { Hero } from '../components/Hero'
import { TrustStrip } from '../components/TrustStrip'
import { AppSection } from '../components/AppSection'
import { LoanSteps } from '../components/pret/LoanSteps'
import { RateTable } from '../components/pret/RateTable'
import { Faq } from '../components/Faq'

export function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <AppSection />
      <LoanSteps />
      <RateTable />
      <Faq />
    </>
  )
}
