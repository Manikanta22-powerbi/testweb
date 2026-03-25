/**
 * PMT Tools - My Links Module
 * User-managed custom links with localStorage persistence
 */

const MyLinks = (() => {
    const STORAGE_KEY = 'pmt_my_links';

    function getLinks() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    function saveLinks(links) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
    }

    function addLink(name, url) {
        const links = getLinks();
        links.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            name: name.trim(),
            url: url.trim(),
            createdAt: new Date().toISOString()
        });
        saveLinks(links);
        return links;
    }

    function editLink(id, name, url) {
        const links = getLinks();
        const idx = links.findIndex(l => l.id === id);
        if (idx > -1) {
            links[idx].name = name.trim();
            links[idx].url = url.trim();
            links[idx].updatedAt = new Date().toISOString();
            saveLinks(links);
        }
        return links;
    }

    function deleteLink(id) {
        let links = getLinks();
        links = links.filter(l => l.id !== id);
        saveLinks(links);
        return links;
    }

    function render(container) {
        const links = getLinks();
        container.innerHTML = '';

        if (links.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101"/>
                        <path d="M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
                    </svg>
                    <h3>No custom links yet</h3>
                    <p>Add your frequently used links for quick access</p>
                </div>`;
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'my-links-list';

        links.forEach(link => {
            const card = document.createElement('div');
            card.className = 'my-link-card';
            card.dataset.name = link.name.toLowerCase();
            card.dataset.linkId = link.id;
            card.dataset.linkUrl = link.url;

            card.innerHTML = `
                <div class="my-link-info" style="cursor:pointer">
                    <div class="my-link-name">${escapeHtml(link.name)}</div>
                    <div class="my-link-url">${escapeHtml(link.url)}</div>
                </div>
                <div class="my-link-actions">
                    <button data-action="edit" data-id="${link.id}" title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="delete-btn" data-action="delete" data-id="${link.id}" title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18"/><path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                        </svg>
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });

        container.appendChild(grid);

        // Event delegation for all link actions
        grid.addEventListener('click', function(e) {
            const actionBtn = e.target.closest('[data-action]');
            if (actionBtn) {
                e.stopPropagation();
                const action = actionBtn.dataset.action;
                const id = actionBtn.dataset.id;
                if (action === 'delete') {
                    deleteLink(id);
                    render(document.getElementById('myLinksContainer'));
                } else if (action === 'edit') {
                    openEdit(id);
                }
                return;
            }

            const linkInfo = e.target.closest('.my-link-info');
            if (linkInfo) {
                const card = linkInfo.closest('.my-link-card');
                if (card && card.dataset.linkUrl) {
                    window.open(card.dataset.linkUrl, '_blank');
                }
            }
        });
    }

    function openAdd() {
        const modal = document.getElementById('linkModal');
        const title = document.getElementById('linkModalTitle');
        const nameInput = document.getElementById('linkNameInput');
        const urlInput = document.getElementById('linkUrlInput');
        const idInput = document.getElementById('linkIdInput');

        title.textContent = 'Add New Link';
        nameInput.value = '';
        urlInput.value = '';
        idInput.value = '';
        modal.classList.add('active');
        nameInput.focus();
    }

    function openEdit(id) {
        const links = getLinks();
        const link = links.find(l => l.id === id);
        if (!link) return;

        const modal = document.getElementById('linkModal');
        const title = document.getElementById('linkModalTitle');
        const nameInput = document.getElementById('linkNameInput');
        const urlInput = document.getElementById('linkUrlInput');
        const idInput = document.getElementById('linkIdInput');

        title.textContent = 'Edit Link';
        nameInput.value = link.name;
        urlInput.value = link.url;
        idInput.value = link.id;
        modal.classList.add('active');
        nameInput.focus();
    }

    function handleSave() {
        const nameInput = document.getElementById('linkNameInput');
        const urlInput = document.getElementById('linkUrlInput');
        const idInput = document.getElementById('linkIdInput');

        const name = nameInput.value.trim();
        let url = urlInput.value.trim();

        if (!name || !url) return;

        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }

        if (idInput.value) {
            editLink(idInput.value, name, url);
        } else {
            addLink(name, url);
        }

        document.getElementById('linkModal').classList.remove('active');
        render(document.getElementById('myLinksContainer'));
    }

    function remove(id) {
        deleteLink(id);
        render(document.getElementById('myLinksContainer'));
    }

    function filter(query) {
        return getLinks().filter(link =>
            link.name.toLowerCase().includes(query.toLowerCase()) ||
            link.url.toLowerCase().includes(query.toLowerCase())
        );
    }

    return { render, openAdd, openEdit, handleSave, remove, filter, getLinks };
})();

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
