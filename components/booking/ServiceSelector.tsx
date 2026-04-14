import { Service } from '@/db/schema'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatPrice } from '@/lib/utils'
import { Clock, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ServiceSelectorProps {
  services: Service[]
  selected: Service | null
  onSelect: (service: Service) => void
}

const categoryLabels: Record<string, string> = {
  unas: 'Uñas',
  pestanas: 'Pestañas',
  combos: 'Combos',
}

export function ServiceSelector({ services, selected, onSelect }: ServiceSelectorProps) {
  const servicesByCategory = services.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = []
    }
    acc[service.category].push(service)
    return acc
  }, {} as Record<string, Service[]>)

  return (
    <div className="space-y-8">
      <h2 className="font-display text-2xl text-dark text-center">
        Selecciona un servicio
      </h2>

      {Object.entries(servicesByCategory).map(([category, categoryServices]) => (
        <div key={category}>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">
            {categoryLabels[category] || category}
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {categoryServices.map((service) => (
              <Card
                key={service.id}
                className={cn(
                  'cursor-pointer transition-all duration-200',
                  selected?.id === service.id
                    ? 'ring-2 ring-primary shadow-pink'
                    : 'hover:shadow-pink'
                )}
                onClick={() => onSelect(service)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-dark">{service.name}</h4>
                        {selected?.id === service.id && (
                          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      {service.description && (
                        <p className="text-sm text-gray-500 mt-1">
                          {service.description}
                        </p>
                      )}
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{service.duration} min</span>
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-display text-primary font-semibold">
                        {formatPrice(service.price)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
