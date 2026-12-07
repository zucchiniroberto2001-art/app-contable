let movimientos = JSON.parse(localStorage.getItem('datos_contables')) || [];
const form = document.getElementById('form-movimiento');
const lista = document.getElementById('lista-movimientos');

function renderizar() {
  lista.innerHTML = '';
  movimientos.forEach((m, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span><strong>${m.fecha}</strong> | ${m.categoria}: ${m.tipo === 'ingreso' ? '+' : '-'}$${m.monto}</span>
                    <button class="btn-borrar" onclick="eliminar(${i})">X</button>`;
    lista.appendChild(li);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  movimientos.push({
    tipo: document.getElementById('tipo').value,
    monto: parseFloat(document.getElementById('monto').value),
    categoria: document.getElementById('categoria').value,
    fecha: document.getElementById('fecha').value
  });
  localStorage.setItem('datos_contables', JSON.stringify(movimientos));
  form.reset();
  renderizar();
});

function eliminar(i) {
  movimientos.splice(i, 1);
  localStorage.setItem('datos_contables', JSON.stringify(movimientos));
  renderizar();
}
renderizar();
