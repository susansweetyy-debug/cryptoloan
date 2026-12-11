import { Hero } from '../components/Hero'
import { TrustStrip } from '../components/TrustStrip'
import { AppSection } from '../components/AppSection'

/**
 * Accueil volontairement compact : le déroulé de la demande, la grille des
 * taux et la FAQ vivent sur la page « Crypto loan », où ils restent
 * accessibles depuis le menu et le pied de page.
 */
export function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <AppSection />
    </>
  )
}
