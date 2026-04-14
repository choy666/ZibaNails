'use client'

import { Service } from '@/db/schema'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, getDay } from 'date-fns'
import { es } from 'date-fns/locale'

interface DatePickerProps {
  service: Service
  selected: Date | null
  onSelect: (date: Date) => void
}

export function DatePicker({ service, selected, onSelect }: DatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [availableDates, setAvailableDates] = useState<Date[]>([])

  useEffect(() => {
    // Simular días disponibles (en producción esto vendría de la API)
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    const days = eachDayOfInterval({ start, end })
    
    // Filtrar fines de semana como ejemplo
    const available = days.filter(day => {
      const dayOfWeek = getDay(day)
      return dayOfWeek !== 0 // Excluir domingos
    })
    
    setAvailableDates(available)
  }, [currentMonth])

  const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startDay = getDay(monthStart)

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl text-dark text-center">
        Selecciona una fecha
      </h2>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <span className="font-semibold text-dark capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: es })}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Week days */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-gray-500 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty cells for start of month */}
          {Array.from({ length: startDay }).map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square" />
          ))}

          {days.map((day) => {
            const isAvailable = availableDates.some(d => isSameDay(d, day))
            const isSelected = selected && isSameDay(day, selected)
            const isCurrentMonth = isSameMonth(day, currentMonth)

            return (
              <button
                key={day.toISOString()}
                onClick={() => isAvailable && onSelect(day)}
                disabled={!isAvailable || !isCurrentMonth}
                className={`
                  aspect-square rounded-lg text-sm font-medium transition-all
                  ${isSelected
                    ? 'gradient-primary text-white'
                    : isAvailable && isCurrentMonth
                    ? 'hover:bg-primary/10 text-dark'
                    : 'text-gray-300 cursor-not-allowed'
                  }
                  ${isToday(day) && !isSelected ? 'ring-2 ring-primary/30' : ''}
                `}
              >
                {format(day, 'd')}
              </button>
            )
          })}
        </div>
      </div>

      {selected && (
        <p className="text-center text-sm text-gray-600">
          Fecha seleccionada:{' '}
          <span className="font-medium text-primary">
            {format(selected, 'EEEE, d MMMM', { locale: es })}
          </span>
        </p>
      )}
    </div>
  )
}
