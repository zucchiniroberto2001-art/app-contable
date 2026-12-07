const $ = x => document.getElementById(x);
const fmt = n => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 }).format(+n || 0);
const today = () => new Date().toISOString().slice(0, 10);
const month = () => today().slice(0, 7);
const cats = {
  ingreso: ['Sueldo', 'Ventas', 'Trabajo extra', 'Inversiones', 'Otros ingresos'],
  gasto: ['Alimentos', 'Transporte', 'Vivienda', 'Servicios', 'Salud', 'Educación', 'Entretenimiento', 'Ropa', 'Deudas', 'Otros gastos']
};

let db = JSON.parse(localStorage.getItem('mifinanzas_beta') || 'null') || {
  accounts: [
    { id: 1, name: 'Efectivo', type: 'Efectivo', opening: 45000 },
    { id: 2, name: 'Banco', type: 'Banco', opening: 180000 },
    { id: 3, name: 'Billetera virtual', type: 'Billetera', opening: 25000 }
  ],
  moves: [
    { id: 1, date: month() + '-02', desc: 'Sueldo', category: 'Sueldo', type: 'ingreso', amount: 650000, account: 2 },
    { id: 2, date: month() + '-04', desc: 'Supermercado', category: 'Alimentos', type: 'gasto', amount: 68500, account: 3 },
    { id: 3, date: month() + '-06', desc: 'Luz y teléfono', category: 'Servicios', type: 'gasto', amount: 24500, account: 2 },
    { id: 4, date: month() + '-08', desc: 'Transporte', category: 'Transporte', type: 'gasto', amount: 18000, account: 1 }
  ],
  budgets: [
    { id: 1, category: 'Alimentos', limit: 100000 },
    { id: 2, category: 'Transporte', limit: 50000 }
  ],
  goals: [{ id: 1, name: 'Fondo de emergencia', target: 300000, saved: 85000 }],
  debts: []
};

function persist() {
  localStorage.setItem('mifinanzas_beta', JSON.stringify(db));
  render();
}

const accname = id => (db.accounts.find(a => a.id == id) || {}).name || '-';
const bal = a => +a.opening + db.moves.filter(m => m.account == a.id).reduce((s, m) => s + (m.type === 'ingreso' ? 1 : -1) * +m.amount, 0);
const mvs = () => db.moves.filter(m => m.date.startsWith($('month').value));
const sums = ms => ms.reduce((s, m) => (s[m.type] += +m.amount, s), { ingreso: 0, gasto: 0 });
const esc = s => String(s || '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function item(m) {
  return `<div class="item"><div><b>${esc(m.desc)}</b><br><small>${esc(m.category)} · ${esc(accname(m.account))} · ${m.date}</small></div>
  <b class="${m.type === 'ingreso' ? 'green' : 'red'}">${m.type === 'ingreso' ? '+' : '-'}${fmt(m.amount)}</b></div>`;
}

function spent(c) {
  return mvs().filter(m => m.type === 'gasto' && m.category === c).reduce((s, m) => s + +m.amount, 0);
}

function budgethtml(b) {
  let v = spent(b.category), p = Math.min(100, v / Math.max(b.limit, 1) * 100);
  return `<div class="barrow"><div class="barhead"><span>${esc(b.category)}</span><span>${fmt(v)} / ${fmt(b.limit)}</span></div>
  <div class="bar-track"><i style="width:${p}%;background:${v > b.limit ? 'var(--red)' : 'var(--blue)'}"></i></div></div>`;
}

