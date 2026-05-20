export { default as BookingWidget } from './components/BookingWidget';
export type { BookingWidgetProps } from './components/BookingWidget';

export { DEFAULT_LABELS } from './types/booking';
export type {
  BookingWidgetLabels,
  PaymentRenderProps,
  FormConfig,
  AvailabilityConfig,
  FormData as BookingFormData,
  AgendarParams,
  CalendarInviteParams,
  BookingConfirmationPayload,
  Reserva,
  Slot,
  WidgetStep,
} from './types/booking';

export { useAvailability } from './hooks/use-availability';
export { useBookingSubmit } from './hooks/use-booking-submit';

export {
  DEFAULT_TIME_SLOTS,
  DEFAULT_SLOT_CAPACITY,
  DEFAULT_IS_BUSINESS_DAY,
  getSlots,
  diaDisponible,
  buildCalendarDays,
  primerDiaDisponible,
} from './domain/booking';
