/**
 * PMT Tools - Reminders Module
 * Reminders with localStorage + Browser Notification API
 */

const Reminders = (() => {
    const STORAGE_KEY = 'pmt_reminders';
    let checkInterval = null;

    function getReminders() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    function saveReminders(reminders) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
    }

    function addReminder(title, description, date, time) {
        const reminders = getReminders();
        reminders.unshift({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            title: title.trim(),
            description: description.trim(),
            dateTime: `${date}T${time}`,
            notified: false,
            createdAt: new Date().toISOString()
        });
        saveReminders(reminders);
        return reminders;
    }

    function deleteReminder(id) {
        let reminders = getReminders();
        reminders = reminders.filter(r => r.id !== id);
        saveReminders(reminders);
        return reminders;
    }

    function getStatus(reminder) {
        const now = new Date();
        const dt = new Date(reminder.dateTime);
        if (reminder.notified) return 'done';
        if (dt <= now) return 'overdue';
        return 'upcoming';
    }

    function requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    function sendBrowserNotification(reminder) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notif = new Notification('PMT Tools - Reminder', {
                body: `${reminder.title}${reminder.description ? '\n' + reminder.description : ''}`,
                icon: 'assets/logo.png',
                tag: reminder.id
            });
            notif.onclick = () => {
                window.focus();
                notif.close();
            };
        }
    }

    function checkReminders() {
        const reminders = getReminders();
        const now = new Date();
        let changed = false;

        reminders.forEach(r => {
            if (!r.notified) {
                const dt = new Date(r.dateTime);
                if (dt <= now) {
                    r.notified = true;
                    changed = true;
                    sendBrowserNotification(r);
                    if (typeof Notifications !== 'undefined') {
                        Notifications.add({
                            title: r.title,
                            desc: r.description || 'Reminder time has arrived',
                            time: new Date().toISOString(),
                            type: 'reminder'
                        });
                    }
                }
            }
        });

        if (changed) {
            saveReminders(reminders);
            const container = document.getElementById('remindersListContainer');
            if (container) {
                container.removeEventListener('click', handleContainerClick);
                render(container);
            }
            if (typeof Notifications !== 'undefined') {
                Notifications.render();
            }
        }
    }

    function startChecking() {
        requestNotificationPermission();
        if (checkInterval) clearInterval(checkInterval);
        checkInterval = setInterval(checkReminders, 15000);
        checkReminders();
    }

    function handleContainerClick(e) {
        const actionBtn = e.target.closest('[data-action]');
        if (!actionBtn) return;

        e.stopPropagation();
        const action = actionBtn.dataset.action;
        const id = actionBtn.dataset.id;

        if (action === 'delete') {
            deleteReminder(id);
            const container = document.getElementById('remindersListContainer');
            container.removeEventListener('click', handleContainerClick);
            render(container);
        }
    }

    function render(container) {
        const reminders = getReminders();
        container.innerHTML = '';

        if (reminders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M12 8v4l3 3"/>
                        <circle cx="12" cy="12" r="10"/>
                    </svg>
                    <h3>No reminders yet</h3>
                    <p>Set reminders to stay on track</p>
                </div>`;
            return;
        }

        const sorted = [...reminders].sort((a, b) => {
            const sa = getStatus(a) === 'done' ? 2 : getStatus(a) === 'overdue' ? 0 : 1;
            const sb = getStatus(b) === 'done' ? 2 : getStatus(b) === 'overdue' ? 0 : 1;
            if (sa !== sb) return sa - sb;
            return new Date(a.dateTime) - new Date(b.dateTime);
        });

        sorted.forEach(reminder => {
            const status = getStatus(reminder);
            const card = document.createElement('div');
            card.className = `reminder-card ${status}`;
            const dt = new Date(reminder.dateTime);
            const dateStr = dt.toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
            });
            const timeStr = dt.toLocaleTimeString('en-US', {
                hour: '2-digit', minute: '2-digit'
            });
            const statusLabel = status === 'done' ? 'Notified' : status === 'overdue' ? 'Overdue' : 'Upcoming';

            card.innerHTML = `
                <div class="reminder-card-header">
                    <div>
                        <div class="reminder-title">${escapeHtml(reminder.title)}</div>
                        ${reminder.description ? `<div class="reminder-desc">${escapeHtml(reminder.description)}</div>` : ''}
                    </div>
                    <div class="note-actions">
                        <button data-action="delete" data-id="${reminder.id}" title="Delete">🗑️</button>
                    </div>
                </div>
                <div class="reminder-meta">
                    <span>📅 ${dateStr}</span>
                    <span>⏰ ${timeStr}</span>
                    <span class="reminder-status ${status}">${statusLabel}</span>
                </div>
            `;
            container.appendChild(card);
        });

        // Event delegation for reminder actions
        container.addEventListener('click', handleContainerClick);
    }

    function openAdd() {
        const modal = document.getElementById('reminderModal');
        document.getElementById('reminderModalTitle').textContent = 'New Reminder';
        document.getElementById('reminderTitleInput').value = '';
        document.getElementById('reminderDescInput').value = '';
        document.getElementById('reminderDateInput').value = '';
        document.getElementById('reminderTimeInput').value = '';
        modal.classList.add('active');
        document.getElementById('reminderTitleInput').focus();
    }

    function handleSave() {
        const title = document.getElementById('reminderTitleInput').value.trim();
        const desc = document.getElementById('reminderDescInput').value.trim();
        const date = document.getElementById('reminderDateInput').value;
        const time = document.getElementById('reminderTimeInput').value;

        if (!title || !date || !time) return;

        addReminder(title, desc, date, time);
        document.getElementById('reminderModal').classList.remove('active');
        const container = document.getElementById('remindersListContainer');
        container.removeEventListener('click', handleContainerClick);
        render(container);
    }

    function remove(id) {
        deleteReminder(id);
        const container = document.getElementById('remindersListContainer');
        container.removeEventListener('click', handleContainerClick);
        render(container);
    }

    return { render, openAdd, handleSave, remove, startChecking, getReminders };
})();