function render() {
  let ms = mvs(), s = sums(ms);
  $('balance').textContent = fmt(db.accounts.reduce((n, a) => n + bal(a), 0));
  $('income').textContent = fmt(s.ingreso);
  $('expense').textContent = fmt(s.gasto);
  $('net').textContent = fmt(s.ingreso - s.gasto);

  let c = {};
  ms.filter(m => m.type === 'gasto').forEach(m => c[m.category] = (c[m.category] || 0) + +m.amount);
  let mx = Math.max(1, ...Object.values(c));
  $('bars').innerHTML = Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) =>
    `<div class="barrow"><div class="barhead"><span>${esc(k)}</span><span>${fmt(v)}</span></div>
    <div class="bar"><i style="width:${v / mx * 100}%"></i></div></div>`
  ).join('') || '<div class="muted">Sin gastos en el período.</div>';

  $('recent').innerHTML = [...db.moves].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(item).join('') || '<div class="muted">Sin movimientos.</div>';
  $('homeBudgets').innerHTML = db.budgets.map(budgethtml).join('') || '<div class="muted">Sin presupuestos.</div>';

  $('accounts').innerHTML = db.accounts.map(a =>
    `<div class="card"><small>${esc(a.type)}</small><div class="value">${fmt(bal(a))}</div>
    <p>${esc(a.name)}</p><button onclick="editAccount(${a.id})">Editar</button>
    <button class="danger" onclick="deleteAccount(${a.id})">Borrar</button></div>`
  ).join('');

  $('budgets').innerHTML = db.budgets.map(b =>
    `<div style="margin-bottom:14px">${budgethtml(b)}<button class="danger" onclick="deleteBudget(${b.id})">Eliminar</button></div>`
  ).join('') || '<div class="muted">Sin presupuestos configurados.</div>';

  $('goals').innerHTML = db.goals.map(g => {
    let p = Math.min(100, g.saved / Math.max(g.target, 1) * 100);
    return `<div class="card"><small>OBJETIVO DE AHORRO</small><h3>${esc(g.name)}</h3>
    <div class="value">${fmt(g.saved)}</div><small>Meta ${fmt(g.target)}</small>
    <div class="bar" style="margin:10px 0"><i style="width:${p}%;background:var(--green)"></i></div>
    <button onclick="contribute(${g.id})">+ Aportar</button>
    <button class="danger" onclick="deleteGoal(${g.id})">Borrar</button></div>`;
  }).join('') || '<div class="muted">Sin objetivos de ahorro.</div>';

  $('debts').innerHTML = db.debts.map(d =>
    `<tr><td>${esc(d.desc)}</td><td>${fmt(d.total)}</td><td>${fmt(d.paid)}</td>
    <td class="red">${fmt(d.total - d.paid)}</td><td>${d.due || '-'}</td>
    <td><button onclick="payDebt(${d.id})">Pagar</button><button class="danger" onclick="deleteDebt(${d.id})">X</button></td></tr>`
  ).join('') || '<tr><td colspan="6" class="muted">Sin deudas registradas.</td></tr>';

  let all = sums(db.moves), months = {};
  db.moves.forEach(m => {
    let k = m.date.slice(0, 7);
    months[k] = months[k] || { ingreso: 0, gasto: 0 };
    months[k][m.type] += +m.amount;
  });
  $('allIn').textContent = fmt(all.ingreso);
  $('allOut').textContent = fmt(all.gasto);
  $('allNet').textContent = fmt(all.ingreso - all.gasto);
  $('count').textContent = db.moves.length;
  $('report').innerHTML = Object.entries(months).sort((a, b) => b[0].localeCompare(a[0])).map(([k, v]) =>
    `<div class="item"><b>${k}</b><div><span class="green">Ingresos ${fmt(v.ingreso)}</span> · <span class="red">Gastos ${fmt(v.gasto)}</span></div></div>`
  ).join('') || '<div class="muted">Sin datos.</div>';

  renderMoves();
}
function renderMoves() {
  let q = $('search').value.toLowerCase(), t = $('typeFilter').value;
  let list = mvs().filter(m => (!t || m.type === t) && (!q || (m.desc + m.category).toLowerCase().includes(q)));
  $('rows').innerHTML = list.sort((a, b) => b.date.localeCompare(a.date)).map(m =>
    `<tr><td>${m.date}</td><td>${esc(m.desc)}</td><td>${esc(m.category)}</td><td>${esc(accname(m.account))}</td>
    <td>${m.type}</td><td class="${m.type === 'ingreso' ? 'green' : 'red'}">${fmt(m.amount)}</td>
    <td><button onclick="editMove(${m.id})">Editar</button><button class="danger" onclick="deleteMove(${m.id})">X</button></td></tr>`
  ).join('') || '<tr><td colspan="7" class="muted">No hay movimientos.</td></tr>';
}

function field(label, name, type, value, wide = false) {
  return `<label class="${wide ? 'wide' : ''}">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${type === 'number' ? 'step="0.01"' : ''} required></label>`;
}

