import { EventForm, EMPTY_EVENT } from '../EventForm'

export default function NuevoEventoPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-[34px] sm:text-[40px] font-light leading-[1.1] tracking-[-0.02em] text-foreground">Nuevo evento</h1>
      <EventForm initial={EMPTY_EVENT} />
    </div>
  )
}
