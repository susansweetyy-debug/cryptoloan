import { Hero } from '../components/Hero'
import { TrustStrip } from '../components/TrustStrip'
import { MarketRail } from '../components/MarketRail'
import { AppSection } from '../components/AppSection'
import { CardSection } from '../components/CardSection'
import { ProductTiles } from '../components/ProductTiles'
import { LevelUp } from '../components/LevelUp'
import { DiscoverTiles } from '../components/DiscoverTiles'
import { OnchainSection } from '../components/OnchainSection'
import { PartnersSection } from '../components/PartnersSection'
import { PlatformPaths } from '../components/PlatformPaths'
import { Faq } from '../components/Faq'

export function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <MarketRail />
      <AppSection />
      <CardSection />
      <ProductTiles />
      <LevelUp />
      <DiscoverTiles />
      <OnchainSection />
      <PartnersSection />
      <PlatformPaths />
      <Faq />
    </>
  )
}
