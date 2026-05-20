'use client'

import React, { useState, useEffect } from 'react'
import { useTranslation, Language } from '@/shared/lib/i18n'
import { submitLead, LeadInput } from '@/features/leads/actions'
import Link from 'next/link'

const CITY_COORDINATES: Record<string, { name: string; trades: string; esTrades: string; hook: string; esHook: string }> = {
  'manor': {
    name: 'Manor',
    trades: 'Construction, Drywall, and Concrete',
    esTrades: 'Construcción, Drywall y Concreto',
    hook: 'Rapidly growing residential areas need licensed drywall, framing, and concrete specialists today.',
    esHook: 'Las áreas residenciales en rápido crecimiento necesitan especialistas con licencia en drywall, estructuras y concreto hoy mismo.'
  },
  'kyle': {
    name: 'Kyle',
    trades: 'Plumbing, HVAC, and Residential Builders',
    esTrades: 'Plomería, HVAC y Constructores Residenciales',
    hook: 'Kyle is booming. Homeowners are actively looking for reliable local plumbers and AC technicians.',
    esHook: 'Kyle está en auge. Los propietarios buscan activamente plomeros locales confiables y técnicos de aire acondicionado.'
  },
  'buda': {
    name: 'Buda',
    trades: 'Electricians, Landscaping, and Pest Control',
    esTrades: 'Electricistas, Jardinería y Control de Plagas',
    hook: 'Dominate organic local searches when Buda homeowners look for certified tree care and electrical upgrades.',
    esHook: 'Domina las búsquedas locales orgánicas cuando los propietarios en Buda busquen cuidado de árboles certificado y mejoras eléctricas.'
  },
  'pflugerville': {
    name: 'Pflugerville',
    trades: 'Auto Repair, Handymen, and Locksmiths',
    esTrades: 'Talleres Mecánicos, Handymen y Cerrajería',
    hook: 'Capture immediate high-intent calls for tow services, break fixes, and lock emergency calls.',
    esHook: 'Captura llamadas inmediatas de alta intención para servicios de remolque, reparaciones mecánicas y emergencias de cerrajería.'
  },
  'cedar-park': {
    name: 'Cedar Park',
    trades: 'Large HVAC Crews, Pool Construction, and Renovators',
    esTrades: 'Equipos de HVAC Grandes, Construcción de Albercas y Remodelación',
    hook: 'Stand out in an affluent market with a high-end web presence displaying certified badges and warranties.',
    esHook: 'Destaca en un mercado de alto poder adquisitivo con una presencia web premium que muestre certificados y garantías.'
  },
  'sunset-valley': {
    name: 'Sunset Valley',
    trades: 'Retail Contracting, Commercial Remodeling, and Painters',
    esTrades: 'Contratación Comercial, Remodelación de Tiendas y Pintores',
    hook: 'Secure high-value commercial bids and local home painting projects with a fast, professional portal.',
    esHook: 'Asegura licitaciones comerciales de alto valor y proyectos locales de pintura residencial con un portal rápido y profesional.'
  },
  'bee-cave': {
    name: 'Bee Cave',
    trades: 'Premium Landscaping, Custom Home Builders, and Electricians',
    esTrades: 'Jardinería de Lujo, Constructores Personalizados y Electricistas',
    hook: 'Elite homeowners expect elite websites. Show off your portfolio with stunning Dribbble-style grid layouts.',
    esHook: 'Los propietarios premium esperan sitios web premium. Muestra tu portafolio con cuadrículas de diseño espectaculares estilo Dribbble.'
  },
  'lakeway': {
    name: 'Lakeway',
    trades: 'Boat Repairs, Luxury Pool Services, and HVAC Maintenance',
    esTrades: 'Reparación de Botes, Servicios de Alberca de Lujo y Mantenimiento HVAC',
    hook: 'Keep your service fleet busy all year round with automated scheduling and map pack dominance.',
    esHook: 'Mantén tu flota de servicio ocupada todo el año con agenda automatizada y dominancia en Google Maps.'
  },
  'west-lake-hills': {
    name: 'West Lake Hills',
    trades: 'High-end Remodeling, Smart Home Integrators, and Specialty Trades',
    esTrades: 'Remodelaciones de Alto Nivel, Integradores de Casas Inteligentes y Oficios de Especialidad',
    hook: 'Target high-budget residential renovations. Your web design should reflect the luxury quality of your work.',
    esHook: 'Apunta a renovaciones residenciales de alto presupuesto. Tu diseño web debe reflejar la calidad de lujo de tu trabajo.'
  },
  'rollingwood': {
    name: 'Rollingwood',
    trades: 'Custom Renovations, Interior Trades, and Specialty Plumbing',
    esTrades: 'Renovaciones Personalizadas, Oficios de Interiores y Plomería Especializada',
    hook: 'Capture premium clients looking for architectural finishes and custom contractor solutions.',
    esHook: 'Atrae clientes premium que buscan acabados arquitectónicos y soluciones de plomería y construcción a la medida.'
  }
}

