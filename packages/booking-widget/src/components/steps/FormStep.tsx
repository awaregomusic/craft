import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { FormData, BookingWidgetLabels, FormConfig } from '../../types/booking';

interface FormStepProps {
  diaSeleccionado: Date | null;
  slotSeleccionado: string | null;
  onBack: () => void;
  onNext: (data: FormData) => void;
  labels: BookingWidgetLabels;
  formConfig?: FormConfig;
}

export function FormStep({ diaSeleccionado, slotSeleccionado, onBack, onNext, labels, formConfig }: FormStepProps) {
  const showPhone = formConfig?.showPhone !== false;
  const showComments = formConfig?.showComments !== false;

  const defaultSchema = useMemo(() => z.object({
    nombre: z.string().min(2, labels.validationNameMin),
    email: z.string().email(labels.validationEmailInvalid),
    celular: showPhone
      ? z.string().min(7, labels.validationPhoneMin)
      : z.string().optional(),
    comentarios: z.string().optional(),
  }), [labels.validationNameMin, labels.validationEmailInvalid, labels.validationPhoneMin, showPhone]);

  const effectiveSchema = (formConfig?.schema ?? defaultSchema) as typeof defaultSchema;

  // resolver cast needed: TS widens the conditional useMemo schema union and loses exactness
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(effectiveSchema) as any,
  });

  return (
    <motion.div
      key="form"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col min-h-[500px] lg:h-full lg:grid lg:grid-cols-[1fr_280px] lg:grid-rows-[1fr]"
    >
      <div className="p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-border">
        <button
          onClick={onBack}
          className="mb-5 flex items-center gap-1.5 font-sans text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          {labels.backToCalendarButton}
        </button>
        <h3 className="mb-5 font-sans text-lg font-bold text-foreground">{labels.formTitle}</h3>
        <form onSubmit={handleSubmit(onNext)} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-sans text-sm font-medium text-foreground">
              {labels.nameLabel} <span className="text-primary">*</span>
            </label>
            <input
              {...register('nombre')}
              placeholder={labels.namePlaceholder}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-sans text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-colors"
            />
            {errors.nombre && <p className="mt-1 font-sans text-xs text-red-500">{errors.nombre.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block font-sans text-sm font-medium text-foreground">
              {labels.emailLabel} <span className="text-primary">*</span>
            </label>
            <input
              {...register('email')}
              type="email"
              placeholder={labels.emailPlaceholder}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-sans text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-colors"
            />
            {errors.email && <p className="mt-1 font-sans text-xs text-red-500">{errors.email.message}</p>}
          </div>
          {showPhone && (
            <div>
              <label className="mb-1.5 block font-sans text-sm font-medium text-foreground">
                {labels.phoneLabel} <span className="text-primary">*</span>
              </label>
              <input
                {...register('celular')}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder={labels.phonePlaceholder}
                onKeyDown={(e) => {
                  const allowed = ['Backspace', 'Delete', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Home', 'End', '+'];
                  if (!allowed.includes(e.key) && !/^\d$/.test(e.key)) e.preventDefault();
                }}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-sans text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-colors"
              />
              {errors.celular && <p className="mt-1 font-sans text-xs text-red-500">{errors.celular.message}</p>}
            </div>
          )}
          {showComments && (
            <div>
              <label className="mb-1.5 block font-sans text-sm font-medium text-foreground">
                {labels.commentsLabel} <span className="text-muted-foreground">{labels.commentsOptionalLabel}</span>
              </label>
              <textarea
                {...register('comentarios')}
                rows={3}
                placeholder={labels.commentsPlaceholder}
                className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 font-sans text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-colors"
              />
            </div>
          )}
          <button
            type="submit"
            className="mt-2 w-full rounded-xl py-3 font-sans text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/80 transition-all duration-300 hover:-translate-y-0.5"
          >
            {labels.continueButton}
          </button>
        </form>
      </div>

      <div className="p-6 bg-muted/30">
        <h3 className="mb-4 font-sans text-sm font-semibold uppercase tracking-widest text-primary">{labels.summaryTitle}</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-2.5">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <div>
              <p className="font-sans text-xs text-muted-foreground">{labels.summaryDateLabel}</p>
              <p className="font-sans text-sm font-semibold text-foreground first-letter:uppercase">
                {diaSeleccionado ? format(diaSeleccionado, "EEEE d 'de' MMMM", { locale: es }) : '—'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-sans text-xs text-muted-foreground">{labels.summaryTimeLabel}</p>
              <p className="font-sans text-sm font-semibold text-foreground">{slotSeleccionado ?? '—'}</p>
              <p className="font-sans text-xs text-muted-foreground/70">{labels.timezoneLabel}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-sans text-xs text-muted-foreground">{labels.summaryServiceLabel}</p>
              <p className="font-sans text-sm font-semibold text-foreground">{labels.summaryServiceName}</p>
            </div>
          </div>
        </div>
        <div className="mt-6 rounded-xl border border-border bg-card p-4">
          <p className="font-sans text-xs text-muted-foreground leading-relaxed">
            {labels.summaryDisclaimer}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
