/**
 * PMT Tools - Hero State Manager
 * Manages 3 states: default, result, no-result
 */

const HeroManager = (() => {

    /**
     * Show default welcome hero content
     */
    function showDefault() {
        const hero = document.getElementById('heroContent');
        if (!hero) return;

        AbstractSearch.clearCurrentAbstract();

        hero.className = 'hero-content hero-default';
        hero.innerHTML = `
            <h1 class="hero-title">Welcome to PMT Tools</h1>
            <p class="hero-tagline">Your one-stop workspace for project tools, quick access, notes, and reminders</p>
            <p class="hero-desc">Quickly access the tools your team needs, save personal links, manage reminders, and boost your productivity — all from one centralized hub.</p>
        `;
    }

    /**
     * Show abstract details in the hero section
     */
    function showResult(abstract) {
        const hero = document.getElementById('heroContent');
        if (!hero || !abstract) return;

        AbstractSearch.setCurrentAbstract(abstract);
        AbstractSearch.addRecentSearch(abstract.abstractId);

        // Get visible fields sorted by order
        const fields = Config.displayFieldsConfig
            .filter(f => f.visible)
            .sort((a, b) => a.order - b.order);

        // Build field rows
        let fieldsHtml = '';
        fields.forEach(field => {
            const value = abstract[field.key];
            const formatted = formatFieldValue(value, field.format);
            if (formatted !== null && formatted !== undefined && formatted !== '') {
                fieldsHtml += `
                    <div class="abstract-field">
                        <span class="abstract-field-label">${field.label}</span>
                        <span class="abstract-field-value">${formatted}</span>
                    </div>
                `;
            }
        });

        // Get latest change
        const latestChange = AbstractSearch.getLatestChange(abstract.abstractId);
        let changeHtml = '';
        if (latestChange) {
            const changeDate = new Date(latestChange.changeDate);
            const dateStr = changeDate.toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric'
            });
            const timeStr = changeDate.toLocaleTimeString('en-US', {
                hour: '2-digit', minute: '2-digit'
            });
            changeHtml = `
                <div class="abstract-last-updated">
                    Last updated: ${escapeHtml(latestChange.description)} by ${escapeHtml(latestChange.changedBy)} on ${dateStr} ${timeStr}
                </div>
            `;
        }

        hero.className = 'hero-content hero-result';
        hero.innerHTML = `
            <div class="abstract-header">
                <div class="abstract-header-left">
                    <h1 class="hero-title abstract-title-text">${escapeHtml(abstract.abstractId)} — ${escapeHtml(abstract.abstractTitle)}</h1>
                    <p class="hero-tagline abstract-desc-text">${escapeHtml(abstract.abstractDesc)}</p>
                </div>
                <button class="abstract-close-btn" onclick="HeroManager.showDefault(); document.getElementById('globalSearch').value = ''; AbstractSearch.clearCurrentAbstract();" title="Back to dashboard">
                    ✕ Close
                </button>
            </div>
            <div class="abstract-details-grid">
                ${fieldsHtml}
            </div>
            ${changeHtml}
        `;
    }

    /**
     * Show no results state
     */
    function showNoResult(searchTerm) {
        const hero = document.getElementById('heroContent');
        if (!hero) return;

        AbstractSearch.clearCurrentAbstract();

        hero.className = 'hero-content hero-no-result';
        hero.innerHTML = `
            <div class="no-result-container">
                <svg class="no-result-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="11" cy="11" r="8"/>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    <line x1="8" y1="8" x2="14" y2="14"/>
                    <line x1="14" y1="8" x2="8" y2="14"/>
                </svg>
                <h2 class="no-result-title">No abstract found for "${escapeHtml(searchTerm)}"</h2>
                <p class="no-result-desc">Check the Abstract ID and try again. Try searching for IDs like ABS-001, ABS-010, etc.</p>
                <button class="no-result-clear-btn" onclick="HeroManager.showDefault(); document.getElementById('globalSearch').value = '';">
                    ← Back to Dashboard
                </button>
            </div>
        `;
    }

    /**
     * Format a field value based on its format type
     */
    function formatFieldValue(value, format) {
        if (value === null || value === undefined || value === '') return '—';

        switch (format) {
            case 'date':
                if (!value) return '—';
                try {
                    const d = new Date(value);
                    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
                } catch { return value; }

            case 'badge':
                const colors = Config.statusColorConfig[value] || { bg: '#f5f5f5', color: '#666', border: '#ccc' };
                return `<span class="health-badge" style="background:${colors.bg}; color:${colors.color}; border:1px solid ${colors.border}">${escapeHtml(String(value))}</span>`;

            case 'boolean':
                return value === true || value === 'Yes'
                    ? '<span class="bool-yes">✅ Yes</span>'
                    : '<span class="bool-no">❌ No</span>';

            case 'link':
                return `<a href="${escapeHtml(String(value))}" target="_blank">${escapeHtml(String(value))}</a>`;

            default:
                return escapeHtml(String(value));
        }
    }

    return { showDefault, showResult, showNoResult };
})();
