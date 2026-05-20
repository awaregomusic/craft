import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { format } from 'date-fns';
import type {
  AgendarParams, CalendarInviteParams, BookingConfirmationPayload,
  FormData, WidgetStep,
} from '../types/booking';

interface BookingSubmitOptions {
  diaSeleccionado: Date | null;
  slotSeleccionado: string | null;
  refetch: () => Promise<void>;
  submitFn: (params: AgendarParams) => Promise<{ cancel_token?: string } | null>;
  buildCalendarInviteFn?: (params: CalendarInviteParams) => { ics: string; filename: string };
  sendConfirmationFn?: (payload: BookingConfirmationPayload) => void;
  hasPaymentStep?: boolean;
}

export function useBookingSubmit({
  diaSeleccionado, slotSeleccionado, refetch,
  submitFn, buildCalendarInviteFn, sendConfirmationFn,
  hasPaymentStep = true,
}: BookingSubmitOptions) {
  const [step, setStep] = useState<WidgetStep>('calendar');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => crypto.randomUUID());
  const [calendarInvite, setCalendarInvite] = useState<{ url: string; filename: string } | null>(null);
  const [pendingFormData, setPendingFormData] = useState<FormData | null>(null);

  useEffect(
    () => () => { if (calendarInvite) URL.revokeObjectURL(calendarInvite.url); },
    [calendarInvite]
  );

  const goToForm = () => {
    setIdempotencyKey(crypto.randomUUID());
    setStep('form');
  };

  const doSubmit = async (formData: FormData) => {
    if (!diaSeleccionado || !slotSeleccionado) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const fecha = format(diaSeleccionado, 'yyyy-MM-dd');
      const result = await submitFn({
        fecha,
        hora: slotSeleccionado,
        nombre: formData.nombre,
        email: formData.email,
        celular: formData.celular ?? '',
        comentarios: formData.comentarios ?? null,
        idempotency_key: idempotencyKey,
      });

      const cancelToken = result?.cancel_token;
      if (cancelToken && buildCalendarInviteFn) {
        const invite = buildCalendarInviteFn({
          nombre: formData.nombre,
          email: formData.email,
          fecha,
          hora: slotSeleccionado,
          comentarios: formData.comentarios ?? null,
          cancelToken,
        });
        const blob = new Blob([invite.ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        setCalendarInvite((current) => {
          if (current) URL.revokeObjectURL(current.url);
          return { url, filename: invite.filename };
        });
        sendConfirmationFn?.({
          nombre: formData.nombre,
          email: formData.email,
          fecha,
          hora: slotSeleccionado,
          cancel_token: cancelToken,
          calendar_invite_ics: invite.ics,
          calendar_invite_filename: invite.filename,
        });
      }

      await refetch();
      setStep('success');
      confetti({
        particleCount: 160,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#38bdf8', '#0ea5e9', '#ffffff', '#bae6fd'],
      });
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const goToPayment = (data: FormData) => {
    if (hasPaymentStep) {
      setPendingFormData(data);
      setStep('payment');
    } else {
      void doSubmit(data);
    }
  };

  const submit = async () => {
    if (!pendingFormData) return;
    await doSubmit(pendingFormData);
  };

  return { step, setStep, goToForm, goToPayment, submit, loading, errorMsg, calendarInvite };
}
