'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

export type Language = 'en' | 'es'

type Translations = typeof translations.en

const translations = {
  en: {
    nav: {
      services: 'Services',
      about: 'About Us',
      pricing: 'Pricing',
      cities: 'Target Cities',
      contact: 'Get a Quote',
      toggleLang: 'Español'
    },
    hero: {
      badge: 'Bilingual Web & Local SEO for Texas Contractors',
      headline: 'We Build Websites That Work As Hard As You Do',
      subheadline: 'High-converting custom websites & local Google Map Pack optimization built specifically for HVAC, Plumbers, Electricians, and Trades in Central Texas. Get more jobs, zero fluff.',
      ctaPrimary: 'Get Your Free Audit',
      ctaSecondary: 'View Pricing & Plans',
      statsJobs: 'More Jobs Won',
      statsSpeed: 'Fast Lead Alerts',
      statsSeo: '#1 Google Rankings'
    },
    about: {
      title: 'Built by Tradesmen, for Tradesmen',
      copy1: 'We don\'t do corporate jargon, and we don\'t sell over-engineered web templates that do nothing for your business. F2G Digital Solutions was founded to help Texas trade companies dominate their local service area.',
      copy2: 'You are busy in the truck, on the roof, or under the hood. We handle the digital side of your business—your website, your Google Business Profile, your online reviews, and your local rankings—so that when local homeowners search for services, your phone rings first.',
      teamHeadline: 'Meet Our Leadership Team',
      teamSubheadline: 'Bilingual local experts dedicated to driving qualified residential leads directly to your dispatchers.',
      members: {
        victor: {
          name: 'Victor Garcia',
          role: 'CEO & AI Expert',
          bio: 'Architecting intelligent CRM integrations, autonomous calling receptionists, and local SEO dominance maps.'
        },
        mayela: {
          name: 'Mayela Garcia',
          role: 'Marketing, Social Media Expert & Content Creator',
          bio: 'Forging contractor brand identities, managing local social presence, and writing SEO content.'
        },
        timothy: {
          name: 'Timothy Teo Fehrle',
          role: 'COO & Sales Manager',
          bio: 'Streamlining customer booking funnels, trade sales pipelines, and dispatcher operations.'
        }
      }
    },
    services: {
      headline: 'Straight-Forward Digital Services',
      subheadline: 'No lock-in contracts. Pure performance built to bring qualified local leads directly to your inbox.',
      tiers: {
        landing: {
          title: 'The Digital Truck',
          subtitle: 'Starter Website',
          price: '$500',
          desc: 'A single-page, hyper-fast, mobile-optimized site showcasing your licenses, service lists, target cities, and a direct click-to-call button. Built for maximum homeowner conversion.',
          features: [
            '100% Custom Next.js Design',
            'Bilingual Language Toggle (EN/ES)',
            'Dynamic Hyperlocal SEO Setup',
            'Click-to-Call & Secure Contact Form',
            'Google Map Pack Setup Assistance',
            'Vercel Premium Edge Hosting Setup'
          ]
        },
        store: {
          title: 'The Job Schedule Automator',
          subtitle: 'Online Booking & Payments',
          price: '$1,000',
          desc: 'Integrate calendars, automated deposit collection, and customer review requests right after the job is marked complete. Turn your website into a 24/7 digital dispatcher.',
          features: [
            'Everything in Starter Website',
            'Supabase-Powered Dynamic Database',
            'Online Deposit / Payment Integration',
            'Interactive Booking Calendar',
            'Auto-Alert Dispatcher via SMS/Email',
            'Automated Google Review Follow-up'
          ]
        },
        apps: {
          title: 'The Dispatcher Portal',
          subtitle: 'Mini Application & CRM Portal',
          price: '$1,500',
          desc: 'A custom, lightweight manager dashboard where you and your crew can view leads, update job status (Pending, Contacted, Won), and see exact city-level search conversion stats.',
          features: [
            'Everything in Automator Package',
            'Supabase Auth Secured Admin Portal',
            'Crew Management / Task Assigner',
            'Interactive Kanban Board for Leads',
            'Hyperlocal Conversion Dashboard',
            'API Webhook Integrations (Zapier/CRMs)'
          ]
        }
      }
    },
    addons: {
      headline: 'Complementary AI Add-ons',
      subheadline: 'Supercharge your digital presence with high-performance services powered by state-of-the-art AI assistance.',
      viewMore: 'See Details & Pricing',
      tiers: {
        social: {
          title: 'AI Social Manager',
          subtitle: 'Active Posting & Engagement',
          price: '$250/mo',
          desc: 'Done-for-you social media management. We write, design, and schedule daily organic posts for Facebook, Instagram, and Google Business with smart AI optimization.',
          features: [
            '15 Custom Posts per Month',
            'AI Local Audience Targeting',
            'Visual Asset Generation',
            'Monthly Performance Analytics'
          ]
        },
        branding: {
          title: 'Branding & Logo Forge',
          subtitle: 'Corporate Identity Design',
          price: '$350',
          desc: 'A complete branding package to make your trade business stand out. Includes a high-res vectorized logo, modern typography, color palette, and truck wrap mockup templates.',
          features: [
            '3 Distinct Vector Logo Options',
            'Full Brand Style Guide Manual',
            'Business Card Print Templates',
            'High-Res Truck Wrap Visuals'
          ]
        },
        content: {
          title: 'AI Copy & Content Suite',
          subtitle: 'Hyperlocal SEO Content',
          price: '$150/mo',
          desc: 'High-quality, SEO-optimized blog posts and customer response flows designed to show search engines that you are the active authority in Central Texas towns.',
          features: [
            '2 Hyperlocal Blog Posts / Mo',
            'Review Reply AI Templates',
            'Custom Lead Follow-up Emails',
            'Local Keyword Dominance Audits'
          ]
        },
        visuals: {
          title: 'AI Visual & Video Studio',
          subtitle: 'Cinematic Photos & Short Reels',
          price: '$300',
          desc: 'Turn basic before-and-after photos of your job sites into breathtaking, cinematic portfolio assets and viral short-form videos for social media.',
          features: [
            'Cinematic Image Enhancement',
            'Viral Before/After Slide Reels',
            'Custom AI Voiceover Scripts',
            'Social Video Post Formatting'
          ]
        },
        chatbot: {
          title: 'AI Chatbot Receptionist',
          subtitle: 'WhatsApp & Web Automator',
          price: '$350',
          desc: 'A 24/7 automated talking receptionist on WhatsApp or your website. Qualifies potential leads, answers custom trade FAQs, and secures scheduled bookings automatically.',
          features: [
            'WhatsApp API or Web Widget Setup',
            'Bilingual Voice & Text Chatbot',
            'Custom FAQ & Trade Training',
            'Instant Lead Capture & SMS Routing'
          ]
        }
      }
    },
    cities: {
      headline: 'Hyperlocal Texas Targeting',
      subheadline: 'We build custom landing pathways for each target municipality to capture local high-intent contractor searches.',
      description: 'Homeowners search locally. We secure top spots on the Google Map Pack and organic rankings across these 10 Central Texas cities:'
    },
    contact: {
      headline: 'Ready to Win More Jobs?',
      subheadline: 'Submit the form below. We will analyze your local service area and deliver a custom digital audit absolutely free.',
      labelName: 'Full Name / Company Name',
      labelEmail: 'Email Address',
      labelPhone: 'Phone Number',
      labelCity: 'Target Primary City',
      labelTrade: 'Your Trade Category',
      labelMessage: 'Message / Project Goals',
      placeholderMessage: 'Tell us about your services, current website (if any), and your growth goals...',
      btnSubmit: 'Send Lead Alert',
      btnSubmitting: 'Dispatching Lead Alert...',
      success: 'Lead alert sent successfully! We have stored your request in our Supabase system and dispatched a direct notification to our engineers at vhgarcia100.ai@gmail.com. We will be in touch in less than 2 business hours.',
      error: 'Something went wrong. Please check your inputs and try again.',
      trades: {
        hvac: 'HVAC / Air Conditioning',
        electrician: 'Electrical Services',
        plumber: 'Plumbing Services',
        auto: 'Auto Repair & Tuning',
        landscaping: 'Landscaping & Tree Services',
        roofing: 'Roofing & Construction',
        other: 'Other Specialty Trade'
      }
    },
    footer: {
      copyright: '© 2026 F2G Digital Solutions. Proudly building high-converting websites for Central Texas contractors.',
      terms: 'Terms of Service',
      privacy: 'Privacy Policy'
    }
  },
  es: {
    nav: {
      services: 'Servicios',
      about: 'Nosotros',
      pricing: 'Precios',
      cities: 'Ciudades Cobertura',
      contact: 'Cotizar',
      toggleLang: 'English'
    },
    hero: {
      badge: 'Páginas Web y SEO Local para Contratistas de Texas',
      headline: 'Creamos Sitios Web Que Trabajan Tan Duro Como Tú',
      subheadline: 'Páginas web a la medida y optimización en Google Maps diseñadas especialmente para HVAC, Plomería, Electricistas y Oficios en el Centro de Texas. Consigue más llamadas, sin rodeos.',
      ctaPrimary: 'Obtén Tu Auditoría Gratis',
      ctaSecondary: 'Ver Precios y Planes',
      statsJobs: 'Más Trabajos Ganados',
      statsSpeed: 'Alertas de Lead Rápidas',
      statsSeo: '#1 en Google Maps'
    },
    about: {
      title: 'Creado por Contratistas, para Contratistas',
      copy1: 'Nosotros no usamos palabras técnicas raras ni te vendemos plantillas sobre-diseñadas que no sirven para tu negocio. F2G Digital Solutions nació para ayudar a las empresas de oficios en Texas a dominar su área de servicio local.',
      copy2: 'Tú estás muy ocupado en el camión, en el techo o debajo del cofre de un auto. Nosotros manejamos la parte digital—tu sitio web, tu perfil de Google Business, tus reseñas y tus clasificaciones locales—para que cuando un propietario busque un servicio, tu teléfono sea el primero en sonar.',
      teamHeadline: 'Conoce a Nuestro Equipo de Liderazgo',
      teamSubheadline: 'Expertos locales bilingües dedicados a dirigir prospectos residenciales calificados directo a tus despachadores.',
      members: {
        victor: {
          name: 'Victor Garcia',
          role: 'CEO & AI Expert',
          bio: 'Diseñando integraciones de CRM inteligentes, recepcionistas automatizadas y dominancia local.'
        },
        mayela: {
          name: 'Mayela Garcia',
          role: 'Marketing, Social Media Expert & Content Creator',
          bio: 'Forjando identidades de contratistas locales, gestionando redes y redactando contenido optimizado.'
        },
        timothy: {
          name: 'Timothy Teo Fehrle',
          role: 'COO & Sales Manager',
          bio: 'Optimizando embudos de reservas, canales de ventas de oficios y despacho de equipos.'
        }
      }
    },
    services: {
      headline: 'Servicios Digitales Directos y Claros',
      subheadline: 'Sin contratos forzosos. Puro rendimiento diseñado para llevar prospectos calificados directo a tu correo.',
      tiers: {
        landing: {
          title: 'El Camión Digital',
          subtitle: 'Sitio Web Inicial',
          price: '$500',
          desc: 'Un sitio web de una sola sección, veloz y optimizado para móviles que muestra tus licencias, servicios, ciudades de cobertura y un botón directo de llamada. Diseñado para que los clientes te llamen de inmediato.',
          features: [
            'Diseño 100% Personalizado en Next.js',
            'Cambio de Idioma Bilingüe (EN/ES)',
            'Optimización SEO Hiperlocal Dinámica',
            'Botón de Llamada Rápida y Formulario Seguro',
            'Asistencia para configurar Google Maps',
            'Alojamiento Premium en Vercel Edge'
          ]
        },
        store: {
          title: 'El Automatizador de Agenda',
          subtitle: 'Reservas y Pagos en Línea',
          price: '$1,000',
          desc: 'Integra calendarios, cobro automático de depósitos de garantía y solicitudes de opiniones de clientes en cuanto marques el trabajo como terminado. Convierte tu web en un despachador digital 24/7.',
          features: [
            'Todo lo incluido en Sitio Web Inicial',
            'Base de Datos Dinámica con Supabase',
            'Integración de Depósitos y Pagos en Línea',
            'Calendario de Reservas Interactivo',
            'Alertas Automáticas vía Correo/SMS',
            'Seguimiento Automatizado para Opiniones de Google'
          ]
        },
        apps: {
          title: 'El Portal Despachador',
          subtitle: 'Mini Aplicación y Portal CRM',
          price: '$1,500',
          desc: 'Un panel de control personalizado y ligero donde tú y tu equipo pueden ver prospectos, actualizar el estado de los trabajos (Pendiente, Contactado, Ganado) y ver estadísticas reales de conversión.',
          features: [
            'Todo lo incluido en el Paquete de Reservas',
            'Portal de Admin Protegido por Supabase Auth',
            'Gestión de Equipo / Asignación de Tareas',
            'Tablero Kanban Interactivo para Prospectos',
            'Panel de Conversión Hiperlocal por Ciudad',
            'Integraciones API Webhooks (Zapier/CRMs)'
          ]
        }
      }
    },
    addons: {
      headline: 'Servicios Complementarios con IA',
      subheadline: 'Potencia tu presencia digital con soluciones complementarias de alto rendimiento impulsadas por Inteligencia Artificial.',
      viewMore: 'Ver Detalles y Precios',
      tiers: {
        social: {
          title: 'Manejador de Redes con IA',
          subtitle: 'Publicación Activa e Interacción',
          price: '$250/mes',
          desc: 'Gestión completa de tus redes sociales. Redactamos, diseñamos y programamos publicaciones orgánicas en Facebook, Instagram y Google Business con optimización inteligente.',
          features: [
            '15 Publicaciones Mensuales a Medida',
            'Segmentación de Audiencia Local con IA',
            'Generación de Diseños Visuales',
            'Reportes Mensuales de Rendimiento'
          ]
        },
        branding: {
          title: 'Branding y Forja de Logos',
          subtitle: 'Diseño de Identidad Corporativa',
          price: '$350',
          desc: 'Un paquete completo de identidad para que tu negocio destaque en la calle. Incluye logotipo vectorial de alta resolución, paleta de colores, tipografía y plantillas de diseño para camiones.',
          features: [
            '3 Opciones de Logo Vectorial',
            'Manual de Identidad de Marca Completo',
            'Plantillas de Tarjetas de Presentación',
            'Diseños para Wraps de Camión/Truck'
          ]
        },
        content: {
          title: 'Contenido y Copywriting IA',
          subtitle: 'Contenido SEO Hiperlocal',
          price: '$150/mes',
          desc: 'Artículos de blog y textos optimizados para Google diseñados para demostrar a los buscadores que eres la autoridad más activa y confiable en el Centro de Texas.',
          features: [
            '2 Blogs Hiperlocales Mensuales',
            'Plantillas IA para Responder Reseñas',
            'Correos Personalizados de Seguimiento',
            'Auditorías de Palabras Clave Locales'
          ]
        },
        visuals: {
          title: 'Estudio Visual y Video IA',
          subtitle: 'Fotos de Impacto y Reels Cortos',
          price: '$300',
          desc: 'Convierte fotos sencillas de tus trabajos de "antes y después" en impresionantes activos visuales cinematográficos y videos listos para volverse virales en TikTok o Instagram.',
          features: [
            'Mejora Cinematográfica de Imágenes',
            'Reels de Antes/Después de Impacto',
            'Guiones y Voces con Inteligencia Artificial',
            'Formatos Optimizados para Redes Sociales'
          ]
        },
        chatbot: {
          title: 'Recepcionista con IA Chatbot',
          subtitle: 'Asistente de WhatsApp y Web',
          price: '$350',
          desc: 'Recepcionista parlante automatizada 24/7 en WhatsApp o tu sitio web. Califica prospectos, responde preguntas frecuentes del oficio y agenda citas automáticamente.',
          features: [
            'Configuración de Widget Web o API de WhatsApp',
            'Chatbot Bilingüe de Voz y Texto',
            'Entrenamiento de Preguntas Frecuentes del Oficio',
            'Captura de Lead y Enrutamiento SMS'
          ]
        }
      }
    },
    cities: {
      headline: 'Posicionamiento Local en Texas',
      subheadline: 'Creamos páginas de aterrizaje dinámicas para cada municipio para capturar búsquedas de alta intención.',
      description: 'Los clientes buscan localmente. Aseguramos posiciones estelares en Google Maps y búsquedas orgánicas en estas 10 ciudades del Centro de Texas:'
    },
    contact: {
      headline: '¿Listo para Ganar Más Trabajos?',
      subheadline: 'Llena el formulario. Analizaremos tu área de servicio local y te entregaremos una auditoría digital personalizada totalmente gratis.',
      labelName: 'Nombre Completo / Nombre de tu Empresa',
      labelEmail: 'Correo Electrónico',
      labelPhone: 'Número de Teléfono',
      labelCity: 'Ciudad Principal de Cobertura',
      labelTrade: 'Categoría de tu Oficio',
      labelMessage: 'Mensaje / Metas del Proyecto',
      placeholderMessage: 'Cuéntanos sobre tus servicios, tu sitio web actual (si tienes) y tus metas de crecimiento...',
      btnSubmit: 'Enviar Alerta de Prospecto',
      btnSubmitting: 'Despachando Alerta de Prospecto...',
      success: '¡Alerta de prospecto enviada con éxito! Hemos guardado tu solicitud en nuestro sistema Supabase y despachamos una notificación directa a nuestros ingenieros en vhgarcia100.ai@gmail.com. Nos comunicaremos contigo en menos de 2 horas hábiles.',
      error: 'Algo salió mal. Por favor revisa los campos e intenta de nuevo.',
      trades: {
        hvac: 'Aire Acondicionado / Calefacción',
        electrician: 'Servicios Eléctricos',
        plumber: 'Plomería y Plomeros',
        auto: 'Taller Mecánico y Tuning',
        landscaping: 'Jardinería y Servicio de Árboles',
        roofing: 'Techos y Construcción',
        other: 'Otro Oficio Especializado'
      }
    },
    footer: {
      copyright: '© 2026 F2G Digital Solutions. Creadores de sitios web de alta conversión para contratistas en el Centro de Texas.',
      terms: 'Términos de Servicio',
      privacy: 'Política de Privacidad'
    }
  }
}

interface LanguageContextType {
  language: Language
  t: Translations
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('es')
  const [mounted, setMounted] = useState(false)

  // Load language from localStorage; default to 'es' if nothing is saved
  useEffect(() => {
    const savedLang = localStorage.getItem('f2g-language') as Language
    if (savedLang === 'en' || savedLang === 'es') {
      setLanguage(savedLang)
    } else {
      setLanguage('es')
    }
    setMounted(true)
  }, [])

  // Dynamically update HTML lang attribute in the browser
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language
    }
  }, [language])

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => {
      const next = prev === 'en' ? 'es' : 'en'
      if (typeof window !== 'undefined') {
        localStorage.setItem('f2g-language', next)
      }
      return next
    })
  }, [])

  // Force default 'es' values during server-side render and client-side hydration.
  // This completely eliminates Next.js hydration mismatches!
  const value = {
    language: mounted ? language : 'es',
    t: translations[mounted ? language : 'es'],
    toggleLanguage
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useTranslation = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider')
  }
  return context
}
