export const dynamic = 'force-dynamic'

import { BookingWizard } from '@/components/booking/BookingWizard'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { getServices } from '@/lib/actions/services'
import { getBusinessConfig } from '@/lib/actions/config'

export default async function TurnoPage() {
  const services = await getServices()
  const config = await getBusinessConfig()

  return (
    <>
      <Header />
      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl text-dark mb-4">
              Reservar Turno
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Completa el siguiente formulario para solicitar tu turno.
              Te contactaremos por WhatsApp para confirmar.
            </p>
          </div>

          <BookingWizard services={services} />

          {config?.depositPercent && (
            <p className="text-center text-sm text-gray-500 mt-8">
              * Se requiere una seña del {config.depositPercent}% para confirmar el turno
            </p>
          )}
        </div>
      </main>
      <Footer config={config} />
    </>
  )
}
