/**
 * PMT Tools - Notes Module
 * User notes with localStorage persistence
 */

const Notes = (() => {
    const STORAGE_KEY = 'pmt_notes';

    function getNotes() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    function saveNotes(notes) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }

    function addNote(text) {
        const notes = getNotes();
        notes.unshift({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            text: text.trim(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        saveNotes(notes);
        return notes;
    }

    function editNote(id, text) {
        const notes = getNotes();
        const idx = notes.findIndex(n => n.id === id);
        if (idx > -1) {
            notes[idx].text = text.trim();
            notes[idx].updatedAt = new Date().toISOString();
            saveNotes(notes);
        }
        return notes;
    }

    function deleteNote(id) {
        let notes = getNotes();
        notes = notes.filter(n => n.id !== id);
        saveNotes(notes);
        return notes;
    }

    function render(container) {
        const notes = getNotes();
        container.innerHTML = '';

        if (notes.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    <h3>No notes yet</h3>
                    <p>Jot down your thoughts and reminders</p>
                </div>`;
            return;
        }

        notes.forEach(note => {
            const card = document.createElement('div');
            card.className = 'note-card';
            const date = new Date(note.updatedAt).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
            card.innerHTML = `
                <div class="note-card-header">
                    <span class="note-date">${date}</span>
                    <div class="note-actions">
                        <button data-action="edit" data-id="${note.id}" title="Edit">✏️</button>
                        <button data-action="delete" data-id="${note.id}" title="Delete">🗑️</button>
                    </div>
                </div>
                <div class="note-text">${escapeHtml(note.text)}</div>
            `;
            container.appendChild(card);
        });

        // Event delegation for note actions
        container.addEventListener('click', handleContainerClick);
    }

    function handleContainerClick(e) {
        const actionBtn = e.target.closest('[data-action]');
        if (!actionBtn) return;

        e.stopPropagation();
        const action = actionBtn.dataset.action;
        const id = actionBtn.dataset.id;

        if (action === 'delete') {
            deleteNote(id);
            const container = document.getElementById('notesListContainer');
            container.removeEventListener('click', handleContainerClick);
            render(container);
        } else if (action === 'edit') {
            openEdit(id);
        }
    }

    function openAdd() {
        const modal = document.getElementById('noteModal');
        document.getElementById('noteModalTitle').textContent = 'New Note';
        document.getElementById('noteTextInput').value = '';
        document.getElementById('noteIdInput').value = '';
        modal.classList.add('active');
        document.getElementById('noteTextInput').focus();
    }

    function openEdit(id) {
        const notes = getNotes();
        const note = notes.find(n => n.id === id);
        if (!note) return;

        const modal = document.getElementById('noteModal');
        document.getElementById('noteModalTitle').textContent = 'Edit Note';
        document.getElementById('noteTextInput').value = note.text;
        document.getElementById('noteIdInput').value = note.id;
        modal.classList.add('active');
        document.getElementById('noteTextInput').focus();
    }

    function handleSave() {
        const text = document.getElementById('noteTextInput').value.trim();
        const id = document.getElementById('noteIdInput').value;
        if (!text) return;

        if (id) {
            editNote(id, text);
        } else {
            addNote(text);
        }

        document.getElementById('noteModal').classList.remove('active');
        const container = document.getElementById('notesListContainer');
        container.removeEventListener('click', handleContainerClick);
        render(container);
    }

    function remove(id) {
        deleteNote(id);
        const container = document.getElementById('notesListContainer');
        container.removeEventListener('click', handleContainerClick);
        render(container);
    }

    return { render, openAdd, openEdit, handleSave, remove, getNotes };
})();

