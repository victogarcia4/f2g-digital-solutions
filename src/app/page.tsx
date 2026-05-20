'use client'

import React, { useState } from 'react'
import { useTranslation, Language } from '@/shared/lib/i18n'
import { submitLead, LeadInput } from '@/features/leads/actions'
import Link from 'next/link'

const CENTRAL_TEXAS_CITIES = [
  'Manor', 'Kyle', 'Buda', 'Pflugerville', 'Cedar Park', 
  'Sunset Valley', 'Bee Cave', 'Lakeway', 'West Lake Hills', 'Rollingwood'
]

const TRADES = [
  { id: 'hvac', icon: '❄️' },
  { id: 'plumber', icon: '🪠' },
  { id: 'electrician', icon: '⚡' },
  { id: 'auto', icon: '🚗' },
  { id: 'landscaping', icon: '🌳' },
  { id: 'roofing', icon: '🏠' }
]

export default function Home() {
  const { language, t, toggleLanguage } = useTranslation()
  const [activeTrade, setActiveTrade] = useState('hvac')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  // Lead Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: 'Pflugerville',
    trade: 'hvac',
    message: ''
  })
  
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
          city: 'Pflugerville',
          trade: 'hvac',
          message: ''
        })
      } else {
        setFormStatus({ 
          type: 'error', 
          message: result.error || t.contact.error 
        })
      }
    } catch (err) {
      setFormStatus({ 
        type: 'error', 
        message: t.contact.error 
      })
    }
  }

  return (
    <main className="min-h-screen bg-darkBg text-white relative bg-grid-pattern overflow-hidden">
      
      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-accentPurple opacity-20 blur-[120px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-accentIndigo opacity-15 blur-[150px] pointer-events-none animate-pulse-slow"></div>

      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-darkBorder py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center font-bold text-lg shadow-neon-purple">
            F2G
          </div>
          <span className="font-extrabold text-xl tracking-tight hidden sm:block">
            F2G <span className="text-gradient">Digital</span>
          </span>
        </div>
        
        {/* Nav Links - Desktop */}
        <div className="hidden md:flex items-center gap-8 font-medium">
          <a href="#services" className="hover:text-accentPurple transition-colors duration-200">{t.nav.services}</a>
          <a href="#about" className="hover:text-accentPurple transition-colors duration-200">{t.nav.about}</a>
          <a href="#services" className="hover:text-accentPurple transition-colors duration-200">{t.nav.pricing}</a>
          <a href="#cities" className="hover:text-accentPurple transition-colors duration-200">{t.nav.cities}</a>
          <a href="#contact" className="hover:text-accentPurple transition-colors duration-200">{t.nav.contact}</a>
        </div>

        {/* Buttons / Actions */}
        <div className="hidden md:flex items-center gap-4">
          <button 
            onClick={toggleLanguage} 
            className="px-4 py-2 rounded-xl border border-darkBorder hover:bg-white/5 transition-all font-semibold flex items-center gap-2"
          >
            🌐 {t.nav.toggleLang}
          </button>
          <a 
            href="#contact" 
            className="px-5 py-2.5 rounded-xl bg-gradient-primary font-bold shadow-neon-indigo hover:shadow-neon-purple transition-all duration-300 transform hover:-translate-y-0.5"
          >
            {t.nav.contact}
          </a>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-3">
          <button 
            onClick={toggleLanguage} 
            className="p-2 rounded-lg border border-darkBorder hover:bg-white/5 transition-all text-xs"
          >
            🌐 {t.nav.toggleLang === 'Español' ? 'ES' : 'EN'}
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="p-2 rounded-lg border border-darkBorder hover:bg-white/5 transition-all flex items-center justify-center"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[73px] glass-panel border-b border-darkBorder p-6 z-40 flex flex-col gap-4 animate-fade-in">
          <a href="#services" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-medium">{t.nav.services}</a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-medium">{t.nav.about}</a>
          <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-medium">{t.nav.pricing}</a>
          <a href="#cities" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-medium">{t.nav.cities}</a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-medium">{t.nav.contact}</a>
          <a 
            href="#contact" 
            onClick={() => setMobileMenuOpen(false)} 
            className="w-full text-center py-3 rounded-xl bg-gradient-primary font-bold shadow-neon-indigo"
          >
            {t.nav.contact}
          </a>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">
        
        {/* Glow Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accentPurple/30 bg-accentPurple/5 text-accentPurple text-sm font-semibold tracking-wide mb-8 animate-pulse">
          ⚡ {t.hero.badge}
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-5xl leading-tight mb-8">
          <span className="text-white">{t.hero.headline.split(' ').slice(0, -3).join(' ')}</span>{' '}
          <span className="text-gradient font-black">{t.hero.headline.split(' ').slice(-3).join(' ')}</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-textMuted max-w-3xl leading-relaxed mb-12">
          {t.hero.subheadline}
        </p>

        {/* Hero CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-5 w-full sm:w-auto mb-16">
          <a 
            href="#contact" 
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-primary font-extrabold text-lg shadow-neon-purple hover:shadow-neon-indigo transition-all duration-300 transform hover:-translate-y-1 text-center"
          >
            {t.hero.ctaPrimary}
          </a>
          <a 
            href="#pricing" 
            className="w-full sm:w-auto px-8 py-4 rounded-2xl border border-darkBorder hover:bg-white/5 font-bold text-lg text-white hover:text-accentPurple transition-all duration-300 text-center"
          >
            {t.hero.ctaSecondary}
          </a>
        </div>

        {/* Hero Quick Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl border-t border-darkBorder pt-12">
          <div className="flex flex-col items-center">
            <span className="text-3xl font-extrabold text-white mb-2">🚀</span>
            <span className="font-semibold text-textMuted text-sm">{t.hero.statsJobs}</span>
          </div>
          <div className="flex flex-col items-center border-y sm:border-y-0 sm:border-x border-darkBorder py-4 sm:py-0">
            <span className="text-3xl font-extrabold text-white mb-2">⚡</span>
            <span className="font-semibold text-textMuted text-sm">{t.hero.statsSpeed}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-extrabold text-white mb-2">🎯</span>
            <span className="font-semibold text-textMuted text-sm">{t.hero.statsSeo}</span>
          </div>
        </div>
      </section>

      {/* About Us & Interactive Trade Showcase */}
      <section id="about" className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-darkBorder">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-block text-accentPurple font-bold text-sm uppercase tracking-widest mb-3">
              {t.about.title}
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-6">
              {language === 'en' ? 'Digital Marketing With Zero B.S.' : 'Marketing Digital Sin Rodeos'}
            </h2>
            <p className="text-textMuted text-lg leading-relaxed mb-6">
              {t.about.copy1}
            </p>
            <p className="text-textMuted text-lg leading-relaxed">
              {t.about.copy2}
            </p>
          </div>

          {/* Interactive Trades Showcase Panel */}
          <div className="glass-panel rounded-3xl p-8 border border-darkBorder relative">
            <div className="absolute top-[-10px] right-[-10px] bg-accentPurple text-xs font-black uppercase px-3 py-1.5 rounded-full shadow-neon-purple">
              {language === 'en' ? 'Select Your Trade' : 'Selecciona Tu Oficio'}
            </div>
            <div className="grid grid-cols-3 gap-3 mb-8">
              {TRADES.map((trade) => (
                <button
                  key={trade.id}
                  onClick={() => {
                    setActiveTrade(trade.id)
                    setFormData(prev => ({ ...prev, trade: trade.id }))
                  }}
                  className={`py-4 rounded-2xl flex flex-col items-center gap-2 font-bold border transition-all duration-300 ${
                    activeTrade === trade.id
                      ? 'bg-gradient-primary border-transparent text-white shadow-neon-indigo'
                      : 'bg-white/5 border-darkBorder hover:bg-white/10 text-textMuted'
                  }`}
                >
                  <span className="text-2xl">{trade.icon}</span>
                  <span className="text-xs uppercase tracking-wide">
                    {t.contact.trades[trade.id as keyof typeof t.contact.trades]?.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>

            {/* Trade Info Box */}
            <div className="p-6 rounded-2xl bg-white/5 border border-darkBorder">
              <h4 className="text-xl font-bold mb-2 flex items-center gap-2">
                <span>{TRADES.find(t => t.id === activeTrade)?.icon}</span>
                {t.contact.trades[activeTrade as keyof typeof t.contact.trades]}
              </h4>
              <p className="text-textMuted text-sm leading-relaxed">
                {language === 'en' 
                  ? `We craft hyperlocal landing frameworks in target Texas towns specifically for local ${t.contact.trades[activeTrade as keyof typeof t.contact.trades].toLowerCase()} contractor terms. We target the specific cities where your services yield the highest tickets.`
                  : `Diseñamos esquemas de aterrizaje hiperlocales en las ciudades de Texas seleccionadas para términos de contratistas locales de ${t.contact.trades[activeTrade as keyof typeof t.contact.trades].toLowerCase()}. Apuntamos a las ciudades específicas donde tus servicios rinden más.`}
              </p>
            </div>
          </div>
        </div>

        {/* Team Leadership Section */}
        <div className="mt-24 border-t border-darkBorder pt-20">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-accentPurple font-bold text-sm uppercase tracking-widest block mb-4 animate-pulse">
              ✨ {t.about.teamHeadline}
            </span>
            <h3 className="text-3xl sm:text-5xl font-black mb-6">
              {language === 'en' ? 'The Minds Behind F2G Digital' : 'Las Mentes Detrás de F2G Digital'}
            </h3>
            <p className="text-textMuted text-lg leading-relaxed">
              {t.about.teamSubheadline}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* CEO: Victor Garcia */}
            <div className="glass-panel rounded-3xl p-8 border border-darkBorder flex flex-col justify-between glass-panel-hover transition-all duration-300 relative overflow-hidden group">
              <div className="absolute inset-0 bg-accentPurple/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-44 h-44 rounded-full overflow-hidden mb-6 border-4 border-accentPurple shadow-neon-purple bg-darkCard flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src="/VHGM  foto.jpg" 
                    alt={t.about.members.victor.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="text-2xl font-black text-white mb-2">{t.about.members.victor.name}</h4>
                <span className="text-xs uppercase font-extrabold tracking-widest text-accentPurple block mb-4 bg-accentPurple/10 px-3 py-1 rounded-full">{t.about.members.victor.role}</span>
                <p className="text-textMuted text-sm leading-relaxed">{t.about.members.victor.bio}</p>
              </div>
            </div>

            {/* Marketing: Mayela Garcia */}
            <div className="glass-panel rounded-3xl p-8 border border-darkBorder flex flex-col justify-between glass-panel-hover transition-all duration-300 relative overflow-hidden group">
              <div className="absolute inset-0 bg-accentGreen/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-44 h-44 rounded-full overflow-hidden mb-6 border-4 border-accentGreen shadow-neon-green bg-darkCard flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src="/Foto profesional Mayela.png" 
                    alt={t.about.members.mayela.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="text-2xl font-black text-white mb-2">{t.about.members.mayela.name}</h4>
                <span className="text-xs uppercase font-extrabold tracking-widest text-accentGreen block mb-4 bg-accentGreen/10 px-3 py-1 rounded-full">{t.about.members.mayela.role}</span>
                <p className="text-textMuted text-sm leading-relaxed">{t.about.members.mayela.bio}</p>
              </div>
            </div>

            {/* COO: Timothy Teo Fehrle */}
            <div className="glass-panel rounded-3xl p-8 border border-darkBorder flex flex-col justify-between glass-panel-hover transition-all duration-300 relative overflow-hidden group">
              <div className="absolute inset-0 bg-accentIndigo/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-44 h-44 rounded-full overflow-hidden mb-6 border-4 border-accentIndigo shadow-neon-indigo bg-darkCard flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src="/Timothy Teo Fehrle.png" 
                    alt={t.about.members.timothy.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="text-2xl font-black text-white mb-2">{t.about.members.timothy.name}</h4>
                <span className="text-xs uppercase font-extrabold tracking-widest text-accentIndigo block mb-4 bg-accentIndigo/10 px-3 py-1 rounded-full">{t.about.members.timothy.role}</span>
                <p className="text-textMuted text-sm leading-relaxed">{t.about.members.timothy.bio}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid (The 3 Pricing Tiers) */}
      <section id="services" className="py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-darkBorder bg-gradient-glow relative">
        
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-accentGreen font-bold text-sm uppercase tracking-widest block mb-4">
            {t.services.headline}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold mb-6">
            {language === 'en' ? 'Fair Pricing, Built to Scale' : 'Precios Justos y Transparentes'}
          </h2>
          <p className="text-textMuted text-lg">
            {t.services.subheadline}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch relative">
          
          {/* Card 1: Starter */}
          <div className="glass-panel rounded-3xl p-8 border border-darkBorder flex flex-col justify-between glass-panel-hover">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-textMuted block mb-2">{t.services.tiers.landing.subtitle}</span>
              <h3 className="text-2xl font-black mb-4">{t.services.tiers.landing.title}</h3>
              <div className="flex items-baseline gap-2 mb-6 border-b border-darkBorder pb-6">
                <span className="text-5xl font-black text-white">{t.services.tiers.landing.price}</span>
                <span className="text-textMuted text-sm font-semibold">{language === 'en' ? 'Flat Fee' : 'Pago Único'}</span>
              </div>
              <p className="text-textMuted text-sm leading-relaxed mb-8">{t.services.tiers.landing.desc}</p>
              
              <ul className="space-y-4 mb-8">
                {t.services.tiers.landing.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="text-accentPurple text-lg">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <a 
              href="#contact"
              onClick={() => setFormData(prev => ({ ...prev, message: `Interesado en el Plan Starter (${t.services.tiers.landing.title})` }))}
              className="w-full text-center py-4 rounded-xl border border-darkBorder hover:border-accentPurple hover:bg-accentPurple/5 font-extrabold text-sm transition-all duration-300"
            >
              {language === 'en' ? 'Get Started' : 'Empezar'}
            </a>
          </div>

          {/* Card 2: Professional (Scheduler / Pay Store) - HIGHLIGHTED */}
          <div className="glass-panel rounded-3xl p-8 border-2 border-accentPurple bg-darkCard flex flex-col justify-between relative shadow-neon-purple">
            <div className="absolute top-[-15px] inset-x-0 mx-auto w-max bg-accentPurple text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full">
              🏆 {language === 'en' ? 'Best Selling' : 'Más Vendido'}
            </div>
            
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-accentPurple block mb-2">{t.services.tiers.store.subtitle}</span>
              <h3 className="text-2xl font-black mb-4">{t.services.tiers.store.title}</h3>
              <div className="flex items-baseline gap-2 mb-6 border-b border-darkBorder pb-6">
                <span className="text-5xl font-black text-white">{t.services.tiers.store.price}</span>
                <span className="text-textMuted text-sm font-semibold">{language === 'en' ? 'Flat Fee' : 'Pago Único'}</span>
              </div>
              <p className="text-textMuted text-sm leading-relaxed mb-8">{t.services.tiers.store.desc}</p>
              
              <ul className="space-y-4 mb-8">
                {t.services.tiers.store.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="text-accentPurple text-lg">✓</span>
                    <span className="font-medium text-white">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <a 
              href="#contact"
              onClick={() => setFormData(prev => ({ ...prev, message: `Interesado en el Plan Automatizador (${t.services.tiers.store.title})` }))}
              className="w-full text-center py-4 rounded-xl bg-gradient-primary font-black text-sm text-white shadow-neon-purple hover:shadow-neon-indigo transition-all duration-300 transform hover:-translate-y-0.5"
            >
              {language === 'en' ? 'Secure Your Dispatcher' : 'Obtener Automatizador'}
            </a>
          </div>

          {/* Card 3: Enterprise (CRM Apps) */}
          <div className="glass-panel rounded-3xl p-8 border border-darkBorder flex flex-col justify-between glass-panel-hover">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-textMuted block mb-2">{t.services.tiers.apps.subtitle}</span>
              <h3 className="text-2xl font-black mb-4">{t.services.tiers.apps.title}</h3>
              <div className="flex items-baseline gap-2 mb-6 border-b border-darkBorder pb-6">
                <span className="text-5xl font-black text-white">{t.services.tiers.apps.price}</span>
                <span className="text-textMuted text-sm font-semibold">{language === 'en' ? 'Flat Fee' : 'Pago Único'}</span>
              </div>
              <p className="text-textMuted text-sm leading-relaxed mb-8">{t.services.tiers.apps.desc}</p>
              
              <ul className="space-y-4 mb-8">
                {t.services.tiers.apps.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="text-accentPurple text-lg">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <a 
              href="#contact"
              onClick={() => setFormData(prev => ({ ...prev, message: `Interesado en el Plan Dispatcher (${t.services.tiers.apps.title})` }))}
              className="w-full text-center py-4 rounded-xl border border-darkBorder hover:border-accentPurple hover:bg-accentPurple/5 font-extrabold text-sm transition-all duration-300"
            >
              {language === 'en' ? 'Contact for Portal' : 'Consultar por Portal'}
            </a>
          </div>

        </div>
      </section>

      {/* Complementary AI Add-ons */}
      <section id="addons" className="py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-darkBorder relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-accentPurple font-bold text-sm uppercase tracking-widest block mb-4">
            {t.addons.headline}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold mb-6">
            {language === 'en' ? 'Boost Your Business With AI' : 'Impulsa tu Negocio con IA'}
          </h2>
          <p className="text-textMuted text-lg">
            {t.addons.subheadline}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {Object.entries(t.addons.tiers).map(([key, item]) => (
            <div key={key} className="glass-panel rounded-3xl p-6 border border-darkBorder flex flex-col justify-between glass-panel-hover transition-all duration-300">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-textMuted block mb-2">{item.subtitle}</span>
                <h3 className="text-xl font-black mb-3 text-white">{item.title}</h3>
                <div className="flex items-baseline gap-2 mb-4 border-b border-darkBorder pb-4">
                  <span className="text-3xl font-black text-accentGreen">{item.price}</span>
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
                href="#contact"
                onClick={() => setFormData(prev => ({ ...prev, message: `Interesado en Add-on: ${item.title}` }))}
                className="w-full text-center py-3 rounded-xl border border-darkBorder hover:border-accentPurple hover:bg-accentPurple/5 font-extrabold text-xs transition-all duration-300 text-white block"
              >
                {language === 'en' ? 'Inquire Now' : 'Consultar'}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Hyperlocal SEO Target Cities */}
      <section id="cities" className="py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-darkBorder relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-accentPurple font-bold text-sm uppercase tracking-widest block mb-4">
            {t.cities.headline}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold mb-6">
            {language === 'en' ? 'Texas Hyperlocal Dominance' : 'Dominación Local en Texas'}
          </h2>
          <p className="text-textMuted text-lg">
            {t.cities.subheadline}
          </p>
        </div>

        <p className="text-center text-textMuted mb-10 font-medium">
          {t.cities.description}
        </p>

        {/* Dynamic Slugs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {CENTRAL_TEXAS_CITIES.map((city) => {
            const slug = `/services-in-${city.toLowerCase().replace(/\s+/g, '-')}-tx`
            return (
              <Link 
                key={city}
                href={slug}
                className="py-4 px-6 rounded-2xl glass-panel text-center font-bold text-white hover:text-accentPurple hover:border-accentPurple/50 hover:bg-accentPurple/5 transition-all duration-300 transform hover:-translate-y-1 block shadow-sm border border-darkBorder"
              >
                📍 {city}
              </Link>
            )
          })}
        </div>
      </section>

      {/* Contact Form Section */}
      <section id="contact" className="py-24 px-6 md:px-12 max-w-5xl mx-auto border-t border-darkBorder relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-black mb-4">
            {t.contact.headline}
          </h2>
          <p className="text-textMuted text-lg max-w-2xl mx-auto">
            {t.contact.subheadline}
          </p>
        </div>

        {/* Form Container */}
        <div className="glass-panel border border-darkBorder rounded-3xl p-8 md:p-12 shadow-glass relative">
          
          {formStatus.type === 'success' ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-accentGreen/10 text-accentGreen flex items-center justify-center text-3xl mx-auto mb-6 shadow-neon-green">
                ✓
              </div>
              <h3 className="text-2xl font-bold mb-4">{language === 'en' ? 'Submission Received!' : '¡Solicitud Recibida!'}</h3>
              <p className="text-textMuted max-w-lg mx-auto leading-relaxed mb-6">
                {formStatus.message}
              </p>
              <button 
                onClick={() => setFormStatus({ type: 'idle' })}
                className="px-6 py-2.5 bg-gradient-primary rounded-xl font-bold text-sm shadow-neon-purple"
              >
                {language === 'en' ? 'Send Another Request' : 'Enviar Otra Solicitud'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-6">
              
              {formStatus.type === 'error' && (
                <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 font-semibold text-sm">
                  ⚠️ {formStatus.message}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Company / Full Name */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-textMuted uppercase tracking-wider">{t.contact.labelName}</label>
                  <input 
                    type="text" 
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none transition-colors"
                  />
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-textMuted uppercase tracking-wider">{t.contact.labelEmail}</label>
                  <input 
                    type="email" 
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none transition-colors"
                  />
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-textMuted uppercase tracking-wider">{t.contact.labelPhone}</label>
                  <input 
                    type="tel" 
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none transition-colors"
                  />
                </div>

                {/* Dropdown City Target */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-textMuted uppercase tracking-wider">{t.contact.labelCity}</label>
                  <select 
                    name="city"
                    value={formData.city}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#13131A] border border-darkBorder focus:border-accentPurple focus:outline-none transition-colors text-white"
                  >
                    {CENTRAL_TEXAS_CITIES.map(c => (
                      <option key={c} value={c} className="bg-darkCard">{c}, TX</option>
                    ))}
                  </select>
                </div>

                {/* Dropdown Trade Target */}
                <div className="flex flex-col md:col-span-2 gap-2">
                  <label className="text-sm font-bold text-textMuted uppercase tracking-wider">{t.contact.labelTrade}</label>
                  <select 
                    name="trade"
                    value={formData.trade}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#13131A] border border-darkBorder focus:border-accentPurple focus:outline-none transition-colors text-white"
                  >
                    {TRADES.map(tOption => (
                      <option key={tOption.id} value={tOption.id} className="bg-darkCard">
                        {t.contact.trades[tOption.id as keyof typeof t.contact.trades]}
                      </option>
                    ))}
                    <option value="other" className="bg-darkCard">{t.contact.trades.other}</option>
                  </select>
                </div>

                {/* Message Box */}
                <div className="flex flex-col md:col-span-2 gap-2">
                  <label className="text-sm font-bold text-textMuted uppercase tracking-wider">{t.contact.labelMessage}</label>
                  <textarea 
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleFormChange}
                    placeholder={t.contact.placeholderMessage}
                    className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none transition-colors resize-none placeholder:text-textMuted/45"
                  />
                </div>

              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                disabled={formStatus.type === 'loading'}
                className="w-full py-4 rounded-xl bg-gradient-primary hover:shadow-neon-purple font-extrabold text-lg transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {formStatus.type === 'loading' ? (
                  <>
                    <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                    {t.contact.btnSubmitting}
                  </>
                ) : (
                  <>
                    <span>📬</span>
                    {t.contact.btnSubmit}
                  </>
                )}
              </button>

            </form>
          )}

        </div>
      </section>

      {/* Footer Section */}
      <footer className="glass-panel border-t border-darkBorder py-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center font-bold text-sm">
              F2G
            </div>
            <span className="font-extrabold text-sm tracking-tight">F2G Digital</span>
          </div>

          <p className="text-xs text-textMuted text-center md:text-left">
            {t.footer.copyright}
          </p>

          <div className="flex items-center gap-6 text-xs text-textMuted font-semibold">
            <Link href="/login" className="hover:text-white transition-colors text-accentPurple">🔐 Admin Portal</Link>
            <a href="#privacy" className="hover:text-white transition-colors">{t.footer.privacy}</a>
            <a href="#terms" className="hover:text-white transition-colors">{t.footer.terms}</a>
          </div>
        </div>
      </footer>

    </main>
  )
}
