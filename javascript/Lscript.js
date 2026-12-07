/* ============================================================
   OG QUEST — AUTH PAGE SCRIPT
   Enhanced Sign In / Sign Up interactions
   ============================================================ */

'use strict';

// ── DOM References ─────────────────────────────────────────
const authCard     = document.getElementById('authCard');
const goToSignin   = document.getElementById('goToSignin');
const goToSignup   = document.getElementById('goToSignup');
const signupForm   = document.getElementById('signupForm');
const signinForm   = document.getElementById('signinForm');
const toast        = document.getElementById('toast');
const toastMsg     = document.getElementById('toastMsg');
const pwStrengthFill  = document.getElementById('pwStrengthFill');
const pwStrengthLabel = document.getElementById('pwStrengthLabel');

// ── In-memory User Store (replace with backend calls) ──────
let users = JSON.parse(localStorage.getItem('og_quest_users') || '[]');

// ── Panel Switch ───────────────────────────────────────────
goToSignin.addEventListener('click', () => {
    authCard.classList.add('is-signin');
    clearFormState(signupForm);
});

goToSignup.addEventListener('click', () => {
    authCard.classList.remove('is-signin');
    clearFormState(signinForm);
});

// ── Password Toggle ────────────────────────────────────────
document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        const input    = document.getElementById(targetId);
        const icon     = btn.querySelector('i');

        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.replace('fa-eye', 'fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.replace('fa-eye-slash', 'fa-eye');
        }
    });
});

// ── Password Strength Meter ────────────────────────────────
const passwordInput = document.getElementById('signup-password');
if (passwordInput) {
    passwordInput.addEventListener('input', () => {
        updatePasswordStrength(passwordInput.value);
    });
}

function updatePasswordStrength(pw) {
    let score = 0;
    if (pw.length >= 6)                    score++;
    if (pw.length >= 10)                   score++;
    if (/[A-Z]/.test(pw))                  score++;
    if (/[0-9]/.test(pw))                  score++;
    if (/[^A-Za-z0-9]/.test(pw))           score++;

    const levels = [
        { label: 'Too short',  color: '#ff2d78', pct: '10%'  },
        { label: 'Weak',       color: '#ff6b35', pct: '30%'  },
        { label: 'Fair',       color: '#ffd700', pct: '55%'  },
        { label: 'Good',       color: '#7bc67e', pct: '75%'  },
        { label: 'Strong',     color: '#00e676', pct: '100%' },
    ];

    if (pw.length === 0) {
        pwStrengthFill.style.width  = '0%';
        pwStrengthLabel.textContent = 'Password strength';
        return;
    }

    const lvl = levels[Math.min(score, 4)];
    pwStrengthFill.style.width      = lvl.pct;
    pwStrengthFill.style.background = lvl.color;
    pwStrengthLabel.textContent     = lvl.label;
    pwStrengthLabel.style.color     = lvl.color;
}

// ── Validation Helpers ─────────────────────────────────────
function setFieldState(groupId, errorId, msg, isError) {
    const group = document.getElementById(groupId);
    const error = document.getElementById(errorId);
    if (!group) return;

    if (isError) {
        group.classList.add('has-error');
        group.classList.remove('has-success');
        if (error) error.textContent = msg;
    } else {
        group.classList.remove('has-error');
        group.classList.add('has-success');
        if (error) error.textContent = '';
    }
}

