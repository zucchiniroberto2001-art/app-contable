let movimientos = JSON.parse(localStorage.getItem('datos_contables')) || [];

function guardarYActualizar() {
  localStorage.setItem('datos_contables', JSON.stringify(movimientos));
  renderizarLista();
  if (typeof actualizarCalendario === 'function') actualizarCalendario();
  if (typeof actualizarGraficas === 'function') actualizarGraficas();
}

function renderizarLista() {
  const lista = document.getElementById('lista-movimientos');
  const saldoEl = document.getElementById('resumen-saldo');
  lista.innerHTML = '';
  let saldo = 0;

  movimientos.forEach((m, i) => {
    saldo += m.tipo === 'ingreso' ? m.monto : -m.monto;
    const li = document.createElement('li');
    const color = m.tipo === 'ingreso' ? 'green' : 'crimson';
    li.innerHTML = `<span><strong>${m.fecha}</strong> · ${m.categoria} <b style="color:${color}">${m.tipo === 'ingreso' ? '+' : '-'}$${m.monto}</b></span>
                    <button class="btn-borrar" onclick="eliminar(${i})">X</button>`;
    lista.appendChild(li);
  });
  saldoEl.textContent = `Saldo: $${saldo.toLocaleString('es-AR')}`;
}

document.getElementById('form-movimiento').addEventListener('submit', (e) => {
  e.preventDefault();
  movimientos.push({
    tipo: document.getElementById('tipo').value,
    monto: parseFloat(document.getElementById('monto').value),
    categoria: document.getElementById('categoria').value.trim(),
    fecha: document.getElementById('fecha').value
  });
  e.target.reset();
  guardarYActualizar();
});

function eliminar(i) {
  movimientos.splice(i, 1);
  guardarYActualizar();
}

function mostrarVista(idVista, boton) {
  document.querySelectorAll('.vista').forEach(v => v.classList.add('oculto'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('activo'));
  document.getElementById(idVista).classList.remove('oculto');
  boton.classList.add('activo');
  if (idVista === 'vista-calendario' && typeof actualizarCalendario === 'function') actualizarCalendario();
  if (idVista === 'vista-graficas' && typeof actualizarGraficas === 'function') actualizarGraficas();
}

renderizarLista();
