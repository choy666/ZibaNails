import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import type { Service } from '@/db/schema'
import { formatPrice } from '@/lib/utils'
import { Clock } from 'lucide-react'

interface PricingProps {
  services: Service[]
}

export function Pricing({ services }: PricingProps) {
  const featuredServices = services.slice(0, 6)

  return (
    <section id="precios" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl text-dark mb-4">
            Precios
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Precios accesibles para todos nuestros servicios de belleza
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredServices.map((service) => (
            <Card key={service.id}>
              <CardHeader>
                <CardTitle className="text-lg">{service.name}</CardTitle>
                {service.description && (
                  <p className="text-sm text-gray-500">{service.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-display text-primary font-semibold">
                    {formatPrice(service.price)}
                  </span>
                  <div className="flex items-center space-x-1 text-gray-500 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{service.duration} min</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
