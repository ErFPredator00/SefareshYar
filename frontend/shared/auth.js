const API_URL = 'http://127.0.0.1:8000';

function saveTokens(access, refresh) {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
}

function getToken() {
    return localStorage.getItem('access_token');
}

function clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
}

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

function logout() {
    clearTokens();
    window.location.href = '../login/index.html';
}