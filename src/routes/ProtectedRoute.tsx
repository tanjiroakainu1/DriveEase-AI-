import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import type { UserRole } from '../auth/types'

type Props = {
  role: UserRole
  children: ReactNode
}

export function ProtectedRoute({ role, children }: Props) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (user.role !== role) {
    const fallback = user.role === 'admin' ? '/admin' : '/customer'
    return <Navigate to={fallback} replace />
  }

  return <>{children}</>
}
