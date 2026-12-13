redirectIfLoggedIn();

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'در حال ورود...';

    const data = {
        username: form.username.value,
        password: form.password.value,
    };

    try {
        const response = await apiFetch('/api/auth/login/', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (response.ok) {
            const tokens = await response.json();
            saveTokens(tokens.access, tokens.refresh);
            window.location.href = '../dashboard/index.html';
        } else {
            showError('نام کاربری یا رمز عبور اشتباه است');
        }
    } catch (error) {
        showError('خطا در اتصال به سرور');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'ورود';
    }
});