// ======================== ADVANCED FORM VALIDATION ========================

const passwordRules = {
    minLength: 8,
    hasNumber: /\d/,
    hasLetter: /[a-zA-Z]/,
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/
};

const validationRules = {
    registerName: {
        minLength: 2,
        maxLength: 100,
        pattern: /^[a-zA-ZÀ-ÿ\s-]+$/,
        messages: {
            minLength: 'Le nom doit contenir au moins 2 caractères',
            maxLength: 'Le nom ne peut pas dépasser 100 caractères',
            pattern: 'Le nom ne peut contenir que des lettres'
        }
    },
    registerEmail: {
        pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        messages: {
            pattern: 'Veuillez entrer une adresse email valide',
            exists: 'Cet email est déjà utilisé'
        }
    },
    registerPassword: {
        minLength: 8,
        hasNumber: true,
        hasLetter: true,
        messages: {
            minLength: 'Au moins 8 caractères',
            hasNumber: 'Au moins 1 chiffre',
            hasLetter: 'Au moins 1 lettre',
            hasSpecial: 'Un caractère spécial (optionnel)'
        }
    },
    registerPasswordConfirm: {
        match: 'registerPassword',
        messages: {
            match: 'Les mots de passe doivent correspondre'
        }
    }
};

// Validation state
const validationState = {
    registerName: { valid: false, errors: [] },
    registerEmail: { valid: false, errors: [] },
    registerPassword: { valid: false, errors: [] },
    registerPasswordConfirm: { valid: false, errors: [] }
};

// ======================== VALIDATION FUNCTIONS ========================

function validateField(fieldId, value) {
    const rules = validationRules[fieldId];
    const errors = [];

    if (!rules) return { valid: true, errors: [] };

    value = value.trim();

    // Name validation
    if (fieldId === 'registerName') {
        if (value.length < rules.minLength) {
            errors.push(rules.messages.minLength);
        }
        if (value.length > rules.maxLength) {
            errors.push(rules.messages.maxLength);
        }
        if (!rules.pattern.test(value)) {
            errors.push(rules.messages.pattern);
        }
    }

    // Email validation
    if (fieldId === 'registerEmail') {
        if (!rules.pattern.test(value)) {
            errors.push(rules.messages.pattern);
        }
    }

    // Password validation
    if (fieldId === 'registerPassword') {
        const rules = validationRules[fieldId];
        
        if (value.length < rules.minLength) {
            errors.push(`✗ ${rules.messages.minLength}`);
        } else {
            errors.push(`✓ ${rules.messages.minLength}`);
        }

        if (!rules.hasNumber || !passwordRules.hasNumber.test(value)) {
            errors.push(`✗ ${rules.messages.hasNumber}`);
        } else {
            errors.push(`✓ ${rules.messages.hasNumber}`);
        }

        if (!rules.hasLetter || !passwordRules.hasLetter.test(value)) {
            errors.push(`✗ ${rules.messages.hasLetter}`);
        } else {
            errors.push(`✓ ${rules.messages.hasLetter}`);
        }

        if (passwordRules.hasSpecial.test(value)) {
            errors.push(`✓ ${rules.messages.hasSpecial}`);
        }
    }

    // Password confirmation
    if (fieldId === 'registerPasswordConfirm') {
        const passwordField = document.getElementById(rules.match);
        if (passwordField && passwordField.value !== value) {
            errors.push(rules.messages.match);
        }
    }

    return {
        valid: errors.filter(e => e.startsWith('✗')).length === 0,
        errors: errors
    };
}

function displayFieldErrors(fieldId, errors) {
    let errorElement = document.getElementById(fieldId + '-errors');
    
    // Create error container if it doesn't exist
    if (!errorElement) {
        const inputElement = document.getElementById(fieldId);
        errorElement = document.createElement('div');
        errorElement.id = fieldId + '-errors';
        errorElement.className = 'form-text mt-2';
        inputElement.parentElement.appendChild(errorElement);
    }

    errorElement.innerHTML = '';

    if (errors.length > 0) {
        const errorList = document.createElement('ul');
        errorList.style.fontSize = '0.875rem';
        errorList.style.margin = '8px 0';
        errorList.style.paddingLeft = '20px';

        errors.forEach(error => {
            const li = document.createElement('li');
            li.style.color = error.startsWith('✓') ? '#28a745' : '#dc3545';
            li.style.fontWeight = error.startsWith('✓') ? 'normal' : 'bold';
            li.textContent = error;
            errorList.appendChild(li);
        });

        errorElement.appendChild(errorList);
    }

    // Update input styling
    const inputElement = document.getElementById(fieldId);
    if (errors.length > 0 && errors.some(e => e.startsWith('✗'))) {
        inputElement.classList.remove('is-valid');
        inputElement.classList.add('is-invalid');
    } else if (errors.length > 0 && errors.every(e => e.startsWith('✓'))) {
        inputElement.classList.remove('is-invalid');
        inputElement.classList.add('is-valid');
    } else {
        inputElement.classList.remove('is-valid', 'is-invalid');
    }
}