function select(label, name, opts, value) {
  return `<label>${label}<select name="${name}">${opts.map(o => `<option value="${o.value}" ${o.value == value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label>`;
}

function modal(title, html, fn) {
  $('modalTitle').textContent = title;
  $('fields').innerHTML = `<div class="formgrid">${html}</div>`;
  $('modal').classList.add('show');
  $('form').onsubmit = e => {
    e.preventDefault();
    fn(new FormData(e.target));
    $('modal').classList.remove('show');
  };
}

function moveForm(m) {
  let t = m ? m.type : 'gasto';
  modal(m ? 'Editar movimiento' : 'Registrar movimiento',
    select('Tipo', 'type', [{ value: 'gasto', label: 'Gasto' }, { value: 'ingreso', label: 'Ingreso' }], t) +
    field('Importe', 'amount', 'number', m ? m.amount : '') +
    field('Descripción', 'desc', 'text', m ? m.desc : '', true) +
    field('Fecha', 'date', 'date', m ? m.date : today()) +
    select('Categoría', 'category', cats[t].map(x => ({ value: x, label: x })), m ? m.category : cats[t][0]) +
    select('Cuenta', 'account', db.accounts.map(a => ({ value: a.id, label: a.name })), m ? m.account : (db.accounts[0] || {}).id),
    f => {
      let o = { id: m ? m.id : Date.now(), type: f.get('type'), amount: +f.get('amount'), desc: f.get('desc'), category: f.get('category'), account: +f.get('account'), date: f.get('date') };
      if (m) db.moves = db.moves.map(x => x.id === m.id ? o : x);
      else db.moves.push(o);
      persist();
    }
  );
  $('form').type.onchange = e => {
    let list = cats[e.target.value];
    $('form').category.innerHTML = list.map(x => `<option value="${x}">${x}</option>`).join('');
  };
}

function editMove(id) { moveForm(db.moves.find(m => m.id === id)); }
function deleteMove(id) { if (confirm('¿Eliminar movimiento?')) { db.moves = db.moves.filter(m => m.id !== id); persist(); } }

function editAccount(id) {
  let a = db.accounts.find(x => x.id === id);
  modal('Editar cuenta',
    field('Nombre', 'name', 'text', a.name) +
    select('Tipo', 'type', ['Efectivo', 'Banco', 'Billetera', 'Tarjeta'].map(x => ({ value: x, label: x })), a.type) +
    field('Saldo inicial', 'opening', 'number', a.opening, true),
    f => { a.name = f.get('name'); a.type = f.get('type'); a.opening = +f.get('opening'); persist(); }
  );
}

function deleteAccount(id) {
  if (db.moves.some(m => m.account === id)) return alert('Primero reasigná o eliminá los movimientos de esta cuenta.');
  if (confirm('¿Borrar cuenta?')) { db.accounts = db.accounts.filter(a => a.id !== id); persist(); }
}

$('addAccount').onclick = () => modal('Agregar cuenta',
  field('Nombre', 'name', 'text', '') +
  select('Tipo', 'type', ['Efectivo', 'Banco', 'Billetera', 'Tarjeta'].map(x => ({ value: x, label: x })), 'Efectivo') +
  field('Saldo inicial', 'opening', 'number', 0, true),
  f => { db.accounts.push({ id: Date.now(), name: f.get('name'), type: f.get('type'), opening: +f.get('opening') }); persist(); }
);

$('addBudget').onclick = () => modal('Agregar presupuesto',
  select('Categoría', 'category', cats.gasto.map(x => ({ value: x, label: x })), cats.gasto[0]) +
  field('Límite mensual', 'limit', 'number', 50000),
  f => { db.budgets.push({ id: Date.now(), category: f.get('category'), limit: +f.get('limit') }); persist(); }
);
function deleteBudget(id) { db.budgets = db.budgets.filter(b => b.id !== id); persist(); }

$('addGoal').onclick = () => modal('Objetivo de ahorro',
  field('Nombre', 'name', 'text', '', true) + field('Meta ($)', 'target', 'number', 100000) + field('Ya ahorrado', 'saved', 'number', 0),
  f => { db.goals.push({ id: Date.now(), name: f.get('name'), target: +f.get('target'), saved: +f.get('saved') }); persist(); }
);
function contribute(id) {
  let g = db.goals.find(x => x.id === id), v = +prompt('¿Cuánto querés aportar?');
  if (v > 0) { g.saved += v; persist(); }
}
function deleteGoal(id) { db.goals = db.goals.filter(g => g.id !== id); persist(); }

$('addDebt').onclick = () => modal('Registrar deuda',
  field('Concepto', 'desc', 'text', '', true) + field('Total ($)', 'total', 'number', 0) + field('Pagado', 'paid', 'number', 0) + field('Vencimiento', 'due', 'date', today()),
  f => { db.debts.push({ id: Date.now(), desc: f.get('desc'), total: +f.get('total'), paid: +f.get('paid'), due: f.get('due') }); persist(); }
);
function payDebt(id) {
  let d = db.debts.find(x => x.id === id), v = +prompt('Monto a pagar. Pendiente: ' + fmt(d.total - d.paid));
  if (v > 0) { d.paid = Math.min(d.total, d.paid + v); persist(); }
}
function deleteDebt(id) { db.debts = db.debts.filter(d => d.id !== id); persist(); }

$('csv').onclick = () => {
  let rows = [['Fecha', 'Detalle', 'Categoría', 'Tipo', 'Cuenta', 'Importe'], ...db.moves.map(m => [m.date, m.desc, m.category, m.type, accname(m.account), m.amount])];
  let blob = new Blob(['\ufeff' + rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  let a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mis_movimientos_csv.csv';
  a.click();
};

document.querySelectorAll('.nav button[data-p]').forEach(b => b.onclick = () => {
  document.querySelectorAll('.nav button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  $(b.dataset.p).classList.add('active');
  $('title').textContent = b.textContent;
});

$('new').onclick = () => moveForm();
$('close').onclick = () => $('modal').classList.remove('show');
$('search').oninput = renderMoves;
$('typeFilter').onchange = renderMoves;
$('month').onchange = render;

let ms = new Set([month(), ...db.moves.map(m => m.date.slice(0, 7))]);
$('month').innerHTML = [...ms].sort().reverse().map(m => `<option value="${m}">${m}</option>`).join('');
render();

const origRender = render;
render = function() {
  origRender();
  const palette = ['#38bdf8', '#22c55e', '#f59e0b', '#f43f5e', '#a855f7', '#14b8a6'];
  let ms = mvs().filter(m => m.type === 'gasto');
  let c = {}, total = 0;
  ms.forEach(m => { c[m.category] = (c[m.category] || 0) + +m.amount; total += +m.amount; });
  let entries = Object.entries(c).sort((a, b) => b[1] - a[1]);

  if (total > 0) {
    let acc = 0, stops = [];
    entries.forEach(([k, v], i) => {
      let pct = (v / total) * 100;
      let col = palette[i % palette.length];
      stops.push(`${col} ${acc}% ${acc + pct}%`);
      acc += pct;
    });
    $('donut').style.background = `conic-gradient(${stops.join(', ')})`;
    $('bars').innerHTML = entries.map(([k, v], i) => {
      let col = palette[i % palette.length];
      let pct = Math.round((v / total) * 100);
      return `<div class="barrow"><div class="barhead"><span><b style="color:${col}">●</b> ${esc(k)} (${pct}%)</span><span>${fmt(v)}</span></div>
      <div class="bar-track"><i style="width:${pct}%;background:${col}"></i></div></div>`;
    }).join('');
  } else {
    $('donut').style.background = '#243249';
  }
};

renderMoves = function() {
  let q = $('search').value.toLowerCase(), t = $('typeFilter').value;
  let list = mvs().filter(m => (!t || m.type === t) && (!q || (m.desc + m.category).toLowerCase().includes(q)));
  $('rows').innerHTML = list.sort((a, b) => b.date.localeCompare(a.date)).map(m =>
    `<tr>
      <td data-label="Fecha">${m.date}</td>
      <td data-label="Descripción"><b>${esc(m.desc)}</b></td>
      <td data-label="Categoría">${esc(m.category)}</td>
      <td data-label="Cuenta">${esc(accname(m.account))}</td>
      <td data-label="Tipo">${m.type === 'ingreso' ? '⬆️ Ingreso' : '⬇️ Gasto'}</td>
      <td data-label="Importe" class="${m.type === 'ingreso' ? 'green' : 'red'}"><b>${fmt(m.amount)}</b></td>
      <td data-label="Acciones"><button class="secondary" onclick="editMove(${m.id})">✏️</button> <button class="danger" onclick="deleteMove(${m.id})">🗑️</button></td>
    </tr>`
  ).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--muted)">No hay movimientos en este mes.</td></tr>';
};

render();
cd ~/app-contable && git add . && git commit -m "Mejora visual y adaptable de Beta" && git push
