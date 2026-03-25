/**
 * PMT Tools - Main App Controller
 * Dashboard init, tab switching, global search, dark mode
 * Enhanced with abstract search + hero state management
 */

const App = (() => {
    let searchDebounceTimer = null;

    function init() {
        if (!Auth.requireAuth()) return;

        setupProfile();

        // Render sections
        QuickLinks.render(document.getElementById('quickLinksGrid'));
        MyLinks.render(document.getElementById('myLinksContainer'));
        Notes.render(document.getElementById('notesListContainer'));
        Reminders.render(document.getElementById('remindersListContainer'));
        Notifications.render();
        Notifications.updateBadge();

        Reminders.startChecking();

        setupTabs();
        setupSearch();
        setupDarkMode();
        setupModals();
        setupProfileDropdown();

        // Close panels on outside click
        document.addEventListener('click', (e) => {
            const notifPanel = document.getElementById('notificationPanel');
            const notifBtn = document.getElementById('notifBtn');
            const profileDrop = document.getElementById('profileDropdown');
            const profileBtn = document.getElementById('profileBtn');
            const searchDropdown = document.getElementById('searchDropdown');
            const searchWrapper = document.querySelector('.search-wrapper');

            if (notifPanel && !notifPanel.contains(e.target) && !notifBtn.contains(e.target)) {
                notifPanel.classList.remove('active');
            }
            if (profileDrop && !profileDrop.contains(e.target) && !profileBtn.contains(e.target)) {
                profileDrop.classList.remove('active');
            }
            if (searchDropdown && searchWrapper && !searchWrapper.contains(e.target)) {
                searchDropdown.classList.add('hidden');
            }
        });
    }

    function setupProfile() {
        const session = Auth.getSession();
        if (!session) return;

        const avatarEl = document.getElementById('navAvatar');
        const usernameEl = document.getElementById('navUsername');
        const emailEl = document.getElementById('navEmail');

        if (avatarEl) avatarEl.textContent = session.avatar || session.username.charAt(0).toUpperCase();
        if (usernameEl) usernameEl.textContent = session.fullName || session.username;
        if (emailEl) emailEl.textContent = session.email;
    }

    function setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabPanels = document.querySelectorAll('.tab-panel');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.tab;
                tabBtns.forEach(b => b.classList.remove('active'));
                tabPanels.forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(target).classList.add('active');
            });
        });
    }

    function setupSearch() {
        const searchInput = document.getElementById('globalSearch');
        const clearBtn = document.getElementById('searchClearBtn');
        const dropdown = document.getElementById('searchDropdown');
        if (!searchInput) return;

        // Show/hide clear button
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();

            // Toggle clear button
            if (clearBtn) {
                clearBtn.classList.toggle('hidden', query.length === 0);
            }

            // Debounced autosuggest
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
                if (query.length >= 1) {
                    showAutoSuggest(query);
                } else {
                    hideAutoSuggest();
                    // Restore default hero if search is cleared and no abstract is active
                    if (!AbstractSearch.getCurrentAbstract()) {
                        resetQuickLinksFilter();
                    }
                }

                // Also filter quick links in the background
                filterQuickLinks(query);
            }, 200);
        });

        // Enter key — exact match search
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = searchInput.value.trim();
                if (query) {
                    performAbstractSearch(query);
                    hideAutoSuggest();
                }
            }
        });

        // Clear button
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                clearBtn.classList.add('hidden');
                hideAutoSuggest();
                HeroManager.showDefault();
                resetQuickLinksFilter();
                // Re-render quick links without context
                QuickLinks.render(document.getElementById('quickLinksGrid'));
            });
        }

        // Focus — show recent searches
        searchInput.addEventListener('focus', () => {
            const query = searchInput.value.trim();
            if (query.length >= 1) {
                showAutoSuggest(query);
            } else {
                showRecentSearches();
            }
        });
    }

    function performAbstractSearch(query) {
        const abstract = AbstractSearch.getAbstractById(query);
        if (abstract) {
            HeroManager.showResult(abstract);
            // Re-render quick links with context
            QuickLinks.render(document.getElementById('quickLinksGrid'));
        } else {
            HeroManager.showNoResult(query);
        }
    }

    function showAutoSuggest(query) {
        const dropdown = document.getElementById('searchDropdown');
        if (!dropdown) return;

        const results = AbstractSearch.searchAbstracts(query, 6);
        const recent = AbstractSearch.getRecentSearches();

        if (results.length === 0 && recent.length === 0) {
            dropdown.classList.add('hidden');
            return;
        }

        let html = '';

        if (results.length > 0) {
            html += '<div class="search-dropdown-section">';
            html += '<div class="search-dropdown-label">Abstracts</div>';
            results.forEach(abs => {
                const healthColors = Config.statusColorConfig[abs.healthStatus] || {};
                html += `
                    <div class="search-dropdown-item" data-abstract-id="${abs.abstractId}">
                        <div class="search-item-main">
                            <span class="search-item-id">${abs.abstractId}</span>
                            <span class="search-item-title">${escapeHtml(abs.abstractTitle)}</span>
                        </div>
                        <span class="search-item-health" style="background:${healthColors.bg || '#f5f5f5'}; color:${healthColors.color || '#666'}">${abs.healthStatus}</span>
                    </div>
                `;
            });
            html += '</div>';
        }

        if (recent.length > 0 && query.length < 2) {
            html += '<div class="search-dropdown-section">';
            html += '<div class="search-dropdown-label">Recent Searches</div>';
            recent.forEach(id => {
                html += `<div class="search-dropdown-item" data-abstract-id="${id}">
                    <span class="search-item-recent">🕐 ${id}</span>
                </div>`;
            });
            html += '</div>';
        }

        dropdown.innerHTML = html;
        dropdown.classList.remove('hidden');

        // Attach click handlers
        dropdown.querySelectorAll('.search-dropdown-item').forEach(item => {
            item.addEventListener('click', () => {
                const absId = item.dataset.abstractId;
                document.getElementById('globalSearch').value = absId;
                document.getElementById('searchClearBtn').classList.remove('hidden');
                performAbstractSearch(absId);
                dropdown.classList.add('hidden');
            });
        });
    }

    function showRecentSearches() {
        const dropdown = document.getElementById('searchDropdown');
        if (!dropdown) return;

        const recent = AbstractSearch.getRecentSearches();
        if (recent.length === 0) {
            dropdown.classList.add('hidden');
            return;
        }

        let html = '<div class="search-dropdown-section">';
        html += '<div class="search-dropdown-label">Recent Searches</div>';
        recent.forEach(id => {
            html += `<div class="search-dropdown-item" data-abstract-id="${id}">
                <span class="search-item-recent">🕐 ${id}</span>
            </div>`;
        });
        html += '</div>';

        dropdown.innerHTML = html;
        dropdown.classList.remove('hidden');

        dropdown.querySelectorAll('.search-dropdown-item').forEach(item => {
            item.addEventListener('click', () => {
                const absId = item.dataset.abstractId;
                document.getElementById('globalSearch').value = absId;
                document.getElementById('searchClearBtn').classList.remove('hidden');
                performAbstractSearch(absId);
                dropdown.classList.add('hidden');
            });
        });
    }

    function hideAutoSuggest() {
        const dropdown = document.getElementById('searchDropdown');
        if (dropdown) dropdown.classList.add('hidden');
    }

    function filterQuickLinks(query) {
        if (!query) {
            resetQuickLinksFilter();
            return;
        }

        const qlCards = document.querySelectorAll('.quick-link-card');
        qlCards.forEach(card => {
            const name = card.dataset.name || '';
            if (name.includes(query.toLowerCase())) {
                card.classList.remove('search-hidden');
                card.classList.add('search-highlight');
            } else {
                card.classList.add('search-hidden');
                card.classList.remove('search-highlight');
            }
        });

        const mlCards = document.querySelectorAll('.my-link-card');
        mlCards.forEach(card => {
            const name = card.dataset.name || '';
            if (!query || name.includes(query.toLowerCase())) {
                card.classList.remove('search-hidden');
            } else {
                card.classList.add('search-hidden');
            }
        });
    }

    function resetQuickLinksFilter() {
        document.querySelectorAll('.quick-link-card').forEach(card => {
            card.classList.remove('search-hidden', 'search-highlight');
        });
        document.querySelectorAll('.my-link-card').forEach(card => {
            card.classList.remove('search-hidden');
        });
    }

    function switchToTab(tabId) {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabPanels = document.querySelectorAll('.tab-panel');
        tabBtns.forEach(b => {
            b.classList.toggle('active', b.dataset.tab === tabId);
        });
        tabPanels.forEach(p => {
            p.classList.toggle('active', p.id === tabId);
        });
    }

    function setupDarkMode() {
        const toggle = document.getElementById('darkModeToggle');
        if (!toggle) return;

        const dark = localStorage.getItem('pmt_dark_mode') === 'true';
        if (dark) {
            document.documentElement.setAttribute('data-theme', 'dark');
            toggle.innerHTML = getSunIcon();
        }

        toggle.addEventListener('click', () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            if (isDark) {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('pmt_dark_mode', 'false');
                toggle.innerHTML = getMoonIcon();
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('pmt_dark_mode', 'true');
                toggle.innerHTML = getSunIcon();
            }
        });
    }

    function getMoonIcon() {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`;
    }

    function getSunIcon() {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    }

    function setupModals() {
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.remove('active');
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
                hideAutoSuggest();
            }
        });

        const linkSaveBtn = document.getElementById('linkSaveBtn');
        if (linkSaveBtn) linkSaveBtn.addEventListener('click', MyLinks.handleSave);

        const noteSaveBtn = document.getElementById('noteSaveBtn');
        if (noteSaveBtn) noteSaveBtn.addEventListener('click', Notes.handleSave);

        const reminderSaveBtn = document.getElementById('reminderSaveBtn');
        if (reminderSaveBtn) reminderSaveBtn.addEventListener('click', Reminders.handleSave);
    }

    function setupProfileDropdown() {
        const profileBtn = document.getElementById('profileBtn');
        const dropdown = document.getElementById('profileDropdown');

        if (profileBtn && dropdown) {
            profileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const notifPanel = document.getElementById('notificationPanel');
                if (notifPanel) notifPanel.classList.remove('active');
                dropdown.classList.toggle('active');
            });
        }
    }

    return { init, switchToTab };
})();

// Initialize on load
document.addEventListener('DOMContentLoaded', App.init);