/**
 * Parses any incoming slug into a clean city key.
 * Handles slugs like:
 *   - "services-in-manor-tx" → "manor"
 *   - "services-in-cedar-park-tx" → "cedar-park"
 *   - "services-in-west-lake-hills-tx" → "west-lake-hills"
 *   - "manor" → "manor" (direct key fallback)
 */
function parseCityKey(slug: string): string {
  const lowerSlug = slug.toLowerCase()
  // Strip "services-in-" prefix and "-tx" suffix
  if (lowerSlug.startsWith('services-in-') && lowerSlug.endsWith('-tx')) {
    return lowerSlug.slice('services-in-'.length, lowerSlug.length - '-tx'.length)
  }
  // If the slug is already a raw city key, return it directly
  return lowerSlug
}

/** Generates a human-readable city name from a raw slug (fallback) */
function slugToName(slug: string): string {
  return slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export default function CityPage({ params }: { params: Promise<{ city: string }> | { city: string } }) {
  const { language, t, toggleLanguage } = useTranslation()
  const [rawSlug, setRawSlug] = useState('services-in-pflugerville-tx')

  // Handle both sync and async params (Next.js 15/16 compatibility)
  useEffect(() => {
    if (params) {
      if (params instanceof Promise) {
        params.then(res => setRawSlug(res.city))
      } else {
        setRawSlug((params as { city: string }).city)
      }
    }
  }, [params])

  const cityKey = parseCityKey(rawSlug)
  const cityData = CITY_COORDINATES[cityKey] || {
    name: slugToName(cityKey),
    trades: 'HVAC, Plumbing, and Electrical Services',
    esTrades: 'Servicios de HVAC, Plomería y Electricidad',
    hook: 'Dominate local organic searches and gain a massive advantage over local competitors.',
    esHook: 'Domina las búsquedas locales orgánicas y gana una gran ventaja sobre tus competidores de la zona.'
  }

  // Lead Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: cityData.name,
    trade: 'hvac',
    message: ''
  })

  // Sync form city when parameters load
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      city: cityData.name
    }))
  }, [cityData.name])

  const [formStatus, setFormStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error'
    message?: string
  }>({ type: 'idle' })

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormStatus({ type: 'loading' })

    const payload: LeadInput = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      city: formData.city,
      trade: t.contact.trades[formData.trade as keyof typeof t.contact.trades] || formData.trade,
      message: formData.message,
      langPref: language
    }

    try {
      const result = await submitLead(payload)
      if (result.success) {
        setFormStatus({
          type: 'success',
          message: t.contact.success
        })
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          city: cityData.name,
          trade: 'hvac',
          message: ''
        })
      } else {
        setFormStatus({
          type: 'error',
          message: result.error || t.contact.error
        })
      }
    } catch {
      setFormStatus({
        type: 'error',
        message: t.contact.error
      })
    }
  }

  return (
    <main className="min-h-screen bg-darkBg text-white relative bg-grid-pattern overflow-hidden">

      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-10%] left-[-15%] w-[450px] h-[450px] rounded-full bg-accentPurple opacity-15 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accentGreen opacity-10 blur-[130px] pointer-events-none"></div>

      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-darkBorder py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link href="/" className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center font-bold text-lg shadow-neon-purple">
            F2G
          </Link>
          <Link href="/" className="font-extrabold text-xl tracking-tight hidden sm:block">
            F2G <span className="text-gradient">Digital</span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/" className="px-4 py-2 rounded-xl border border-darkBorder hover:bg-white/5 transition-all text-sm font-semibold">
            ← {language === 'en' ? 'Back Home' : 'Volver al Inicio'}
          </Link>
          <button
            onClick={toggleLanguage}
            className="px-4 py-2 rounded-xl border border-darkBorder hover:bg-white/5 transition-all font-semibold text-sm"
          >
            🌐 {t.nav.toggleLang}
          </button>
        </div>
      </nav>

      {/* Dynamic SEO Hero Section */}
      <section className="relative pt-24 pb-16 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">

        {/* City Indicator Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accentGreen/30 bg-accentGreen/5 text-accentGreen text-sm font-bold tracking-wide mb-8">
          📍 {language === 'en' ? `Target City: ${cityData.name}, Texas` : `Ciudad Objetivo: ${cityData.name}, Texas`}
        </div>

        {/* Dynamic SEO Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-5xl leading-tight mb-8">
          {language === 'en' ? (
            <>
              Bilingual Web Design &amp; SEO for <span className="text-gradient font-black">{cityData.name} Trades</span>
            </>
          ) : (
            <>
              Diseño Web y SEO Bilingüe para <span className="text-gradient font-black">Contratistas de {cityData.name}</span>
            </>
          )}
        </h1>

        {/* Dynamic SEO Subhead */}
        <p className="text-lg sm:text-xl text-textMuted max-w-3xl leading-relaxed mb-8">
          {language === 'en'
            ? `Dominate high-ticket local search terms in ${cityData.name}. We specifically optimize Google Map Pack rankings and high-speed responsive code for ${cityData.trades} services.`
            : `Domina los términos de búsqueda local más rentables en ${cityData.name}. Optimizamos específicamente perfiles de Google Maps y código responsivo veloz para servicios de ${cityData.esTrades}.`}
        </p>

        {/* Dynamic Local Hook */}
        <div className="p-6 rounded-2xl bg-white/5 border border-darkBorder max-w-3xl mb-12 shadow-glass text-left">
          <strong className="text-accentPurple text-sm uppercase tracking-widest block mb-2">
            📍 {language === 'en' ? `Why ${cityData.name} TX?` : `¿Por qué ${cityData.name} TX?`}
          </strong>
          <p className="text-white text-md leading-relaxed">
            {language === 'en' ? cityData.hook : cityData.esHook}
          </p>
        </div>

        {/* Dynamic Call to Action */}
        <a
          href="#lead-form"
          className="px-8 py-4 rounded-2xl bg-gradient-primary font-extrabold text-lg shadow-neon-purple hover:shadow-neon-indigo transition-all duration-300 transform hover:-translate-y-1 text-center"
        >
          {language === 'en' ? `Analyze ${cityData.name} Competition` : `Analizar Competencia en ${cityData.name}`}
        </a>
      </section>

      {/* Services and Pricing Tier Section */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-darkBorder">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-center mb-12">
          {language === 'en' ? `Optimized Contractor Packages Available in ${cityData.name}` : `Planes de Contratistas Disponibles en ${cityData.name}`}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          <div className="glass-panel rounded-3xl p-8 border border-darkBorder flex flex-col justify-between">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-textMuted block mb-2">{t.services.tiers.landing.subtitle}</span>
              <h3 className="text-xl font-bold mb-4">{t.services.tiers.landing.title}</h3>
              <span className="text-4xl font-black text-white block mb-4">{t.services.tiers.landing.price}</span>
              <p className="text-textMuted text-xs leading-relaxed mb-6">{t.services.tiers.landing.desc}</p>
            </div>
            <a href="#lead-form" className="w-full text-center py-3 rounded-xl border border-darkBorder text-sm font-bold hover:bg-white/5 transition-colors">
              {language === 'en' ? 'Select Plan' : 'Seleccionar'}
            </a>
          </div>

          <div className="glass-panel rounded-3xl p-8 border-2 border-accentPurple bg-darkCard flex flex-col justify-between shadow-neon-purple">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-accentPurple block mb-2">{t.services.tiers.store.subtitle}</span>
              <h3 className="text-xl font-bold mb-4">{t.services.tiers.store.title}</h3>
              <span className="text-4xl font-black text-white block mb-4">{t.services.tiers.store.price}</span>
              <p className="text-textMuted text-xs leading-relaxed mb-6">{t.services.tiers.store.desc}</p>
            </div>
            <a href="#lead-form" className="w-full text-center py-3 rounded-xl bg-gradient-primary text-sm font-bold text-white hover:shadow-neon-purple transition-all">
              {language === 'en' ? 'Select Plan' : 'Seleccionar'}
            </a>
          </div>

          <div className="glass-panel rounded-3xl p-8 border border-darkBorder flex flex-col justify-between">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-textMuted block mb-2">{t.services.tiers.apps.subtitle}</span>
              <h3 className="text-xl font-bold mb-4">{t.services.tiers.apps.title}</h3>
              <span className="text-4xl font-black text-white block mb-4">{t.services.tiers.apps.price}</span>
              <p className="text-textMuted text-xs leading-relaxed mb-6">{t.services.tiers.apps.desc}</p>
            </div>
            <a href="#lead-form" className="w-full text-center py-3 rounded-xl border border-darkBorder text-sm font-bold hover:bg-white/5 transition-colors">
              {language === 'en' ? 'Select Plan' : 'Seleccionar'}
            </a>
          </div>

        </div>
      </section>

      {/* Complementary AI Add-ons */}
      <section id="addons" className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-darkBorder relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-accentPurple font-bold text-sm uppercase tracking-widest block mb-4">
            {t.addons.headline}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">
            {language === 'en' ? 'Boost Your Business With AI' : 'Impulsa tu Negocio con IA'}
          </h2>
          <p className="text-textMuted text-md">
            {t.addons.subheadline}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 items-stretch">
          {Object.entries(t.addons.tiers).map(([key, item]) => (
            <div key={key} className="glass-panel rounded-3xl p-6 border border-darkBorder flex flex-col justify-between glass-panel-hover transition-all duration-300">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-textMuted block mb-2">{item.subtitle}</span>
                <h4 className="text-lg font-black mb-3 text-white">{item.title}</h4>
                <div className="flex items-baseline gap-2 mb-4 border-b border-darkBorder pb-4">
                  <span className="text-2xl font-black text-accentGreen">{item.price}</span>
                </div>
                <p className="text-textMuted text-xs leading-relaxed mb-6">{item.desc}</p>
                <ul className="space-y-3 mb-6">
                  {item.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <span className="text-accentPurple">✓</span>
                      <span className="text-textMuted">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#lead-form"
                onClick={() => setFormData(prev => ({ ...prev, message: `Interesado en Add-on: ${item.title}` }))}
                className="w-full text-center py-3 rounded-xl border border-darkBorder hover:border-accentPurple hover:bg-accentPurple/5 font-extrabold text-xs transition-all duration-300 text-white block"
              >
                {language === 'en' ? 'Inquire Now' : 'Consultar'}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Pre-filled Lead Form */}
      <section id="lead-form" className="py-24 px-6 md:px-12 max-w-4xl mx-auto border-t border-darkBorder">

        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-4xl font-extrabold mb-4">
            {language === 'en' ? `Get Your Free ${cityData.name} Area Audit` : `Obtén tu Auditoría Gratis de ${cityData.name}`}
          </h2>
          <p className="text-textMuted text-md max-w-xl mx-auto">
            {language === 'en'
              ? `We will analyze the direct competition in ${cityData.name} and provide a custom blueprint showing how your company can win the high-ticket search terms.`
              : `Analizaremos la competencia directa en ${cityData.name} y te daremos un blueprint de cómo tu negocio puede captar los trabajos más rentables.`}
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-8 border border-darkBorder">
          {formStatus.type === 'success' ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-accentGreen/10 text-accentGreen flex items-center justify-center text-3xl mx-auto mb-6 shadow-neon-green">
                ✓
              </div>
              <h3 className="text-2xl font-bold mb-4">{language === 'en' ? 'Audit Request Received!' : '¡Solicitud Recibida!'}</h3>
              <p className="text-textMuted max-w-lg mx-auto leading-relaxed mb-6">
                {formStatus.message}
              </p>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-6">

              {formStatus.type === 'error' && (
                <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 font-semibold text-sm">
                  ⚠️ {formStatus.message}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Name */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-textMuted uppercase tracking-wider">{t.contact.labelName}</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-textMuted uppercase tracking-wider">{t.contact.labelEmail}</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-textMuted uppercase tracking-wider">{t.contact.labelPhone}</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl"
                  />
                </div>

                {/* Pre-filled City */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-textMuted uppercase tracking-wider">{t.contact.labelCity}</label>
                  <input
                    type="text"
                    name="city"
                    readOnly
                    value={formData.city}
                    className="w-full px-4 py-3 bg-white/5 border border-accentGreen/30 text-accentGreen focus:outline-none rounded-xl font-bold cursor-not-allowed"
                  />
                </div>

                {/* Trade Type */}
                <div className="flex flex-col md:col-span-2 gap-2">
                  <label className="text-xs font-bold text-textMuted uppercase tracking-wider">{t.contact.labelTrade}</label>
                  <select
                    name="trade"
                    value={formData.trade}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-darkCard border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-white"
                  >
                    <option value="hvac">{t.contact.trades.hvac}</option>
                    <option value="plumber">{t.contact.trades.plumber}</option>
                    <option value="electrician">{t.contact.trades.electrician}</option>
                    <option value="auto">{t.contact.trades.auto}</option>
                    <option value="landscaping">{t.contact.trades.landscaping}</option>
                    <option value="roofing">{t.contact.trades.roofing}</option>
                    <option value="other">{t.contact.trades.other}</option>
                  </select>
                </div>

                {/* Message Box */}
                <div className="flex flex-col md:col-span-2 gap-2">
                  <label className="text-xs font-bold text-textMuted uppercase tracking-wider">{t.contact.labelMessage}</label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleFormChange}
                    placeholder={t.contact.placeholderMessage}
                    className="w-full px-4 py-3 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl resize-none placeholder:text-textMuted/45"
                  />
                </div>

              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={formStatus.type === 'loading'}
                className="w-full py-4 rounded-xl bg-gradient-primary hover:shadow-neon-purple font-extrabold text-lg transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {formStatus.type === 'loading' ? (
                  <>
                    <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                    {t.contact.btnSubmitting}
                  </>
                ) : (
                  <>
                    <span>📬</span>
                    {language === 'en' ? `Get Free ${cityData.name} Audit` : `Obtener Auditoría de ${cityData.name} Gratis`}
                  </>
                )}
              </button>

            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-panel border-t border-darkBorder py-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center font-bold text-sm">
              F2G
            </Link>
            <span className="font-extrabold text-sm tracking-tight">F2G Digital</span>
          </div>

          <p className="text-xs text-textMuted text-center">
            {t.footer.copyright}
          </p>

          <div className="flex gap-6 text-xs text-textMuted font-semibold">
            <Link href="/login" className="hover:text-white transition-colors text-accentPurple">🔐 Admin Portal</Link>
            <Link href="/" className="hover:text-white transition-colors">{t.footer.privacy}</Link>
            <Link href="/" className="hover:text-white transition-colors">{t.footer.terms}</Link>
          </div>
        </div>
      </footer>

    </main>
  )
}
