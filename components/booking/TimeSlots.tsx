'use client'

import { Service } from '@/db/schema'
import { Button } from '@/components/ui/Button'
import { Clock } from 'lucide-react'
import { format, addMinutes } from 'date-fns'
import { es } from 'date-fns/locale'

interface TimeSlotsProps {
  service: Service
  date: Date
  selected: string | null
  onSelect: (time: string) => void
}

// Horarios de ejemplo - en producción vendrían de la API basado en disponibilidad real
const generateTimeSlots = (duration: number): string[] => {
  const slots: string[] = []
  let current = new Date()
  current.setHours(9, 0, 0, 0) // Inicia a las 9:00
  
  const end = new Date()
  end.setHours(18, 0, 0, 0) // Termina a las 18:00
  
  while (current < end) {
    slots.push(format(current, 'HH:mm'))
    current = addMinutes(current, 30) // Slots cada 30 min
  }
  
  return slots
}

export function TimeSlots({ service, date, selected, onSelect }: TimeSlotsProps) {
  const timeSlots = generateTimeSlots(service.duration)

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl text-dark text-center">
        Selecciona un horario
      </h2>

      <p className="text-center text-sm text-gray-600">
        Duración del servicio:{' '}
        <span className="font-medium text-primary">{service.duration} minutos</span>
      </p>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {timeSlots.map((time) => (
          <button
            key={time}
            onClick={() => onSelect(time)}
            className={`
              flex items-center justify-center space-x-2 px-4 py-3 rounded-xl
              border-2 transition-all duration-200
              ${selected === time
                ? 'border-primary bg-primary text-white'
                : 'border-gray-200 hover:border-primary/50 hover:bg-primary/5'
              }
            `}
          >
            <Clock className={`w-4 h-4 ${selected === time ? 'text-white' : 'text-primary'}`} />
            <span className="font-medium">{time}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
