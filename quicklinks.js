/**
 * PMT Tools - Quick Links Module
 * Admin-managed predefined tool links
 * Enhanced with context-aware deep linking
 */

const QuickLinks = (() => {
    const LINKS = [
        { name: 'Jira', url: 'https://www.atlassian.com/software/jira', desc: 'Track tasks, bugs, and sprint progress', color: '#0052CC', icon: '📋' },
        { name: 'Confluence', url: 'https://www.atlassian.com/software/confluence', desc: 'Manage documentation and team knowledge', color: '#1868DB', icon: '📝' },
        { name: 'Myra', url: '#', desc: 'Internal project request management', color: '#6C5CE7', icon: '📊' },
        { name: 'Slack', url: 'https://slack.com', desc: 'Team messaging and collaboration', color: '#4A154B', icon: '💬' },
        { name: 'MS Teams', url: 'https://teams.microsoft.com', desc: 'Video calls, chat, and collaboration', color: '#5B5FC7', icon: '📹' },
        { name: 'SharePoint', url: 'https://sharepoint.com', desc: 'Document management and team sites', color: '#038387', icon: '📂' },
        { name: 'Power BI', url: 'https://app.powerbi.com', desc: 'Data visualization and business analytics', color: '#F2C811', icon: '📈' },
        { name: 'Miro', url: 'https://miro.com', desc: 'Collaborative whiteboard for brainstorming', color: '#FFD02F', icon: '🎨' },
        { name: 'GitHub', url: 'https://github.com', desc: 'Code repository and version control', color: '#24292E', icon: '🔧' },
        { name: 'ServiceNow', url: 'https://www.servicenow.com', desc: 'IT service management and support tickets', color: '#81B5A1', icon: '🎫' },
        { name: 'Outlook', url: 'https://outlook.office.com', desc: 'Email, calendar, and scheduling', color: '#0078D4', icon: '📧' },
        { name: 'Excel Tracker', url: '#', desc: 'Project tracking spreadsheets', color: '#217346', icon: '📊' },
        { name: 'Azure DevOps', url: 'https://dev.azure.com', desc: 'CI/CD pipelines and project boards', color: '#0078D7', icon: '⚙️' },
        { name: 'Notion', url: 'https://notion.so', desc: 'Notes, wikis, and project management', color: '#000000', icon: '📓' },
        { name: 'Google Drive', url: 'https://drive.google.com', desc: 'Cloud storage and file sharing', color: '#1FA463', icon: '💾' },
        { name: 'Figma', url: 'https://figma.com', desc: 'UI/UX design and prototyping', color: '#F24E1E', icon: '✏️' },
        { name: 'Calendar', url: 'https://calendar.google.com', desc: 'Schedule meetings and events', color: '#4285F4', icon: '📅' },
        { name: 'SAP', url: '#', desc: 'Enterprise resource planning system', color: '#0FAAFF', icon: '🏢' },
        { name: 'Internal Portal', url: '#', desc: 'Company intranet and announcements', color: '#7C3AED', icon: '🏠' },
        { name: 'Zoho', url: 'https://zoho.com', desc: 'CRM, invoicing, and business tools', color: '#D32011', icon: '🧩' }
    ];

    function getContextUrl(link) {
        const currentAbstract = AbstractSearch.getCurrentAbstract();
        if (currentAbstract) {
            const deepLink = AbstractSearch.buildDeepLink(link.name, currentAbstract.abstractId);
            if (deepLink && deepLink !== '#') return deepLink;
        }
        return link.url;
    }

    function render(container) {
        container.innerHTML = '';
        LINKS.forEach((link, index) => {
            const card = document.createElement('a');
            card.href = getContextUrl(link);
            card.target = '_blank';
            card.rel = 'noopener noreferrer';
            card.className = 'quick-link-card';
            card.dataset.name = link.name.toLowerCase();
            card.dataset.toolName = link.name;
            card.style.animationDelay = `${index * 30}ms`;

            // Show deep-link badge if applicable
            const currentAbstract = AbstractSearch.getCurrentAbstract();
            const toolCfg = Config.toolLinkConfig[link.name];
            const hasDeepLink = currentAbstract && toolCfg && toolCfg.supportsDeepLink;

            card.innerHTML = `
                <div class="quick-link-icon" style="background: ${link.color};">${link.icon}</div>
                <div class="quick-link-name">${link.name}</div>
                ${hasDeepLink ? '<span class="deep-link-badge" title="Opens with current abstract context">🔗</span>' : ''}
                <div class="quick-link-tooltip">${link.desc}</div>
            `;

            // Re-calculate URL on click for dynamic context
            card.addEventListener('click', function(e) {
                e.preventDefault();
                const url = getContextUrl(link);
                window.open(url, '_blank');
            });

            container.appendChild(card);
        });
    }

    function filter(query) {
        return LINKS.filter(link =>
            link.name.toLowerCase().includes(query.toLowerCase()) ||
            link.desc.toLowerCase().includes(query.toLowerCase())
        );
    }

    function getAll() {
        return LINKS;
    }

    return { render, filter, getAll };
})();

