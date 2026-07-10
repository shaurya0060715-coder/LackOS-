// ====== LACKOS WINDOW MANAGER ======
const WindowManager = (() => {
    let windows = [];
    let zCounter = 100;
    let activeWindow = null;

    function create(appId, title, width = 800, height = 550, content = '') {
        const existing = windows.find(w => w.appId === appId && !w.closed);
        if (existing) {
            focus(existing.id);
            if (existing.minimized) restore(existing.id);
            return existing;
        }

        const id = 'win-' + Date.now() + '-' + Math.random().toString(36).substr(2,5);
        const win = document.createElement('div');
        win.className = 'app-window opening';
        win.id = id;
        win.dataset.app = appId;

        // Center with slight offset
        const offsetX = (windows.length % 5) * 25;
        const offsetY = (windows.length % 5) * 25;
        const left = Math.max(20, (window.innerWidth - width) / 2 + offsetX);
        const top = Math.max(40, (window.innerHeight - height) / 2 + offsetY - 20);

        win.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px;`;

        win.innerHTML = `
            <div class="window-titlebar" data-win="${id}">
                <div class="traffic-lights">
                    <div class="traffic-light tl-close" data-action="close" data-win="${id}"></div>
                    <div class="traffic-light tl-minimize" data-action="minimize" data-win="${id}"></div>
                    <div class="traffic-light tl-maximize" data-action="maximize" data-win="${id}"></div>
                </div>
                <div class="window-title">${title}</div>
            </div>
            <div class="window-body">${content}</div>
            <div class="window-resize" data-win="${id}"></div>
        `;

        document.getElementById('windows-container').appendChild(win);

        const winObj = {
            id, appId, title, el: win,
            minimized: false, maximized: false, closed: false,
            prevBounds: null
        };
        windows.push(winObj);
        focus(id);

        // Remove opening animation class
        setTimeout(() => win.classList.remove('opening'), 350);

        // Setup drag
        setupDrag(win, id);
        // Setup resize
        setupResize(win, id);
        // Traffic light clicks
        setupTrafficLights(win, id);

        // Click to focus
        win.addEventListener('mousedown', () => focus(id));

        // Update dock dot
        updateDockDot(appId, true);
        // Update menubar
        updateMenubarAppName(title);

        LackSounds.pop();
        return winObj;
    }

    function focus(id) {
        windows.forEach(w => {
            if (w.el) w.el.classList.remove('focused');
        });
        const w = windows.find(w => w.id === id);
        if (w && w.el) {
            zCounter++;
            w.el.style.zIndex = zCounter;
            w.el.classList.add('focused');
            activeWindow = w;
            updateMenubarAppName(w.title);
        }
    }

    function close(id) {
        const w = windows.find(w => w.id === id);
        if (!w) return;
        w.el.classList.add('closing');
        w.closed = true;
        LackSounds.click();
        setTimeout(() => {
            w.el.remove();
            windows = windows.filter(x => x.id !== id);
            updateDockDot(w.appId, windows.some(x => x.appId === w.appId && !x.closed));
            if (activeWindow && activeWindow.id === id) {
                activeWindow = windows.filter(x => !x.closed).pop() || null;
                if (activeWindow) {
                    focus(activeWindow.id);
                } else {
                    updateMenubarAppName('Finder');
                }
            }
        }, 250);
    }

    function minimize(id) {
        const w = windows.find(w => w.id === id);
        if (!w) return;
        w.minimized = true;
        w.el.classList.add('minimizing');
        LackSounds.minimize();
        setTimeout(() => {
            w.el.style.display = 'none';
            w.el.classList.remove('minimizing');
            if (activeWindow && activeWindow.id === id) {
                activeWindow = windows.filter(x => !x.closed && !x.minimized).pop() || null;
                if (activeWindow) focus(activeWindow.id);
                else updateMenubarAppName('Finder');
            }
        }, 400);
    }

    function restore(id) {
        const w = windows.find(w => w.id === id);
        if (!w) return;
        w.minimized = false;
        w.el.style.display = '';
        w.el.classList.add('opening');
        focus(id);
        setTimeout(() => w.el.classList.remove('opening'), 350);
    }

    function maximize(id) {
        const w = windows.find(w => w.id === id);
        if (!w) return;
        if (w.maximized) {
            // Restore
            if (w.prevBounds) {
                w.el.style.left = w.prevBounds.left;
                w.el.style.top = w.prevBounds.top;
                w.el.style.width = w.prevBounds.width;
                w.el.style.height = w.prevBounds.height;
            }
            w.maximized = false;
        } else {
            // Save current bounds
            w.prevBounds = {
                left: w.el.style.left,
                top: w.el.style.top,
                width: w.el.style.width,
                height: w.el.style.height
            };
            w.el.style.left = '0px';
            w.el.style.top = '28px';
            w.el.style.width = '100vw';
            w.el.style.height = 'calc(100vh - 28px)';
            w.maximized = true;
        }
        LackSounds.maximize();
    }

    function setupTrafficLights(win, id) {
        win.querySelectorAll('.traffic-light').forEach(tl => {
            tl.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = tl.dataset.action;
                if (action === 'close') close(id);
                else if (action === 'minimize') minimize(id);
                else if (action === 'maximize') maximize(id);
            });
        });
    }

    function setupDrag(win, id) {
        const titlebar = win.querySelector('.window-titlebar');
        let dragging = false, startX, startY, startLeft, startTop;

        titlebar.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('traffic-light')) return;
            dragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = win.offsetLeft;
            startTop = win.offsetTop;
            win.style.transition = 'none';
            document.body.style.cursor = 'grabbing';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            win.style.left = (startLeft + dx) + 'px';
            win.style.top = Math.max(28, startTop + dy) + 'px';
            // If maximized, unmaximize
            const w = windows.find(w => w.id === id);
            if (w && w.maximized) {
                w.maximized = false;
                if (w.prevBounds) {
                    win.style.width = w.prevBounds.width;
                    win.style.height = w.prevBounds.height;
                }
            }
        });

        document.addEventListener('mouseup', () => {
            if (dragging) {
                dragging = false;
                win.style.transition = '';
                document.body.style.cursor = '';
            }
        });

        // Double-click titlebar to maximize
        titlebar.addEventListener('dblclick', (e) => {
            if (e.target.classList.contains('traffic-light')) return;
            maximize(id);
        });
    }

    function setupResize(win, id) {
        const handle = win.querySelector('.window-resize');
        let resizing = false, startX, startY, startW, startH;

        handle.addEventListener('mousedown', (e) => {
            resizing = true;
            startX = e.clientX;
            startY = e.clientY;
            startW = win.offsetWidth;
            startH = win.offsetHeight;
            win.style.transition = 'none';
            e.preventDefault();
            e.stopPropagation();
        });

        document.addEventListener('mousemove', (e) => {
            if (!resizing) return;
            const w = Math.max(420, startW + (e.clientX - startX));
            const h = Math.max(300, startH + (e.clientY - startY));
            win.style.width = w + 'px';
            win.style.height = h + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (resizing) {
                resizing = false;
                win.style.transition = '';
            }
        });
    }

    function updateDockDot(appId, active) {
        const item = document.querySelector(`.dock-item[data-app="${appId}"]`);
        if (!item) return;
        let dot = item.querySelector('.dock-dot');
        if (active) {
            if (!dot) {
                dot = document.createElement('div');
                dot.className = 'dock-dot active';
                item.appendChild(dot);
            } else {
                dot.classList.add('active');
            }
        } else if (dot) {
            dot.classList.remove('active');
        }
    }

    function updateMenubarAppName(name) {
        const el = document.getElementById('menubar-app-name');
        if (el) el.innerHTML = `<strong>${name}</strong>`;
    }

    function getActive() { return activeWindow; }
    function getAll() { return windows; }
    function getByApp(appId) { return windows.find(w => w.appId === appId && !w.closed); }

    return { create, close, minimize, maximize, restore, focus, getActive, getAll, getByApp };
})();
