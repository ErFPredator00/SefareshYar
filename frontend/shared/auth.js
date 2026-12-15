// ===== تنظیمات =====
const API_URL = 'http://127.0.0.1:8000';

// ===== مدیریت Token =====
function saveTokens(access, refresh) {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
}

function getToken() {
    return localStorage.getItem('access_token');
}

function getRefreshToken() {
    return localStorage.getItem('refresh_token');
}

function clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
}

// ===== چک لاگین =====
function requireAuth() {
    if (!getToken()) {
        window.location.href = '../login/index.html';
        return false;
    }
    return true;
}

function redirectIfLoggedIn() {
    if (getToken()) {
        window.location.href = '../dashboard/index.html';
    }
}

// ===== درخواست به API =====
async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (response.status === 401) {
        clearTokens();
        window.location.href = '../login/index.html';
    }
    return response;
}

// ===== نمایش خطا =====
function showError(data) {
    let message = 'خطایی رخ داد';
    if (typeof data === 'string') message = data;
    else if (data.detail) message = data.detail;
    else if (typeof data === 'object') {
        const errors = [];
        for (const key in data) {
            const value = data[key];
            if (Array.isArray(value)) errors.push(value.join(' '));
            else if (typeof value === 'string') errors.push(value);
        }
        if (errors.length) message = errors.join('\n');
    }
    alert(message);
}

// ===== خروج =====
function logout() {
    clearTokens();
    window.location.href = '../login/index.html';
}

// ===== آپدیت آواتار (حرف اول اسم) =====
async function updateAvatar() {
    try {
        const response = await apiFetch('/api/auth/me/');
        if (response.ok) {
            const user = await response.json();
            const firstLetter = user.username[0].toUpperCase();
            
            document.querySelectorAll('#avatar').forEach(el => {
                el.textContent = firstLetter;
            });
        }
    } catch (error) {
        console.error('خطا در آپدیت آواتار:', error);
    }
}

// ===== شروع خودکار: اگه لاگین بود، آواتار رو پر کن =====
if (getToken()) {
    updateAvatar();
}