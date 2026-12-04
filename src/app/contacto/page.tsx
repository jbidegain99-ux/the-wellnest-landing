'use client'

import * as React from 'react'
import { MapPin, Clock, Send, AlertCircle, ArrowRight, Instagram } from 'lucide-react'
import { PageHeader } from '@/components/sol/PageHeader'

// WhatsApp deshabilitado hasta recibir número oficial (ver bloque comentado abajo):
// const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '50312345678'

const headingClass = 'text-[clamp(26px,2.5vw,36px)] font-normal leading-[1.15] tracking-[-0.015em]'
const labelClass = 'text-[14.5px] font-semibold'
const fieldClass =
  'w-full rounded-2xl border border-line-dark bg-cream px-4 py-[13px] text-base leading-normal text-foreground placeholder:text-[#8B7E72] focus:border-sand focus:outline-none focus:ring-2 focus:ring-sand/40'

// G) CONTACTO: Sin correo, teléfono actualizado
const contactInfo = [
  {
    icon: MapPin,
    title: 'Dirección',
    content: 'Presidente Plaza, Colonia San Benito, San Salvador, El Salvador',
    link: 'https://maps.google.com/?q=Presidente+Plaza+San+Benito+San+Salvador',
  },
  {
    icon: Clock,
    title: 'Horario',
    content: 'Lunes a sábado, 6:00 AM – 8:00 PM',
    link: null,
  },
]

export default function ContactoPage() {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isSubmitted, setIsSubmitted] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const formRef = React.useRef<HTMLFormElement>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      subject: formData.get('subject') as string,
      message: formData.get('message') as string,
    }

    // Client-side validation
    if (!data.name || !data.email || !data.subject || !data.message) {
      setError('Por favor completa todos los campos requeridos')
      setIsSubmitting(false)
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(data.email)) {
      setError('Por favor ingresa un email válido')
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        setIsSubmitted(true)
        formRef.current?.reset()
      } else {
        setError(result.error || 'Error al enviar el mensaje')
      }
    } catch {
      setError('Error de conexión. Por favor intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNewMessage = () => {
    setIsSubmitted(false)
    setError(null)
  }

  return (
    <div className="bg-cream text-foreground">
      <PageHeader
        title="Contacto"
        subtitle="¿Tienes preguntas? Estamos aquí para ayudarte. Contáctanos por cualquiera de nuestros canales."
        image="/images/sol/lampara-luna.jpg"
        imageAlt="La lámpara de luna del estudio"
        imagePosition="30% 46%"
        className="[&_img]:brightness-[.82]"
      />

      <section className="pb-[clamp(72px,8.4vw,120px)] pt-[clamp(56px,6.4vw,92px)]">
        <div className="sol-wrap flex flex-wrap items-start gap-[clamp(36px,5vw,80px)]">
          {/* Información de contacto */}
          <div className="min-w-0 flex-[1_1_380px]">
            <h2 className={headingClass}>Información de contacto</h2>

            <div className="mt-[26px] flex flex-col gap-5">
              {contactInfo.map((item) => {
                const Icon = item.icon
                const Content = (
                  <div className="flex items-start gap-3.5">
                    <Icon className="mt-[3px] h-[22px] w-[22px] flex-none text-sage-deep" strokeWidth={1.5} aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="mt-0.5 text-earthTone underline-offset-4 group-hover:underline">{item.content}</p>
                    </div>
                  </div>
                )

                return item.link ? (
                  <a
                    key={item.title}
                    href={item.link}
                    target={item.link.startsWith('http') ? '_blank' : undefined}
                    rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group block rounded-lg"
                  >
                    {Content}
                  </a>
                ) : (
                  <div key={item.title}>{Content}</div>
                )
              })}
            </div>

            {/* WhatsApp CTA - Deshabilitado hasta recibir número oficial */}
            {/*
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola, me gustaría obtener más información sobre wellnest.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-6 bg-[#25D366] text-white rounded-xl hover:bg-[#128C7E] transition-colors cursor-pointer"
            >
              <MessageCircle className="h-8 w-8" />
              <div>
                <p className="font-medium">Escríbenos por WhatsApp</p>
                <p className="text-sm opacity-90">
                  Respuesta rápida en horario de atención
                </p>
              </div>
            </a>
            */}

            {/* Mapa */}
            <div className="mt-7 h-[280px] overflow-hidden rounded-[28px] bg-line">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3876.5768!2d-89.2365!3d13.6956!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8f633067e7b72e4f%3A0x8f633067e7b72e4f!2sPresidente+Plaza%2C+Colonia+San+Benito%2C+San+Salvador!5e0!3m2!1ses!2ssv!4v1700000000000"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicación Wellnest - Presidente Plaza"
              />
            </div>

            <h2 className="mt-9 text-[19px] font-semibold">Síguenos en redes sociales</h2>
            <div className="mt-3.5 flex">
              <a
                href="https://www.instagram.com/wellnest.stu?igsh=NnFtZmIyZ3diaHZi"
                target="_blank"
                rel="noopener noreferrer"
                className="sol-btn sol-btn-md sol-btn-line"
              >
                <Instagram className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                Instagram
              </a>
            </div>
          </div>

          {/* Formulario */}
          <div className="min-w-0 flex-[1.15_1_440px] rounded-[32px] bg-linen p-[clamp(24px,3.4vw,44px)]">
            {isSubmitted ? (
              <div className="py-6 text-center" role="status">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sage-wash">
                  <Send className="h-7 w-7 text-sage-deep" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <h2 className={headingClass}>¡Mensaje enviado!</h2>
                <p className="mx-auto mt-3 max-w-[26em] text-earthTone">
                  Gracias por contactarnos. Te responderemos lo antes posible.
                </p>
                <button type="button" onClick={handleNewMessage} className="sol-btn sol-btn-md sol-btn-line mt-7">
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5">
                <h2 className={headingClass}>Envíanos un mensaje</h2>
                <div className="flex flex-wrap gap-5">
                  <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-2">
                    <label htmlFor="c-nombre" className={labelClass}>Nombre</label>
                    <input id="c-nombre" name="name" type="text" autoComplete="name" placeholder="Tu nombre" required className={fieldClass} />
                  </div>
                  <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-2">
                    <label htmlFor="c-email" className={labelClass}>Email</label>
                    <input id="c-email" name="email" type="email" autoComplete="email" placeholder="tu@email.com" required className={fieldClass} />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="c-asunto" className={labelClass}>Asunto</label>
                  <input id="c-asunto" name="subject" type="text" placeholder="¿En qué podemos ayudarte?" required className={fieldClass} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="c-mensaje" className={labelClass}>Mensaje</label>
                  <textarea id="c-mensaje" name="message" placeholder="Escribe tu mensaje aquí..." required className={`${fieldClass} min-h-[150px] resize-y`} />
                </div>

                {error && (
                  <div role="alert" className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    {error}
                  </div>
                )}

                <div className="flex">
                  <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="sol-btn sol-btn-sage max-sm:w-full">
                    {isSubmitting ? 'Enviando...' : 'Enviar mensaje'}
                    {!isSubmitting && <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
