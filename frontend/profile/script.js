// چک لاگین
requireAuth();

// ===== لود اطلاعات کاربر =====
async function loadProfile() {
    try {
        const response = await apiFetch('/api/auth/me/');
        
        if (response.ok) {
            const user = await response.json();
            
            // آواتار (حرف اول)
            const firstLetter = user.username[0].toUpperCase();
            
            // آواتار کوچیک (navbar)
            document.getElementById('avatar').textContent = firstLetter;
            
            // آواتار بزرگ
            document.getElementById('avatar-large').textContent = firstLetter;
            
            // نام کاربری (زیر آواتار)
            document.getElementById('profile-username').textContent = user.username;
            
            // ایمیل (زیر اسم)
            const emailEl = document.getElementById('profile-email');
            emailEl.textContent = user.email || 'ایمیلی ثبت نشده';
            
            // اطلاعات
            document.getElementById('info-username').textContent = user.username;
            document.getElementById('info-email').textContent = user.email || '—';
            
            // تاریخ عضویت (تبدیل به شمسی)
            if (user.date_joined) {
                const date = new Date(user.date_joined);
                const persianDate = date.toLocaleDateString('fa-IR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                });
                document.getElementById('info-date').textContent = persianDate;
            }
        } else {
            showError('خطا در لود اطلاعات');
        }
    } catch (error) {
        console.error('خطا:', error);
        showError('خطا در اتصال به سرور');
    }
}

// ===== خروج =====
document.getElementById('logout-btn')?.addEventListener('click', () => {
    logout();
});

// ===== شروع =====
loadProfile();