export type UserRole = 'admin' | 'customer'

export type User = {
  email: string
  name: string
  role: UserRole
}

export type RegisteredCustomer = {
  email: string
  name: string
  password: string
  /** ISO timestamp when the account was created (registration or admin insert). */
  createdAt?: string
}
