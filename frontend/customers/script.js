// چک لاگین
requireAuth();

// ===== متغیرها =====
let customers = [];
let editingId = null;

// ===== لود مشتری‌ها =====
async function loadCustomers(search = '') {
    try {
        const url = search ? `/api/customers/?search=${encodeURIComponent(search)}` : '/api/customers/';
        const response = await apiFetch(url);
        
        if (response.ok) {
            customers = await response.json();
            renderCustomers();
        }
    } catch (error) {
        console.error('خطا:', error);
        showError('خطا در لود مشتری‌ها');
    }
}

// ===== رندر لیست =====
function renderCustomers() {
    const list = document.getElementById('customers-list');
    const empty = document.getElementById('empty-state');
    
    if (customers.length === 0) {
        list.innerHTML = '';
        empty.classList.remove('hidden');
        return;
    }
    
    empty.classList.add('hidden');
    list.innerHTML = customers.map(c => `
        <div class="glass rounded-3xl p-6 hover:bg-white/[0.06] transition">
            <div class="flex items-start justify-between mb-4">
                <div class="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center text-xl font-bold">
                    ${c.instagram_id.replace('@', '')[0]?.toUpperCase() || '?'}
                </div>
                <div class="flex gap-2">
                    <button onclick="editCustomer(${c.id})" class="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-sm hover:bg-white/10 transition">✏️</button>
                    <button onclick="deleteCustomer(${c.id})" class="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-sm hover:bg-red-500/20 hover:text-red-400 transition">🗑️</button>
                </div>
            </div>
            <h3 class="text-xl font-bold mb-1">${c.instagram_id}</h3>
            <p class="text-slate-400 text-sm mb-4">${c.phone || 'شماره ثبت نشده'}</p>
            <a href="../orders/index.html?customer=${c.id}" class="block text-center px-4 py-2 bg-gradient-to-l from-primary to-secondary text-white rounded-xl text-sm font-bold hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] transition">
                سفارش‌ها
            </a>
        </div>
    `).join('');
}

// ===== Modal =====
function openAddModal() {
    editingId = null;
    document.getElementById('modal-title').textContent = 'مشتری جدید';
    document.getElementById('customer-form').reset();
    document.getElementById('customer-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('customer-modal').classList.add('hidden');
    editingId = null;
}

function editCustomer(id) {
    const customer = customers.find(c => c.id === id);
    if (!customer) return;
    
    editingId = id;
    document.getElementById('modal-title').textContent = 'ویرایش مشتری';
    document.getElementById('instagram_id').value = customer.instagram_id;
    document.getElementById('phone').value = customer.phone || '';
    document.getElementById('customer-modal').classList.remove('hidden');
}

async function deleteCustomer(id) {
    if (!confirm('مطمئنی می‌خوای این مشتری رو حذف کنی؟')) return;
    
    try {
        const response = await apiFetch(`/api/customers/${id}/`, {
            method: 'DELETE',
        });
        
        if (response.ok || response.status === 204) {
            loadCustomers();
        } else {
            const data = await response.json();
            showError(data.detail || 'خطا در حذف مشتری');
        }
    } catch (error) {
        showError('خطا در حذف مشتری');
    }
}

// ===== ذخیره =====
document.getElementById('customer-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        instagram_id: document.getElementById('instagram_id').value,
        phone: document.getElementById('phone').value,
    };
    
    try {
        let response;
        if (editingId) {
            response = await apiFetch(`/api/customers/${editingId}/`, {
                method: 'PATCH',
                body: JSON.stringify(data),
            });
        } else {
            response = await apiFetch('/api/customers/', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        }
        
        if (response.ok) {
            closeModal();
            loadCustomers();
        } else {
            const errors = await response.json();
            showError(errors);
        }
    } catch (error) {
        showError('خطا در ذخیره');
    }
});

// ===== جستجو =====
let searchTimeout;
document.getElementById('search-input').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        loadCustomers(e.target.value);
    }, 300);
});

// ===== خروج =====
document.getElementById('logout-btn')?.addEventListener('click', () => logout());

// ===== شروع =====
loadCustomers();