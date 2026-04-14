'use client'

import { useState } from 'react'
import { Service } from '@/db/schema'
import { Button } from '@/components/ui/Button'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Calendar, Clock, User, Phone, FileText, CheckCircle, Loader2 } from 'lucide-react'
import { createAppointment } from '@/lib/actions/appointments'
import { formatPrice } from '@/lib/utils'
import { whatsappMessages, generateWhatsAppLink, getWhatsAppNumber } from '@/lib/whatsapp'

interface ConfirmationProps {
  service: Service
  date: Date
  time: string
  formData: {
    name: string
    phone: string
    notes: string
  }
}

export function Confirmation({ service, date, time, formData }: ConfirmationProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)

    // Combinar fecha y hora
    const [hours, minutes] = time.split(':').map(Number)
    const startAt = new Date(date)
    startAt.setHours(hours, minutes, 0, 0)

    const formDataObj = new FormData()
    formDataObj.append('serviceId', service.id.toString())
    formDataObj.append('customerName', formData.name)
    formDataObj.append('customerPhone', formData.phone)
    formDataObj.append('customerNotes', formData.notes)
    formDataObj.append('startAt', startAt.toISOString())

    const result = await createAppointment(formDataObj)

    if (result.error) {
      setError(result.error)
    } else {
      setIsSuccess(true)
    }

    setIsSubmitting(false)
  }

  const getWhatsAppLink = () => {
    const whatsappNumber = getWhatsAppNumber()
    if (!whatsappNumber) return '#'
    
    const message = whatsappMessages.newAppointment(
      service.name,
      format(date, 'EEEE d MMMM', { locale: es }),
      time
    )
    return generateWhatsAppLink(whatsappNumber, message)
  }

  if (isSuccess) {
    return (
      <div className="text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="font-display text-2xl text-dark">
          ¡Solicitud enviada!
        </h2>
        <p className="text-gray-600">
          Hemos recibido tu solicitud de turno. Te contactaremos por WhatsApp para confirmar.
        </p>
        <a
          href={getWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary inline-flex items-center"
        >
          Enviar mensaje por WhatsApp
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl text-dark text-center">
        Confirma tu turno
      </h2>

      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Calendar className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Servicio</p>
            <p className="font-medium text-dark">{service.name}</p>
            <p className="text-sm text-primary font-semibold">{formatPrice(service.price)}</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Clock className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Fecha y hora</p>
            <p className="font-medium text-dark">
              {format(date, 'EEEE, d MMMM', { locale: es })} a las {time}
            </p>
            <p className="text-sm text-gray-500">Duración: {service.duration} min</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Cliente</p>
            <p className="font-medium text-dark">{formData.name}</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Phone className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Teléfono</p>
            <p className="font-medium text-dark">{formData.phone}</p>
          </div>
        </div>

        {formData.notes && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Notas</p>
              <p className="font-medium text-dark">{formData.notes}</p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
          {error}
        </div>
      )}

      <Button
        onClick={handleConfirm}
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Enviando solicitud...
          </>
        ) : (
          'Confirmar solicitud'
        )}
      </Button>
    </div>
  )
}
