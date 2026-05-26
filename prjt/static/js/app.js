let monthlyChart, realTimeChart, trendChart;
let autoRefreshInterval = null;
let translations = {};
let currentLanguage = 'fr';
let currentResetEmail = null;
let currentResetCode = null;

// ======================== FORGOT PASSWORD FUNCTIONS ========================
function resetForgotPasswordModal() {
    document.getElementById('forgotPasswordStep1').style.display = 'block';
    document.getElementById('forgotPasswordStep2').style.display = 'none';
    document.getElementById('forgotPasswordNextBtn').style.display = 'block';
    document.getElementById('resetPasswordSubmitBtn').style.display = 'none';
    document.getElementById('forgotPasswordForm').reset();
    document.getElementById('resetPasswordForm').reset();
    currentResetEmail = null;
    currentResetCode = null;
}

function handleForgotPasswordRequest() {
    const email = document.getElementById('forgotEmail').value.trim();
    
    if (!email) {
        alert('Veuillez entrer votre email.');
        return;
    }
    
    // Send request to backend
    fetch('/api/auth/request-password-reset', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: email})
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            currentResetEmail = email;
            currentResetCode = data.reset_code;
            console.log('Code de réinitialisation (console):', data.reset_code);
            
            // Show step 2
            document.getElementById('forgotPasswordStep1').style.display = 'none';
            document.getElementById('forgotPasswordStep2').style.display = 'block';
            document.getElementById('forgotPasswordNextBtn').style.display = 'none';
            document.getElementById('resetPasswordSubmitBtn').style.display = 'block';
            
            alert('Code généré! Vérifiez la console du navigateur ou votre email.');
        } else {
            alert(data.message || 'Erreur lors de la demande de réinitialisation');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Erreur de connexion.');
    });
}

function handleResetPassword() {
    const code = document.getElementById('resetCode').value.trim();
    const newPassword = document.getElementById('newPassword').value.trim();
    const confirmPassword = document.getElementById('confirmNewPassword').value.trim();
    
    if (!code || !newPassword || !confirmPassword) {
        alert('Veuillez remplir tous les champs.');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('Les mots de passe ne correspondent pas.');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('Le mot de passe doit contenir au moins 6 caractères.');
        return;
    }
    
    // Send reset request to backend
    fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            email: currentResetEmail,
            reset_code: code,
            new_password: newPassword
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Mot de passe réinitialisé avec succès! Veuillez vous connecter.');
            
            // Close modal and reset
            const forgotPasswordModal = bootstrap.Modal.getInstance(document.getElementById('forgotPasswordModal'));
            if (forgotPasswordModal) forgotPasswordModal.hide();
            
            resetForgotPasswordModal();
            
            // Open login modal
            const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
            loginModal.show();
        } else {
            alert(data.message || 'Erreur lors de la réinitialisation');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Erreur de connexion.');
    });
}

// ======================== LOAD TRANSLATIONS ========================
async function loadTranslations() {
    try {
        const response = await fetch('/static/translations.json');
        translations = await response.json();
        
        // Get saved language or detect from localStorage/browser
        currentLanguage = localStorage.getItem('language') || navigator.language.split('-')[0] || 'fr';
        if (!translations[currentLanguage]) {
            currentLanguage = 'fr'; // Fallback to French
        }
        
        // Apply the language
        applyLanguage(currentLanguage);
        
        console.log('Translations loaded. Current language:', currentLanguage);
    } catch (error) {
        console.error('Error loading translations:', error);
        currentLanguage = 'fr';
        applyLanguage('fr');
    }
}

function t(key) {
    return translations[currentLanguage]?.[key] || key;
}

function applyLanguage(lang) {
    // Update HTML lang attribute
    document.documentElement.lang = lang;
    
    // Update text direction for Arabic (RTL)
    if (lang === 'ar') {
        document.documentElement.dir = 'rtl';
        document.body.style.direction = 'rtl';
        document.body.classList.add('rtl-mode');
    } else {
        document.documentElement.dir = 'ltr';
        document.body.style.direction = 'ltr';
        document.body.classList.remove('rtl-mode');
    }
    
    // Update language selector
    const selector = document.getElementById('languageSelector');
    if (selector) {
        selector.value = lang;
    }
    
    // Update ALL text content
    updatePageTranslations();
}

