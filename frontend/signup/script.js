redirectIfLoggedIn();

document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'در حال ثبت...';

    const data = {
        username: form.username.value,
        email: form.email.value,
        password: form.password.value,
        password2: form.password2.value,
    };

    try {
        const response = await apiFetch('/api/auth/register/', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (response.ok) {
            alert('ثبت‌نام موفق! حالا وارد شو.');
            window.location.href = '../login/index.html';
        } else {
            const errors = await response.json();
            showError(errors);
        }
    } catch (error) {
        showError('خطا در اتصال به سرور');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'ثبت‌نام';
    }
});