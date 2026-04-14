import { LoginForm } from '@/components/admin/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl text-gradient font-semibold">
            Ziba Nails
          </h1>
          <p className="text-gray-600 mt-2">Panel de Administración</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