function updatePageTranslations() {
    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const value = t(key);
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            if (el.type === 'submit' || el.type === 'button') {
                el.value = value;
            } else {
                el.placeholder = value;
            }
        } else {
            el.textContent = value;
        }
    });
    
    // Update elements with data-i18n-html for HTML content
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        const value = t(key);
        el.innerHTML = value;
    });
    
    // Update title attributes
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        const value = t(key);
        el.title = value;
    });
    
    // Update placeholder attributes
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        const value = t(key);
        el.placeholder = value;
    });
    
    // Reload charts with new language
    try {
        loadMonthlyChart();
        loadRealTimeChart();
        loadTrendChart();
        loadAdvice();
    } catch(e) {
        console.log('Charts reload:', e);
    }
    
    console.log('Page translations updated to:', currentLanguage);
}

function changeLanguage(lang) {
    if (!translations[lang]) return;
    
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    
    // Update HTML lang and direction (RTL for Arabic)
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl-mode', lang === 'ar');
    
    // Update selector
    const selector = document.getElementById('languageSelector');
    if (selector) selector.value = lang;
    
    // Apply language immediately
    applyLanguage(lang);
    
    // Save to backend
    fetch('/api/settings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({language: lang})
    }).catch(err => console.log('Settings saved'));
}

function checkUserLogin() {
    const user = localStorage.getItem('ecoEnergyUser');
    const loginNav = document.getElementById('loginNav');
    const userNav = document.getElementById('userNav');
    const logoutNav = document.getElementById('logoutNav');
    const userDisplayName = document.getElementById('userDisplayName');
    
    if (user) {
        // User is logged in
        try {
            const userData = JSON.parse(user);
            if (userDisplayName) {
                userDisplayName.textContent = userData.name || 'Utilisateur';
            }
            if (userNav) userNav.style.display = 'block';
            if (logoutNav) logoutNav.style.display = 'block';
            if (loginNav) loginNav.style.display = 'none';
        } catch (e) {
            console.error('Error parsing user data:', e);
            localStorage.removeItem('ecoEnergyUser');
        }
    } else {
        // User is not logged in
        if (userNav) userNav.style.display = 'none';
        if (logoutNav) logoutNav.style.display = 'none';
        if (loginNav) loginNav.style.display = 'block';
    }
}

function handleLogout() {
    // Send logout request to backend
    fetch('/api/auth/logout', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'}
    })
    .then(response => response.json())
    .then(data => {
        // Clear local storage
        localStorage.removeItem('ecoEnergyUser');
        
        // Update UI
        checkUserLogin();
        
        // Close logout modal if open
        const logoutModal = bootstrap.Modal.getInstance(document.getElementById('logoutModal'));
        if (logoutModal) {
            logoutModal.hide();
        }
        
        // Show success message
        alert('Déconnecté avec succès!');
    })
    .catch(error => {
        console.error('Logout error:', error);
        // Still clear local storage even if API call fails
        localStorage.removeItem('ecoEnergyUser');
        alert('Déconnecté!');
        checkUserLogin();
        
        // Close logout modal if open
        const logoutModal = bootstrap.Modal.getInstance(document.getElementById('logoutModal'));
        if (logoutModal) {
            logoutModal.hide();
        }
    });
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
        alert('Veuillez remplir l\'email et le mot de passe.');
        return;
    }

    // Send login request to backend
    fetch('/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Store user data in localStorage
            localStorage.setItem('ecoEnergyUser', JSON.stringify(data.user));
            alert(data.message);
            
            // Reset form and close modal
            document.getElementById('loginForm').reset();
            const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
            if (loginModal) loginModal.hide();
            
            checkUserLogin();
        } else {
            alert(data.message || 'Erreur de connexion');
        }
    })
    .catch(error => {
        console.error('Login error:', error);
        alert('Erreur de connexion. Vérifiez votre connexion.');
    });
}

