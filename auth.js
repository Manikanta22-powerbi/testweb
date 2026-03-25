/**
 * PMT Tools - Authentication Module
 * Mock login for MVP prototype
 * Architecture-ready for real auth, Microsoft login, backend integration
 */

const Auth = (() => {
    const STORAGE_KEY = 'pmt_user_session';

    // Mock user data - replace with real auth later
    const MOCK_USERS = {
        admin: {
            username: 'admin',
            email: 'admin@pmttools.com',
            fullName: 'Admin User',
            role: 'Administrator',
            avatar: 'A'
        },
        demo: {
            username: 'demo',
            email: 'demo@pmttools.com',
            fullName: 'Demo User',
            role: 'Project Manager',
            avatar: 'D'
        }
    };

    function login(username, password) {
        // MVP: Accept any non-empty credentials
        if (!username || !password) {
            return { success: false, error: 'Please enter both username and password.' };
        }

        if (password.length < 1) {
            return { success: false, error: 'Invalid credentials.' };
        }

        // Use mock user data or create generic user
        const mockUser = MOCK_USERS[username.toLowerCase()];
        const userData = mockUser || {
            username: username,
            email: `${username.toLowerCase()}@pmttools.com`,
            fullName: username.charAt(0).toUpperCase() + username.slice(1),
            role: 'Team Member',
            avatar: username.charAt(0).toUpperCase()
        };

        const session = {
            ...userData,
            loginTime: new Date().toISOString(),
            isAuthenticated: true
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        return { success: true, user: session };
    }

    function logout() {
        localStorage.removeItem(STORAGE_KEY);
        window.location.href = 'login.html';
    }

    function getSession() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch {
            return null;
        }
    }

    function isAuthenticated() {
        const session = getSession();
        return session && session.isAuthenticated === true;
    }

    function requireAuth() {
        if (!isAuthenticated()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }

    return { login, logout, getSession, isAuthenticated, requireAuth };
})();

// Login page logic
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    // If already logged in, redirect to dashboard
    if (Auth.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errorEl = document.getElementById('loginError');
        const btn = document.getElementById('loginBtn');

        btn.textContent = 'Signing in...';
        btn.disabled = true;

        // Simulate brief loading
        setTimeout(() => {
            const result = Auth.login(username, password);
            if (result.success) {
                window.location.href = 'index.html';
            } else {
                errorEl.textContent = result.error;
                btn.textContent = 'Sign In';
                btn.disabled = false;
            }
        }, 500);
    });
});
