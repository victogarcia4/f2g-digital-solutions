'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/shared/lib/i18n'
import { loginAdmin } from '@/features/auth/actions'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const { language } = useTranslation()

  const [password, setPassword] = useState('')

  const [status, setStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error'
    message?: string
  }>({ type: 'idle' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus({ type: 'loading' })

    try {
      const result = await loginAdmin({ password })
      if (result.success) {
        setStatus({ type: 'success' })
        setPassword('')
        router.push('/dashboard')
        router.refresh()
      } else {
        setStatus({
          type: 'error',
          message: result.error || 'Contraseña incorrecta.'
        })
      }
    } catch {
      setStatus({
        type: 'error',
        message: 'Ocurrió un error inesperado. Intente de nuevo.'
      })
    }
  }

  return (
    <main className="min-h-screen bg-darkBg text-white relative bg-grid-pattern overflow-hidden flex items-center justify-center p-6">

      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-15%] w-[400px] h-[400px] rounded-full bg-accentPurple opacity-20 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-15%] w-[450px] h-[450px] rounded-full bg-accentIndigo opacity-15 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-sm relative z-10">

        {/* F2G Branding Header */}
        <div className="flex flex-col items-center gap-2 mb-8">
          <Link href="/" className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center font-bold text-2xl shadow-neon-purple tracking-tight transform hover:scale-105 transition-transform duration-300">
            F2G
          </Link>
          <h1 className="font-extrabold text-2xl tracking-tight mt-2">
            F2G <span className="text-gradient">Digital</span> Solutions
          </h1>
          <p className="text-textMuted text-xs font-semibold uppercase tracking-wider mt-1">
            🔒 {language === 'en' ? 'Secure Admin Access' : 'Acceso de Administrador'}
          </p>
        </div>

        {/* Glassmorphism Login Panel */}
        <div className="glass-panel border border-darkBorder rounded-3xl p-8 shadow-glass">

          <h2 className="text-xl font-bold mb-2 text-center">
            {language === 'en' ? 'Admin Portal' : 'Portal de Administrador'}
          </h2>
          <p className="text-textMuted text-xs text-center mb-8">
            {language === 'en' ? 'Enter your access password to continue' : 'Ingresa tu contraseña para continuar'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            {status.type === 'error' && (
              <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 font-semibold text-xs">
                ⚠️ {status.message}
              </div>
            )}

            {/* Password field only */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-textMuted uppercase tracking-wider">
                {language === 'en' ? 'Access Password' : 'Contraseña de Acceso'}
              </label>
              <input
                type="password"
                name="password"
                required
                autoFocus
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full px-4 py-3.5 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm transition-colors tracking-widest"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={status.type === 'loading' || password.length === 0}
              className="w-full py-4 rounded-xl bg-gradient-primary hover:shadow-neon-purple font-extrabold text-sm transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {status.type === 'loading' ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  {language === 'en' ? 'Verifying...' : 'Verificando...'}
                </>
              ) : (
                <>
                  <span>🔐</span>
                  {language === 'en' ? 'Enter Admin Panel' : 'Ingresar al Panel'}
                </>
              )}
            </button>

          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-textMuted hover:text-accentPurple font-semibold transition-colors">
              ← {language === 'en' ? 'Return to Homepage' : 'Volver a la Página Principal'}
            </Link>
          </div>

        </div>

      </div>

    </main>
  )
}
