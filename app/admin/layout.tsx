import { requireAuth } from '@/lib/actions/auth'
import { AdminLayout } from '@/components/admin/AdminLayout'

export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth()

  return <AdminLayout>{children}</AdminLayout>
}
