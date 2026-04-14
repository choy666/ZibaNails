import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import type { Service } from '@/db/schema'
import { Sparkles, Eye, Palette } from 'lucide-react'

interface ServicesProps {
  services: Service[]
}

const categoryIcons = {
  unas: Palette,
  pestanas: Eye,
  combos: Sparkles,
}

const categoryLabels = {
  unas: 'Uñas',
  pestanas: 'Pestañas',
  combos: 'Combos',
}

export function Services({ services }: ServicesProps) {
  const servicesByCategory = services.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = []
    }
    acc[service.category].push(service)
    return acc
  }, {} as Record<string, Service[]>)

  return (
    <section id="servicios" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl text-dark mb-4">
            Nuestros Servicios
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Ofrecemos una amplia gama de servicios de belleza para realzar tu look natural
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {Object.entries(servicesByCategory).map(([category, categoryServices]) => {
            const Icon = categoryIcons[category as keyof typeof categoryIcons] || Sparkles
            const label = categoryLabels[category as keyof typeof categoryLabels] || category

            return (
              <Card key={category} className="text-center">
                <CardHeader>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full gradient-primary flex items-center justify-center">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle>{label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {categoryServices.slice(0, 4).map((service) => (
                      <li key={service.id} className="text-gray-600">
                        {service.name}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
