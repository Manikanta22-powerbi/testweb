/**
 * PMT Tools - Notifications Module
 * In-app notification panel with badge count
 */

const Notifications = (() => {
    const STORAGE_KEY = 'pmt_notifications';

    function getNotifications() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    function saveNotifications(notifications) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    }

    function add(notification) {
        const notifs = getNotifications();
        notifs.unshift({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            title: notification.title,
            desc: notification.desc,
            time: notification.time || new Date().toISOString(),
            type: notification.type || 'info',
            read: false
        });
        saveNotifications(notifs);
        updateBadge();
    }

    function markAllRead() {
        const notifs = getNotifications();
        notifs.forEach(n => n.read = true);
        saveNotifications(notifs);
        updateBadge();
        render();
    }

    function clearAll() {
        saveNotifications([]);
        updateBadge();
        render();
    }

    function getUnreadCount() {
        return getNotifications().filter(n => !n.read).length;
    }

    function updateBadge() {
        const badge = document.getElementById('notifBadge');
        if (!badge) return;
        const count = getUnreadCount();
        if (count > 0) {
            badge.textContent = count > 9 ? '9+' : count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    function timeAgo(dateStr) {
        const now = new Date();
        const date = new Date(dateStr);
        const diffMs = now - date;
        const diffMin = Math.floor(diffMs / 60000);
        const diffHr = Math.floor(diffMs / 3600000);
        const diffDay = Math.floor(diffMs / 86400000);

        if (diffMin < 1) return 'Just now';
        if (diffMin < 60) return `${diffMin}m ago`;
        if (diffHr < 24) return `${diffHr}h ago`;
        return `${diffDay}d ago`;
    }

    function render() {
        const container = document.getElementById('notificationList');
        if (!container) return;

        const notifs = getNotifications();
        container.innerHTML = '';

        if (notifs.length === 0) {
            container.innerHTML = `
                <div class="notification-empty">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                        <path d="M13.73 21a2 2 0 01-3.46 0"/>
                    </svg>
                    <div>No notifications</div>
                </div>`;
            return;
        }

        notifs.slice(0, 20).forEach(notif => {
            const item = document.createElement('div');
            item.className = `notification-item ${notif.read ? '' : 'unread'}`;
            item.onclick = () => {
                notif.read = true;
                saveNotifications(getNotifications().map(n => n.id === notif.id ? { ...n, read: true } : n));
                updateBadge();
                render();
            };
            item.innerHTML = `
                <div class="notification-icon-wrapper">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 8v4l3 3"/>
                        <circle cx="12" cy="12" r="10"/>
                    </svg>
                </div>
                <div class="notification-content">
                    <div class="notification-title">${escapeHtml(notif.title)}</div>
                    <div class="notification-desc">${escapeHtml(notif.desc)}</div>
                    <div class="notification-time">${timeAgo(notif.time)}</div>
                </div>
            `;
            container.appendChild(item);
        });

        updateBadge();
    }

    function toggle() {
        const panel = document.getElementById('notificationPanel');
        const dropdown = document.getElementById('profileDropdown');
        if (dropdown) dropdown.classList.remove('active');
        if (panel) {
            panel.classList.toggle('active');
            if (panel.classList.contains('active')) {
                // Mark visible ones as read after a moment
                setTimeout(() => {
                    markAllRead();
                }, 2000);
            }
        }
    }

    return { add, render, toggle, updateBadge, clearAll, getUnreadCount };
})();
