import type { ZodTypeAny } from 'zod';

export type Reserva = {
  fecha: string; // "2026-03-26"
  hora: string; // "09:00"
};

export type Slot = {
  hora: string;
  disponible: boolean;
  ocupados: number; // 0 | 1 | 2
};

export type FormData = {
  nombre: string;
  email: string;
  celular?: string;
  comentarios?: string;
};

export type AgendarParams = {
  fecha: string;
  hora: string;
  nombre: string;
  email: string;
  celular: string;
  comentarios?: string | null;
  idempotency_key: string;
};

export type CalendarInviteParams = {
  nombre: string;
  email: string;
  fecha: string;
  hora: string;
  comentarios?: string | null;
  cancelToken: string;
};

export type BookingConfirmationPayload = {
  nombre: string;
  email: string;
  fecha: string;
  hora: string;
  cancel_token: string;
  calendar_invite_ics: string;
  calendar_invite_filename: string;
};

export type WidgetStep = 'calendar' | 'form' | 'payment' | 'success';

export type PaymentRenderProps = {
  diaSeleccionado: Date | null;
  slotSeleccionado: string | null;
  onBack: () => void;
  onSubmit: () => Promise<void>;
  loading: boolean;
  errorMsg: string | null;
  labels: BookingWidgetLabels;
};

export type FormConfig = {
  showPhone?: boolean;
  showComments?: boolean;
  schema?: ZodTypeAny;
};

export type AvailabilityConfig = {
  timeSlots?: string[];
  slotCapacity?: number;
  isBusinessDay?: (date: Date) => boolean;
};

export type BookingWidgetLabels = {
  // Calendar
  weekDays: [string, string, string, string, string, string, string];
  selectDayPrompt: string;
  timezoneLabel: string;
  slotAvailable: string;
  slotOneSeat: string;
  slotFull: string;
  confirmTimeButton: string;
  ariaLabelPrevMonth: string;
  ariaLabelNextMonth: string;
  // Form
  backToCalendarButton: string;
  formTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  commentsLabel: string;
  commentsOptionalLabel: string;
  commentsPlaceholder: string;
  continueButton: string;
  validationNameMin: string;
  validationEmailInvalid: string;
  validationPhoneMin: string;
  // Summary sidebar (shared by form and payment steps)
  summaryTitle: string;
  summaryDateLabel: string;
  summaryTimeLabel: string;
  summaryServiceLabel: string;
  summaryServiceName: string;
  summaryDisclaimer: string;
  // Payment (used by renderPayment consumers)
  paymentMethodTitle: string;
  backToFormButton: string;
  payOnlineLabel: string;
  payInPersonLabel: string;
  payButton: string;
  payButtonLoading: string;
  confirmButton: string;
  confirmButtonLoading: string;
  summaryDuration: string;
  summaryPrice: string;
  summaryTotalLabel: string;
  summaryTotal: string;
  // Success
  successTitle: string;
  successMessagePre: string;
  successMessageMid: string;
  successEmailNote: string;
  downloadCalendarButton: string;
  resetButton: string;
};

export type BookingAdapter = {
  fetchAvailability: () => Promise<Reserva[]>;
  submitBooking: (params: AgendarParams) => Promise<{ cancel_token?: string } | null>;
  sendConfirmation?: (payload: BookingConfirmationPayload) => void;
  buildCalendarInvite?: (params: CalendarInviteParams) => { ics: string; filename: string };
};

export const DEFAULT_LABELS: BookingWidgetLabels = {
  weekDays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  selectDayPrompt: 'Select a day to see available times',
  timezoneLabel: 'Local time',
  slotAvailable: 'Available',
  slotOneSeat: '1 spot left',
  slotFull: 'Full',
  confirmTimeButton: 'Confirm time →',
  ariaLabelPrevMonth: 'Previous month',
  ariaLabelNextMonth: 'Next month',
  backToCalendarButton: 'Change time',
  formTitle: 'Your details',
  nameLabel: 'Full name',
  namePlaceholder: 'e.g. John Smith',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  phoneLabel: 'Phone',
  phonePlaceholder: 'e.g. +1 555 000 0000',
  commentsLabel: 'Comments',
  commentsOptionalLabel: '(optional)',
  commentsPlaceholder: 'e.g. experience level, questions, special requests...',
  continueButton: 'Continue →',
  validationNameMin: 'Minimum 2 characters',
  validationEmailInvalid: 'Invalid email',
  validationPhoneMin: 'Invalid phone number',
  summaryTitle: 'Summary',
  summaryDateLabel: 'Date',
  summaryTimeLabel: 'Time',
  summaryServiceLabel: 'Session',
  summaryServiceName: 'Session',
  summaryDisclaimer: 'You will receive a confirmation email. Cancel at least 24 hrs in advance.',
  paymentMethodTitle: 'Payment method',
  backToFormButton: 'Change details',
  payOnlineLabel: 'Pay online',
  payInPersonLabel: 'Pay in person',
  payButton: 'Pay and confirm',
  payButtonLoading: 'Processing...',
  confirmButton: 'Confirm booking',
  confirmButtonLoading: 'Confirming...',
  summaryDuration: '60 min session',
  summaryPrice: '',
  summaryTotalLabel: 'Total',
  summaryTotal: '',
  successTitle: 'Booking confirmed!',
  successMessagePre: 'Your session is scheduled for',
  successMessageMid: 'at',
  successEmailNote: 'We will send the details to your email.',
  downloadCalendarButton: 'Download calendar invite',
  resetButton: 'Book another session',
};
