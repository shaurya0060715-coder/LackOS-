// ====== LACKOS DESKTOP CORE ======

const WALLPAPERS = [
    { id: 'horizon', name: 'Horizon', css: "url('wallpaper.png')" },
    { id: 'twilight', name: 'Twilight', css: 'radial-gradient(circle at 25% 15%, #ff9a56 0%, transparent 45%), radial-gradient(circle at 78% 85%, #6f5cff 0%, transparent 50%), linear-gradient(160deg, #1e1035 0%, #4a5fae 55%, #d98a4f 100%)' }
];

function getActiveWallpaperIndex() {
    const idx = parseInt(localStorage.getItem('lackos-wallpaper'), 10);
    return (idx === 0 || idx === 1) ? idx : 0;
}

function applyWallpapers() {
    const activeIdx = getActiveWallpaperIndex();
    const lockIdx = activeIdx === 0 ? 1 : 0;

    document.getElementById('wallpaper').style.backgroundImage = WALLPAPERS[activeIdx].css;
    document.getElementById('login-screen').style.backgroundImage = WALLPAPERS[lockIdx].css;
}

function setWallpaper(index) {
    localStorage.setItem('lackos-wallpaper', index);
    applyWallpapers();
}

document.addEventListener('DOMContentLoaded', () => {
    // Prevent default context menu
    document.addEventListener('contextmenu', (e) => e.preventDefault());

    // Apply desktop + lock screen wallpapers
    applyWallpapers();

    // Initialize components
    initIcons();
    Dock.init();
    Menubar.init();

    // Start Boot Sequence
    setTimeout(() => {
        document.getElementById('boot-screen').style.opacity = '0';
        LackSounds.boot();
        setTimeout(() => {
            document.getElementById('boot-screen').style.display = 'none';
            showLoginScreen();
        }, 500);
    }, 2800); // boot load time

    // Setup Login Screen
    setupLoginScreen();

    // Setup Desktop Context Menu
    setupContextMenu();

    // Setup Desktop Icons
    setupDesktopIcons();

    // Setup Launchpad
    setupLaunchpad();
    
    // Apple menu bindings (About this mac)
    const aboutBtn = document.querySelector('.dropdown-item strong');
    if (aboutBtn) {
        aboutBtn.parentElement.addEventListener('click', () => {
            LackApps.showAbout();
            Menubar.closeAllOverlays();
        });
    }
});

function showLoginScreen() {
    const ls = document.getElementById('login-screen');
    ls.style.display = '';
    updateLoginTime();
    setInterval(updateLoginTime, 1000);
    document.getElementById('login-password').focus();
}

