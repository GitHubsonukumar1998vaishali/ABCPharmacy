function loadMedicines() {
    const search = document.getElementById('searchInput')?.value || '';
    const url = search ? `${API_BASE}/medicines?search=${encodeURIComponent(search)}` : `${API_BASE}/medicines`;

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
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    tbody.innerHTML = medicines.map((m, i) => {
        const expiry = new Date(m.expiryDate);
        const isExpiringSoon = expiry <= thirtyDaysFromNow;
        const isLowStock = m.quantity < 10;

        let rowClass = '';
        if (isExpiringSoon) rowClass = 'table-danger';
        else if (isLowStock) rowClass = 'table-warning';

        return `<tr class="${rowClass}">
            <td>${i + 1}</td>
            <td>${m.fullName}</td>
            <td>${m.brand}</td>
            <td>${expiry.toLocaleDateString('en-IN')}</td>
            <td>${m.quantity}</td>
            <td>${parseFloat(m.price).toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteMedicine('${m.id}')">Delete</button>
            </td>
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

// Add Medicine Form
const addForm = document.getElementById('addMedicineForm');
if (addForm) {
    addForm.addEventListener('submit', function (e) {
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
                showAlert('alertBox', 'Medicine added successfully!', 'success');
                addForm.reset();
            } else {
                showAlert('alertBox', 'Failed to add medicine.', 'danger');
            }
        })
        .catch(() => showAlert('alertBox', 'API not reachable.', 'danger'));
    });
}

function showAlert(id, message, type) {
    const box = document.getElementById(id);
    box.className = `alert alert-${type}`;
    box.textContent = message;
    setTimeout(() => box.classList.add('d-none'), 3000);
}
