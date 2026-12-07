let calendarInstance = null;

function actualizarCalendario() {
  const el = document.getElementById('calendario-contenedor');
  if (!el) return;

  const eventos = movimientos.map(m => ({
    title: `${m.tipo === 'ingreso' ? '+' : '-'}$${m.monto} (${m.categoria})`,
    start: m.fecha,
    color: m.tipo === 'ingreso' ? '#28a745' : '#dc3545'
  }));

  if (!calendarInstance) {
    calendarInstance = new FullCalendar.Calendar(el, {
      initialView: 'dayGridMonth',
      locale: 'es',
      height: 'auto',
      events: eventos
    });
    calendarInstance.render();
  } else {
    calendarInstance.removeAllEvents();
    calendarInstance.addEventSource(eventos);
    calendarInstance.render();
  }
}
