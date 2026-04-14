import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import type { BusinessConfig } from '@/db/schema'
import { MapPin, Phone } from 'lucide-react'

interface LocationProps {
  config: BusinessConfig | null
}

export function Location({ config }: LocationProps) {
  return (
    <section id="ubicacion" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl text-dark mb-4">
            Ubicación
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Visítanos en nuestro estudio
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Información de contacto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {config?.address && (
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600">{config.address}</span>
                </div>
              )}
              {config?.phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                  <a
                    href={`https://wa.me/${config.phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {config.phone}
                  </a>
                </div>
              )}
              <div className="pt-4">
                <h4 className="font-semibold text-dark mb-3">Horarios de atención</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  {config?.workSchedule ? (
                    Object.entries(config.workSchedule).map(([day, schedule]: [string, any]) => (
                      schedule.enabled && (
                        <li key={day} className="flex justify-between">
                          <span className="capitalize">{day}:</span>
                          <span>{schedule.open} - {schedule.close}</span>
                        </li>
                      )
                    ))
                  ) : (
                    <li>Consultar disponibilidad</li>
                  )}
                </ul>
              </div>
            </CardContent>
          </Card>

          <div className="h-96 rounded-2xl overflow-hidden bg-gray-100">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d52563.48442696465!2d-58.4622398!3d-34.5733487!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bcb59c94eb77a1%3A0x5d7526f8792a51e0!2sBuenos%20Aires%2C%20CABA!5e0!3m2!1ses!2sar!4v1704067200000!5m2!1ses!2sar"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicación"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
