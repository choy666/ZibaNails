import { Card, CardContent } from '@/components/ui/Card'
import { AlertCircle, Clock, CalendarX, Wallet } from 'lucide-react'

interface ConditionsProps {
  depositPercent: number
}

export function Conditions({ depositPercent }: ConditionsProps) {
  const conditions = [
    {
      icon: Wallet,
      title: 'Seña requerida',
      description: `Se requiere una seña del ${depositPercent}% para confirmar tu turno. El saldo se paga al finalizar el servicio.`,
    },
    {
      icon: CalendarX,
      title: 'Cancelaciones',
      description: 'Las cancelaciones deben realizarse con al menos 24 horas de anticipación para reprogramar el turno.',
    },
    {
      icon: Clock,
      title: 'Puntualidad',
      description: 'Por favor llega a tu hora. Si llegas más de 15 minutos tarde, podríamos necesitar reprogramar.',
    },
    {
      icon: AlertCircle,
      title: 'Medios de pago',
      description: 'Aceptamos efectivo, transferencia bancaria y Mercado Pago.',
    },
  ]

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl text-dark mb-4">
            Condiciones
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Por favor lee atentamente nuestras condiciones antes de reservar
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {conditions.map((condition, index) => (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <condition.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-dark mb-2">{condition.title}</h3>
                <p className="text-sm text-gray-600">{condition.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
