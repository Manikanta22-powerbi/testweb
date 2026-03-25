/**
 * PMT Tools - Mock Data Layer
 * Excel-style datasets for MVP prototype
 * Future-ready: replace with API/DB calls later
 */

const MockData = (() => {

    const PMS = ['Ramesh Kumar', 'Priya Sharma', 'Anil Verma', 'Sunita Reddy', 'Vikram Patel', 'Neha Gupta', 'Arjun Singh', 'Meera Nair'];
    const STACK_OWNERS = ['Deepak Joshi', 'Kavitha Rao', 'Suresh Menon', 'Anjali Desai', 'Rohit Mehta'];
    const MANAGERS = ['Sanjay Kapoor', 'Lakshmi Iyer', 'Rajesh Bhat', 'Pooja Saxena'];
    const STATUSES = ['Planning', 'In Progress', 'On Hold', 'Under Review', 'Completed', 'Cancelled'];
    const HEALTH = ['Red', 'Amber', 'Green', 'Blue'];
    const TITLES = [
        'Cloud Migration Phase 2', 'API Gateway Modernization', 'Data Lake Implementation',
        'Mobile App Redesign', 'Security Compliance Upgrade', 'CI/CD Pipeline Optimization',
        'Microservices Decomposition', 'Customer Portal Revamp', 'ML Model Deployment',
        'Infrastructure Cost Optimization', 'Legacy System Decommission', 'SSO Integration',
        'Payment Gateway v3', 'Real-time Analytics Dashboard', 'DevOps Automation Suite',
        'Multi-region DR Setup', 'Containerization Initiative', 'API Rate Limiting Service',
        'User Auth Modernization', 'Data Warehouse Migration', 'Performance Testing Framework',
        'Notification Service Overhaul', 'Search Infrastructure Upgrade', 'Compliance Reporting Tool',
        'Vendor Integration Platform', 'Internal Tools Consolidation', 'Log Aggregation System',
        'Feature Flag Service', 'A/B Testing Platform', 'CDN Optimization Project',
        'Database Sharding Initiative', 'GraphQL API Layer', 'Event-Driven Architecture',
        'Zero Trust Network Setup', 'Automated QA Pipeline', 'Dark Mode Implementation',
        'Accessibility Compliance', 'Billing System Upgrade', 'Chatbot Integration',
        'Document Management System'
    ];

    function randomDate(start, end) {
        const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
        return d.toISOString().split('T')[0];
    }

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    // Generate ABSTRACT_DATA — 40 records
    const ABSTRACT_DATA = [];
    for (let i = 1; i <= 40; i++) {
        const id = `ABS-${String(i).padStart(3, '0')}`;
        const draftId = `DRF-${String(100 + i).padStart(3, '0')}`;
        const projectId = `PRJ-${String(200 + Math.ceil(i / 2)).padStart(3, '0')}`;
        const hasS1 = Math.random() > 0.4;
        const health = pick(HEALTH);
        const status = pick(STATUSES);
        const startDate = randomDate(new Date(2024, 0, 1), new Date(2025, 6, 1));
        const endDate = randomDate(new Date(2025, 6, 1), new Date(2027, 0, 1));
        const stopDate = status === 'Cancelled' || status === 'On Hold'
            ? randomDate(new Date(2025, 0, 1), new Date(2026, 3, 1)) : '';
        const funding = ['$50K', '$100K', '$250K', '$500K', '$1M', '$2M', '$5M', 'N/A'];

        ABSTRACT_DATA.push({
            abstractId: id,
            draftId: draftId,
            projectId: projectId,
            abstractTitle: TITLES[i - 1] || `Project Initiative ${i}`,
            abstractDesc: `This initiative covers the planning, execution, and delivery of ${(TITLES[i - 1] || 'Project ' + i).toLowerCase()}. The project aims to improve operational efficiency, reduce technical debt, and deliver measurable business value across the organization.`,
            currentStatus: status,
            healthStatus: health,
            startDate: startDate,
            endDate: endDate,
            stopDate: stopDate,
            projectManager: pick(PMS),
            stackOwner: pick(STACK_OWNERS),
            manager: pick(MANAGERS),
            reserveFunding: pick(funding),
            s1TicketAvailable: hasS1,
            s1TicketId: hasS1 ? `S1-${String(3000 + i)}` : '',
            lastUpdated: randomDate(new Date(2026, 1, 1), new Date(2026, 2, 20)) + 'T' +
                String(8 + Math.floor(Math.random() * 10)).padStart(2, '0') + ':' +
                String(Math.floor(Math.random() * 60)).padStart(2, '0') + ':00',
            lastUpdatedBy: pick(PMS)
        });
    }

    // Generate DRAFT_DATA
    const DRAFT_DATA = [];
    const draftIds = [...new Set(ABSTRACT_DATA.map(a => a.draftId))];
    draftIds.forEach(did => {
        DRAFT_DATA.push({
            draftId: did,
            draftTitle: 'Draft for ' + did,
            draftStatus: pick(['Approved', 'Pending Review', 'Rejected', 'In Progress']),
            createdDate: randomDate(new Date(2023, 6, 1), new Date(2024, 6, 1)),
            createdBy: pick(PMS)
        });
    });

    // Generate PROJECT_MASTER
    const PROJECT_MASTER = [];
    const projIds = [...new Set(ABSTRACT_DATA.map(a => a.projectId))];
    projIds.forEach(pid => {
        PROJECT_MASTER.push({
            projectId: pid,
            projectName: 'Project ' + pid.replace('PRJ-', ''),
            department: pick(['Engineering', 'Infrastructure', 'Platform', 'Security', 'Data', 'Product']),
            budget: pick(['$100K', '$500K', '$1M', '$5M', '$10M']),
            sponsor: pick(MANAGERS)
        });
    });

    // Generate STATUS_HISTORY — 2-4 entries per abstract
    const STATUS_HISTORY = [];
    const CHANGE_TYPES = [
        { field: 'healthStatus', from: 'Amber', to: 'Green', desc: 'Health changed from Amber to Green' },
        { field: 'healthStatus', from: 'Red', to: 'Amber', desc: 'Health changed from Red to Amber' },
        { field: 'healthStatus', from: 'Green', to: 'Amber', desc: 'Health changed from Green to Amber' },
        { field: 'healthStatus', from: 'Amber', to: 'Red', desc: 'Health changed from Amber to Red' },
        { field: 'currentStatus', from: 'Planning', to: 'In Progress', desc: 'Status moved to In Progress' },
        { field: 'currentStatus', from: 'In Progress', to: 'Under Review', desc: 'Status moved to Under Review' },
        { field: 'currentStatus', from: 'Under Review', to: 'Completed', desc: 'Status moved to Completed' },
        { field: 'projectManager', from: '', to: '', desc: 'Project Manager reassigned' },
        { field: 's1TicketAvailable', from: 'No', to: 'Yes', desc: 'S1 Ticket created' },
        { field: 'endDate', from: '', to: '', desc: 'End date revised' }
    ];

    ABSTRACT_DATA.forEach(abs => {
        const numEntries = 2 + Math.floor(Math.random() * 3);
        for (let j = 0; j < numEntries; j++) {
            const change = pick(CHANGE_TYPES);
            const changeDate = randomDate(new Date(2025, 6, 1), new Date(2026, 2, 20));
            const changeTime = String(8 + Math.floor(Math.random() * 10)).padStart(2, '0') + ':' +
                String(Math.floor(Math.random() * 60)).padStart(2, '0');
            STATUS_HISTORY.push({
                abstractId: abs.abstractId,
                changeDate: changeDate + 'T' + changeTime + ':00',
                changedBy: pick(PMS),
                fieldChanged: change.field,
                oldValue: change.from,
                newValue: change.to,
                description: change.desc
            });
        }
    });

    // Sort status history by date descending
    STATUS_HISTORY.sort((a, b) => new Date(b.changeDate) - new Date(a.changeDate));

    // Generate TOOL_LINKS — same as quicklinks but with deep link info
    const TOOL_LINKS = Object.entries(Config.toolLinkConfig).map(([name, cfg]) => ({
        toolName: name,
        baseUrl: cfg.baseUrl,
        supportsDeepLink: cfg.supportsDeepLink,
        pathPattern: cfg.pathPattern
    }));

    return {
        ABSTRACT_DATA,
        DRAFT_DATA,
        PROJECT_MASTER,
        STATUS_HISTORY,
        TOOL_LINKS
    };
})();
