/**
 * HimGo Authentication Handler
 * Manages login and registration forms, API calls, and user feedback
 */

class AuthHandler {
    constructor() {
        this.apiBaseUrl = 'http://localhost:3000/api'; // Backend API base URL
        this.init();
    }

    /**
     * Initialize authentication handlers
     */
    init() {
        this.setupLoginForm();
        this.setupRegisterForm();
        this.setupRoleSelection();
    }

    /**
     * Setup login form event handlers
     */
    setupLoginForm() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    /**
     * Setup registration form event handlers
     */
    setupRegisterForm() {
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration();
            });
        }
    }

    /**
     * Setup role selection styling
     */
    setupRoleSelection() {
        const roleInputs = document.querySelectorAll('input[name="role"]');
        roleInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.updateRoleSelection(e.target.value);
            });
        });
    }

    /**
     * Update role selection styling
     */
    updateRoleSelection(selectedRole) {
        const roleLabels = document.querySelectorAll('input[name="role"]').forEach(input => {
            const label = input.closest('label');
            if (label) {
                if (input.value === selectedRole) {
                    label.querySelector('span').classList.add('border-himgreen');
                    label.querySelector('span').classList.remove('border-gray-300');
                } else {
                    label.querySelector('span').classList.remove('border-himgreen');
                    label.querySelector('span').classList.add('border-gray-300');
                }
            }
        });
    }

    /**
     * Handle login form submission
     */
    async handleLogin() {
        const form = document.getElementById('loginForm');
        const submitBtn = document.getElementById('loginBtn');
        
        if (!form || !submitBtn) return;

        // Get form data
        const formData = new FormData(form);
        const email = formData.get('email');
        const password = formData.get('password');
        const role = formData.get('role');
        const rememberMe = formData.get('remember-me');

        // Validate form data
        if (!this.validateLoginData(email, password)) {
            return;
        }

        // Show loading state
        this.setButtonLoading(submitBtn, true);

        try {
            // Call login API
            const response = await this.loginUser(email, password, role, rememberMe);
            
            if (response.success) {
                this.showAlert('Login successful! Redirecting...', 'success');
                
                // Store user data in localStorage if remember me is checked
                if (rememberMe) {
                    localStorage.setItem('himgo_user', JSON.stringify({
                        email,
                        role,
                        token: response.token
                    }));
                } else {
                    sessionStorage.setItem('himgo_user', JSON.stringify({
                        email,
                        role,
                        token: response.token
                    }));
                }

                // Redirect based on role
                setTimeout(() => {
                    if (role === 'driver') {
                        window.location.href = 'tracker.html?role=driver';
                    } else {
                        window.location.href = 'tracker.html';
                    }
                }, 1500);

            } else {
                this.showAlert(response.message || 'Login failed. Please try again.', 'error');
            }

        } catch (error) {
            console.error('Login error:', error);
            this.showAlert('An error occurred during login. Please try again.', 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    /**
     * Handle registration form submission
     */
    async handleRegistration() {
        const form = document.getElementById('registerForm');
        const submitBtn = document.getElementById('registerBtn');
        
        if (!form || !submitBtn) return;

        // Get form data
        const formData = new FormData(form);
        const fullName = formData.get('fullName');
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const role = formData.get('role');
        const terms = formData.get('terms');

        // Validate form data
        if (!this.validateRegistrationData(fullName, email, password, confirmPassword, terms)) {
            return;
        }

        // Show loading state
        this.setButtonLoading(submitBtn, true);

        try {
            // Call registration API
            const response = await this.registerUser(fullName, email, password, role);
            
            if (response.success) {
                this.showAlert('Registration successful! Please log in.', 'success');
                
                // Clear form
                form.reset();
                
                // Redirect to login page after a short delay
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);

            } else {
                this.showAlert(response.message || 'Registration failed. Please try again.', 'error');
            }

        } catch (error) {
            console.error('Registration error:', error);
            this.showAlert('An error occurred during registration. Please try again.', 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    /**
     * Validate login form data
     */
    validateLoginData(email, password) {
        if (!email || !email.trim()) {
            this.showAlert('Please enter your email address.', 'error');
            return false;
        }

        if (!this.isValidEmail(email)) {
            this.showAlert('Please enter a valid email address.', 'error');
            return false;
        }

        if (!password || !password.trim()) {
            this.showAlert('Please enter your password.', 'error');
            return false;
        }

        return true;
    }

    /**
     * Validate registration form data
     */
    validateRegistrationData(fullName, email, password, confirmPassword, terms) {
        if (!fullName || !fullName.trim()) {
            this.showAlert('Please enter your full name.', 'error');
            return false;
        }

        if (fullName.trim().length < 2) {
            this.showAlert('Full name must be at least 2 characters long.', 'error');
            return false;
        }

        if (!email || !email.trim()) {
            this.showAlert('Please enter your email address.', 'error');
            return false;
        }

        if (!this.isValidEmail(email)) {
            this.showAlert('Please enter a valid email address.', 'error');
            return false;
        }

        if (!password || password.length < 8) {
            this.showAlert('Password must be at least 8 characters long.', 'error');
            return false;
        }

        if (password !== confirmPassword) {
            this.showAlert('Passwords do not match.', 'error');
            return false;
        }

        if (!terms) {
            this.showAlert('Please agree to the Terms of Service and Privacy Policy.', 'error');
            return false;
        }

        return true;
    }

    /**
     * Validate email format
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Call login API endpoint
     */
    async loginUser(email, password, role, rememberMe) {
        const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email.trim(),
                password,
                role,
                rememberMe: !!rememberMe
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    }

    /**
     * Call registration API endpoint
     */
    async registerUser(fullName, email, password, role) {
        const response = await fetch(`${this.apiBaseUrl}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                fullName: fullName.trim(),
                email: email.trim(),
                password,
                role
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    }

    /**
     * Set button loading state
     */
    setButtonLoading(button, isLoading) {
        if (!button) return;

        if (isLoading) {
            button.disabled = true;
            button.innerHTML = `
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
            `;
        } else {
            button.disabled = false;
            // Restore original button text based on form type
            if (button.id === 'loginBtn') {
                button.innerHTML = `
                    <span class="absolute left-0 inset-y-0 flex items-center pl-3">
                        <svg class="h-5 w-5 text-himgreen-light group-hover:text-himgreen" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                        </svg>
                    </span>
                    Sign in
                `;
            } else if (button.id === 'registerBtn') {
                button.innerHTML = `
                    <span class="absolute left-0 inset-y-0 flex items-center pl-3">
                        <svg class="h-5 w-5 text-himgreen-light group-hover:text-himgreen" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                        </svg>
                    </span>
                    Create Account
                `;
            }
        }
    }

    /**
     * Show alert message to user
     */
    showAlert(message, type = 'info') {
        const alertContainer = document.getElementById('alertContainer');
        const alertMessage = document.getElementById('alertMessage');
        const alertIcon = document.getElementById('alertIcon');
        const alertText = document.getElementById('alertText');

        if (!alertContainer || !alertMessage || !alertIcon || !alertText) {
            // Fallback to console if DOM elements not found
            console.log(`${type.toUpperCase()}: ${message}`);
            return;
        }

        // Set alert content
        alertText.textContent = message;

        // Set alert styling based on type
        const alertStyles = {
            success: {
                bgColor: 'bg-green-50',
                borderColor: 'border-green-200',
                iconColor: 'text-green-400',
                icon: `<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />`
            },
            error: {
                bgColor: 'bg-red-50',
                borderColor: 'border-red-200',
                iconColor: 'text-red-400',
                icon: `<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />`
            },
            warning: {
                bgColor: 'bg-yellow-50',
                borderColor: 'border-yellow-200',
                iconColor: 'text-yellow-400',
                icon: `<path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />`
            },
            info: {
                bgColor: 'bg-blue-50',
                borderColor: 'border-blue-200',
                iconColor: 'text-blue-400',
                icon: `<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />`
            }
        };

        const style = alertStyles[type] || alertStyles.info;

        // Apply styles
        alertMessage.className = `rounded-md p-4 ${style.bgColor} ${style.borderColor} border`;
        alertIcon.className = `h-5 w-5 ${style.iconColor}`;
        alertIcon.innerHTML = style.icon;

        // Show alert
        alertContainer.classList.remove('hidden');

        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideAlert();
        }, 5000);
    }

    /**
     * Hide alert message
     */
    hideAlert() {
        const alertContainer = document.getElementById('alertContainer');
        if (alertContainer) {
            alertContainer.classList.add('hidden');
        }
    }

    /**
     * Check if user is already logged in
     */
    checkAuthStatus() {
        const userData = localStorage.getItem('himgo_user') || sessionStorage.getItem('himgo_user');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                if (user.token) {
                    // User is logged in, redirect to appropriate page
                    if (user.role === 'driver') {
                        window.location.href = 'tracker.html?role=driver';
                    } else {
                        window.location.href = 'tracker.html';
                    }
                }
            } catch (error) {
                console.error('Error parsing user data:', error);
                this.clearAuthData();
            }
        }
    }

    /**
     * Clear authentication data
     */
    clearAuthData() {
        localStorage.removeItem('himgo_user');
        sessionStorage.removeItem('himgo_user');
    }

    /**
     * Logout user
     */
    logout() {
        this.clearAuthData();
        window.location.href = '../index.html';
    }
}

// Initialize authentication handler when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.authHandler = new AuthHandler();
    
    // Check if user is already logged in (only on login/register pages)
    if (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html')) {
        window.authHandler.checkAuthStatus();
    }
});

// Global logout function
function logout() {
    if (window.authHandler) {
        window.authHandler.logout();
    }
}
