'use server'

import { cookies } from 'next/headers'

export async function loginAdmin(formData: { password: string }) {
  const password = formData.password

  if (password === 'eltejanoveneko') {
    const cookieStore = await cookies()
    cookieStore.set('f2g-admin-session', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 // 1 day
    })
    return { success: true }
  }

  return { success: false, error: 'Contraseña incorrecta / Wrong password' }
}

export async function logoutAdmin() {
  const cookieStore = await cookies()
  cookieStore.delete('f2g-admin-session')
  return { success: true }
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies()
  const session = cookieStore.get('f2g-admin-session')
  return session?.value === 'true'
}