function handleRegister() {
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value.trim();

    if (!name || !email || !password || !passwordConfirm) {
        alert('Veuillez remplir tous les champs.');
        return;
    }

    if (password !== passwordConfirm) {
        alert('Les mots de passe ne correspondent pas.');
        return;
    }

    if (password.length < 6) {
        alert('Le mot de passe doit contenir au moins 6 caractères.');
        return;
    }

    // Send registration request to backend
    fetch('/api/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert(data.message + ' Vous pouvez maintenant vous connecter.');
            
            // Reset form and close modal
            document.getElementById('registerForm').reset();
            const registerModal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
            if (registerModal) registerModal.hide();
            
            // Switch to login modal
            const loginModalEl = document.getElementById('loginModal');
            const loginModal = new bootstrap.Modal(loginModalEl);
            loginModal.show();
        } else {
            alert(data.message || 'Erreur d\'inscription');
        }
    })
    .catch(error => {
        console.error('Registration error:', error);
        alert('Erreur d\'inscription. Vérifiez votre connexion.');
    });
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Starting to load data...');

    // Load translations first
    loadTranslations();
    
    // Update page with current language
    updatePageTranslations();

    // Check if user is logged in
    checkUserLogin();

    // Initialize settings status
    initializeSettingsStatus();

    loadMonthlyChart();
    loadRealTimeChart();
    loadTrendChart();
    loadAdvice();
    loadPoints();
    loadCO2();
    updateKeyStats();

    // Dark mode toggle
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (darkModeBtn) {
        darkModeBtn.addEventListener('click', toggleDarkMode);
    }

    // Login handler
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener('click', handleLogin);
    }

    // Logout handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Password toggle for login
    const togglePasswordBtn = document.getElementById('togglePasswordBtn');
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('loginPassword');
            const icon = togglePasswordBtn.querySelector('i');
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    // Register handler
    const registerSubmitBtn = document.getElementById('registerSubmitBtn');
    if (registerSubmitBtn) {
        registerSubmitBtn.addEventListener('click', handleRegister);
    }

    // Password toggle for registration - password field
    const toggleRegisterPasswordBtn = document.getElementById('toggleRegisterPasswordBtn');
    if (toggleRegisterPasswordBtn) {
        toggleRegisterPasswordBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('registerPassword');
            const icon = toggleRegisterPasswordBtn.querySelector('i');
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    // Password toggle for registration - confirm password field
    const toggleRegisterPasswordConfirmBtn = document.getElementById('toggleRegisterPasswordConfirmBtn');
    if (toggleRegisterPasswordConfirmBtn) {
        toggleRegisterPasswordConfirmBtn.addEventListener('click', function() {
            const passwordConfirmInput = document.getElementById('registerPasswordConfirm');
            const icon = toggleRegisterPasswordConfirmBtn.querySelector('i');
            if (passwordConfirmInput.type === 'password') {
                passwordConfirmInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordConfirmInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    // Switch to register modal
    const registerLink = document.getElementById('registerLink');
    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            const loginModalEl = document.getElementById('loginModal');
            const registerModalEl = document.getElementById('registerModal');
            
            // Hide login modal
            const loginModal = bootstrap.Modal.getInstance(loginModalEl);
            if (loginModal) {
                loginModal.hide();
                // Wait for the modal to hide before showing register
                loginModalEl.addEventListener('hidden.bs.modal', function() {
                    const registerModal = new bootstrap.Modal(registerModalEl);
                    registerModal.show();
                }, { once: true });
            } else {
                const registerModal = new bootstrap.Modal(registerModalEl);
                registerModal.show();
            }
        });
    }

    // Switch back to login modal from register
    const backToLoginLink = document.getElementById('backToLoginLink');
    if (backToLoginLink) {
        backToLoginLink.addEventListener('click', function(e) {
            e.preventDefault();
            const loginModalEl = document.getElementById('loginModal');
            const registerModalEl = document.getElementById('registerModal');
            
            // Hide register modal
            const registerModal = bootstrap.Modal.getInstance(registerModalEl);
            if (registerModal) {
                registerModal.hide();
                // Wait for the modal to hide before showing login
                registerModalEl.addEventListener('hidden.bs.modal', function() {
                    const loginModal = new bootstrap.Modal(loginModalEl);
                    loginModal.show();
                }, { once: true });
            } else {
                const loginModal = new bootstrap.Modal(loginModalEl);
                loginModal.show();
            }
        });
    }

    // Forgot password link handler
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            const loginModalEl = document.getElementById('loginModal');
            const forgotPasswordModalEl = document.getElementById('forgotPasswordModal');
            
            // Hide login modal
            const loginModal = bootstrap.Modal.getInstance(loginModalEl);
            if (loginModal) {
                loginModal.hide();
                // Wait for the modal to hide before showing forgot password
                loginModalEl.addEventListener('hidden.bs.modal', function() {
                    resetForgotPasswordModal();
                    const forgotPasswordModal = new bootstrap.Modal(forgotPasswordModalEl);
                    forgotPasswordModal.show();
                }, { once: true });
            } else {
                resetForgotPasswordModal();
                const forgotPasswordModal = new bootstrap.Modal(forgotPasswordModalEl);
                forgotPasswordModal.show();
            }
        });
    }
    
    // Password visibility toggles for forgot password modal
    const toggleNewPasswordBtn = document.getElementById('toggleNewPasswordBtn');
    if (toggleNewPasswordBtn) {
        toggleNewPasswordBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('newPassword');
            const icon = toggleNewPasswordBtn.querySelector('i');
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }
    
    const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPasswordBtn');
    if (toggleConfirmPasswordBtn) {
        toggleConfirmPasswordBtn.addEventListener('click', function() {
            const passwordConfirmInput = document.getElementById('confirmNewPassword');
            const icon = toggleConfirmPasswordBtn.querySelector('i');
            if (passwordConfirmInput.type === 'password') {
                passwordConfirmInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordConfirmInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    // Refresh buttons
    const refreshRealTime = document.getElementById('refreshRealTime');
    if (refreshRealTime) {
        refreshRealTime.addEventListener('click', updateRealTimeChart);
    }

    const refreshAdvice = document.getElementById('refreshAdvice');
    if (refreshAdvice) {
        refreshAdvice.addEventListener('click', () => {
            console.log('Refresh advice button clicked');
            loadAdvice();
        });
    }

    const refreshMonthly = document.getElementById('refreshMonthly');
    if (refreshMonthly) {
        refreshMonthly.addEventListener('click', () => {
            console.log('Refresh monthly chart button clicked');
            loadMonthlyChart();
            updateKeyStats();
        });
    }

    // Export data
    const exportData = document.getElementById('exportData');
    if (exportData) {
        exportData.addEventListener('click', () => exportsData());
    }

    // Save settings
    const saveSettingsModal = document.getElementById('saveSettingsModal');
    console.log('saveSettingsModal element:', saveSettingsModal);
    if (saveSettingsModal) {
        saveSettingsModal.addEventListener('click', saveUserSettings);
        console.log('Event listener added to saveSettingsModal');
    } else {
        console.error('saveSettingsModal not found');
    }

    // Toggle eco mode
    const toggleEcoMode = document.getElementById('toggleEcoMode');
    console.log('toggleEcoMode element:', toggleEcoMode);
    if (toggleEcoMode) {
        toggleEcoMode.addEventListener('click', toggleEcoModeFunction);
        console.log('Event listener added to toggleEcoMode');
    } else {
        console.error('toggleEcoMode not found');
    }

    // Auto-refresh real-time chart every 2 seconds
    if (autoRefreshInterval) clearInterval(autoRefreshInterval);
    autoRefreshInterval = setInterval(autoUpdateRealTimeChart, 2000);
});

function toggleEcoModeFunction() {
    console.log('toggleEcoModeFunction called');
    const ecoModeCheckbox = document.getElementById('ecoMode');
    const ecoModeStatus = document.getElementById('ecoModeStatus');
    const toggleButton = document.getElementById('toggleEcoMode');

    if (ecoModeCheckbox && ecoModeStatus && toggleButton) {
        // Toggle the checkbox state
        ecoModeCheckbox.checked = !ecoModeCheckbox.checked;
        const isEcoModeOn = ecoModeCheckbox.checked;

        // Update the status badge
        ecoModeStatus.textContent = isEcoModeOn ? 'ON' : 'OFF';
        ecoModeStatus.className = isEcoModeOn ? 'badge bg-success' : 'badge bg-secondary';

        // Update the toggle button icon
        const icon = toggleButton.querySelector('i');
        if (icon) {
            icon.className = isEcoModeOn ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
        }

        console.log('Eco mode toggled:', isEcoModeOn ? 'ON' : 'OFF');

        // Visual feedback
        toggleButton.style.transform = 'scale(1.1)';
        setTimeout(() => {
            toggleButton.style.transform = 'scale(1)';
        }, 150);
    }
}

function initializeSettingsStatus() {
    // Set initial eco mode status based on checkbox default state
    const ecoModeCheckbox = document.getElementById('ecoMode');
    const ecoModeStatus = document.getElementById('ecoModeStatus');
    const toggleButton = document.getElementById('toggleEcoMode');

    if (ecoModeCheckbox && ecoModeStatus) {
        const isEcoModeOn = ecoModeCheckbox.checked;
        ecoModeStatus.textContent = isEcoModeOn ? 'ON' : 'OFF';
        ecoModeStatus.className = isEcoModeOn ? 'badge bg-success' : 'badge bg-secondary';

        // Update the toggle button icon
        if (toggleButton) {
            const icon = toggleButton.querySelector('i');
            if (icon) {
                icon.className = isEcoModeOn ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
            }
        }
    }
}

function updateKeyStats() {
    console.log('Updating key stats...');
    fetch('/api/consumption/monthly')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(monthly => {
            const total = monthly.reduce((sum, item) => sum + item.consumption, 0);
            const avg = monthly.length ? total / monthly.length : 0;
            const savings = Math.max(0, Math.min(100, Math.round((1 - avg / 800) * 100)));
            const totalEl = document.getElementById('totalConsumption');
            const savingsEl = document.getElementById('savingsPercent');
            if (totalEl) {
                totalEl.innerText = total.toLocaleString();
            }
            if (savingsEl) {
                savingsEl.innerText = `${savings}%`;
            }
        })
        .catch(error => {
            console.error('Error updating key stats:', error);
            const totalEl = document.getElementById('totalConsumption');
            if (totalEl) {
                totalEl.innerText = 'N/A';
            }
        });
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const icon = document.querySelector('#darkModeToggle i');
    if (document.body.classList.contains('dark-mode')) {
        icon.className = 'fas fa-sun';
        document.getElementById('darkModeToggle').innerHTML = '<i class="fas fa-sun"></i> Mode Clair';
    } else {
        icon.className = 'fas fa-moon';
        document.getElementById('darkModeToggle').innerHTML = '<i class="fas fa-moon"></i> Mode Sombre';
    }
}

function loadMonthlyChart() {
    console.log('Loading monthly chart...');
    fetch('/api/consumption/monthly')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('Monthly data received:', data);
            const ctx = document.getElementById('monthlyChart');
            if (!ctx) {
                console.error('Monthly chart canvas not found');
                return;
            }
            monthlyChart = new Chart(ctx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: data.map(d => d.month),
                    datasets: [{
                        label: 'Consommation (kWh)',
                        data: data.map(d => d.consumption),
                        backgroundColor: 'rgba(54, 162, 235, 0.5)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        })
        .catch(error => console.error('Error loading monthly chart:', error));
}

function loadRealTimeChart() {
    console.log('Loading real-time chart...');
    fetch('/api/consumption/real_time')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('Real-time data received:', data);
            const ctx = document.getElementById('realTimeChart');
            if (!ctx) {
                console.error('Real-time chart canvas not found');
                return;
            }
            realTimeChart = new Chart(ctx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: data.map(d => d.hour + 'h'),
                    datasets: [{
                        label: 'Consommation (kWh)',
                        data: data.map(d => d.consumption),
                        borderColor: 'rgba(255, 99, 132, 1)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        borderWidth: 2,
                        fill: true
                    }]
                },
                options: {
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        })
        .catch(error => console.error('Error loading real-time chart:', error));
}

function updateRealTimeChart() {
    console.log('Updating real-time chart...');
    fetch('/api/consumption/real_time/update')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            if (realTimeChart) {
                realTimeChart.data.datasets[0].data = data.map(d => d.consumption);
                realTimeChart.update();
                console.log('Real-time chart updated');
            }
        })
        .catch(error => console.error('Error updating real-time chart:', error));
}

function autoUpdateRealTimeChart() {
    console.log('Auto-updating real-time chart...');
    fetch('/api/consumption/real_time/update')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            // Update the live indicator
            const liveIndicator = document.getElementById('liveIndicator');
            if (liveIndicator) {
                liveIndicator.style.opacity = '1';
                liveIndicator.style.animation = 'none';
                // Trigger reflow to restart animation
                setTimeout(() => {
                    liveIndicator.style.animation = 'fadeInIndicator 0.5s ease-in';
                }, 10);
            }
            
            if (realTimeChart) {
                realTimeChart.data.datasets[0].data = data.map(d => d.consumption);
                realTimeChart.update('none'); // Update without animation for smooth auto-refresh
                console.log('Real-time chart auto-updated');
            }
        })
        .catch(error => {
            console.error('Error auto-updating real-time chart:', error);
            const liveIndicator = document.getElementById('liveIndicator');
            if (liveIndicator) {
                liveIndicator.style.opacity = '0.5';
            }
        });
}

