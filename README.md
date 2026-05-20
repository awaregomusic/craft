# craft

Monorepo de componentes y utilidades reutilizables para proyectos React.

## Paquetes

| Paquete | Descripción |
|---------|-------------|
| [`@craft/booking-widget`](packages/booking-widget) | Widget de reservas configurable para React + Tailwind |

## Estructura

```
packages/
└── booking-widget/   # Widget de reservas
    └── src/
        ├── components/   # BookingWidget, CalendarStep, FormStep, SuccessStep
        ├── hooks/        # useAvailability, useBookingSubmit
        ├── domain/       # Lógica de slots y disponibilidad
        └── types/        # Tipos públicos y DEFAULT_LABELS
```

## `@craft/booking-widget`

Widget de calendario de reservas de 3 pasos: **calendario → formulario → éxito**. La capa de datos es completamente inyectable — funciona con cualquier backend.

### Instalación

```bash
npm install @craft/booking-widget
```

### Uso básico

```tsx
import { BookingWidget } from '@craft/booking-widget';

<BookingWidget
  onFetchAvailability={() => fetchReservations()}
  onSubmitBooking={(params) => createBooking(params)}
/>
```

### Props

| Prop | Tipo | Descripción |
|------|------|-------------|
| `onFetchAvailability` | `() => Promise<Reserva[]>` | Retorna reservas existentes |
| `onSubmitBooking` | `(params: AgendarParams) => Promise<...>` | Registra la reserva |
| `onBuildCalendarInvite` | `(params) => { ics, filename }` | (Opcional) Genera `.ics` |
| `onSendConfirmation` | `(payload) => void` | (Opcional) Envía confirmación |
| `renderPayment` | `(props: PaymentRenderProps) => ReactNode` | (Opcional) Paso de pago inyectable |
| `labels` | `Partial<BookingWidgetLabels>` | (Opcional) Sobrescribir textos |
| `formConfig` | `FormConfig` | (Opcional) Campos y schema del formulario |
| `availabilityConfig` | `AvailabilityConfig` | (Opcional) Horarios y reglas de disponibilidad |

### Configurar disponibilidad

```tsx
import { DEFAULT_TIME_SLOTS } from '@craft/booking-widget';

<BookingWidget
  availabilityConfig={{
    timeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00'],
    slotCapacity: 1,
    isBusinessDay: (date) => date.getDay() !== 0 && date.getDay() !== 6,
  }}
  // ...
/>
```

### Paso de pago personalizado

```tsx
<BookingWidget
  renderPayment={({ onSubmit, onBack, loading, labels }) => (
    <MyPaymentForm onPay={onSubmit} onCancel={onBack} />
  )}
  // ...
/>
```

### Textos personalizados

```tsx
import { DEFAULT_LABELS } from '@craft/booking-widget';

<BookingWidget
  labels={{
    ...DEFAULT_LABELS,
    stepCalendarTitle: 'Elige tu horario',
    ctaConfirm: 'Reservar ahora',
  }}
  // ...
/>
```

## Desarrollo

```bash
node --version   # >= 22 requerido
npm install
```

Los paquetes usan TypeScript estricto. No hay build step para desarrollo — se importan directamente desde `src/`.