function updateLoginTime() {
    const now = new Date();
    const timeEl = document.getElementById('login-time');
    const dateEl = document.getElementById('login-date');
    if (timeEl) timeEl.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (dateEl) dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function setupLoginScreen() {
    const passInput = document.getElementById('login-password');
    const loginBtn = document.getElementById('login-btn');

    const doLogin = () => {
        if (passInput.value.trim() === '') {
            LackSounds.error();
            passInput.parentElement.style.animation = 'shake 0.4s';
            setTimeout(() => passInput.parentElement.style.animation = '', 400);
            return;
        }
        
        LackSounds.unlock();
        const ls = document.getElementById('login-screen');
        ls.style.transition = 'opacity 0.6s var(--ease-out-expo), transform 0.6s var(--ease-out-expo)';
        ls.style.opacity = '0';
        ls.style.transform = 'scale(1.05)';
        
        document.getElementById('desktop').style.display = '';
        
        setTimeout(() => {
            ls.style.display = 'none';
            ls.style.opacity = '1';
            ls.style.transform = 'scale(1)';
        }, 600);
    };

    loginBtn.addEventListener('click', doLogin);
    passInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') doLogin();
    });

    // Add shake animation CSS if not present
    if (!document.getElementById('shake-style')) {
        const style = document.createElement('style');
        style.id = 'shake-style';
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                20%, 60% { transform: translateX(-6px); }
                40%, 80% { transform: translateX(6px); }
            }
        `;
        document.head.appendChild(style);
    }
}

function setupContextMenu() {
    const ctx = document.getElementById('context-menu');
    let ctxPos = { x: 0, y: 0 };

    function positionMenu() {
        let x = ctxPos.x;
        let y = ctxPos.y;
        if (x + 200 > window.innerWidth) x = window.innerWidth - 200;
        if (y + ctx.offsetHeight > window.innerHeight) y = window.innerHeight - ctx.offsetHeight - 70; // dock margin
        ctx.style.left = x + 'px';
        ctx.style.top = y + 'px';
    }

    function renderMainMenu() {
        ctx.innerHTML = `
            <div class="ctx-item">New Folder</div>
            <div class="ctx-divider"></div>
            <div class="ctx-item">Get Info</div>
            <div class="ctx-item" data-action="change-wallpaper">Change Wallpaper...</div>
            <div class="ctx-divider"></div>
            <div class="ctx-item">Use Stacks</div>
            <div class="ctx-item">Sort By <span>▶</span></div>
            <div class="ctx-item">Clean Up</div>
            <div class="ctx-item">Clean Up By <span>▶</span></div>
            <div class="ctx-item">Show View Options</div>
        `;
        positionMenu();
    }

    function renderWallpaperMenu() {
        const activeIdx = getActiveWallpaperIndex();
        let html = `<div class="ctx-item" data-action="wallpaper-back">◀ Back</div><div class="ctx-divider"></div>`;
        WALLPAPERS.forEach((wp, i) => {
            html += `<div class="ctx-item" data-action="set-wallpaper" data-index="${i}">${wp.name}<span class="shortcut">${i === activeIdx ? '✓' : ''}</span></div>`;
        });
        ctx.innerHTML = html;
        positionMenu();
    }

    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();

        // Hide existing dropdowns
        Menubar.closeAllOverlays();
        document.querySelectorAll('.dynamic-dropdown').forEach(el => el.remove());

        // Basic desktop context menu
        if (e.target.id === 'desktop' || e.target.id === 'wallpaper') {
            ctxPos = { x: e.clientX, y: e.clientY };
            renderMainMenu();
            ctx.style.display = '';
        }
    });

    ctx.addEventListener('click', (e) => {
        const item = e.target.closest('[data-action]');
        if (!item) return;
        const action = item.dataset.action;

        if (action === 'change-wallpaper') {
            renderWallpaperMenu();
        } else if (action === 'wallpaper-back') {
            renderMainMenu();
        } else if (action === 'set-wallpaper') {
            setWallpaper(parseInt(item.dataset.index, 10));
            ctx.style.display = 'none';
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#context-menu')) {
            ctx.style.display = 'none';
        }
    });
}

function setupDesktopIcons() {
    const container = document.getElementById('desktop-icons');
    const icons = [
        { label: 'Macintosh HD', icon: '<svg viewBox="0 0 48 48"><rect x="4" y="10" width="40" height="28" rx="4" fill="#B0BEC5"/><rect x="4" y="10" width="40" height="14" rx="4" fill="#CFD8DC"/><line x1="12" y1="24" x2="16" y2="24" stroke="#78909C" stroke-width="2"/><line x1="12" y1="28" x2="20" y2="28" stroke="#78909C" stroke-width="2"/></svg>' },
        { label: 'Work', icon: '<svg viewBox="0 0 48 48"><path d="M4 12h14l4 6h22v24H4z" fill="#75C3FF"/></svg>' }
    ];

    let html = '';
    icons.forEach(i => {
        html += `
            <div class="desktop-icon-item">
                <div class="icon-img">${i.icon}</div>
                <div class="icon-label">${i.label}</div>
            </div>
        `;
    });
    container.innerHTML = html;

    const items = container.querySelectorAll('.desktop-icon-item');
    items.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            items.forEach(i => i.classList.remove('selected'));
            item.classList.add('selected');
        });
        item.addEventListener('dblclick', () => {
            LackApps.open('finder');
        });
    });

    document.getElementById('desktop').addEventListener('click', (e) => {
        if (!e.target.closest('.desktop-icon-item')) {
            items.forEach(i => i.classList.remove('selected'));
        }
    });
}

function setupLaunchpad() {
    const grid = document.getElementById('launchpad-grid');
    const dots = document.getElementById('launchpad-dots');
    
    const apps = [
        { id: 'safari', name: 'Safari' },
        { id: 'messages', name: 'Messages' },
        { id: 'mail', name: 'Mail' },
        { id: 'maps', name: 'Maps' },
        { id: 'photos', name: 'Photos' },
        { id: 'calendar', name: 'Calendar' },
        { id: 'notes', name: 'Notes' },
        { id: 'reminders', name: 'Reminders' },
        { id: 'music', name: 'Music' },
        { id: 'appstore', name: 'App Store' },
        { id: 'settings', name: 'System Settings' },
        { id: 'terminal', name: 'Terminal' },
        { id: 'calculator', name: 'Calculator' },
    ];

    // Pad with generic apps to fill a page (approx 21 items max per page, we'll just show what we have)
    
    let html = '';
    apps.forEach(app => {
        html += `
            <div class="launchpad-item" data-app="${app.id}">
                <div class="launchpad-icon">${LackIcons.getSVG(app.id, 68)}</div>
                <div class="launchpad-label">${app.name}</div>
            </div>
        `;
    });

    grid.innerHTML = html;
    
    // Dots for pages
    dots.innerHTML = `
        <div class="launchpad-dot active"></div>
        <div class="launchpad-dot"></div>
    `;

    // Click to open
    grid.querySelectorAll('.launchpad-item[data-app]').forEach(item => {
        item.addEventListener('click', () => {
            const lp = document.getElementById('launchpad-overlay');
            lp.classList.add('closing');
            LackSounds.click();
            setTimeout(() => {
                lp.style.display = 'none';
                lp.classList.remove('closing');
                LackApps.open(item.dataset.app);
            }, 250);
        });
    });

    // Close launchpad on click outside
    document.getElementById('launchpad-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('launchpad-overlay')) {
            Dock.toggleLaunchpad();
        }
    });
}
