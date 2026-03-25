/**
 * PMT Tools - Configuration Module
 * Centralized config objects for abstract search feature
 * Future-ready: easily customizable by business team
 */

const Config = (() => {

    /**
     * displayFieldsConfig — Controls which fields appear in the hero abstract details
     * Each entry: { key, label, visible, order, format }
     * format: 'text' | 'date' | 'badge' | 'boolean' | 'link'
     */
    const displayFieldsConfig = [
        { key: 'abstractId',       label: 'Abstract ID',           visible: true,  order: 1,  format: 'text' },
        { key: 'abstractTitle',    label: 'Abstract Title',        visible: true,  order: 2,  format: 'text' },
        { key: 'abstractDesc',     label: 'Description',           visible: false, order: 3,  format: 'text' },
        { key: 'draftId',          label: 'Draft ID',              visible: true,  order: 4,  format: 'text' },
        { key: 'projectId',        label: 'Project ID',            visible: true,  order: 5,  format: 'text' },
        { key: 'currentStatus',    label: 'Project Current Status',visible: true,  order: 6,  format: 'text' },
        { key: 'healthStatus',     label: 'Health Status',         visible: true,  order: 7,  format: 'badge' },
        { key: 'startDate',        label: 'Project Start Date',    visible: true,  order: 8,  format: 'date' },
        { key: 'endDate',          label: 'Project End Date',      visible: true,  order: 9,  format: 'date' },
        { key: 'stopDate',         label: 'Project Stop Date',     visible: true,  order: 10, format: 'date' },
        { key: 'projectManager',   label: 'Project Manager',       visible: true,  order: 11, format: 'text' },
        { key: 'stackOwner',       label: 'Stack Owner',           visible: true,  order: 12, format: 'text' },
        { key: 'manager',          label: 'Manager',               visible: true,  order: 13, format: 'text' },
        { key: 'reserveFunding',   label: 'Reserve Funding',       visible: true,  order: 14, format: 'text' },
        { key: 's1TicketAvailable', label: 'S1 Ticket Available',  visible: true,  order: 15, format: 'boolean' },
        { key: 's1TicketId',       label: 'S1 Ticket ID',          visible: true,  order: 16, format: 'text' }
    ];

    /**
     * toolLinkConfig — Deep link configuration per tool
     * supportsDeepLink: whether to append abstractId to URL
     * pathPattern: URL pattern ({id} will be replaced with abstractId)
     */
    const toolLinkConfig = {
        'Jira':          { baseUrl: 'https://abc.jira.com/browse/',         supportsDeepLink: true,  pathPattern: '{id}' },
        'Confluence':    { baseUrl: 'https://abc.atlassian.net/wiki/',      supportsDeepLink: false, pathPattern: '' },
        'Myra':          { baseUrl: '#',                                     supportsDeepLink: false, pathPattern: '' },
        'Slack':         { baseUrl: 'https://slack.com/',                    supportsDeepLink: false, pathPattern: '' },
        'MS Teams':      { baseUrl: 'https://teams.microsoft.com/',         supportsDeepLink: false, pathPattern: '' },
        'SharePoint':    { baseUrl: 'https://sharepoint.com/',              supportsDeepLink: false, pathPattern: '' },
        'Power BI':      { baseUrl: 'https://app.powerbi.com/',             supportsDeepLink: false, pathPattern: '' },
        'Miro':          { baseUrl: 'https://miro.com/',                     supportsDeepLink: false, pathPattern: '' },
        'GitHub':        { baseUrl: 'https://github.com/org/repo/issues/',  supportsDeepLink: true,  pathPattern: '{id}' },
        'ServiceNow':    { baseUrl: 'https://abc.service-now.com/nav_to.do?uri=incident.do?sys_id=', supportsDeepLink: true, pathPattern: '{id}' },
        'Outlook':       { baseUrl: 'https://outlook.office.com/',          supportsDeepLink: false, pathPattern: '' },
        'Excel Tracker': { baseUrl: '#',                                     supportsDeepLink: false, pathPattern: '' },
        'Azure DevOps':  { baseUrl: 'https://dev.azure.com/org/project/_workitems/edit/', supportsDeepLink: true, pathPattern: '{id}' },
        'Notion':        { baseUrl: 'https://notion.so/',                    supportsDeepLink: false, pathPattern: '' },
        'Google Drive':  { baseUrl: 'https://drive.google.com/',            supportsDeepLink: false, pathPattern: '' },
        'Figma':         { baseUrl: 'https://figma.com/',                    supportsDeepLink: false, pathPattern: '' },
        'Calendar':      { baseUrl: 'https://calendar.google.com/',         supportsDeepLink: false, pathPattern: '' },
        'SAP':           { baseUrl: '#',                                     supportsDeepLink: false, pathPattern: '' },
        'Internal Portal': { baseUrl: '#',                                   supportsDeepLink: false, pathPattern: '' },
        'Zoho':          { baseUrl: 'https://zoho.com/',                     supportsDeepLink: false, pathPattern: '' }
    };

    /**
     * statusColorConfig — Badge colors for health status
     */
    const statusColorConfig = {
        'Red':    { bg: '#ffebee', color: '#c62828', border: '#ef5350' },
        'Amber':  { bg: '#fff3e0', color: '#e65100', border: '#ff9800' },
        'Green':  { bg: '#e8f5e9', color: '#2e7d32', border: '#4caf50' },
        'Blue':   { bg: '#e3f2fd', color: '#1565c0', border: '#42a5f5' }
    };

    /**
     * searchSourceConfig — Defines searchable datasets and their keys
     */
    const searchSourceConfig = {
        primaryDataset: 'ABSTRACT_DATA',
        primaryKey: 'abstractId',
        searchableFields: ['abstractId', 'abstractTitle', 'projectId', 'draftId'],
        changeLogDataset: 'STATUS_HISTORY',
        changeLogKey: 'abstractId'
    };

    return {
        displayFieldsConfig,
        toolLinkConfig,
        statusColorConfig,
        searchSourceConfig
    };
})();
