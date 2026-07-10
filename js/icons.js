// ====== LACKOS ICON SYSTEM ======
// Uses actual logos from the internet (Icons8 high-quality color set)

const IconUrls = {
    finder: 'Finder.png',
    launchpad: 'launchpad.png',
    safari: 'safari.png',
    messages: 'messages.png',
    mail: 'mail.png',
    maps: 'maps.png',
    photos: 'photos.png',
    calendar: 'calendar.png',
    notes: 'notes.png',
    reminders: 'reminders.png',
    music: 'music.png',
    appstore: 'appstore.png',
    settings: 'settings.png',
    terminal: 'terminal.png',
    calculator: 'calculator.png',
    trash: 'trashEmpty.png'
};

// Finder.png is drawn edge-to-edge with almost no internal padding, unlike
// every other icon in the set (~0.82 fill ratio), so it reads oversized
// next to them at an identical box size unless scaled down to match.
const IconScale = {
    finder: 0.82
};

const LackIcons = {
    render(container, appId, size = 50) {
        if (!container) return;
        const url = IconUrls[appId];
        if (!url) { container.innerHTML = ''; return; }
        const scale = IconScale[appId] || 1;

        container.innerHTML = `
            <img src="${url}" alt="${appId}" style="width: 100%; height: 100%; object-fit: contain; pointer-events: none; transform: scale(${scale});">
        `;
    },

    getSVG(appId, size = 50) {
        const url = IconUrls[appId];
        if (!url) return '';
        const scale = IconScale[appId] || 1;
        return `<img src="${url}" alt="${appId}" style="width: ${size}px; height: ${size}px; object-fit: contain; transform: scale(${scale});">`;
    }
};

// Initialize dock icons after DOM load
function initIcons() {
    const dockItems = document.querySelectorAll('.dock-icon');
    dockItems.forEach(el => {
        const appId = el.id.replace('dock-', '');
        LackIcons.render(el, appId, 50);
    });
}
