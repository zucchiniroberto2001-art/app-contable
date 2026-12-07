let transactions = JSON.parse(localStorage.getItem('wz_transactions')) || [];
let currentOp = localStorage.getItem('wz_current_op') || 'GHOST';
let opImages = JSON.parse(localStorage.getItem('wz_op_images')) || {};
let bgImage = localStorage.getItem('wz_bg_image') || '';

document.getElementById('operatorSelect').value = currentOp;
if (bgImage) document.body.style.backgroundImage = `url(${bgImage})`;
renderOperator();
renderTransactions();

function compressImage(file, maxWidth, quality, callback) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function changeOperator() {
  currentOp = document.getElementById('operatorSelect').value;
  localStorage.setItem('wz_current_op', currentOp);
  renderOperator();
}

function renderOperator() {
  document.getElementById('activeOpName').textContent = currentOp;
  const avatarBox = document.getElementById('avatarBox');
  if (opImages[currentOp]) {
    avatarBox.innerHTML = `<img src="${opImages[currentOp]}" alt="${currentOp}">`;
  } else {
    avatarBox.innerHTML = `<span>SIN IMAGEN<br>(${currentOp})</span>`;
  }
}

function uploadOperatorImg(event) {
  const file = event.target.files[0];
  if (!file) return;
  compressImage(file, 300, 0.8, (compressed) => {
    try {
      opImages[currentOp] = compressed;
      localStorage.setItem('wz_op_images', JSON.stringify(opImages));
      renderOperator();
    } catch (err) {
      alert('Memoria llena. Usa "Purgar Imágenes".');
    }
  });
}

function uploadBgImg(event) {
  const file = event.target.files[0];
  if (!file) return;
  compressImage(file, 1280, 0.75, (compressed) => {
    try {
      bgImage = compressed;
      localStorage.setItem('wz_bg_image', bgImage);
      document.body.style.backgroundImage = `url(${bgImage})`;
    } catch (err) {
      alert('Fondo muy pesado. Usa "Purgar Imágenes".');
    }
  });
}

function clearMediaStorage() {
  if (!confirm('¿Borrar fotos y fondo para liberar memoria?')) return;
  localStorage.removeItem('wz_op_images');
  localStorage.removeItem('wz_bg_image');
  opImages = {};
  bgImage = '';
  document.body.style.backgroundImage = 'none';
  renderOperator();
}

function fullReset() {
  if (!confirm('¿Borrar TODOS los datos y reiniciar?')) return;
  localStorage.clear();
  location.reload();
}

function addTransaction(e) {
  e.preventDefault();
  const desc = document.getElementById('txDesc').value.trim();
  const amount = parseFloat(document.getElementById('txAmount').value);
  const type = document.getElementById('txType').value;

  if (!desc || isNaN(amount)) return;

  transactions.unshift({
    id: Date.now(),
    desc,
    amount,
    type,
    date: new Date().toLocaleDateString()
  });

  saveAndRender();
  e.target.reset();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveAndRender();
}

function saveAndRender() {
  localStorage.setItem('wz_transactions', JSON.stringify(transactions));
  renderTransactions();
}

function renderTransactions() {
  const list = document.getElementById('txList');
  list.innerHTML = '';

  let income = 0;
  let expense = 0;

  transactions.forEach(tx => {
    if (tx.type === 'income') income += tx.amount;
    else expense += tx.amount;

    const li = document.createElement('li');
    li.className = `tx-item ${tx.type}`;
    li.innerHTML = `
      <div class="tx-info">
        <strong>${tx.desc}</strong>
        <span>${tx.date} // ${tx.type === 'income' ? 'CONTRATO' : 'SUMINISTROS'}</span>
      </div>
      <div class="tx-right">
        <strong style="color: ${tx.type === 'income' ? 'var(--accent-secondary)' : 'var(--accent-danger)'}">
          ${tx.type === 'income' ? '+' : '-'}$${tx.amount.toFixed(2)}
        </strong>
        <button class="btn-del" onclick="deleteTransaction(${tx.id})">X</button>
      </div>
    `;
    list.appendChild(li);
  });

  const balance = income - expense;
  document.getElementById('totalBalance').textContent = `$${balance.toFixed(2)}`;
  document.getElementById('totalIncome').textContent = `$${income.toFixed(2)}`;
  document.getElementById('totalExpense').textContent = `$${expense.toFixed(2)}`;
}
