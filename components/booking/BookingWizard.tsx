'use client'

import { useState } from 'react'
import { Service } from '@/db/schema'
import { ServiceSelector } from './ServiceSelector'
import { DatePicker } from './DatePicker'
import { TimeSlots } from './TimeSlots'
import { ClientForm } from './ClientForm'
import { Confirmation } from './Confirmation'
import { Button } from '@/components/ui/Button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type Step = 'service' | 'date' | 'time' | 'details' | 'confirmation'

interface BookingWizardProps {
  services: Service[]
}

export function BookingWizard({ services }: BookingWizardProps) {
  const [step, setStep] = useState<Step>('service')
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: '',
  })

  const steps: { id: Step; label: string }[] = [
    { id: 'service', label: 'Servicio' },
    { id: 'date', label: 'Fecha' },
    { id: 'time', label: 'Hora' },
    { id: 'details', label: 'Tus datos' },
    { id: 'confirmation', label: 'Confirmar' },
  ]

  const currentStepIndex = steps.findIndex((s) => s.id === step)

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setStep(steps[currentStepIndex + 1].id)
    }
  }

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setStep(steps[currentStepIndex - 1].id)
    }
  }

  const canProceed = () => {
    switch (step) {
      case 'service':
        return selectedService !== null
      case 'date':
        return selectedDate !== null
      case 'time':
        return selectedTime !== null
      case 'details':
        return formData.name.length >= 2 && formData.phone.length >= 8
      default:
        return true
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((s, index) => (
            <div key={s.id} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  index <= currentStepIndex
                    ? 'gradient-primary text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {index + 1}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 h-0.5 mx-2 ${
                    index < currentStepIndex ? 'bg-primary' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          {steps.map((s) => (
            <span key={s.id} className="w-8 text-center">
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-2xl shadow-pink p-6">
        {step === 'service' && (
          <ServiceSelector
            services={services}
            selected={selectedService}
            onSelect={setSelectedService}
          />
        )}

        {step === 'date' && selectedService && (
          <DatePicker
            service={selectedService}
            selected={selectedDate}
            onSelect={setSelectedDate}
          />
        )}

        {step === 'time' && selectedService && selectedDate && (
          <TimeSlots
            service={selectedService}
            date={selectedDate}
            selected={selectedTime}
            onSelect={setSelectedTime}
          />
        )}

        {step === 'details' && (
          <ClientForm
            data={formData}
            onChange={setFormData}
          />
        )}

        {step === 'confirmation' && selectedService && selectedDate && selectedTime && (
          <Confirmation
            service={selectedService}
            date={selectedDate}
            time={selectedTime}
            formData={formData}
          />
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={currentStepIndex === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Atrás
          </Button>

          {step !== 'confirmation' && (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
            >
              Siguiente
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
