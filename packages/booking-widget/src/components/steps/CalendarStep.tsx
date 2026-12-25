import { motion } from 'framer-motion';
import { format, isSameMonth, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Slot, BookingWidgetLabels } from '../../types/booking';

interface CalendarStepProps {
  mes: Date;
  diaSeleccionado: Date | null;
  slotSeleccionado: string | null;
  setSlotSeleccionado: (hora: string) => void;
  days: Date[];
  slots: Slot[];
  seleccionarDia: (day: Date) => void;
  mesAnterior: () => void;
  mesSiguiente: () => void;
  isDiaDisponible: (fecha: Date) => boolean;
  onNext: () => void;
  labels: BookingWidgetLabels;
}

export function CalendarStep({
  mes, diaSeleccionado, slotSeleccionado, setSlotSeleccionado,
  days, slots, seleccionarDia, mesAnterior, mesSiguiente, isDiaDisponible, onNext, labels,
}: CalendarStepProps) {
  return (
    <motion.div
      key="calendar"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col lg:grid lg:grid-cols-2 min-h-[500px] h-full"
    >
      <div className="p-6 border-b lg:border-b-0 lg:border-r border-border">
        <div className="grid grid-cols-7 items-center mb-5">
          <button
            onClick={mesAnterior}
            className="col-start-1 flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            aria-label={labels.ariaLabelPrevMonth}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="col-start-2 col-end-7 text-center font-sans text-sm font-semibold capitalize text-foreground">
            {format(mes, 'MMMM yyyy', { locale: es })}
          </span>
          <button
            onClick={mesSiguiente}
            className="col-start-7 flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent hover:text-foreground transition-colors justify-self-end"
            aria-label={labels.ariaLabelNextMonth}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-7 mb-2">
          {labels.weekDays.map((d) => (
            <div key={d} className="text-center font-sans text-xs font-semibold text-muted-foreground py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1">
          {days.map((day) => {
            const isCurrentMonth = isSameMonth(day, mes);
            const isSelected = diaSeleccionado ? isSameDay(day, diaSeleccionado) : false;
            const isToday = isSameDay(day, new Date());
            const disponible = isCurrentMonth && isDiaDisponible(day);
            return (
              <button
                key={day.toISOString()}
                disabled={!disponible}
                onClick={() => seleccionarDia(day)}
                className={[
                  'relative flex h-9 w-full items-center justify-center rounded-lg font-sans text-sm transition-all duration-150',
                  !isCurrentMonth ? 'invisible' : '',
                  isSelected
                    ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                    : disponible
                      ? 'hover:bg-primary/10 hover:text-primary text-foreground cursor-pointer'
                      : 'text-slate-300 cursor-not-allowed',
                  isToday && !isSelected && disponible ? 'ring-1 ring-primary/40' : '',
                ].join(' ')}
              >
                {format(day, 'd')}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-6 flex flex-col">
        {!diaSeleccionado ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="font-sans text-sm text-muted-foreground text-center">
              {labels.selectDayPrompt}
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col h-full"
          >
            <div className="mb-4 flex min-h-8 items-center justify-between gap-2">
              <p className="font-sans text-sm font-semibold first-letter:uppercase text-foreground">
                {format(diaSeleccionado, "EEEE d 'de' MMMM", { locale: es })}
              </p>
              <span className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 font-sans text-xs font-medium text-primary shrink-0">
                <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
                </svg>
                {labels.timezoneLabel}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 flex-1 content-start">
              {slots.map((slot) => (
                <button
                  key={slot.hora}
                  disabled={!slot.disponible}
                  onClick={() => setSlotSeleccionado(slot.hora)}
                  className={[
                    'flex flex-col items-center justify-center rounded-xl border py-3 px-2 font-sans text-sm transition-all duration-150',
                    slot.hora === slotSeleccionado
                      ? 'border-primary bg-primary text-primary-foreground font-semibold'
                      : slot.disponible
                        ? 'border-border hover:border-primary hover:bg-primary/10 hover:text-primary text-foreground cursor-pointer'
                        : 'border-border bg-muted text-slate-300 cursor-not-allowed',
                  ].join(' ')}
                >
                  <span className="font-semibold">{slot.hora}</span>
                  <span className={['text-xs mt-0.5', slot.hora === slotSeleccionado ? 'text-primary-foreground/70' : 'text-muted-foreground'].join(' ')}>
                    {slot.disponible ? (slot.ocupados === 1 ? labels.slotOneSeat : labels.slotAvailable) : labels.slotFull}
                  </span>
                </button>
              ))}
            </div>

            {slotSeleccionado && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-5"
              >
                <button
                  onClick={onNext}
                  className="w-full rounded-xl py-3 font-sans text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/80 transition-all duration-300 hover:-translate-y-0.5"
                >
                  {labels.confirmTimeButton}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