function loadAdvice() {
    console.log('Loading advice...');
    const adviceEl = document.getElementById('adviceText');
    if (adviceEl) {
        adviceEl.innerText = 'Chargement du conseil...';
    }

    const advices = [
        "🔦 Réduisez l'éclairage : Remplacez vos ampoules par des LED pour économiser jusqu'à 80% d'énergie.",
        "❄️ Réglez votre climatisation : Chaque degré supplémentaire réduit la consommation de 6-10%.",
        "🔌 Débranchez les appareils : Les chargeurs et appareils en veille consomment 10-15% de votre électricité.",
        "🚿 Eau chaude intelligente : Réduisez la température du chauffe-eau de 60°C à 55°C et économisez €50/an.",
        "🌡️ Isolation efficace : Vérifiez vos portes et fenêtres; une mauvaise isolation gaspille 25-30% de la chaleur.",
        "⏰ Utilisez les heures creuses : Programmez vos appareils la nuit pour profiter des tarifs réduits.",
        "🍳 Cuisine efficace : Couvrez vos casseroles et utilisez des brûleurs adaptés à la taille.",
        "🧊 Réfrigérateur optimal : Maintenez-le à 4°C max et nettoyez les serpentins mensuellement.",
        "🖥️ Ordinateur : Mettez-le en veille après 15 min et éteignez l'écran quand vous n'en avez pas besoin.",
        "🌿 Thermostat programmable : Économisez 10-15% en adaptant la température selon les heures et jours."
    ];

    const randomAdvice = advices[Math.floor(Math.random() * advices.length)];

    setTimeout(() => {
        fetch('/api/advice', { cache: 'no-store' })
            .then(response => {
                if (!response.ok) throw new Error('API Error: ' + response.status);
                return response.json();
            })
            .then(data => {
                console.log('Advice received:', data);
                const adviceEl = document.getElementById('adviceText');
                if (adviceEl) {
                    adviceEl.innerText = randomAdvice || data.advice || 'Aucun conseil disponible pour le moment.';
                } else {
                    console.error('Advice text element not found');
                }
            })
            .catch(error => {
                console.error('Error loading advice:', error);
                const adviceEl = document.getElementById('adviceText');
                if (adviceEl) {
                    adviceEl.innerText = randomAdvice;
                }
            });
    }, 300);
}

