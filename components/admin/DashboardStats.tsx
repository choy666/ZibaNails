import { Card, CardContent } from '@/components/ui/Card'
import { Calendar, Clock, AlertCircle, CheckCircle2, Wallet } from 'lucide-react'

interface DashboardStatsProps {
  todayCount: number
  weekCount: number
  pendingCount: number
  confirmedCount?: number
  estimatedRevenue?: number
}

export function DashboardStats({
  todayCount,
  weekCount,
  pendingCount,
  confirmedCount = 0,
  estimatedRevenue = 0,
}: DashboardStatsProps) {
  const stats = [
    {
      label: 'Turnos hoy',
      value: todayCount,
      icon: Calendar,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Esta semana',
      value: weekCount,
      icon: Clock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Pendientes',
      value: pendingCount,
      icon: AlertCircle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      label: 'Confirmados',
      value: confirmedCount,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Ingresos est.',
      value: `$${estimatedRevenue.toLocaleString('es-AR')}`,
      icon: Wallet,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-display font-semibold text-dark">
                  {stat.value}
                </p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
