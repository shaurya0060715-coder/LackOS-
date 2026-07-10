// ====== LACKOS MENU BAR ======
const Menubar = (() => {
    let clockInterval;

    function init() {
        updateClock();
        clockInterval = setInterval(updateClock, 1000);

        // Apple menu
        document.getElementById('apple-menu-btn').addEventListener('click', toggleAppleMenu);

        // Spotlight
        document.getElementById('spotlight-btn').addEventListener('click', toggleSpotlight);

        // Control Center
        document.getElementById('control-center-btn').addEventListener('click', toggleControlCenter);

        // Keyboard shortcut: Cmd+Space for Spotlight
        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.code === 'Space') {
                e.preventDefault();
                toggleSpotlight();
            }
            if (e.key === 'Escape') {
                closeAllOverlays();
            }
        });

        // Close menus on click outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#apple-menu-btn') && !e.target.closest('#apple-menu-dropdown')) {
                document.getElementById('apple-menu-dropdown').style.display = 'none';
            }
            if (!e.target.closest('#control-center-btn') && !e.target.closest('#control-center')) {
                document.getElementById('control-center').style.display = 'none';
            }
        });

        // Apple menu actions
        document.getElementById('shutdown-btn')?.addEventListener('click', () => {
            document.getElementById('desktop').style.transition = 'opacity 1s';
            document.getElementById('desktop').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('desktop').style.display = 'none';
                document.body.style.background = '#000';
            }, 1000);
        });

        document.getElementById('lock-screen-btn')?.addEventListener('click', () => {
            document.getElementById('desktop').style.display = 'none';
            const ls = document.getElementById('login-screen');
            ls.style.display = '';
            document.getElementById('login-password').value = '';
            document.getElementById('login-password').focus();
            updateLoginTime();
        });

        // Setup menu items hover menus
        setupMenuHover();

        // Setup Spotlight
        setupSpotlight();

        // Setup Control Center
        setupControlCenter();
    }

    function updateClock() {
        const now = new Date();
        const el = document.getElementById('menubar-clock');
        if (el) {
            el.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
                '  ' + now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        }
    }

    function toggleAppleMenu() {
        const menu = document.getElementById('apple-menu-dropdown');
        if (menu.style.display === 'none') {
            menu.style.display = '';
            menu.style.left = '6px';
            menu.style.top = '28px';
        } else {
            menu.style.display = 'none';
        }
    }

    function toggleSpotlight() {
        const overlay = document.getElementById('spotlight-overlay');
        if (overlay.style.display === 'none') {
            overlay.style.display = '';
            document.getElementById('spotlight-input').value = '';
            document.getElementById('spotlight-input').focus();
            document.getElementById('spotlight-results').innerHTML = '';
        } else {
            overlay.style.display = 'none';
        }
    }

    function toggleControlCenter() {
        const cc = document.getElementById('control-center');
        cc.style.display = cc.style.display === 'none' ? '' : 'none';
    }

    function closeAllOverlays() {
        document.getElementById('spotlight-overlay').style.display = 'none';
        document.getElementById('apple-menu-dropdown').style.display = 'none';
        document.getElementById('control-center').style.display = 'none';
        const lp = document.getElementById('launchpad-overlay');
        if (lp.style.display !== 'none') {
            lp.classList.add('closing');
            setTimeout(() => { lp.style.display = 'none'; lp.classList.remove('closing'); }, 250);
        }
    }

    function setupMenuHover() {
        const menuItems = document.querySelectorAll('.menubar-left .menu-item[data-menu]');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const menuName = item.dataset.menu;
                showFileMenu(menuName, item);
            });
        });
    }

    function showFileMenu(name, anchor) {
        // Remove any existing dropdown
        document.querySelectorAll('.dynamic-dropdown').forEach(el => el.remove());

        const menus = {
            file: ['New Window|⌘N','New Folder|⇧⌘N','---','Open|⌘O','Close Window|⌘W','---','Get Info|⌘I','---','Print|⌘P'],
            edit: ['Undo|⌘Z','Redo|⇧⌘Z','---','Cut|⌘X','Copy|⌘C','Paste|⌘V','---','Select All|⌘A','---','Find|⌘F'],
            view: ['as Icons|⌘1','as List|⌘2','as Columns|⌘3','as Gallery|⌘4','---','Show Path Bar','Show Status Bar','---','Hide Toolbar'],
            go: ['Back|⌘[','Forward|⌘]','---','Recents','Documents','Desktop','Downloads|⌥⌘L','---','Home|⇧⌘H','Computer|⇧⌘C'],
            window: ['Minimize|⌘M','Zoom','---','Bring All to Front','---'],
            help: ['LackOS Help','---','Search']
        };

        const items = menus[name] || [];
        const dropdown = document.createElement('div');
        dropdown.className = 'dropdown-menu dynamic-dropdown';
        dropdown.style.display = '';

        items.forEach(i => {
            if (i === '---') {
                dropdown.innerHTML += '<div class="dropdown-divider"></div>';
            } else {
                const parts = i.split('|');
                const shortcut = parts[1] ? `<span class="shortcut">${parts[1]}</span>` : '';
                dropdown.innerHTML += `<div class="dropdown-item">${parts[0]}${shortcut}</div>`;
            }
        });

        const rect = anchor.getBoundingClientRect();
        dropdown.style.left = rect.left + 'px';
        dropdown.style.top = '28px';

        document.getElementById('desktop').appendChild(dropdown);

        // Close on click outside
        const closeHandler = (e) => {
            if (!dropdown.contains(e.target) && e.target !== anchor) {
                dropdown.remove();
                document.removeEventListener('click', closeHandler);
            }
        };
        setTimeout(() => document.addEventListener('click', closeHandler), 10);
    }

    function setupSpotlight() {
        const input = document.getElementById('spotlight-input');
        const results = document.getElementById('spotlight-results');
        const overlay = document.getElementById('spotlight-overlay');

        const apps = [
            { name: 'Finder', id: 'finder', cat: 'Applications' },
            { name: 'Safari', id: 'safari', cat: 'Applications' },
            { name: 'Messages', id: 'messages', cat: 'Applications' },
            { name: 'Mail', id: 'mail', cat: 'Applications' },
            { name: 'Maps', id: 'maps', cat: 'Applications' },
            { name: 'Photos', id: 'photos', cat: 'Applications' },
            { name: 'Calendar', id: 'calendar', cat: 'Applications' },
            { name: 'Notes', id: 'notes', cat: 'Applications' },
            { name: 'Reminders', id: 'reminders', cat: 'Applications' },
            { name: 'Music', id: 'music', cat: 'Applications' },
            { name: 'App Store', id: 'appstore', cat: 'Applications' },
            { name: 'System Settings', id: 'settings', cat: 'Applications' },
            { name: 'Terminal', id: 'terminal', cat: 'Applications' },
            { name: 'Calculator', id: 'calculator', cat: 'Applications' },
        ];

        let searchTimeout;

        input.addEventListener('input', () => {
            const q = input.value.toLowerCase().trim();
            if (!q) { results.innerHTML = ''; return; }

            const matched = apps.filter(a => a.name.toLowerCase().includes(q));
            let html = '';
            if (matched.length) {
                html += '<div class="spotlight-category">Applications</div>';
                matched.forEach((a, i) => {
                    html += `<div class="spotlight-result ${i===0?'selected':''}" data-app="${a.id}">
                        <div class="spotlight-result-icon">${LackIcons.getSVG(a.id, 28)}</div>
                        <div class="spotlight-result-name">${a.name}</div>
                        <div class="spotlight-result-detail">App</div>
                    </div>`;
                });
            }
            // Math evaluation
            let isMath = false;
            try {
                if (/^[0-9+\-*/().\s]+$/.test(q)) {
                    const mathResult = Function('"use strict"; return (' + q + ')')();
                    if (typeof mathResult === 'number' && !isNaN(mathResult)) {
                        html += '<div class="spotlight-category">Calculator</div>';
                        html += `<div class="spotlight-result"><div class="spotlight-result-icon" style="background:rgba(255,149,0,0.2);color:#FF9500;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;border-radius:6px;">=</div><div class="spotlight-result-name">${mathResult}</div></div>`;
                        isMath = true;
                    }
                }
            } catch(e) {}

            results.innerHTML = html || '<div style="padding:12px;color:var(--text-tertiary);font-size:13px;">Searching...</div>';

            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (!isMath && q) {
                    fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&utf8=&format=json&origin=*`)
                        .then(res => res.json())
                        .then(data => {
                            if (data.query && data.query.search && data.query.search.length > 0) {
                                let webHtml = '<div class="spotlight-category">Web Search (Wikipedia)</div>';
                                data.query.search.slice(0, 4).forEach((item, i) => {
                                    webHtml += `<div class="spotlight-result ${!matched.length && i===0 ? 'selected' : ''}" data-url="https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}">
                                        <div class="spotlight-result-icon" style="background:rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;border-radius:6px;"><svg viewBox="0 0 16 16" width="16" fill="white"><path d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 14A6 6 0 118 2a6 6 0 010 12z"/><path d="M8 2a6.3 6.3 0 00-3 6 6.3 6.3 0 003 6 6.3 6.3 0 003-6 6.3 6.3 0 00-3-6z"/></svg></div>
                                        <div style="display:flex;flex-direction:column;gap:2px;">
                                            <div class="spotlight-result-name">${item.title}</div>
                                            <div style="font-size:11px;color:var(--text-tertiary);line-height:1.2;max-height:26px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">${item.snippet.replace(/<[^>]+>/g, '')}</div>
                                        </div>
                                    </div>`;
                                });
                                results.innerHTML = html + webHtml;
                                attachHandlers();
                            } else {
                                results.innerHTML = html || '<div style="padding:12px;color:var(--text-tertiary);font-size:13px;">No results</div>';
                                attachHandlers();
                            }
                        }).catch(() => {
                            results.innerHTML = html || '<div style="padding:12px;color:var(--text-tertiary);font-size:13px;">No results</div>';
                            attachHandlers();
                        });
                } else {
                    attachHandlers();
                }
            }, 300);

            function attachHandlers() {
                results.querySelectorAll('.spotlight-result').forEach(el => {
                    el.addEventListener('click', () => {
                        if (el.dataset.app) {
                            LackApps.open(el.dataset.app);
                        } else if (el.dataset.url) {
                            LackApps.open('safari', el.dataset.url);
                        }
                        overlay.style.display = 'none';
                    });
                });
            }
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const first = results.querySelector('.spotlight-result');
                if (first) {
                    if (first.dataset.app) {
                        LackApps.open(first.dataset.app);
                    } else if (first.dataset.url) {
                        LackApps.open('safari', first.dataset.url);
                    }
                    overlay.style.display = 'none';
                }
            }
        });

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.style.display = 'none';
        });
    }

    function setupControlCenter() {
        const cc = document.getElementById('control-center');
        cc.innerHTML = `
            <div class="cc-tile active">
                <div class="cc-tile-header">
                    <div class="cc-tile-icon blue"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 14l-1-1c1-1 1.5-1.5 2-1.5s1 .5 2 1.5L8 14zm-2-2L5 11c1-1 2-1.8 3-1.8s2 .8 3 1.8L9 12c-.5-.5-1.2-.8-2-.8S6 11.5 6 12zm-2-2L3 9c1.5-1.5 3-2.5 5-2.5s3.5 1 5 2.5l-1 1c-1.2-1.2-2.5-2-4-2s-2.8.8-4 2z" fill="white"/></svg></div>
                    <div>
                        <div class="cc-tile-title">Wi-Fi</div>
                        <div class="cc-tile-subtitle">Home Network</div>
                    </div>
                </div>
            </div>
            <div class="cc-tile active">
                <div class="cc-tile-header">
                    <div class="cc-tile-icon blue"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 3C6.3 3 5 4.5 5 5.5C5 6.8 6.5 8 8 9.5C9.5 8 11 6.8 11 5.5C11 4.5 9.7 3 8 3z" fill="white"/><rect x="7" y="9" width="2" height="4" fill="white" rx="1"/></svg></div>
                    <div>
                        <div class="cc-tile-title">Bluetooth</div>
                        <div class="cc-tile-subtitle">On</div>
                    </div>
                </div>
            </div>
            <div class="cc-tile">
                <div class="cc-tile-header">
                    <div class="cc-tile-icon purple"><svg viewBox="0 0 16 16" width="14" height="14"><circle cx="8" cy="8" r="3" fill="white"/><path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M3.8 12.2l1.4-1.4M10.8 5.2l1.4-1.4" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg></div>
                    <div>
                        <div class="cc-tile-title">Focus</div>
                        <div class="cc-tile-subtitle">Off</div>
                    </div>
                </div>
            </div>
            <div class="cc-tile">
                <div class="cc-tile-header">
                    <div class="cc-tile-icon orange"><svg viewBox="0 0 16 16" width="14" height="14"><rect x="3" y="5" width="7" height="6" rx="1" fill="white"/><polygon points="10,6 13,4 13,12 10,10" fill="white"/></svg></div>
                    <div>
                        <div class="cc-tile-title">AirDrop</div>
                        <div class="cc-tile-subtitle">Everyone</div>
                    </div>
                </div>
            </div>
            <div class="cc-tile cc-tile-wide">
                <div class="cc-tile-title" style="margin-bottom:4px;">Display</div>
                <div class="cc-slider-wrap">
                    <svg viewBox="0 0 16 16" width="14" height="14" class="cc-slider-icon"><circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>
                    <input type="range" class="cc-slider" min="0" max="100" value="80">
                    <svg viewBox="0 0 16 16" width="16" height="16" class="cc-slider-icon"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="3" fill="currentColor"/></svg>
                </div>
            </div>
            <div class="cc-tile cc-tile-wide">
                <div class="cc-tile-title" style="margin-bottom:4px;">Sound</div>
                <div class="cc-slider-wrap">
                    <svg viewBox="0 0 16 16" width="14" height="14" class="cc-slider-icon"><polygon points="2,6 5,6 9,3 9,13 5,10 2,10" fill="currentColor"/></svg>
                    <input type="range" class="cc-slider" min="0" max="100" value="65">
                    <svg viewBox="0 0 16 16" width="16" height="16" class="cc-slider-icon"><polygon points="1,6 4,6 8,3 8,13 4,10 1,10" fill="currentColor"/><path d="M10 5c1.5 1 1.5 5 0 6M12 3c3 2 3 8 0 10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>
                </div>
            </div>
        `;

        // Toggle tiles
        cc.querySelectorAll('.cc-tile').forEach(tile => {
            if (!tile.classList.contains('cc-tile-wide')) {
                tile.addEventListener('click', (e) => {
                    if (e.target.tagName === 'INPUT') return;
                    tile.classList.toggle('active');
                    LackSounds.click();
                });
            }
        });
    }

    return { init, toggleSpotlight, closeAllOverlays };
})();
