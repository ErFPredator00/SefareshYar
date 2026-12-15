// چک لاگین
requireAuth();

// ===== گرفتن ID از URL =====
const params = new URLSearchParams(window.location.search);
const orderId = params.get('id');

if (!orderId) {
    window.location.href = '../orders/index.html';
}

// ===== لود سفارش =====
async function loadOrder() {
    try {
        const response = await apiFetch(`/api/orders/${orderId}/`);
        if (response.ok) {
            const order = await response.json();
            renderOrder(order);
        } else if (response.status === 404) {
            document.getElementById('order-content').innerHTML = `
                <div class="glass rounded-3xl p-12 text-center">
                    <div class="text-6xl mb-4">🔍</div>
                    <h2 class="text-2xl font-bold mb-2">سفارش پیدا نشد</h2>
                    <p class="text-slate-400">ممکنه حذف شده باشه</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('خطا:', error);
        showError('خطا در لود سفارش');
    }
}

// ===== رندر سفارش =====
function renderOrder(order) {
    const statusLabels = {
        'new': 'جدید',
        'preparing': 'در حال آماده‌سازی',
        'shipped': 'ارسال شده',
        'delivered': 'تحویل شده',
        'canceled': 'لغو شده',
    };

    const statusOptions = Object.entries(statusLabels).map(([key, label]) => 
        `<option value="${key}" ${order.status === key ? 'selected' : ''}>${label}</option>`
    ).join('');

    const itemsHTML = (order.items || []).map(item => `
        <div class="glass rounded-2xl p-4 flex justify-between items-center">
            <div>
                <h4 class="font-bold">${item.product_name}</h4>
                <p class="text-sm text-slate-400 mt-1">
                    سایز ${item.size} ${item.color ? '• ' + item.color : ''} • ${item.quantity} عدد
                </p>
            </div>
            <div class="text-left">
                <div class="font-bold">${Number(item.subtotal).toLocaleString('fa-IR')} تومان</div>
                <div class="text-xs text-slate-500 mt-1">واحد: ${Number(item.unit_price).toLocaleString('fa-IR')}</div>
            </div>
        </div>
    `).join('');

    document.getElementById('order-content').innerHTML = `
        <!-- هدر -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
                <h1 class="text-4xl font-black mb-2">سفارش #${order.order_number}</h1>
                <p class="text-slate-400">${new Date(order.created_at).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <span class="px-5 py-3 rounded-xl font-bold status-${order.status}">
                ${statusLabels[order.status]}
            </span>
        </div>

        <!-- اطلاعات مشتری -->
        <div class="glass rounded-3xl p-6 mb-6">
            <div class="flex items-center gap-4">
                <div class="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-2xl font-black">
                    ${order.customer_instagram?.replace('@', '')[0]?.toUpperCase() || '?'}
                </div>
                <div>
                    <p class="text-sm text-slate-400">مشتری</p>
                    <h3 class="text-xl font-bold">${order.customer_instagram}</h3>
                </div>
            </div>
            ${order.note ? `
                <div class="mt-4 pt-4 border-t border-white/5">
                    <p class="text-sm text-slate-400 mb-1">یادداشت</p>
                    <p>${order.note}</p>
                </div>
            ` : ''}
        </div>

        <!-- آیتم‌ها -->
        <div class="mb-6">
            <h2 class="text-2xl font-bold mb-4">آیتم‌ها</h2>
            <div class="space-y-3">
                ${itemsHTML || '<p class="text-slate-400">آیتمی وجود ندارد</p>'}
            </div>
        </div>

        <!-- جمع کل -->
        <div class="glass rounded-3xl p-6 mb-6">
            <div class="flex justify-between items-center">
                <span class="text-xl font-bold">جمع کل</span>
                <span class="text-3xl font-black bg-gradient-to-l from-primary to-secondary bg-clip-text text-transparent">
                    ${Number(order.total_price).toLocaleString('fa-IR')} <span class="text-lg text-white">تومان</span>
                </span>
            </div>
        </div>

        <!-- تغییر وضعیت -->
        <div class="glass rounded-3xl p-6">
            <h3 class="text-lg font-bold mb-4">تغییر وضعیت</h3>
            <div class="flex flex-col sm:flex-row gap-3">
                <select id="status-select" class="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary focus:outline-none transition">
                    ${statusOptions}
                </select>
                <button onclick="changeStatus()" class="px-6 py-3 bg-gradient-to-l from-primary to-secondary text-white rounded-xl font-bold hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all">
                    ذخیره
                </button>
                <button onclick="deleteOrder()" class="px-6 py-3 bg-red-500/20 text-red-400 rounded-xl font-bold hover:bg-red-500/30 transition-all">
                    حذف سفارش
                </button>
            </div>
        </div>
    `;
}

// ===== تغییر وضعیت =====
async function changeStatus() {
    const newStatus = document.getElementById('status-select').value;

    try {
        const response = await apiFetch(`/api/orders/${orderId}/change_status/`, {
            method: 'POST',
            body: JSON.stringify({ status: newStatus }),
        });

        if (response.ok) {
            loadOrder();
        } else {
            const data = await response.json();
            showError(data.error || 'خطا در تغییر وضعیت');
        }
    } catch (error) {
        showError('خطا در تغییر وضعیت');
    }
}

// ===== حذف سفارش =====
async function deleteOrder() {
    if (!confirm('مطمئنی می‌خوای این سفارش رو حذف کنی؟')) return;

    try {
        const response = await apiFetch(`/api/orders/${orderId}/`, {
            method: 'DELETE',
        });

        if (response.ok || response.status === 204) {
            window.location.href = '../orders/index.html';
        } else {
            showError('خطا در حذف سفارش');
        }
    } catch (error) {
        showError('خطا در حذف سفارش');
    }
}

// ===== خروج =====
document.getElementById('logout-btn')?.addEventListener('click', () => logout());

// ===== شروع =====
loadOrder();