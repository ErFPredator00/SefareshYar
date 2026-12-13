// چک لاگین
requireAuth();

// ===== متغیرها =====
let orders = [];
let customers = [];
let currentFilter = 'all';
let itemCounter = 0;

// ===== لود سفارش‌ها =====
async function loadOrders() {
    try {
        const url = currentFilter === 'all' 
            ? '/api/orders/' 
            : `/api/orders/?status=${currentFilter}`;
        
        const response = await apiFetch(url);
        if (response.ok) {
            orders = await response.json();
            renderOrders();
        }
    } catch (error) {
        console.error('خطا:', error);
        showError('خطا در لود سفارش‌ها');
    }
}

// ===== لود مشتری‌ها =====
async function loadCustomers() {
    try {
        const response = await apiFetch('/api/customers/');
        if (response.ok) {
            customers = await response.json();
            populateCustomerSelect();
        }
    } catch (error) {
        console.error('خطا:', error);
    }
}

function populateCustomerSelect() {
    const select = document.getElementById('order-customer');
    select.innerHTML = '<option value="">انتخاب مشتری...</option>' +
        customers.map(c => `<option value="${c.id}">${c.instagram_id}</option>`).join('');
}

// ===== رندر سفارش‌ها =====
function renderOrders() {
    const list = document.getElementById('orders-list');
    const empty = document.getElementById('empty-state');

    if (orders.length === 0) {
        list.innerHTML = '';
        empty.classList.remove('hidden');
        return;
    }

    empty.classList.add('hidden');

    const statusLabels = {
        'new': 'جدید',
        'preparing': 'در حال آماده‌سازی',
        'shipped': 'ارسال شده',
        'delivered': 'تحویل شده',
        'canceled': 'لغو شده',
    };

    list.innerHTML = orders.map(o => `
        <div class="glass rounded-3xl p-6 hover:bg-white/[0.06] transition cursor-pointer" onclick="goToOrder(${o.id})">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-xl font-black">
                        #${o.id}
                    </div>
                    <div>
                        <h3 class="text-xl font-bold">${o.customer_instagram}</h3>
                        <p class="text-slate-400 text-sm">${o.items?.length || 0} آیتم • ${new Date(o.created_at).toLocaleDateString('fa-IR')}</p>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <span class="px-4 py-2 rounded-xl text-sm font-bold status-${o.status}">
                        ${statusLabels[o.status]}
                    </span>
                    <span class="text-2xl font-black bg-gradient-to-l from-primary to-secondary bg-clip-text text-transparent">
                        ${Number(o.total_price).toLocaleString('fa-IR')}
                    </span>
                    <span class="text-slate-500">تومان</span>
                </div>
            </div>
        </div>
    `).join('');
}

function goToOrder(id) {
    window.location.href = `../order-detail/index.html?id=${id}`;
}

// ===== فیلتر =====
function filterOrders(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('bg-primary', 'text-white');
            btn.classList.remove('glass', 'text-slate-300');
        } else {
            btn.classList.remove('bg-primary', 'text-white');
            btn.classList.add('glass', 'text-slate-300');
        }
    });
    
    loadOrders();
}

// ===== Modal =====
function openAddModal() {
    document.getElementById('order-form').reset();
    document.getElementById('items-container').innerHTML = '';
    itemCounter = 0;
    addItem(); // یک آیتم پیش‌فرض
    document.getElementById('order-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('order-modal').classList.add('hidden');
}

// ===== آیتم‌ها =====
const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '36', '38', '40', '42', '44', '46', 'FREE'];

function addItem() {
    itemCounter++;
    const id = itemCounter;
    const container = document.getElementById('items-container');
    
    const itemHTML = `
        <div class="glass rounded-2xl p-4" id="item-${id}">
            <div class="flex justify-between items-center mb-3">
                <span class="text-sm text-slate-400">آیتم ${id}</span>
                <button type="button" onclick="removeItem(${id})" class="text-red-400 hover:text-red-300 text-sm">حذف</button>
            </div>
            <div class="grid grid-cols-2 gap-2">
                <input type="text" placeholder="نام محصول" class="item-product col-span-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:border-primary focus:outline-none text-sm" required>
                <select class="item-size bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none text-sm" required>
                    <option value="">سایز</option>
                    ${SIZE_OPTIONS.map(s => `<option value="${s}">${s}</option>`).join('')}
                </select>
                <input type="text" placeholder="رنگ" class="item-color bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:border-primary focus:outline-none text-sm">
                <input type="number" placeholder="تعداد" min="1" value="1" class="item-qty bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:border-primary focus:outline-none text-sm" required>
                <input type="number" placeholder="قیمت واحد (تومان)" min="0" class="item-price bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:border-primary focus:outline-none text-sm" required>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', itemHTML);
}

function removeItem(id) {
    document.getElementById(`item-${id}`)?.remove();
}

// ===== ذخیره سفارش =====
document.getElementById('order-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const customerId = document.getElementById('order-customer').value;
    const note = document.getElementById('order-note').value;
    
    // جمع‌آوری آیتم‌ها
    const itemElements = document.querySelectorAll('#items-container > div');
    const items = [];
    
    for (const el of itemElements) {
        const product = el.querySelector('.item-product').value;
        const size = el.querySelector('.item-size').value;
        const color = el.querySelector('.item-color').value;
        const quantity = el.querySelector('.item-qty').value;
        const unit_price = el.querySelector('.item-price').value;
        
        if (!product || !size || !quantity || !unit_price) {
            showError('همه‌ی فیلدهای آیتم رو پر کن');
            return;
        }
        
        items.push({
            product_name: product,
            size: size,
            color: color,
            quantity: parseInt(quantity),
            unit_price: parseInt(unit_price),
        });
    }
    
    if (items.length === 0) {
        showError('حداقل یک آیتم اضافه کن');
        return;
    }
    
    try {
        const response = await apiFetch('/api/orders/', {
            method: 'POST',
            body: JSON.stringify({
                customer: parseInt(customerId),
                note: note,
                items: items,
            }),
        });
        
        if (response.ok) {
            closeModal();
            loadOrders();
        } else {
            const errors = await response.json();
            showError(errors);
        }
    } catch (error) {
        showError('خطا در ثبت سفارش');
    }
});

// ===== خروج =====
document.getElementById('logout-btn')?.addEventListener('click', () => logout());

// ===== شروع =====
loadCustomers();
loadOrders();