// ======================== EVENT LISTENERS ========================

document.addEventListener('DOMContentLoaded', function() {
    const registrationFields = ['registerName', 'registerEmail', 'registerPassword', 'registerPasswordConfirm'];

    registrationFields.forEach(fieldId => {
        const element = document.getElementById(fieldId);
        if (!element) return;

        // Real-time validation on input
        element.addEventListener('input', function() {
            const validation = validateField(fieldId, this.value);
            validationState[fieldId] = validation;
            displayFieldErrors(fieldId, validation.errors);

            // Update password confirmation when password changes
            if (fieldId === 'registerPassword') {
                const confirmField = document.getElementById('registerPasswordConfirm');
                if (confirmField && confirmField.value) {
                    const confirmValidation = validateField('registerPasswordConfirm', confirmField.value);
                    validationState['registerPasswordConfirm'] = confirmValidation;
                    displayFieldErrors('registerPasswordConfirm', confirmValidation.errors);
                }
            }
        });

        // Validation on blur
        element.addEventListener('blur', function() {
            const validation = validateField(fieldId, this.value);
            validationState[fieldId] = validation;
            displayFieldErrors(fieldId, validation.errors);
        });

        // Password visibility toggle
        if (fieldId === 'registerPassword' || fieldId === 'registerPasswordConfirm') {
            const toggleBtnId = fieldId === 'registerPassword' 
                ? 'toggleRegisterPasswordBtn' 
                : 'toggleRegisterPasswordConfirmBtn';
            const toggleBtn = document.getElementById(toggleBtnId);
            
            if (toggleBtn) {
                toggleBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    const icon = toggleBtn.querySelector('i');
                    if (element.type === 'password') {
                        element.type = 'text';
                        icon.classList.remove('fa-eye');
                        icon.classList.add('fa-eye-slash');
                    } else {
                        element.type = 'password';
                        icon.classList.remove('fa-eye-slash');
                        icon.classList.add('fa-eye');
                    }
                });
            }
        }
    });

    // Validate on form submission
    const registerSubmitBtn = document.getElementById('registerSubmitBtn');
    if (registerSubmitBtn) {
        registerSubmitBtn.addEventListener('click', function(e) {
            let allValid = true;

            registrationFields.forEach(fieldId => {
                const element = document.getElementById(fieldId);
                if (element) {
                    const validation = validateField(fieldId, element.value);
                    validationState[fieldId] = validation;
                    displayFieldErrors(fieldId, validation.errors);
                    
                    if (!validation.valid) {
                        allValid = false;
                    }
                }
            });

            if (!allValid) {
                e.preventDefault();
                alert('Veuillez corriger les erreurs du formulaire');
            }
        });
    }
});

// ======================== PASSWORD STRENGTH INDICATOR ========================

function updatePasswordStrength(value) {
    let strength = 0;
    
    if (value.length >= 8) strength++;
    if (value.length >= 12) strength++;
    if (passwordRules.hasNumber.test(value)) strength++;
    if (passwordRules.hasLetter.test(value)) strength++;
    if (passwordRules.hasSpecial.test(value)) strength++;

    const strengthBar = document.getElementById('passwordStrengthBar');
    if (strengthBar) {
        const percentage = (strength / 5) * 100;
        strengthBar.style.width = percentage + '%';

        if (strength <= 2) {
            strengthBar.className = 'progress-bar bg-danger';
        } else if (strength <= 3) {
            strengthBar.className = 'progress-bar bg-warning';
        } else if (strength <= 4) {
            strengthBar.className = 'progress-bar bg-info';
        } else {
            strengthBar.className = 'progress-bar bg-success';
        }
    }

    return strength;
}

// Add password strength display
const passwordField = document.getElementById('registerPassword');
if (passwordField) {
    passwordField.addEventListener('input', function() {
        updatePasswordStrength(this.value);
    });
}