function loadPoints() {
    console.log('Loading points...');
    fetch('/api/points')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('Points received:', data);
            const pointsEl = document.getElementById('points');
            if (pointsEl) {
                pointsEl.innerText = 'Points: ' + data.points;
            }
            const pointsValue = document.getElementById('pointsValue');
            if (pointsValue) {
                pointsValue.innerText = data.points.toLocaleString();
            }
            // Update progress bar
            const progressBar = document.getElementById('progressBar');
            if (progressBar) {
                const percentage = Math.min((data.points / 10000) * 100, 100);
                progressBar.style.width = percentage + '%';
            }
            const badgesDiv = document.getElementById('badges');
            if (badgesDiv) {
                badgesDiv.innerHTML = '';
                data.badges.forEach((badge, idx) => {
                    const badgeEl = document.createElement('span');
                    badgeEl.className = 'badge bg-warning text-dark';
                    badgeEl.innerHTML = '<i class="fas fa-star"></i> ' + badge;
                    badgesDiv.appendChild(badgeEl);
                });
            }
        })
        .catch(error => console.error('Error loading points:', error));
}

function loadTrendChart() {
    console.log('Loading trend chart...');
    fetch('/api/trends')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('Trend data received:', data);
            const ctx = document.getElementById('trendChart');
            if (!ctx) {
                console.error('Trend chart canvas not found');
                return;
            }
            trendChart = new Chart(ctx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Consommation Cumulée (kWh)',
                        data: data.data,
                        borderColor: 'rgba(153, 102, 255, 1)',
                        backgroundColor: 'rgba(153, 102, 255, 0.2)',
                        borderWidth: 2,
                        fill: true
                    }]
                },
                options: {
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        })
        .catch(error => console.error('Error loading trend chart:', error));
}

