export const dynamic = 'force-dynamic'

import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Hero } from '@/components/landing/Hero'
import { Services } from '@/components/landing/Services'
import { Pricing } from '@/components/landing/Pricing'
import { Conditions } from '@/components/landing/Conditions'
import { Location } from '@/components/landing/Location'
import { getServices } from '@/lib/actions/services'
import { getBusinessConfig } from '@/lib/actions/config'

export default async function Home() {
  const [services, config] = await Promise.all([
    getServices(),
    getBusinessConfig(),
  ])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Services services={services} />
        <Pricing services={services} />
        <Conditions depositPercent={config?.depositPercent || 50} />
        <Location config={config} />
      </main>
      <Footer config={config} />
    </>
  )
}
