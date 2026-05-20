import { useState, useEffect } from 'react';
import { addMonths, subMonths } from 'date-fns';
import { buildCalendarDays, diaDisponible, getSlots, primerDiaDisponible } from '../domain/booking';
import type { Reserva, Slot, AvailabilityConfig } from '../types/booking';

export function useAvailability(fetchFn: () => Promise<Reserva[]>, config?: AvailabilityConfig) {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [mes, setMes] = useState(new Date());
  const [diaSeleccionado, setDiaSeleccionado] = useState<Date | null>(null);
  const [slotSeleccionado, setSlotSeleccionado] = useState<string | null>(null);

  const fetchReservas = async () => {
    const data = await fetchFn();
    setReservas(data);
  };

  useEffect(() => { fetchReservas(); }, []);

  useEffect(() => {
    if (diaSeleccionado || reservas.length === 0) return;
    const primer = primerDiaDisponible(reservas, config);
    if (primer) { setDiaSeleccionado(primer); setMes(primer); }
  }, [reservas]);

  const seleccionarDia = (day: Date) => {
    setDiaSeleccionado(day);
    setSlotSeleccionado(null);
  };

  return {
    mes,
    diaSeleccionado,
    slotSeleccionado,
    setSlotSeleccionado,
    days: buildCalendarDays(mes),
    slots: diaSeleccionado ? getSlots(diaSeleccionado, reservas, config) : [] as Slot[],
    seleccionarDia,
    mesAnterior: () => setMes((m) => subMonths(m, 1)),
    mesSiguiente: () => setMes((m) => addMonths(m, 1)),
    isDiaDisponible: (fecha: Date) => diaDisponible(fecha, reservas, config),
    refetch: fetchReservas,
  };
}
