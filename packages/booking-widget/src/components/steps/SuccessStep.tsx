import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { BookingWidgetLabels } from '../../types/booking';

interface SuccessStepProps {
  diaSeleccionado: Date | null;
  slotSeleccionado: string | null;
  calendarInvite: { url: string; filename: string } | null;
  labels: BookingWidgetLabels;
  onReset: () => void;
}

export function SuccessStep({ diaSeleccionado, slotSeleccionado, calendarInvite, labels, onReset }: SuccessStepProps) {
  return (
    <motion.div
      key="success"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex min-h-[500px] flex-col items-center justify-center p-10 text-center"
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="mb-2 font-sans text-2xl font-bold text-foreground">{labels.successTitle}</h3>
      <p className="mb-1 font-sans text-muted-foreground">
        {labels.successMessagePre}{' '}
        <strong className="text-foreground capitalize">
          {diaSeleccionado ? format(diaSeleccionado, "EEEE d 'de' MMMM", { locale: es }) : ''}
        </strong>{' '}
        {labels.successMessageMid} <strong className="text-foreground">{slotSeleccionado}</strong>.
      </p>
      <p className="mb-8 font-sans text-sm text-muted-foreground">{labels.successEmailNote}</p>
      {calendarInvite && (
        <a
          href={calendarInvite.url}
          download={calendarInvite.filename}
          className="mb-4 inline-flex items-center justify-center rounded-xl px-5 py-2.5 font-sans text-sm font-semibold text-primary-foreground bg-primary transition-all duration-300 hover:bg-primary/80 hover:-translate-y-0.5"
        >
          {labels.downloadCalendarButton}
        </a>
      )}
      <button
        onClick={onReset}
        className="font-sans text-sm text-primary hover:underline underline-offset-4"
      >
        {labels.resetButton}
      </button>
    </motion.div>
  );
}
