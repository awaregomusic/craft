import {
  format, isSameDay, isBefore, startOfDay,
  startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays,
} from 'date-fns';
import type { Reserva, Slot, AvailabilityConfig } from '../types/booking';

export const DEFAULT_TIME_SLOTS = [
  '08:00','09:00','10:00','11:00','12:00',
  '13:00','14:00','15:00','16:00','17:00',
];
export const DEFAULT_SLOT_CAPACITY = 2;
export const DEFAULT_IS_BUSINESS_DAY = (d: Date) => d.getDay() !== 0;

export const getSlots = (fecha: Date, reservas: Reserva[], config?: AvailabilityConfig): Slot[] => {
  const horas = config?.timeSlots ?? DEFAULT_TIME_SLOTS;
  const capacidad = config?.slotCapacity ?? DEFAULT_SLOT_CAPACITY;
  const fechaStr = format(fecha, 'yyyy-MM-dd');
  const ahora = new Date();
  const esHoy = isSameDay(fecha, ahora);
  return horas.map((hora) => {
    const [h, m] = hora.split(':').map(Number);
    const slotPasado = esHoy && (ahora.getHours() > h || (ahora.getHours() === h && ahora.getMinutes() >= m));
    const ocupados = reservas.filter((r) => r.fecha === fechaStr && r.hora === hora).length;
    return { hora, disponible: !slotPasado && ocupados < capacidad, ocupados };
  });
};

export const diaDisponible = (fecha: Date, reservas: Reserva[], config?: AvailabilityConfig): boolean => {
  const isBusinessDay = config?.isBusinessDay ?? DEFAULT_IS_BUSINESS_DAY;
  if (isBefore(startOfDay(fecha), startOfDay(new Date()))) return false;
  if (!isBusinessDay(fecha)) return false;
  return getSlots(fecha, reservas, config).some((s) => s.disponible);
};

export const buildCalendarDays = (mes: Date): Date[] => {
  const start = startOfWeek(startOfMonth(mes), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(mes), { weekStartsOn: 1 });
  const days: Date[] = [];
  let cur = start;
  while (cur <= end) { days.push(cur); cur = addDays(cur, 1); }
  return days;
};

export const primerDiaDisponible = (reservas: Reserva[], config?: AvailabilityConfig): Date | null => {
  let candidate = startOfDay(new Date());
  for (let i = 0; i < 60; i++) {
    if (diaDisponible(candidate, reservas, config)) return candidate;
    candidate = addDays(candidate, 1);
  }
  return null;
};
