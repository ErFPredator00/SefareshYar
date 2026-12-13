// چک لاگین
requireAuth();

// ===== لود اطلاعات کاربر =====
async function loadUser() {
    try {
        const response = await apiFetch('/api/auth/me/');
        if (response.ok) {
            const user = await response.json();
            
            // اسم کاربر
            document.getElementById('username').textContent = user.username;
            
            // آواتار (حرف اول)
            const avatar = document.getElementById('avatar');
            if (avatar) avatar.textContent = user.username[0].toUpperCase();
        }
    } catch (error) {
        console.error('خطا در لود کاربر:', error);
    }
}

// ===== لود آمار =====
async function loadStats() {
    try {
        // مشتری‌ها
        const customersRes = await apiFetch('/api/customers/');
        if (customersRes.ok) {
            const customers = await customersRes.json();
            document.getElementById('stat-customers').textContent = customers.length;
        }

        // سفارش‌ها
        const ordersRes = await apiFetch('/api/orders/');
        if (ordersRes.ok) {
            const orders = await ordersRes.json();
            
            // کل سفارش‌ها
            document.getElementById('stat-total-orders').textContent = orders.length;
            
            // سفارش‌های جدید
            const newOrders = orders.filter(o => o.status === 'new');
            document.getElementById('stat-new').textContent = newOrders.length;
            
            // سفارش‌های ارسال شده
            const shippedOrders = orders.filter(o => o.status === 'shipped');
            document.getElementById('stat-shipped').textContent = shippedOrders.length;
        }
    } catch (error) {
        console.error('خطا در لود آمار:', error);
    }
}

// ===== خروج =====
document.getElementById('logout-btn')?.addEventListener('click', () => {
    logout();
});

// ===== شروع =====
loadUser();
loadStats();