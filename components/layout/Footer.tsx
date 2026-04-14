import Link from 'next/link'
import { Phone, Instagram, MapPin, Clock } from 'lucide-react'
import type { BusinessConfig } from '@/db/schema'

interface FooterProps {
  config: BusinessConfig | null
}

export function Footer({ config }: FooterProps) {
  const whatsappNumber = config?.phone || ''
  const instagramHandle = config?.instagram || ''

  return (
    <footer className="bg-dark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-display text-2xl font-semibold mb-4">
              Ziba Nails
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Especialistas en uñas esculpidas, semipermanente y extensiones de pestañas.
              Resalta tu belleza natural.
            </p>
            {instagramHandle && (
              <a
                href={`https://instagram.com/${instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 text-primary hover:text-primary-light transition-colors"
              >
                <Instagram className="w-5 h-5" />
                <span>@{instagramHandle}</span>
              </a>
            )}
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {config?.address && (
                <li className="flex items-start space-x-2">
                  <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>{config.address}</span>
                </li>
              )}
              {whatsappNumber && (
                <li>
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 hover:text-primary transition-colors"
                  >
                    <Phone className="w-5 h-5 text-primary" />
                    <span>{whatsappNumber}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-semibold mb-4">Horarios</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {config?.workSchedule ? (
                Object.entries(config.workSchedule).map(([day, schedule]: [string, any]) => (
                  schedule.enabled && (
                    <li key={day} className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-primary" />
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
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Ziba Nails. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
