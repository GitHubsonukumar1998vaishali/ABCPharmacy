function loadSales() {
    fetch(`${API_BASE}/sales`)
        .then(res => res.json())
        .then(data => renderSales(data))
        .catch(() => {
            document.getElementById('salesBody').innerHTML =
                '<tr><td colspan="6" class="text-center text-danger">Failed to load sales. Ensure the API is running.</td></tr>';
        });
}

function renderSales(sales) {
    const tbody = document.getElementById('salesBody');
    if (!sales.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No sales recorded yet.</td></tr>';
        return;
    }

    tbody.innerHTML = sales.map((s, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${s.medicineName}</td>
            <td>${s.quantitySold}</td>
            <td>${parseFloat(s.priceAtSale).toFixed(2)}</td>
            <td>${(s.quantitySold * s.priceAtSale).toFixed(2)}</td>
            <td>${new Date(s.saleDate).toLocaleString('en-IN')}</td>
        </tr>
    `).join('');
}

function loadMedicineDropdown() {
    fetch(`${API_BASE}/medicines`)
        .then(res => res.json())
        .then(medicines => {
            const select = document.getElementById('salesMedicineId');
            medicines.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.id;
                opt.textContent = `${m.fullName} (Stock: ${m.quantity})`;
                select.appendChild(opt);
            });
        });
}

function recordSale() {
    const medicineId = document.getElementById('salesMedicineId').value;
    const quantity = parseInt(document.getElementById('salesQuantity').value);

    if (!medicineId) return showSaleAlert('Please select a medicine.', 'warning');
    if (!quantity || quantity <= 0) return showSaleAlert('Enter a valid quantity.', 'warning');

    fetch(`${API_BASE}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicineId, quantitySold: quantity })
    })
    .then(async res => {
        if (res.ok) {
            bootstrap.Modal.getInstance(document.getElementById('saleModal')).hide();
            document.getElementById('salesQuantity').value = '';
            document.getElementById('salesMedicineId').value = '';
            loadSales();
        } else {
            const err = await res.text();
            showSaleAlert(err || 'Failed to record sale.', 'danger');
        }
    })
    .catch(() => showSaleAlert('API not reachable.', 'danger'));
}

function showSaleAlert(message, type) {
    const box = document.getElementById('saleAlertBox');
    box.className = `alert alert-${type}`;
    box.textContent = message;
}
