import { AnimatePresence } from 'framer-motion';
import { useAvailability } from '../hooks/use-availability';
import { useBookingSubmit } from '../hooks/use-booking-submit';
import { CalendarStep } from './steps/CalendarStep';
import { FormStep } from './steps/FormStep';
import { SuccessStep } from './steps/SuccessStep';
import type {
  AgendarParams, CalendarInviteParams, BookingConfirmationPayload,
  BookingWidgetLabels, FormConfig, AvailabilityConfig, PaymentRenderProps, Reserva,
} from '../types/booking';
import { DEFAULT_LABELS } from '../types/booking';

export interface BookingWidgetProps {
  onFetchAvailability: () => Promise<Reserva[]>;
  onSubmitBooking: (params: AgendarParams) => Promise<{ cancel_token?: string } | null>;
  onSendConfirmation?: (payload: BookingConfirmationPayload) => void;
  onBuildCalendarInvite?: (params: CalendarInviteParams) => { ics: string; filename: string };
  renderPayment?: (props: PaymentRenderProps) => React.ReactNode;
  labels?: Partial<BookingWidgetLabels>;
  formConfig?: FormConfig;
  availabilityConfig?: AvailabilityConfig;
}

const BookingWidget = ({
  onFetchAvailability,
  onSubmitBooking,
  onSendConfirmation,
  onBuildCalendarInvite,
  renderPayment,
  labels: labelsOverride,
  formConfig,
  availabilityConfig,
}: BookingWidgetProps) => {
  const labels: BookingWidgetLabels = { ...DEFAULT_LABELS, ...labelsOverride };
  const availability = useAvailability(onFetchAvailability, availabilityConfig);
  const { step, setStep, goToForm, goToPayment, submit, loading, errorMsg, calendarInvite } = useBookingSubmit({
    diaSeleccionado: availability.diaSeleccionado,
    slotSeleccionado: availability.slotSeleccionado,
    refetch: availability.refetch,
    submitFn: onSubmitBooking,
    buildCalendarInviteFn: onBuildCalendarInvite,
    sendConfirmationFn: onSendConfirmation,
    hasPaymentStep: !!renderPayment,
  });

  return (
    <div className="w-full h-full rounded-2xl border border-border bg-card overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
      <AnimatePresence mode="wait">
        {step === 'calendar' && (
          <CalendarStep
            key="calendar"
            mes={availability.mes}
            diaSeleccionado={availability.diaSeleccionado}
            slotSeleccionado={availability.slotSeleccionado}
            setSlotSeleccionado={availability.setSlotSeleccionado}
            days={availability.days}
            slots={availability.slots}
            seleccionarDia={availability.seleccionarDia}
            mesAnterior={availability.mesAnterior}
            mesSiguiente={availability.mesSiguiente}
            isDiaDisponible={availability.isDiaDisponible}
            onNext={goToForm}
            labels={labels}
          />
        )}
        {step === 'form' && (
          <FormStep
            key="form"
            diaSeleccionado={availability.diaSeleccionado}
            slotSeleccionado={availability.slotSeleccionado}
            onBack={() => setStep('calendar')}
            onNext={goToPayment}
            labels={labels}
            formConfig={formConfig}
          />
        )}
        {step === 'payment' && renderPayment && renderPayment({
          diaSeleccionado: availability.diaSeleccionado,
          slotSeleccionado: availability.slotSeleccionado,
          onBack: () => setStep('form'),
          onSubmit: submit,
          loading,
          errorMsg,
          labels,
        })}
        {step === 'success' && (
          <SuccessStep
            key="success"
            diaSeleccionado={availability.diaSeleccionado}
            slotSeleccionado={availability.slotSeleccionado}
            calendarInvite={calendarInvite}
            labels={labels}
            onReset={() => { setStep('calendar'); availability.seleccionarDia(new Date()); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default BookingWidget;