function clearFormState(form) {
    if (!form) return;
    form.reset();
    form.querySelectorAll('.input-group').forEach(g => {
        g.classList.remove('has-error', 'has-success');
    });
    form.querySelectorAll('.input-group__error').forEach(e => {
        e.textContent = '';
    });
    // Reset strength meter
    if (pwStrengthFill) {
        pwStrengthFill.style.width = '0%';
        pwStrengthLabel.textContent = 'Password strength';
        pwStrengthLabel.style.color = '';
    }
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ── Live Validation on blur ────────────────────────────────
// Sign Up form
document.getElementById('signup-name').addEventListener('blur', function() {
    if (this.value.trim().length < 2) {
        setFieldState('nameGroup', 'nameError', 'Username must be at least 2 characters.', true);
    } else {
        setFieldState('nameGroup', 'nameError', '', false);
    }
});

document.getElementById('signup-email').addEventListener('blur', function() {
    if (!isValidEmail(this.value.trim())) {
        setFieldState('emailGroupSignup', 'emailSignupError', 'Please enter a valid email address.', true);
    } else {
        setFieldState('emailGroupSignup', 'emailSignupError', '', false);
    }
});

document.getElementById('signup-password').addEventListener('blur', function() {
    if (this.value.length < 6) {
        setFieldState('passwordGroupSignup', 'passwordSignupError', 'Password must be at least 6 characters.', true);
    } else {
        setFieldState('passwordGroupSignup', 'passwordSignupError', '', false);
    }
});

// Sign In form
document.getElementById('signin-email').addEventListener('blur', function() {
    if (!isValidEmail(this.value.trim())) {
        setFieldState('emailGroupSignin', 'emailSigninError', 'Please enter a valid email address.', true);
    } else {
        setFieldState('emailGroupSignin', 'emailSigninError', '', false);
    }
});

document.getElementById('signin-password').addEventListener('blur', function() {
    if (this.value.length < 1) {
        setFieldState('passwordGroupSignin', 'passwordSigninError', 'Password is required.', true);
    } else {
        setFieldState('passwordGroupSignin', 'passwordSigninError', '', false);
    }
});

// ── Toast Notification ─────────────────────────────────────
let toastTimer = null;

function showToast(message, isError = false) {
    if (toastTimer) clearTimeout(toastTimer);

    toastMsg.textContent = message;
    toast.className      = `toast ${isError ? 'is-error' : ''}`;
    const icon = toast.querySelector('.toast__icon');
    icon.className = `toast__icon fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}`;

    // Force reflow so transition re-fires
    void toast.offsetWidth;
    toast.classList.add('show');

    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

// ── Button Loading State ───────────────────────────────────
function setLoading(btn, isLoading) {
    if (isLoading) {
        btn.classList.add('loading');
        btn.disabled = true;
    } else {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}

// Simulate async action (replace with real fetch call)
function fakeAsync(ms = 900) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Sign Up Submit ─────────────────────────────────────────
signupForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const name     = document.getElementById('signup-name').value.trim();
    const email    = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;

    // Validate
    let valid = true;

    if (name.length < 2) {
        setFieldState('nameGroup', 'nameError', 'Username must be at least 2 characters.', true);
        valid = false;
    }

    if (!isValidEmail(email)) {
        setFieldState('emailGroupSignup', 'emailSignupError', 'Please enter a valid email address.', true);
        valid = false;
    }

    if (password.length < 6) {
        setFieldState('passwordGroupSignup', 'passwordSignupError', 'Password must be at least 6 characters.', true);
        valid = false;
    }

    if (!valid) return;

    // Check if email already exists
    if (users.find(u => u.email === email)) {
        setFieldState('emailGroupSignup', 'emailSignupError', 'An account with this email already exists.', true);
        return;
    }

    const btn = document.getElementById('signupSubmitBtn');
    setLoading(btn, true);
    await fakeAsync(900);
    setLoading(btn, false);

    // Save user
    users.push({ name, email, password });
    localStorage.setItem('og_quest_users', JSON.stringify(users));

    showToast(`Welcome, ${name}! Account created. Please sign in.`);
    clearFormState(signupForm);

    // Switch to sign in after short delay
    setTimeout(() => {
        authCard.classList.add('is-signin');
        document.getElementById('signin-email').value = email;
    }, 1500);
});

// ── Sign In Submit ─────────────────────────────────────────
signinForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const email    = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value;

    // Validate
    let valid = true;

    if (!isValidEmail(email)) {
        setFieldState('emailGroupSignin', 'emailSigninError', 'Please enter a valid email address.', true);
        valid = false;
    }

    if (password.length < 1) {
        setFieldState('passwordGroupSignin', 'passwordSigninError', 'Password is required.', true);
        valid = false;
    }

    if (!valid) return;

    const btn = document.getElementById('signinSubmitBtn');
    setLoading(btn, true);
    await fakeAsync(900);
    setLoading(btn, false);

    // Find user
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        showToast(`Welcome back, ${user.name || 'Warrior'}! Loading your quest...`);
        setTimeout(() => {
            window.location.href = '../html/index2.html';
        }, 1600);
    } else {
        setFieldState('emailGroupSignin', 'emailSigninError', '', false);
        setFieldState('passwordGroupSignin', 'passwordSigninError', 'Incorrect email or password.', true);
        showToast('Sign in failed. Check your credentials.', true);
    }
});

// ── Forgot Password (placeholder) ─────────────────────────
document.getElementById('forgotPwLink').addEventListener('click', function(e) {
    e.preventDefault();
    showToast('Password reset coming soon, warrior!', false);
});

// ── Ripple effect on switch buttons ───────────────────────
[goToSignin, goToSignup].forEach(btn => {
    btn.addEventListener('click', function(e) {
        const rect   = btn.getBoundingClientRect();
        const x      = e.clientX - rect.left;
        const y      = e.clientY - rect.top;
        const ripple = document.createElement('span');
        ripple.style.cssText = `
            position:absolute; border-radius:50%; pointer-events:none;
            width:0; height:0; background:rgba(255,255,255,0.25);
            left:${x}px; top:${y}px; transform:translate(-50%,-50%);
            animation: rippleOut 0.6s ease-out forwards;
        `;
        // Inject keyframe once
        if (!document.getElementById('ripple-style')) {
            const s = document.createElement('style');
            s.id = 'ripple-style';
            s.textContent = `@keyframes rippleOut {
                to { width:200px; height:200px; opacity:0; }
            }`;
            document.head.appendChild(s);
        }
        btn.style.position = 'relative';
        btn.style.overflow  = 'hidden';
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
    });
});