/**
 * PMT Tools - Abstract Search Module
 * Normalized lookup layer for abstract data
 * Future-ready: replace MockData source with API calls
 */

const AbstractSearch = (() => {
    const RECENT_KEY = 'pmt_recent_searches';
    let _currentAbstract = null;

    /**
     * Get a single abstract by exact ID match (case-insensitive)
     */
    function getAbstractById(id) {
        if (!id) return null;
        const normalized = id.trim().toUpperCase();
        return MockData.ABSTRACT_DATA.find(a =>
            a.abstractId.toUpperCase() === normalized
        ) || null;
    }

    /**
     * Search abstracts by partial query across searchable fields
     * Returns up to maxResults matches
     */
    function searchAbstracts(query, maxResults = 8) {
        if (!query || query.trim().length < 1) return [];
        const q = query.trim().toLowerCase();
        const fields = Config.searchSourceConfig.searchableFields;

        return MockData.ABSTRACT_DATA.filter(abs => {
            return fields.some(field => {
                const val = abs[field];
                return val && String(val).toLowerCase().includes(q);
            });
        }).slice(0, maxResults);
    }

    /**
     * Get the most recent status history entry for an abstract
     */
    function getLatestChange(abstractId) {
        if (!abstractId) return null;
        const id = abstractId.toUpperCase();
        const entries = MockData.STATUS_HISTORY.filter(h =>
            h.abstractId.toUpperCase() === id
        );
        if (entries.length === 0) return null;
        // Already sorted descending in MockData
        return entries[0];
    }

    /**
     * Build a context-aware deep link URL for a tool
     */
    function buildDeepLink(toolName, abstractId) {
        const cfg = Config.toolLinkConfig[toolName];
        if (!cfg) return '#';

        if (cfg.supportsDeepLink && abstractId && cfg.pathPattern) {
            return cfg.baseUrl + cfg.pathPattern.replace('{id}', abstractId);
        }
        return cfg.baseUrl;
    }

    /**
     * Get/set the currently active abstract
     */
    function getCurrentAbstract() {
        return _currentAbstract;
    }

    function setCurrentAbstract(abstract) {
        _currentAbstract = abstract;
    }

    function clearCurrentAbstract() {
        _currentAbstract = null;
    }

    /**
     * Recent searches management (localStorage)
     */
    function getRecentSearches() {
        try {
            const data = localStorage.getItem(RECENT_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    function addRecentSearch(abstractId) {
        let recent = getRecentSearches();
        recent = recent.filter(r => r !== abstractId);
        recent.unshift(abstractId);
        if (recent.length > 5) recent = recent.slice(0, 5);
        localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    }

    function clearRecentSearches() {
        localStorage.removeItem(RECENT_KEY);
    }

    return {
        getAbstractById,
        searchAbstracts,
        getLatestChange,
        buildDeepLink,
        getCurrentAbstract,
        setCurrentAbstract,
        clearCurrentAbstract,
        getRecentSearches,
        addRecentSearch,
        clearRecentSearches
    };
})();
