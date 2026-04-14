export function generateWhatsAppLink(
  phone: string,
  message: string
): string {
  const cleanPhone = phone.replace(/\D/g, '')
  const encodedMessage = encodeURIComponent(message)
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`
}

export function getWhatsAppNumber(): string {
  return process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''
}

export function getInstagramHandle(): string {
  return process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || ''
}

export const whatsappMessages = {
  newAppointment: (
    serviceName: string,
    date: string,
    time: string
  ): string => {
    return `Hola! Solicité un turno para ${serviceName} el ${date} a las ${time}. Espero su confirmación. 🌸`
  },

  approvedAppointment: (
    serviceName: string,
    date: string,
    time: string,
    depositPercent: number = 50
  ): string => {
    return `¡Hola! Tu turno para ${serviceName} fue confirmado para ${date} a las ${time}. Por favor realiza la seña del ${depositPercent}% para asegurar tu lugar. 💅`
  },

  rejectedAppointment: (
    date: string,
    reason?: string
  ): string => {
    const baseMessage = `Hola, lamentablemente no podemos confirmar tu turno para ${date}.`
    const reasonText = reason ? ` ${reason}` : ''
    const ending = ' ¿Te gustaría reagendar?'
    return `${baseMessage}${reasonText}${ending}`
  },

  generalInquiry: (): string => {
    return 'Hola! Me gustaría consultar sobre... 💕'
  },
}
