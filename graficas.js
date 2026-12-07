let chartBarras = null;
let chartTorta = null;

function actualizarGraficas() {
  const ctxBarras = document.getElementById('grafica-barras');
  const ctxTorta = document.getElementById('grafica-torta');
  if (!ctxBarras || !ctxTorta) return;

  let totalIngresos = 0;
  let totalGastos = 0;
  const porCategoria = {};

  movimientos.forEach(m => {
    if (m.tipo === 'ingreso') totalIngresos += m.monto;
    else totalGastos += m.monto;
    porCategoria[m.categoria] = (porCategoria[m.categoria] || 0) + m.monto;
  });

  if (chartBarras) chartBarras.destroy();
  chartBarras = new Chart(ctxBarras, {
    type: 'bar',
    data: {
      labels: ['Ingresos', 'Gastos'],
      datasets: [{ label: 'Total ($)', data: [totalIngresos, totalGastos], backgroundColor: ['#28a745', '#dc3545'] }]
    }
  });

  if (chartTorta) chartTorta.destroy();
  chartTorta = new Chart(ctxTorta, {
    type: 'pie',
    data: {
      labels: Object.keys(porCategoria),
      datasets: [{ data: Object.values(porCategoria), backgroundColor: ['#1976d2', '#ff9800', '#9c27b0', '#009688', '#e91e63', '#607d8b'] }]
    }
  });
}
