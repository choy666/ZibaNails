import { requireAdmin } from '@/lib/actions/auth'
import { AdminLayout } from '@/components/admin/AdminLayout'

export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAdmin()

  return <AdminLayout>{children}</AdminLayout>
}
