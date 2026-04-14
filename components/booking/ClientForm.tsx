'use client'

import { Input } from '@/components/ui/Input'
import { TextArea } from '@/components/ui/TextArea'

interface ClientFormProps {
  data: {
    name: string
    phone: string
    notes: string
  }
  onChange: (data: { name: string; phone: string; notes: string }) => void
}

export function ClientForm({ data, onChange }: ClientFormProps) {
  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl text-dark text-center">
        Tus datos
      </h2>

      <div className="space-y-4">
        <Input
          label="Nombre completo"
          type="text"
          placeholder="Ej: María García"
          value={data.name}
          onChange={(e) => onChange({ ...data, name: e.target.value })}
          required
        />

        <Input
          label="Teléfono / WhatsApp"
          type="tel"
          placeholder="Ej: 11 1234-5678"
          value={data.phone}
          onChange={(e) => onChange({ ...data, phone: e.target.value })}
          required
        />

        <TextArea
          label="Notas adicionales (opcional)"
          placeholder="Alguna preferencia o información importante..."
          value={data.notes}
          onChange={(e) => onChange({ ...data, notes: e.target.value })}
          rows={4}
        />
      </div>

      <div className="bg-primary/5 rounded-xl p-4 text-sm text-gray-600">
        <p className="font-medium text-dark mb-1">Importante:</p>
        <ul className="space-y-1 list-disc list-inside">
          <li>Tus datos son confidenciales</li>
          <li>Te contactaremos por WhatsApp para confirmar tu turno</li>
          <li>Se requiere seña para confirmar la reserva</li>
        </ul>
      </div>
    </div>
  )
}
