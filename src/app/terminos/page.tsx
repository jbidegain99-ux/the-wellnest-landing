import { AlertTriangle } from 'lucide-react'
import { PageHeader } from '@/components/sol/PageHeader'

export const metadata = {
  title: 'Términos y Condiciones | Wellnest',
  description: 'Términos y condiciones de uso de Wellnest.',
}

export default function TerminosPage() {
  return (
    <>
      <PageHeader title="Términos y Condiciones" subtitle="Última actualización: Enero 2024" />

      {/* Content */}
      <section className="bg-cream pb-[clamp(72px,8.4vw,120px)] pt-[clamp(48px,5.6vw,80px)] text-foreground">
        <div className="sol-wrap max-w-3xl">
          {/* Important Disclaimer */}
          <div className="mb-12 rounded-[28px] border border-sand/50 bg-[#F7EFE2] p-[clamp(20px,3vw,32px)]">
            <div className="flex gap-4">
              <AlertTriangle className="mt-1 h-6 w-6 flex-shrink-0 text-[#8A6A3C]" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <h2 className="mb-2 text-xl font-semibold text-foreground">
                  Aviso Importante - Exención de Responsabilidad
                </h2>
                <p className="text-earthTone">
                  Wellnest y su personal <strong className="font-semibold text-foreground">NO se hacen responsables</strong> de
                  cualquier daño, lesión o accidente que pueda ocurrir durante la
                  práctica de las actividades ofrecidas en nuestro estudio. Al
                  participar en nuestras clases y actividades, usted asume toda la
                  responsabilidad por su propia seguridad y bienestar físico.
                </p>
              </div>
            </div>
          </div>

          <div className="text-[16.5px] leading-[1.7] [&>h2:first-child]:mt-0 [&_h2]:mt-12 [&_h2]:border-t [&_h2]:border-line [&_h2]:pt-8 [&>h2:first-child]:border-0 [&>h2:first-child]:pt-0 [&_h2]:text-[clamp(24px,2.2vw,30px)] [&_h2]:font-normal [&_h2]:leading-[1.2] [&_h2]:tracking-[-0.015em] [&_h2]:text-foreground [&_h3]:mt-7 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:text-earthTone [&_p]:mt-3 [&_p]:text-earthTone [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_li]:marker:text-sage-deep">
            <h2>1. Aceptación de los Términos</h2>
            <p>
              Al acceder y utilizar los servicios de Wellnest, usted acepta
              estar sujeto a estos términos y condiciones. Si no está de acuerdo
              con alguno de estos términos, le recomendamos no utilizar nuestros
              servicios.
            </p>

            <h2>2. Servicios Ofrecidos</h2>
            <p>
              Wellnest ofrece clases de bienestar que incluyen, pero no se
              limitan a: Yoga, Pilates Mat, Pole Fitness, Terapia de Sonido y consultas
              de Nutrición. Nos reservamos el derecho de modificar, suspender o
              discontinuar cualquier servicio en cualquier momento.
            </p>

            <h2>3. Paquetes y Pagos</h2>
            <h3>3.1 Compra de Paquetes</h3>
            <p>
              Los paquetes de clases pueden ser adquiridos a través de nuestra
              plataforma en línea o directamente en el estudio. Todos los precios
              están expresados en dólares estadounidenses (USD).
            </p>

            <h3>3.2 Vigencia de Paquetes</h3>
            <p>
              Cada paquete tiene una fecha de vencimiento específica que comienza
              a partir de la fecha de compra. Las clases no utilizadas después de
              la fecha de vencimiento no son reembolsables ni transferibles.
            </p>

            <h3>3.3 Política de Reembolsos</h3>
            <p>
              Los paquetes de clases no son reembolsables una vez adquiridos. En
              casos excepcionales y debidamente justificados, podemos ofrecer
              crédito para uso futuro a nuestra discreción.
            </p>

            <h2>4. Reservaciones y Cancelaciones</h2>
            <h3>4.1 Reservaciones</h3>
            <p>
              Las reservaciones pueden realizarse a través de nuestra plataforma
              en línea. Recomendamos reservar con anticipación ya que los cupos
              son limitados.
            </p>

            <h3>4.2 Política de Cancelación</h3>
            <p>
              Las cancelaciones deben realizarse con al menos 8 horas de
              anticipación a la hora de inicio de la clase. Las cancelaciones
              tardías o la no asistencia sin previo aviso resultarán en la pérdida
              de la clase de su paquete.
            </p>

            <h3>4.3 Lista de Espera</h3>
            <p>
              Si una clase está llena, puede unirse a la lista de espera. Será
              notificado si se libera un cupo.
            </p>

            <h2>5. Conducta en el Estudio</h2>
            <p>
              Esperamos que todos los participantes mantengan un comportamiento
              respetuoso hacia los instructores, el personal y otros participantes.
              Nos reservamos el derecho de denegar el servicio a cualquier persona
              que no cumpla con estas normas.
            </p>

            <h2>6. Salud y Seguridad</h2>
            <h3>6.1 Condiciones de Salud</h3>
            <p>
              Es responsabilidad de cada participante consultar con su médico
              antes de comenzar cualquier programa de ejercicio. Debe informar a
              los instructores sobre cualquier condición médica, lesión o
              limitación física.
            </p>

            <h3>6.2 Exención de Responsabilidad</h3>
            <p>
              Al participar en nuestras actividades, usted reconoce que:
            </p>
            <ul>
              <li>
                Las actividades físicas conllevan riesgos inherentes de lesión.
              </li>
              <li>
                Wellnest no se hace responsable de lesiones, daños o accidentes
                que puedan ocurrir durante las clases o en las instalaciones.
              </li>
              <li>
                Usted participa voluntariamente y asume todos los riesgos
                asociados.
              </li>
              <li>
                Es su responsabilidad conocer sus propios límites y practicar de
                manera segura.
              </li>
            </ul>

            <h2>7. Propiedad Intelectual</h2>
            <p>
              Todo el contenido del sitio web, incluyendo textos, imágenes, logos
              y material audiovisual, es propiedad de Wellnest y está
              protegido por derechos de autor.
            </p>

            <h2>8. Privacidad</h2>
            <p>
              El uso de su información personal está regido por nuestra Política
              de Privacidad, la cual forma parte integral de estos términos y
              condiciones.
            </p>

            <h2>9. Modificaciones</h2>
            <p>
              Nos reservamos el derecho de modificar estos términos y condiciones
              en cualquier momento. Las modificaciones entrarán en vigor
              inmediatamente después de su publicación en nuestro sitio web.
            </p>

            <h2>10. Contacto</h2>
            <p>
              Para cualquier pregunta sobre estos términos y condiciones, puede
              contactarnos a través de:
            </p>
            <ul>
              <li>Email: hola@thewellnest.sv</li>
              <li>Teléfono: +503 1234 5678</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