function loadCO2() {
    console.log('Loading CO2...');
    fetch('/api/co2')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            console.log('CO2 received:', data);
            const co2El = document.getElementById('co2Impact');
            if (co2El) {
                co2El.innerText = `${data.co2} kg`;
            }
            const co2Value = document.getElementById('co2Value');
            if (co2Value) {
                co2Value.innerText = data.co2.toLocaleString();
            }
            // Calculate CO2 equivalent in km
            const kmEquivalent = Math.round(data.co2 / 0.2); // 0.2 kg CO2 per km
            const co2Equiv = document.getElementById('co2Equivalent');
            if (co2Equiv) {
                co2Equiv.innerText = `${kmEquivalent} km voiture`;
            }
        })
        .catch(error => console.error('Error loading CO2:', error));
}

function exportsData() {
    console.log('Exporting data...');
    fetch('/api/consumption/monthly')
        .then(response => {
            if (!response.ok) throw new Error('API Error: ' + response.status);
            return response.json();
        })
        .then(data => {
            const json = JSON.stringify(data, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'consumption_data.json';
            a.click();
            URL.revokeObjectURL(url);
            console.log('Data exported');
        })
        .catch(error => console.error('Error exporting data:', error));
}

function saveUserSettings() {
    console.log('saveUserSettings function called');
    const location = document.getElementById('location') ? document.getElementById('location').value : '';
    const houseType = document.getElementById('houseType') ? document.getElementById('houseType').value : '';
    const season = document.getElementById('season') ? document.getElementById('season').value : '';
    const houseSize = document.getElementById('houseSize') ? document.getElementById('houseSize').value : '';
    const targetBudget = document.getElementById('targetBudget') ? document.getElementById('targetBudget').value : '';
    const alertThreshold = document.getElementById('alertThreshold') ? document.getElementById('alertThreshold').value : '';
    const enableNotifications = document.getElementById('enableNotifications') ? document.getElementById('enableNotifications').checked : false;
    const ecoMode = document.getElementById('ecoMode') ? document.getElementById('ecoMode').checked : false;

    const settings = {
        location,
        houseType,
        season,
        houseSize,
        targetBudget,
        alertThreshold,
        enableNotifications,
        ecoMode
    };

    console.log('Saving settings:', settings);
    alert(`Paramètres sauvegardés:\n${location} • ${houseType} • ${season} • ${houseSize}m²\nBudget: ${targetBudget} kWh • Alerte: ${alertThreshold} kWh\nNotifications: ${enableNotifications ? 'ON' : 'OFF'} • Mode éco: ${ecoMode ? 'ON' : 'OFF'}`);

    // Visual feedback - change button text temporarily
    const saveButton = document.getElementById('saveSettingsModal');
    if (saveButton) {
        const originalText = saveButton.innerHTML;
        saveButton.innerHTML = '✓ Sauvegardé';
        saveButton.disabled = true;
        setTimeout(() => {
            saveButton.innerHTML = originalText;
            saveButton.disabled = false;
        }, 2000);
    }

    // Update sidebar status
    const ecoModeStatus = document.getElementById('ecoModeStatus');
    if (ecoModeStatus) {
        ecoModeStatus.textContent = ecoMode ? 'ON' : 'OFF';
        ecoModeStatus.className = ecoMode ? 'badge bg-success' : 'badge bg-secondary';
    }

    const modal = bootstrap.Modal.getInstance(document.getElementById('settingsModal'));
    if (modal) {
        modal.hide();
    }
}