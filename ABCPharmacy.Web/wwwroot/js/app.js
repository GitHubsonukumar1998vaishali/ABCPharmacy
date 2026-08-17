// ===== SPA NAVIGATION =====
function showSection(name) {
    document.querySelectorAll('.spa-section').forEach(s => s.classList.add('d-none'));
    document.getElementById('section-' + name).classList.remove('d-none');

    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const activeNav = document.getElementById('nav-' + name);
    if (activeNav) activeNav.classList.add('active');

    if (name === 'medicines') loadMedicines();
    if (name === 'sales') { loadSales(); loadMedicineDropdown(); }
    if (name === 'add-medicine') document.getElementById('addMedicineForm').reset();
}

// ===== MEDICINES =====
function loadMedicines() {
    const search = document.getElementById('searchInput')?.value || '';
    const url = search
        ? `${API_BASE}/medicines?search=${encodeURIComponent(search)}`
        : `${API_BASE}/medicines`;

    fetch(url)
        .then(res => res.json())
        .then(data => renderMedicines(data))
        .catch(() => {
            document.getElementById('medicineBody').innerHTML =
                '<tr><td colspan="7" class="text-center text-danger">Failed to load medicines. Ensure the API is running.</td></tr>';
        });
}

function renderMedicines(medicines) {
    const tbody = document.getElementById('medicineBody');
    if (!medicines.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No medicines found.</td></tr>';
        return;
    }

    const today = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(today.getDate() + 30);

    tbody.innerHTML = medicines.map((m, i) => {
        const expiry = new Date(m.expiryDate);
        const isExpiringSoon = expiry <= thirtyDaysLater;
        const isLowStock = m.quantity < 10;

        let rowClass = '';
        if (isLowStock) rowClass = 'table-warning';
        else if (isExpiringSoon) rowClass = 'table-danger';

        return `<tr class="${rowClass}">
            <td>${i + 1}</td>
            <td>${m.fullName}</td>
            <td>${m.brand}</td>
            <td>${expiry.toLocaleDateString('en-IN')}</td>
            <td>${m.quantity}</td>
            <td>${parseFloat(m.price).toFixed(2)}</td>
            <td><button class="btn btn-sm btn-danger" onclick="deleteMedicine('${m.id}')">Delete</button></td>
        </tr>`;
    }).join('');
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    loadMedicines();
}

function deleteMedicine(id) {
    if (!confirm('Are you sure you want to delete this medicine?')) return;
    fetch(`${API_BASE}/medicines/${id}`, { method: 'DELETE' })
        .then(res => {
            if (res.ok) loadMedicines();
            else alert('Failed to delete medicine.');
        });
}

// ===== ADD MEDICINE =====
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('addMedicineForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const medicine = {
            fullName: document.getElementById('fullName').value.trim(),
            notes: document.getElementById('notes').value.trim(),
            expiryDate: document.getElementById('expiryDate').value,
            quantity: parseInt(document.getElementById('quantity').value),
            price: parseFloat(document.getElementById('price').value),
            brand: document.getElementById('brand').value.trim()
        };

        fetch(`${API_BASE}/medicines`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(medicine)
        })
        .then(res => {
            if (res.ok) {
                showAlert('addAlertBox', 'Medicine added successfully!', 'success');
                this.reset();
                setTimeout(() => showSection('medicines'), 1000);
            } else {
                showAlert('addAlertBox', 'Failed to add medicine.', 'danger');
            }
        })
        .catch(() => showAlert('addAlertBox', 'API not reachable.', 'danger'));
    });
});

// ===== SALES =====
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
    const select = document.getElementById('salesMedicineId');
    select.innerHTML = '<option value="">-- Select Medicine --</option>';
    fetch(`${API_BASE}/medicines`)
        .then(res => res.json())
        .then(medicines => {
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

// ===== HELPERS =====
function showAlert(id, message, type) {
    const box = document.getElementById(id);
    box.className = `alert alert-${type}`;
    box.textContent = message;
    setTimeout(() => box.classList.add('d-none'), 3000);
}

function showSaleAlert(message, type) {
    const box = document.getElementById('saleAlertBox');
    box.className = `alert alert-${type}`;
    box.textContent = message;
}
