import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Sparkles, Calendar, Heart } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      <div className="absolute inset-0 gradient-primary opacity-5" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary-light/10 rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-primary font-medium">Estudio de Belleza</span>
            <Sparkles className="w-5 h-5 text-primary" />
          </div>

          <h1 className="font-display text-5xl lg:text-7xl text-dark mb-6 leading-tight">
            Realza tu <span className="text-gradient">belleza</span> natural
          </h1>

          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Especialistas en uñas esculpidas, semipermanente y extensiones de pestañas.
            Transforma tu look con nuestros servicios personalizados.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/turno">
              <Button size="lg" className="w-full sm:w-auto">
                <Calendar className="w-5 h-5 mr-2" />
                Reservar Turno
              </Button>
            </Link>
            <Link href="#servicios">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Ver Servicios
              </Button>
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4 text-primary" />
              <span>Productos premium</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4 text-primary" />
              <span>Ambiente relajante</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4 text-primary" />
              <span>Profesionales certificadas</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
